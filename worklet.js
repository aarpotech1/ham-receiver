'use strict';

// Radio DSP worklet.
//
// Runs entirely inside the audio thread: it synthesises a simulated HF band in
// complex baseband, then feeds it through a real software-defined receiver
// chain (mixer, anti-alias FIR, channel filter, demodulator, AGC, audio
// filter) and posts the panadapter spectrum and S-meter back to the UI.

const DEC = 4;              // decimation Fs -> Fs/4
const TAPS1 = 47;           // anti-alias FIR at Fs
const STAGE1_CUTOFF = 3400; // Hz
const TAPS2 = 49;           // channel FIR at Fs/4
const FFT_N = 1024;
const VOICE_N = 2048;
const CW_PITCH = 700;       // sidetone pitch, Hz
const FM_DEV = 2000;        // nominal deviation, Hz

// ---------------------------------------------------------------- filters

function designLowpass(taps, cutoffNorm) {
  const h = new Float32Array(taps);
  const M = taps - 1;
  const fc = cutoffNorm;
  let sum = 0;
  for (let n = 0; n < taps; n++) {
    const m = n - M / 2;
    const s = (m === 0) ? 2 * fc : Math.sin(2 * Math.PI * fc * m) / (Math.PI * m);
    const w = 0.42 - 0.5 * Math.cos(2 * Math.PI * n / M) + 0.08 * Math.cos(4 * Math.PI * n / M);
    h[n] = s * w;
    sum += h[n];
  }
  for (let n = 0; n < taps; n++) h[n] /= sum;
  return h;
}

// Hamming-windowed sinc, used by the live decimator: a narrower transition than
// the Blackman design above, at the cost of stopband depth.
function designDecimator(taps, cutoffNorm) {
  const h = new Float32Array(taps);
  const M = taps - 1;
  const fc = cutoffNorm;
  let sum = 0;
  for (let n = 0; n < taps; n++) {
    const m = n - M / 2;
    const s = (m === 0) ? 2 * fc : Math.sin(2 * Math.PI * fc * m) / (Math.PI * m);
    const w = 0.54 - 0.46 * Math.cos(2 * Math.PI * n / M);
    h[n] = s * w;
    sum += h[n];
  }
  for (let n = 0; n < taps; n++) h[n] /= sum;
  return h;
}

// ---------------------------------------------------------------- FFT

function makeFFT(n) {
  const bits = Math.round(Math.log2(n));
  const rev = new Uint16Array(n);
  for (let i = 0; i < n; i++) {
    let r = 0, x = i;
    for (let b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>= 1; }
    rev[i] = r;
  }
  const cosT = new Float32Array(n >> 1);
  const sinT = new Float32Array(n >> 1);
  for (let i = 0; i < n >> 1; i++) {
    cosT[i] = Math.cos(2 * Math.PI * i / n);
    sinT[i] = Math.sin(2 * Math.PI * i / n);
  }
  return function fft(re, im) {
    for (let i = 0; i < n; i++) {
      const j = rev[i];
      if (j > i) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1;
      const step = n / size;
      for (let i = 0; i < n; i += size) {
        for (let j = 0, k = 0; j < half; j++, k += step) {
          const wr = cosT[k], wi = -sinT[k];
          const a = i + j, b = a + half;
          const tr = re[b] * wr - im[b] * wi;
          const ti = re[b] * wi + im[b] * wr;
          re[b] = re[a] - tr; im[b] = im[a] - ti;
          re[a] += tr; im[a] += ti;
        }
      }
    }
  };
}

const FFT = makeFFT(FFT_N);

const NR_N = 256;     // noise-reduction frame (audio domain)
const NR_HOP = 64;    // 75 % overlap, Hann analysis + synthesis
const NR_FFT = makeFFT(NR_N);

function nrIfft(re, im) {
  for (let i = 0; i < NR_N; i++) im[i] = -im[i];
  NR_FFT(re, im);
  const s = 1 / NR_N;
  for (let i = 0; i < NR_N; i++) {
    re[i] *= s;
    im[i] = -im[i] * s;
  }
}

// ---------------------------------------------------------------- voice

// A glottal-pulse-ish harmonic stack shaped by three formants, plus its
// quadrature twin so a station can be synthesised as a single sideband.
function buildVoice(baseHz, formants) {
  const g = new Float32Array(VOICE_N);
  const q = new Float32Array(VOICE_N);
  const maxK = Math.floor(3400 / baseHz);
  for (let k = 1; k <= maxK; k++) {
    const f = baseHz * k;
    let a = 0;
    for (let i = 0; i < formants.length; i++) {
      const fm = formants[i];
      a += fm[1] / (1 + Math.pow((f - fm[0]) / fm[2], 2));
    }
    a /= Math.pow(k, 0.9);
    for (let i = 0; i < VOICE_N; i++) {
      const ph = 2 * Math.PI * k * i / VOICE_N;
      g[i] += a * Math.cos(ph);
      q[i] += a * Math.sin(ph);
    }
  }
  let rms = 0;
  for (let i = 0; i < VOICE_N; i++) rms += g[i] * g[i];
  rms = Math.sqrt(rms / VOICE_N) || 1;
  for (let i = 0; i < VOICE_N; i++) { g[i] /= rms; q[i] /= rms; }
  return { g, q };
}

const _vA = buildVoice(110, [[620, 1.0, 90], [1250, 0.55, 110], [2500, 0.25, 140]]);
const VOICE = _vA.g;
const VOICE_Q = _vA.q;
// a slower, lower voice for automated broadcasts (ATIS / weather)
const _vB = buildVoice(92, [[480, 1.0, 80], [1080, 0.50, 100], [2350, 0.22, 130]]);
const BCAST = _vB.g;
const BCAST_Q = _vB.q;

// ---------------------------------------------------------------- morse

const MORSE = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-',
  5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', '/': '-..-.',
};

// symbol string -> character, for the CW decoder
const CW_DECODE = {};
(function () {
  const keys = Object.keys(MORSE);
  for (let i = 0; i < keys.length; i++) CW_DECODE[MORSE[keys[i]]] = keys[i];
})();

// CW decoder tuning
const CW_PEAK_MIN = 0.05;
const CW_DEFAULT_DIT = 0.06;   // seconds (20 wpm)

const REC_CHUNK = 4096;        // samples per posted recording chunk

function cwSegments(call, wpm, Fs) {
  const unit = Math.max(8, Math.round(Fs * 1.2 / wpm));
  const text = String(call).toUpperCase();
  const segs = [];
  for (let c = 0; c < text.length; c++) {
    const code = MORSE[text[c]];
    if (!code) continue;
    for (let s = 0; s < code.length; s++) {
      const dash = code[s] === '-';
      segs.push({ on: true, n: unit * (dash ? 3 : 1) });
      segs.push({ on: false, n: unit });
    }
    segs[segs.length - 1].n += unit * 2;   // 3-unit gap between characters
  }
  if (segs.length) segs[segs.length - 1].n += unit * 4;   // 7-unit gap before the repeat
  return segs.length ? segs : [{ on: false, n: unit * 4 }];
}

function hashStr(s) {  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// ---------------------------------------------------------------- processor

class RadioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.Fs = sampleRate;
    this.Fs4 = this.Fs / DEC;

    // controls
    this.powered = false;
    this.fc = 7000000;
    this.dial = 7185000;
    this.mode = 'LSB';
    this.bw = 2400;
    this.volume = 0.6;
    this.sqThresh = 0;
    this.agcOn = true;

    // simulator
    this.stations = [];
    this.noiseAmp = 0.02;
    this.simNoise = 1;   // band noise multiplier (ether controls)
    this.simSig = 1;     // station strength multiplier
    this.simGain = 1;    // front-end gain before the demodulator
    this.qrnLeft = 0;
    this.qrnAmp = 0;

    // live (rtl_tcp) source: 8-bit I/Q arrives at liveK * Fs and is decimated
    // to Fs before it enters the receiver chain
    this.live = false;
    this.liveK = 5;
    this.liveCap = 16384;
    this.liveMask = this.liveCap - 1;
    this.liveI = new Float32Array(this.liveCap);
    this.liveQ = new Float32Array(this.liveCap);
    this.liveWrite = 0;
    this.liveRead = 0;
    this.hLive = null;
    this.livePowSum = 0;
    this.livePowCount = 0;
    this.livePn = 0;
    this.sqDb = -100;
    // dual-watch: a second frequency whose strength is peeked at
    this.dwOn = false;
    this.dwF = 0;
    this.dwPow = 0;
    this.dwCount = 0;
    this.dwPh = 0;
    this.dwRms = 0;
    this.dwTaps = 1;
    // one-shot probe (band sweep)
    this.probeOn = false;
    this.probeF = 0;
    this.probeC = 1;
    this.probeS = 0;
    this.probeRms = 0;
    this.probePow = 0;
    this.probeCount = 0;
    this.probeNeed = 8;
    this.probeId = 0;
    // crystal frequency error of the simulated source, parts per million
    this.crystalPpm = 0;
    this.loShift = 0;

    // audio processing: notch filter + spectral noise reduction
    this.nchOn = false;
    this.nchF = 1000;
    this.nchB0 = 1; this.nchB1 = 0; this.nchB2 = 0;
    this.nchA1 = 0; this.nchA2 = 0;
    this.nchX1 = 0; this.nchX2 = 0; this.nchY1 = 0; this.nchY2 = 0;

    this.nrOn = false;
    this.nrCount = 0;
    this.nrIn = new Float32Array(NR_N);
    this.nrOut = new Float32Array(1024);
    this.nrNoise = new Float32Array((NR_N >> 1) + 1);
    this.nrGain = new Float32Array((NR_N >> 1) + 1);
    this.nrTmp = new Float32Array((NR_N >> 1) + 1);
    this.nrRe = new Float32Array(NR_N);
    this.nrIm = new Float32Array(NR_N);
    this.nrWin = new Float32Array(NR_N);
    for (let i = 0; i < NR_N; i++) {
      this.nrWin[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (NR_N - 1));
    }

    // recording (demodulated output audio)
    this.recOn = false;
    this.recPos = 0;
    this.recBuf = new Float32Array(REC_CHUNK);

    // CW decoder
    this.cwEnv = 0;
    this.cwPeak = 0;
    this.cwFloor = 0.02;
    this.cwOn = false;
    this.cwDur = 0;
    this.cwSym = '';
    this.cwLast = '';
    this.cwDit = CW_DEFAULT_DIT * this.Fs4;

    // audio spectrum for the notch display
    this.asBuf = new Float32Array(NR_N);
    this.asPos = 0;
    this.asSkip = 0;
    this.asRe = new Float32Array(NR_N);
    this.asIm = new Float32Array(NR_N);

    // receiver state
    this.h1 = designLowpass(TAPS1, STAGE1_CUTOFF / this.Fs);
    this.r1i = new Float32Array(TAPS1);
    this.r1q = new Float32Array(TAPS1);
    this.p1 = 0;
    this.h2re = new Float32Array(TAPS2);
    this.h2im = new Float32Array(TAPS2);
    this.r2i = new Float32Array(TAPS2);
    this.r2q = new Float32Array(TAPS2);
    this.p2 = 0;
    this.cr = 1;
    this.ci = 0;
    this.mixInc = 0;
    this.hpX = 0;
    this.hpY = 0;
    this.env = 0;
    this.gain = 1;
    this.sqP = 0;
    this.gate = 0;
    this.fmI = 0;
    this.fmQ = 0;
    this.lastAudio = 0;
    this.bqX1 = 0; this.bqX2 = 0; this.bqY1 = 0; this.bqY2 = 0;

    // buffers
    this.bI = new Float32Array(128);
    this.bQ = new Float32Array(128);
    this.d4i = new Float32Array(32);
    this.d4q = new Float32Array(32);
    this.a32 = new Float32Array(32);

    // spectrum
    this.specRe = new Float32Array(FFT_N);
    this.specIm = new Float32Array(FFT_N);
    this.specPos = 0;
    this.frameSkip = 0;
    this.win = new Float32Array(FFT_N);
    for (let i = 0; i < FFT_N; i++) this.win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (FFT_N - 1));
    this.fftRe = new Float32Array(FFT_N);
    this.fftIm = new Float32Array(FFT_N);

    // audio reconstruction lowpass (biquad, ~3.8 kHz)
    const w0 = 2 * Math.PI * 3800 / this.Fs;
    const cw = Math.cos(w0);
    const al = Math.sin(w0) / (2 * 0.7071);
    const a0 = 1 + al;
    this.bqB0 = ((1 - cw) / 2) / a0;
    this.bqB1 = (1 - cw) / a0;
    this.bqB2 = this.bqB0;
    this.bqA1 = (-2 * cw) / a0;
    this.bqA2 = (1 - al) / a0;

    this.updateChannel();
    this.updateMixer();

    this.port.onmessage = (e) => this.onMessage(e.data);
  }

  onMessage(m) {
    switch (m.type) {
      case 'power':
        this.powered = !!m.on;
        if (!this.powered) this.resetState();
        break;
      case 'stations':
        this.setStations(m.list || []);
        break;
      case 'fc':
        this.fc = m.fc;
        this.applyCrystal();
        break;
      case 'tune':
        this.dial = m.dial;
        this.updateMixer();
        break;
      case 'mode':
        this.mode = m.mode;
        this.updateChannel();
        this.updateMixer();
        break;
      case 'bw':
        this.bw = m.bw;
        this.updateChannel();
        break;
      case 'volume':
        this.volume = m.volume;
        break;
      case 'squelch':
        this.sqThresh = m.thresh;
        if (m.db != null) this.sqDb = m.db;
        break;
      case 'agc':
        this.agcOn = !!m.on;
        break;
      case 'source':
        this.setLive(!!m.live, m.k || 5);
        break;
      case 'iq':
        if (this.live) this.pushIq(m.buf);
        break;
      case 'flush':
        if (this.live) this.liveRead = this.liveWrite;
        break;
      case 'nr': {
        const was = this.nrOn;
        this.nrOn = !!m.on;
        if (this.nrOn && !was) this.resetNr();
        break;
      }
      case 'notch':
        this.nchOn = !!m.on;
        this.nchF = m.f;
        this.updateNotch();
        break;
      case 'rec':
        this.recOn = !!m.on;
        if (this.recOn) {
          this.recPos = 0;
        } else {
          this.flushRec();
          this.port.postMessage({ type: 'recEnd' });
        }
        break;
      case 'ether':
        if (m.noise != null) this.simNoise = m.noise;
        if (m.sig != null) this.simSig = m.sig;
        if (m.gain != null) this.simGain = m.gain;
        break;
      case 'crystal':
        this.crystalPpm = m.ppm || 0;
        this.applyCrystal();
        break;
      case 'dw': {
        this.dwOn = !!m.on;
        if (m.f != null) this.dwF = m.f;
        this.dwPow = 0;
        this.dwCount = 0;
        this.dwRms = 0;
        break;
      }
      case 'probe': {
        // start one strength measurement at a frequency
        this.probeOn = true;
        this.probeF = m.f;
        this.probeId = m.id || 0;
        const off = this.probeF - (this.fc + (this.live ? 0 : this.loShift));
        const ph = 2 * Math.PI * off * 0.013;   // arbitrary start phase
        this.probeC = Math.cos(ph);
        this.probeS = Math.sin(ph);
        this.probeRms = 0;
        this.probePow = 0;
        this.probeCount = 0;
        break;
      }
      default:
        break;
    }
  }

  resetState() {
    this.r1i.fill(0); this.r1q.fill(0);
    this.r2i.fill(0); this.r2q.fill(0);
    this.hpX = 0; this.hpY = 0;
    this.env = 0; this.gain = 1;
    this.sqP = 0; this.gate = 0;
    this.lastAudio = 0;
    this.bqX1 = 0; this.bqX2 = 0; this.bqY1 = 0; this.bqY2 = 0;
    this.specRe.fill(0); this.specIm.fill(0);
    this.specPos = 0;
    this.nchX1 = 0; this.nchX2 = 0; this.nchY1 = 0; this.nchY2 = 0;
    this.asPos = 0;
    this.asBuf.fill(0);
    this.cwEnv = 0; this.cwPeak = 0; this.cwOn = false;
    this.cwFloor = 0.02;
    this.cwDur = 0; this.cwSym = '';
    this.recPos = 0;
    this.resetNr();
  }

  // ------------------------------------------------------------ live source

  // ------------------------------------------------------------ audio processing

  resetNr() {
    this.nrCount = 0;
    this.nrIn.fill(0);
    this.nrOut.fill(0);
    this.nrNoise.fill(0);
    this.nrGain.fill(1);
  }

  updateNotch() {
    if (!this.nchOn) return;
    const fs = this.Fs4;
    const f0 = Math.max(60, Math.min(fs * 0.45, this.nchF));
    const w0 = 2 * Math.PI * f0 / fs;
    const cw = Math.cos(w0);
    const alpha = Math.sin(w0) / (2 * 8);
    const a0 = 1 + alpha;
    this.nchB0 = 1 / a0;
    this.nchB1 = (-2 * cw) / a0;
    this.nchB2 = 1 / a0;
    this.nchA1 = (-2 * cw) / a0;
    this.nchA2 = (1 - alpha) / a0;
  }

  // Second-order notch, direct form I, at the audio rate.
  notch(a) {
    const y = this.nchB0 * a + this.nchB1 * this.nchX1 + this.nchB2 * this.nchX2
      - this.nchA1 * this.nchY1 - this.nchA2 * this.nchY2;
    this.nchX2 = this.nchX1;
    this.nchX1 = a;
    this.nchY2 = this.nchY1;
    this.nchY1 = y;
    return y;
  }

  // Spectral noise reduction: overlap-add STFT, Wiener-style gain from a
  // tracked per-bin noise floor. Adds NR_N samples of delay.
  nr(a) {
    const N = NR_N;
    const HALF = N >> 1;
    this.nrIn[this.nrCount & (N - 1)] = a;
    this.nrCount++;

    const outIdx = (this.nrCount - 1 - N) & 1023;
    const y = this.nrOut[outIdx] / 1.5;
    this.nrOut[outIdx] = 0;

    if ((this.nrCount & (NR_HOP - 1)) === 0 && this.nrCount >= N) {
      const start = this.nrCount - N;
      const re = this.nrRe, im = this.nrIm, win = this.nrWin, inp = this.nrIn;
      for (let i = 0; i < N; i++) {
        re[i] = inp[(start + i) & (N - 1)] * win[i];
        im[i] = 0;
      }
      NR_FFT(re, im);

      const noise = this.nrNoise, gain = this.nrGain, tmp = this.nrTmp;
      for (let k = 0; k <= HALF; k++) {
        const mag = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
        let nz = noise[k];
        if (nz <= 0) nz = mag * 0.8;
        if (mag < nz) nz += (mag - nz) * 0.35;
        else nz += (mag - nz) * 0.002;
        noise[k] = nz;
        const ratio = mag / (nz * 1.9 + 1e-12);
        tmp[k] = ratio > 1 ? 1 - 1 / (ratio * ratio) : 0;
      }
      for (let k = 0; k <= HALF; k++) {
        const a0 = tmp[k > 0 ? k - 1 : k];
        const b0 = tmp[k];
        const c0 = tmp[k < HALF ? k + 1 : k];
        let g = (a0 + 2 * b0 + c0) * 0.25;
        const gg = gain[k] * 0.6 + g * 0.4;
        gain[k] = gg;
        g = gg < 0.06 ? 0.06 : gg;
        re[k] *= g;
        im[k] *= g;
      }
      for (let k = 1; k < HALF; k++) {
        re[N - k] = re[k];
        im[N - k] = -im[k];
      }
      nrIfft(re, im);

      for (let i = 0; i < N; i++) {
        const oi = (start + i) & 1023;
        this.nrOut[oi] += re[i] * win[i];
      }
    }
    return y;
  }

  // Audio spectrum (0 .. Fs4/2) for the notch display.
  pushAudio(a) {
    const buf = this.asBuf;
    buf[this.asPos++] = a;
    if (this.asPos < NR_N) return;
    this.asPos = 0;
    if ((++this.asSkip & 1) !== 0) return;
    const re = this.asRe, im = this.asIm, win = this.nrWin;
    for (let i = 0; i < NR_N; i++) {
      re[i] = buf[i] * win[i];
      im[i] = 0;
    }
    NR_FFT(re, im);
    const bins = 96;
    const out = new Float32Array(bins);
    const norm = 2 / NR_N;
    for (let i = 0; i < bins; i++) {
      const mag = Math.sqrt(re[i] * re[i] + im[i] * im[i]) * norm;
      out[i] = 20 * Math.log10(mag + 1e-7);
    }
    this.port.postMessage({ type: 'audio', spec: out }, [out.buffer]);
  }

  // ------------------------------------------------------------ recording

  flushRec() {
    if (this.recPos <= 0) return;
    const chunk = this.recBuf.slice(0, this.recPos);
    this.recPos = 0;
    this.port.postMessage({ type: 'rec', buf: chunk }, [chunk.buffer]);
  }

  // ------------------------------------------------------------ CW decoder

  emitCw(ch) {
    if (ch === ' ' && this.cwLast === ' ') return;
    this.cwLast = ch;
    this.port.postMessage({ type: 'cw', ch });
  }

  cwOnDone(dur) {
    let dit = this.cwDit;
    if (dur < dit * 0.3) return;
    if (dur < dit * 2) {
      this.cwSym += '.';
      dit = dit * 0.85 + dur * 0.15;
    } else {
      this.cwSym += '-';
      dit = dit * 0.85 + (dur / 3) * 0.15;
    }
    const lo = 0.02 * this.Fs4;
    const hi = 0.2 * this.Fs4;
    if (dit < lo) dit = lo; else if (dit > hi) dit = hi;
    this.cwDit = dit;
    if (this.cwSym.length > 8) this.cwSym = this.cwSym.slice(-8);
  }

  cwOffDone(dur) {
    const dit = this.cwDit;
    if (this.cwSym.length) {
      if (dur > dit * 2) {
        const sym = this.cwSym;
        this.cwSym = '';
        const ch = CW_DECODE[sym];
        if (ch) this.emitCw(ch);
        if (dur > dit * 5.5) this.emitCw(' ');
      }
    } else if (dur > dit * 5.5) {
      this.emitCw(' ');
    }
  }

  // Envelope follower + hysteresis keying detector, run at the audio rate.
  feedCw(x) {
    const e = x < 0 ? -x : x;
    this.cwEnv += (e - this.cwEnv) * 0.02;
    const env = this.cwEnv;
    if (env > this.cwPeak) this.cwPeak += (env - this.cwPeak) * 0.08;
    else this.cwPeak *= 0.9998;

    const peak = this.cwPeak;
    // slow envelope floor, so steady noise alone does not key the decoder
    if (env < this.cwFloor) this.cwFloor += (env - this.cwFloor) * 0.05;
    else this.cwFloor += (env - this.cwFloor) * 0.0002;
    const floor = this.cwFloor;

    const live = peak > CW_PEAK_MIN && peak > floor * 2;
    const keyed = live && (this.cwOn ? env > peak * 0.32 : env > peak * 0.55);
    if (keyed !== this.cwOn) {
      const dur = this.cwDur;
      if (dur > 0) {
        if (this.cwOn) this.cwOnDone(dur);
        else this.cwOffDone(dur);
      }
      this.cwOn = keyed;
      this.cwDur = 1;
    } else if (this.cwDur < 1000000) {
      this.cwDur++;
    }
  }

  setLive(on, k) {
    this.live = !!on;
    this.applyCrystal();
    if (on) {
      const kk = Math.max(2, Math.round(k));
      this.liveK = kk;
      if (!this.hLive || this.hLiveK !== kk) {
        const taps = (33 * kk) | 1;
        this.hLive = designDecimator(taps, 0.4 / kk);
        this.hLiveK = kk;
      }
      this.liveWrite = 0;
      this.liveRead = 0;
      this.livePowSum = 0;
      this.livePowCount = 0;
      this.livePn = 0;
    } else {
      this.liveRead = this.liveWrite;
    }
    this.resetState();
  }

  // Convert an unsigned 8-bit rtl_tcp chunk into the complex ring.
  pushIq(buf) {
    const mask = this.liveMask;
    const ringI = this.liveI, ringQ = this.liveQ;
    const limit = this.liveCap - 64;
    let w = this.liveWrite;
    const r = this.liveRead;
    let sum = this.livePowSum;
    let cnt = this.livePowCount;
    const n = buf.length >> 1;
    const scale = 1 / 127.5;
    for (let i = 0; i < n; i++) {
      const vi = (buf[2 * i] - 127.5) * scale;
      const vq = (buf[2 * i + 1] - 127.5) * scale;
      sum += vi * vi + vq * vq;
      cnt++;
      if (w - r < limit) {
        const idx = w & mask;
        ringI[idx] = vi;
        ringQ[idx] = vq;
        w++;
      }
    }
    this.liveWrite = w;
    this.livePowSum = sum;
    this.livePowCount = cnt;
  }

  // Polyphase decimation from liveK * Fs down to Fs.
  pullLive(n) {
    const outI = this.bI, outQ = this.bQ;
    const mask = this.liveMask;
    const maskH = mask;
    const h = this.hLive;
    if (!h) {
      for (let i = 0; i < n; i++) { outI[i] = 0; outQ[i] = 0; }
      return;
    }
    const N = h.length;
    const K = this.liveK;
    const ringI = this.liveI, ringQ = this.liveQ;
    const w = this.liveWrite;
    let r = this.liveRead;

    const high = this.liveCap - N - K * n - 64;
    if (high > 0 && w - r > high) r = w - high;

    let i = 0;
    for (; i < n; i++) {
      const pos = r + N - 1;
      if (pos >= w) break;
      let accI = 0, accQ = 0;
      let idx = pos & maskH;
      for (let k = 0; k < N; k++) {
        const hk = h[k];
        accI += ringI[idx] * hk;
        accQ += ringQ[idx] * hk;
        idx = (idx - 1) & maskH;
      }
      outI[i] = accI;
      outQ[i] = accQ;
      r += K;
    }
    for (; i < n; i++) { outI[i] = 0; outQ[i] = 0; }
    this.liveRead = r;
  }

  setStations(list) {
    this.stations = list.map((s) => {
      const call = s.call || 'TEST';
      const kind = s.k || 'USB';
      const st = {
        freq: s.f,
        df: s.f - this.fc,
        kind,
        amp: s.a == null ? 0.1 : s.a,
        call,
        ph: Math.random(),
        vph: Math.random(),
        f0: 88 + (hashStr(call) % 55),
        env: 0.1,
        target: 0.1,
        envC: 0,
        // CW
        segs: kind === 'CW' ? cwSegments(call, s.wpm || 18, this.Fs) : null,
        segI: 0,
        segLeft: 0,
        segOn: false,
        // digital
        symC: 0,
        tone: 0,
        txC: 0,
        txOn: true,
        fskPh: Math.random() * 6.28,
      };
      if (st.segs) {
        st.segOn = st.segs[0].on;
        st.segLeft = st.segs[0].n;
      }
      return st;
    });
    this.applyCrystal();
  }

  // Simulated source only: a crystal error shifts the local oscillator by
  // ppm parts per million, so stations land off their nominal frequency and
  // the panadapter and tuning readout disagree by that much.
  applyCrystal() {
    const lo = this.live ? 0 : this.fc * (this.crystalPpm * 1e-6);
    for (let i = 0; i < this.stations.length; i++) {
      this.stations[i].df = this.stations[i].freq - this.fc - lo;
    }
    this.loShift = lo;
    this.updateMixer();
  }

  updateMixer() {
    // the mixer follows the local oscillator, which carries the crystal error
    let f = this.dial - (this.fc + (this.live ? 0 : this.loShift));
    if (this.mode === 'CW') f -= CW_PITCH;
    this.mixInc = 2 * Math.PI * f / this.Fs;
  }

  updateChannel() {
    const Fs4 = this.Fs4;
    let lo, hi;
    switch (this.mode) {
      case 'LSB': lo = -this.bw; hi = -150; break;
      case 'USB': lo = 150; hi = this.bw; break;
      case 'CW': lo = CW_PITCH - this.bw / 2; hi = CW_PITCH + this.bw / 2; break;
      case 'AM': lo = -this.bw / 2; hi = this.bw / 2; break;
      case 'FM': lo = -this.bw / 2; hi = this.bw / 2; break;
      default: lo = -2400; hi = 2400;
    }
    const center = (lo + hi) / 2;
    const hw = Math.max(80, (hi - lo) / 2);
    const lp = designLowpass(TAPS2, hw / Fs4);
    for (let k = 0; k < TAPS2; k++) {
      const ang = 2 * Math.PI * center * k / Fs4;
      this.h2re[k] = lp[k] * Math.cos(ang);
      this.h2im[k] = lp[k] * Math.sin(ang);
    }
  }

  // ------------------------------------------------------------ simulation

  simulate(n) {
    const outI = this.bI, outQ = this.bQ, Fs = this.Fs;
    const noise = this.noiseAmp * this.simNoise;
    const sigScale = this.simSig;
    for (let i = 0; i < n; i++) {
      outI[i] = (Math.random() * 2 - 1) * noise;
      outQ[i] = (Math.random() * 2 - 1) * noise;
    }

    // static crashes (QRN)
    if (this.qrnLeft > 0) {
      for (let i = 0; i < n && this.qrnLeft > 0; i++) {
        const v = (Math.random() * 2 - 1) * this.qrnAmp * this.simNoise;
        outI[i] += v;
        outQ[i] += v * 0.6;
        this.qrnAmp *= 0.9985;
        this.qrnLeft--;
      }
    } else if (Math.random() < 0.003) {
      this.qrnLeft = 400 + ((Math.random() * 1600) | 0);
      this.qrnAmp = 0.05 + Math.random() * 0.25;
    }

    for (let s = 0; s < this.stations.length; s++) {
      const st = this.stations[s];
      if (Math.abs(st.df) > Fs * 0.5 + 2500) continue;
      const amp = st.amp * sigScale;
      const inc = st.df / Fs;
      const cm = Math.cos(2 * Math.PI * inc);
      const sm = Math.sin(2 * Math.PI * inc);
      let ph = st.ph;
      ph -= Math.floor(ph);
      let cr = Math.cos(2 * Math.PI * ph);
      let ci = Math.sin(2 * Math.PI * ph);

      if (st.kind === 'CW') {
        const segs = st.segs;
        let segI = st.segI, segLeft = st.segLeft, segOn = st.segOn;
        for (let i = 0; i < n; i++) {
          while (segLeft <= 0) {
            segI++;
            if (segI >= segs.length) segI = 0;
            segOn = segs[segI].on;
            segLeft = segs[segI].n;
          }
          if (segOn) {
            outI[i] += amp * cr;
            outQ[i] += amp * ci;
          }
          segLeft--;
          const ncr = cr * cm - ci * sm;
          ci = cr * sm + ci * cm;
          cr = ncr;
        }
        st.segI = segI; st.segLeft = segLeft; st.segOn = segOn;
      } else if (st.kind === 'USB' || st.kind === 'LSB' || st.kind === 'AM') {
        const sgn = st.kind === 'LSB' ? -1 : 1;
        const f0inc = st.f0 / Fs;
        let vph = st.vph, env = st.env, tgt = st.target, envC = st.envC;
        for (let i = 0; i < n; i++) {
          vph += f0inc;
          if (vph >= 1) vph -= 1;
          const idx = (vph * VOICE_N) | 0;
          if (--envC <= 0) {
            envC = ((0.06 + Math.random() * 0.2) * Fs) | 0;
            tgt = Math.random() < 0.65 ? 0.35 + Math.random() * 0.65 : 0.02;
          }
          env += (tgt - env) * 0.004;
          const vi = VOICE[idx] * env;
          const vq = VOICE_Q[idx] * env * sgn;
          if (st.kind === 'AM') {
            const m = 1 + 0.45 * vi;
            outI[i] += amp * m * cr;
            outQ[i] += amp * m * ci;
          } else {
            outI[i] += amp * (vi * cr - vq * ci);
            outQ[i] += amp * (vi * ci + vq * cr);
          }
          const ncr = cr * cm - ci * sm;
          ci = cr * sm + ci * cm;
          cr = ncr;
        }
        st.vph = vph; st.env = env; st.target = tgt; st.envC = envC;
      } else if (st.kind === 'AMBC') {
        // AM voice broadcast with a looping, even-paced delivery
        const f0inc = st.f0 / Fs;
        let vph = st.vph, env = st.env, tgt = st.target, envC = st.envC;
        for (let i = 0; i < n; i++) {
          vph += f0inc;
          if (vph >= 1) vph -= 1;
          const idx = (vph * VOICE_N) | 0;
          if (--envC <= 0) {
            envC = ((0.12 + Math.random() * 0.3) * Fs) | 0;
            tgt = Math.random() < 0.8 ? 0.5 + Math.random() * 0.5 : 0.02;
          }
          env += (tgt - env) * 0.003;
          const m = 1 + 0.5 * BCAST[idx] * env;
          outI[i] += amp * m * cr;
          outQ[i] += amp * m * ci;
          const ncr = cr * cm - ci * sm;
          ci = cr * sm + ci * cm;
          cr = ncr;
        }
        st.vph = vph; st.env = env; st.target = tgt; st.envC = envC;
      } else if (st.kind === 'FM' || st.kind === 'FMWX') {
        const f0inc = st.f0 / Fs;
        const devInc = FM_DEV / Fs;
        let vph = st.vph, env = st.env, tgt = st.target, envC = st.envC;
        for (let i = 0; i < n; i++) {
          vph += f0inc;
          if (vph >= 1) vph -= 1;
          const idx = (vph * VOICE_N) | 0;
          if (--envC <= 0) {
            envC = ((st.kind === 'FMWX' ? 0.12 + Math.random() * 0.3 : 0.06 + Math.random() * 0.2) * Fs) | 0;
            tgt = Math.random() < 0.65 ? 0.4 + Math.random() * 0.6 : 0.03;
          }
          env += (tgt - env) * 0.004;
          const vi = (st.kind === 'FMWX' ? BCAST[idx] : VOICE[idx]) * env;
          const a = 2 * Math.PI * devInc * vi;
          const a2 = a * a;
          const ca = 1 - a2 * 0.5 + a2 * a2 / 24;
          const sa = a - a2 * a / 6;
          let ncr = cr * cm - ci * sm;
          let nci = cr * sm + ci * cm;
          const r2 = ncr * ca - nci * sa;
          const i2 = ncr * sa + nci * ca;
          cr = r2; ci = i2;
          outI[i] += amp * cr;
          outQ[i] += amp * ci;
        }
        st.vph = vph; st.env = env; st.target = tgt; st.envC = envC;
      } else if (st.kind === 'FT8') {
        const symLen = Math.round(0.16 * Fs);
        const txLen = Math.round(12.64 * Fs);
        const gapLen = Math.round(2.36 * Fs);
        let symC = st.symC, tone = st.tone, txC = st.txC, txOn = st.txOn;
        let fph = st.fskPh;
        const base = st.df + 1000;
        for (let i = 0; i < n; i++) {
          if (--symC <= 0) {
            symC = symLen;
            tone = (Math.random() * 8) | 0;
          }
          if (--txC <= 0) {
            txOn = !txOn;
            txC = txOn ? txLen : gapLen;
          }
          if (txOn) {
            fph += 2 * Math.PI * (base + tone * 6.25) / Fs;
            outI[i] += amp * Math.cos(fph);
            outQ[i] += amp * Math.sin(fph);
          }
        }
        st.symC = symC; st.tone = tone; st.txC = txC; st.txOn = txOn; st.fskPh = fph - Math.floor(fph / 6.283185307179586) * 6.283185307179586;
      }
    }
  }

  // ------------------------------------------------------------ spectrum

  sendFrame() {
    const N = FFT_N;
    const re = this.fftRe, im = this.fftIm, win = this.win;
    const sr = this.specRe, si = this.specIm;
    for (let i = 0; i < N; i++) {
      re[i] = sr[i] * win[i];
      im[i] = si[i] * win[i];
    }
    FFT(re, im);
    const out = new Float32Array(N);
    const half = N >> 1;
    const norm = 1 / (N * N);
    for (let i = 0; i < N; i++) {
      const src = (i + half) & (N - 1);
      const m2 = (re[src] * re[src] + im[src] * im[src]) * norm;
      out[i] = 10 * Math.log10(m2 + 1e-14);
    }
    const dB = 10 * Math.log10(this.sqP + 1e-12);
    let s;
    if (this.live) {
      // no absolute calibration is possible for an unknown dongle/gain, so
      // read the meter against the measured band noise: noise sits near S3
      if (this.livePowCount > 0) {
        const pmean = this.livePowSum / this.livePowCount;
        this.livePowSum = 0;
        this.livePowCount = 0;
        this.livePn = pmean * (this.bw / (this.liveK * this.Fs));
      }
      const cal = 10 * Math.log10(this.livePn + 1e-15) + 36;
      s = 9 + (dB - cal) / 6;
    } else {
      s = 9 + (dB + 16.5) / 6;
    }
    if (s < 0) s = 0; else if (s > 60) s = 60;
    this.port.postMessage({ type: 'frame', spec: out, s, dB }, [out.buffer]);
  }

  // ------------------------------------------------------------ audio

  process(inputs, outputs) {
    const out = outputs[0] && outputs[0][0];
    if (!out) return true;
    const n = out.length;

    if (!this.powered) {
      out.fill(0);
      return true;
    }
    if (n > 128) { out.fill(0); return true; }

    if (this.live) this.pullLive(n);
    else this.simulate(n);

    // ---- dual-watch probe: strength at the second frequency ----
    // Only a cheap mixer + single-pole low-pass: enough to read its level.
    if (this.dwOn) {
      const off = this.dwF - (this.fc + (this.live ? 0 : this.loShift));
      const inc = 2 * Math.PI * off / this.Fs;
      const cm2 = Math.cos(inc), sm2 = Math.sin(inc);
      let dc = this.dwPh ? Math.cos(this.dwPh) : 1;
      let ds = this.dwPh ? Math.sin(this.dwPh) : 0;
      let rms = this.dwRms;
      const a = 0.02;
      for (let i = 0; i < n; i++) {
        const xi = this.bI[i], xq = this.bQ[i];
        const yi = xi * dc - xq * ds;
        const yq = xi * ds + xq * dc;
        rms += ((yi * yi + yq * yq) - rms) * a;
        const nc = dc * cm2 - ds * sm2;
        ds = dc * sm2 + ds * cm2;
        dc = nc;
      }
      const mg = Math.sqrt(dc * dc + ds * ds) || 1;
      this.dwPh = Math.atan2(ds, dc);
      this.dwRms = rms;
      this.dwPow += rms;
      this.dwCount++;
      if (this.dwCount >= 8) {
        const p = this.dwPow / this.dwCount;
        this.dwPow = 0;
        this.dwCount = 0;
        const db = 10 * Math.log10(p + 1e-12);
        let s = this.live
          ? 9 + (db - (10 * Math.log10(this.livePn + 1e-15) + 36 + 16.5)) / 6
          : 9 + (db + 16.5) / 6;
        if (s < 0) s = 0; else if (s > 60) s = 60;
        this.port.postMessage({ type: 'dws', s });
      }
    }

    // ---- one-shot strength probe for the band-sweep chart ----
    // NCO at the requested frequency, single-pole power average, reported
    // once after the probe fades out.
    if (this.probeOn) {
      const off = this.probeF - (this.fc + (this.live ? 0 : this.loShift));
      const inc = 2 * Math.PI * off / this.Fs;
      const cm2 = Math.cos(inc), sm2 = Math.sin(inc);
      let pc = this.probeC, ps = this.probeS;
      let rms = this.probeRms;
      const a = 0.02;
      for (let i = 0; i < n; i++) {
        const xi = this.bI[i], xq = this.bQ[i];
        const yi = xi * pc - xq * ps;
        const yq = xi * ps + xq * pc;
        rms += ((yi * yi + yq * yq) - rms) * a;
        const nc = pc * cm2 - ps * sm2;
        ps = pc * sm2 + ps * cm2;
        pc = nc;
      }
      this.probeC = pc; this.probeS = ps;
      this.probeRms = rms;
      this.probePow += rms;
      this.probeCount++;
      if (this.probeCount >= this.probeNeed) {
        const p = this.probePow / this.probeCount;
        const db = 10 * Math.log10(p + 1e-12);
        let s = this.live
          ? 9 + (db - (10 * Math.log10(this.livePn + 1e-15) + 36 + 16.5)) / 6
          : 9 + (db + 16.5) / 6;
        if (s < 0) s = 0; else if (s > 60) s = 60;
        this.probeOn = false;
        this.port.postMessage({ type: 'probe', id: this.probeId, s });
      }
    }

    // ---- spectrum ring ----
    const sr = this.specRe, si = this.specIm;
    let sp = this.specPos;
    const wg = this.live ? 1 : this.simGain;   // front-end gain shown on the scope
    for (let i = 0; i < n; i++) {
      sr[sp] = this.bI[i] * wg;
      si[sp] = this.bQ[i] * wg;
      if (++sp === FFT_N) {
        sp = 0;
        if ((++this.frameSkip & 1) === 0) this.sendFrame();
      }
    }
    this.specPos = sp;

    // ---- mixer + anti-alias FIR, decimate by DEC ----
    const h1 = this.h1, r1i = this.r1i, r1q = this.r1q;
    const cm = Math.cos(this.mixInc), sm = Math.sin(this.mixInc);
    let cr = this.cr, ci = this.ci, p1 = this.p1, w = 0;
    const bI = this.bI, bQ = this.bQ, d4i = this.d4i, d4q = this.d4q;
    // front-end gain, applied before the demodulator (simulated source only)
    const rfGain = this.live ? 1 : this.simGain;

    for (let i = 0; i < n; i++) {
      const xi = bI[i] * rfGain, xq = bQ[i] * rfGain;
      const zi = xi * cr - xq * ci;
      const zq = xi * ci + xq * cr;
      const ncr = cr * cm - ci * sm;
      ci = cr * sm + ci * cm;
      cr = ncr;

      r1i[p1] = zi;
      r1q[p1] = zq;
      let ai = 0, aq = 0, q = p1;
      for (let k = 0; k < TAPS1; k++) {
        const h = h1[k];
        ai += r1i[q] * h;
        aq += r1q[q] * h;
        if (--q < 0) q = TAPS1 - 1;
      }
      if (++p1 === TAPS1) p1 = 0;

      if ((i & (DEC - 1)) === DEC - 1) {
        d4i[w] = ai;
        d4q[w] = aq;
        w++;
      }
    }
    const mag = Math.sqrt(cr * cr + ci * ci) || 1;
    this.cr = cr / mag;
    this.ci = ci / mag;
    this.p1 = p1;

    // ---- channel filter + demod at Fs/4 ----
    const Fs4 = this.Fs4;
    const h2re = this.h2re, h2im = this.h2im, r2i = this.r2i, r2q = this.r2q;
    let p2 = this.p2;
    const a32 = this.a32;
    const mode = this.mode;
    const sqThresh = this.sqThresh;
    const sqLim = (this.live && this.livePn > 0)
      ? this.livePn * Math.pow(10, this.sqDb / 10)
      : sqThresh;
    const agcOn = this.agcOn;
    let hpX = this.hpX, hpY = this.hpY, env = this.env, gain = this.gain;
    let sqP = this.sqP, gate = this.gate, fmI = this.fmI, fmQ = this.fmQ;

    for (let j = 0; j < w; j++) {
      r2i[p2] = d4i[j];
      r2q[p2] = d4q[j];
      let yi = 0, yq = 0, q = p2;
      for (let k = 0; k < TAPS2; k++) {
        const hr = h2re[k], hi = h2im[k];
        const xr = r2i[q], xq = r2q[q];
        yi += hr * xr - hi * xq;
        yq += hr * xq + hi * xr;
        if (--q < 0) q = TAPS2 - 1;
      }
      if (++p2 === TAPS2) p2 = 0;

      const pwr = yi * yi + yq * yq;
      sqP += (pwr - sqP) * 0.01;

      let a;
      if (mode === 'AM') {
        a = Math.sqrt(pwr);
      } else if (mode === 'FM') {
        const dot = fmI * yi + fmQ * yq;
        const cross = fmI * yq - fmQ * yi;
        a = Math.atan2(cross, dot) * (Fs4 / (2 * Math.PI)) / FM_DEV;
        fmI = yi;
        fmQ = yq;
      } else {
        a = yi;
      }

      // DC / rumble high-pass (~120 Hz at Fs/4)
      hpY = a - hpX + 0.937 * hpY;
      hpX = a;
      a = hpY;

      // AGC
      const ab = a < 0 ? -a : a;
      if (ab > env) env += (ab - env) * 0.02;
      else env += (ab - env) * 0.0006;
      const gTarget = Math.min(150, Math.max(0.02, 0.3 / (env > 1e-5 ? env : 1e-5)));
      gain += (gTarget - gain) * 0.004;

      // squelch gate
      const want = sqP > sqLim ? 1 : 0;
      gate += (want - gate) * 0.08;

      let s = (agcOn ? a * gain : a * 4) * gate;
      this.feedCw(s);
      if (this.nchOn) s = this.notch(s);
      if (this.nrOn) s = this.nr(s);
      this.pushAudio(s);
      a32[j] = s;
    }

    this.p2 = p2;
    this.hpX = hpX; this.hpY = hpY;
    this.env = env; this.gain = gain;
    this.sqP = sqP; this.gate = gate;
    this.fmI = fmI; this.fmQ = fmQ;

    // ---- reconstruct audio to Fs ----
    let o = 0;
    let prev = this.lastAudio;
    const bqB0 = this.bqB0, bqB1 = this.bqB1, bqB2 = this.bqB2;
    const bqA1 = this.bqA1, bqA2 = this.bqA2;
    let x1 = this.bqX1, x2 = this.bqX2, y1 = this.bqY1, y2 = this.bqY2;
    const vol = this.volume * this.volume * 2.2;

    for (let j = 0; j < w; j++) {
      const cur = a32[j];
      for (let k = 1; k <= DEC; k++) {
        const t = k / DEC;
        const s = prev + (cur - prev) * t;
        const y = bqB0 * s + bqB1 * x1 + bqB2 * x2 - bqA1 * y1 - bqA2 * y2;
        x2 = x1; x1 = s; y2 = y1; y1 = y;
        let v = y * vol;
        if (v > 1) v = 1; else if (v < -1) v = -1;
        out[o++] = v;
      }
      prev = cur;
    }
    while (o < n) out[o++] = 0;

    if (this.recOn) {
      for (let i = 0; i < n; i++) {
        this.recBuf[this.recPos++] = out[i];
        if (this.recPos >= REC_CHUNK) this.flushRec();
      }
    }

    this.lastAudio = prev;
    this.bqX1 = x1; this.bqX2 = x2; this.bqY1 = y1; this.bqY2 = y2;

    return true;
  }
}

registerProcessor('radio-processor', RadioProcessor);
