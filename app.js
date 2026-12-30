(() => {
  'use strict';

  // ------------------------------------------------------------------ band plan

  // Each band carries a set of stations the simulated ether is populated with.
  // f = Hz, k = emission, a = peak amplitude, call = callsign (CW keying / voice
  // identity), wpm = CW speed.
  const BANDS = [
    {
      id: '80m', name: '80m', lo: 3500000, hi: 4000000,
      def: { f: 3725000, mode: 'LSB' },
      stations: [
        { f: 3505000, k: 'CW', a: 0.30, call: 'W1AW', wpm: 18 },
        { f: 3539000, k: 'CW', a: 0.05, call: 'K4XYZ', wpm: 24 },
        { f: 3560000, k: 'CW', a: 0.12, call: 'N2ABC', wpm: 15 },
        { f: 3573000, k: 'FT8', a: 0.10 },
        { f: 3610000, k: 'LSB', a: 0.12, call: 'W8NET' },
        { f: 3725000, k: 'LSB', a: 0.15, call: 'KD8QSO' },
        { f: 3840000, k: 'AM', a: 0.09, call: 'W3AM' },
      ],
    },
    {
      id: '40m', name: '40m', lo: 7000000, hi: 7300000,
      def: { f: 7185000, mode: 'LSB' },
      stations: [
        { f: 7004000, k: 'CW', a: 0.30, call: 'W1AW', wpm: 18 },
        { f: 7014000, k: 'CW', a: 0.06, call: 'G3ABC', wpm: 26 },
        { f: 7074000, k: 'FT8', a: 0.12 },
        { f: 7185000, k: 'LSB', a: 0.15, call: 'W6XYZ' },
        { f: 7230000, k: 'LSB', a: 0.07, call: 'VE3QRP' },
        { f: 7290000, k: 'AM', a: 0.08, call: 'W7AM' },
      ],
    },
    {
      id: '20m', name: '20m', lo: 14000000, hi: 14350000,
      def: { f: 14195000, mode: 'USB' },
      stations: [
        { f: 14020000, k: 'CW', a: 0.25, call: 'W1AW', wpm: 20 },
        { f: 14074000, k: 'FT8', a: 0.12 },
        { f: 14100000, k: 'CW', a: 0.04, call: 'NCDXF', wpm: 22 },
        { f: 14195000, k: 'USB', a: 0.15, call: 'K1DX' },
        { f: 14230000, k: 'USB', a: 0.06, call: 'G4XYZ' },
        { f: 14313000, k: 'USB', a: 0.11, call: 'JA1ABC' },
      ],
    },
    {
      id: '15m', name: '15m', lo: 21000000, hi: 21450000,
      def: { f: 21285000, mode: 'USB' },
      stations: [
        { f: 21025000, k: 'CW', a: 0.22, call: 'W1AW', wpm: 20 },
        { f: 21074000, k: 'FT8', a: 0.10 },
        { f: 21150000, k: 'AM', a: 0.07, call: 'W5AM' },
        { f: 21285000, k: 'USB', a: 0.13, call: 'PY2ABC' },
        { f: 21320000, k: 'USB', a: 0.06, call: 'VK3XYZ' },
      ],
    },
    {
      id: '10m', name: '10m', lo: 28000000, hi: 29700000,
      def: { f: 28400000, mode: 'USB' },
      stations: [
        { f: 28025000, k: 'CW', a: 0.20, call: 'W1AW', wpm: 20 },
        { f: 28074000, k: 'FT8', a: 0.10 },
        { f: 28400000, k: 'USB', a: 0.13, call: 'KB1QSO' },
        { f: 29600000, k: 'FM', a: 0.15, call: 'SIMPLEX' },
        { f: 29620000, k: 'FM', a: 0.09, call: 'REPEATER' },
      ],
    },
    {
      id: '2m', name: '2m', lo: 144000000, hi: 148000000,
      def: { f: 146520000, mode: 'FM' },
      stations: [
        { f: 144390000, k: 'FT8', a: 0.10 },
        { f: 145500000, k: 'FM', a: 0.10, call: 'CQ' },
        { f: 146520000, k: 'FM', a: 0.15, call: 'SIMPLEX' },
        { f: 147060000, k: 'FM', a: 0.12, call: 'W9RPT' },
      ],
    },
    {
      id: 'air', name: 'AIR', lo: 118000000, hi: 136975000,
      def: { f: 121500000, mode: 'AM' }, forceMode: 'AM',
      stations: [
        { f: 121500000, k: 'AMBC', a: 0.30, call: 'KJFK ATIS' },
        { f: 124850000, k: 'AMBC', a: 0.22, call: 'KSFO ATIS' },
        { f: 127000000, k: 'AMBC', a: 0.18, call: 'EGLL ATIS' },
        { f: 134200000, k: 'AMBC', a: 0.16, call: 'VOLMET' },
        { f: 118100000, k: 'AM', a: 0.10, call: 'TOWER' },
        { f: 131800000, k: 'AM', a: 0.08, call: 'TRAFFIC' },
      ],
    },
    {
      id: 'wx', name: 'WX', lo: 162400000, hi: 162550000,
      def: { f: 162550000, mode: 'FM' }, forceMode: 'FM',
      stations: [
        { f: 162400000, k: 'FMWX', a: 0.22, call: 'WX-1' },
        { f: 162425000, k: 'FMWX', a: 0.18, call: 'WX-2' },
        { f: 162450000, k: 'FMWX', a: 0.20, call: 'WX-3' },
        { f: 162475000, k: 'FMWX', a: 0.16, call: 'WX-4' },
        { f: 162500000, k: 'FMWX', a: 0.20, call: 'WX-5' },
        { f: 162525000, k: 'FMWX', a: 0.14, call: 'WX-6' },
        { f: 162550000, k: 'FMWX', a: 0.26, call: 'WX-7' },
      ],
    },
  ];

  // Band plan: the sub-portions of each band the receiver can show, by
  // frequency. Labels are short because they are drawn inside the strip.
  const PLANS = {
    '80m': [
      { lo: 3500000, hi: 3570000, t: 'CW', k: 'cw' },
      { lo: 3570000, hi: 3600000, t: 'DIGI', k: 'digi' },
      { lo: 3600000, hi: 3840000, t: 'PHONE', k: 'phone' },
      { lo: 3840000, hi: 4000000, t: 'AM', k: 'am' },
    ],
    '40m': [
      { lo: 7000000, hi: 7040000, t: 'CW', k: 'cw' },
      { lo: 7040000, hi: 7100000, t: 'DIGI', k: 'digi' },
      { lo: 7100000, hi: 7200000, t: 'PHONE', k: 'phone' },
      { lo: 7200000, hi: 7300000, t: 'AM', k: 'am' },
    ],
    '20m': [
      { lo: 14000000, hi: 14070000, t: 'CW', k: 'cw' },
      { lo: 14070000, hi: 14100000, t: 'DIGI', k: 'digi' },
      { lo: 14100000, hi: 14350000, t: 'PHONE', k: 'phone' },
    ],
    '15m': [
      { lo: 21000000, hi: 21070000, t: 'CW', k: 'cw' },
      { lo: 21070000, hi: 21150000, t: 'DIGI', k: 'digi' },
      { lo: 21150000, hi: 21450000, t: 'PHONE', k: 'phone' },
    ],
    '10m': [
      { lo: 28000000, hi: 28300000, t: 'CW', k: 'cw' },
      { lo: 28300000, hi: 28500000, t: 'DIGI', k: 'digi' },
      { lo: 28500000, hi: 29600000, t: 'PHONE', k: 'phone' },
      { lo: 29600000, hi: 29700000, t: 'FM', k: 'fm' },
    ],
    '2m': [
      { lo: 144000000, hi: 144100000, t: 'CW', k: 'cw' },
      { lo: 144100000, hi: 145500000, t: 'DIGI', k: 'digi' },
      { lo: 145500000, hi: 148000000, t: 'FM', k: 'fm' },
    ],
    'air': [
      { lo: 118000000, hi: 121500000, t: 'ATC', k: 'am' },
      { lo: 121500000, hi: 124000000, t: 'ATIS', k: 'digi' },
      { lo: 124000000, hi: 132000000, t: 'CTA', k: 'am' },
      { lo: 132000000, hi: 136975000, t: 'VOLMET', k: 'phone' },
    ],
    'wx': [
      { lo: 162400000, hi: 162550000, t: 'NOAA', k: 'fm' },
    ],
  };

  // Band plan graphics, one colour per portion kind.
  const PLAN_COLOURS = {
    cw: { bar: 'rgba(255, 180, 84, 0.34)', text: '#ffd59b' },
    digi: { bar: 'rgba(71, 215, 255, 0.32)', text: '#9be9ff' },
    phone: { bar: 'rgba(79, 208, 122, 0.30)', text: '#93e4b0' },
    am: { bar: 'rgba(180, 140, 255, 0.30)', text: '#ceb9ff' },
    fm: { bar: 'rgba(255, 120, 160, 0.30)', text: '#ffa8c2' },
  };

  // The plan to draw right now: the selected band in simulated mode, or
  // whichever band's plan the live dongle is currently sitting in.
  function activePlan() {
    const b = BANDS[S.bandIdx];
    if (S.source !== 'rtl') return PLANS[b.id] || [];
    if (S.fc >= b.lo && S.fc <= b.hi && PLANS[b.id]) return PLANS[b.id];
    for (let i = 0; i < BANDS.length; i++) {
      const spans = PLANS[BANDS[i].id];
      if (!spans) continue;
      for (let j = 0; j < spans.length; j++) {
        if (S.fc >= spans[j].lo && S.fc <= spans[j].hi) return spans;
      }
    }
    return [];
  }

  const MODES = ['LSB', 'USB', 'CW', 'AM', 'FM'];
  const STEPS = [10, 100, 1000, 10000];

  // ---- band activity meter ------------------------------------------------
  //
  // The selected band is cut into ten segments. Signal energy per segment is
  // accumulated from the live panadapter data (spectrum, or the audio strip
  // in AM/FM where the carrier carries no audio) and drawn as a small bar
  // strip under the panadapter, green at the bottom to amber for the busiest.

  const ACT_SEGMENTS = 10;
  let actEnergy = new Float32Array(ACT_SEGMENTS);   // sum of linear power this window
  let actWinCounts = new Int32Array(ACT_SEGMENTS);  // bins seen this window
  let actSmooth = new Float32Array(ACT_SEGMENTS);
  let actBars = [];

  function initActivityBars() {
    const host = $('bandActBars');
    host.innerHTML = '';
    actBars = [];
    for (let i = 0; i < ACT_SEGMENTS; i++) {
      const cell = document.createElement('i');
      const fill = document.createElement('b');
      cell.appendChild(fill);
      host.appendChild(cell);
      actBars.push(fill);
    }
  }

  // Band the activity meter is watching: the selected band in simulated mode,
  // or the band the live dongle's centre frequency sits in.
  function activityBand() {
    if (S.source !== 'rtl') return BANDS[S.bandIdx];
    for (let i = 0; i < BANDS.length; i++) {
      if (S.fc >= BANDS[i].lo && S.fc <= BANDS[i].hi) return BANDS[i];
    }
    return null;
  }

  // Add one frame's spectrum (1024 bins across S.span, centred on S.fc) to
  // the per-segment energy tally.
  function activityAccumulate(spec, band) {
    if (!spec) return;
    const N = spec.length;
    const span = S.span;
    const fcStart = S.fc - span / 2;
    const bandSpan = Math.max(1, band.hi - band.lo);
    const segHz = bandSpan / ACT_SEGMENTS;
    for (let i = 0; i < N; i++) {
      const f = fcStart + (i / N) * span;
      if (f < band.lo || f >= band.hi) continue;
      const seg = Math.min(ACT_SEGMENTS - 1, Math.floor((f - band.lo) / segHz));
      actEnergy[seg] += Math.pow(10, spec[i] / 10);
      actWinCounts[seg]++;
    }
  }

  function activityFlush() {
    const band = activityBand();
    const counts = actWinCounts;
    if (!band) { actEnergy.fill(0); counts.fill(0); return; }

    // one sample per segment: mean linear power per bin, in dB
    const segDb = [];
    let lo = Infinity, hi = -Infinity, seen = 0;
    for (let s = 0; s < ACT_SEGMENTS; s++) {
      const c = counts[s];
      const db = c > 0 ? 10 * Math.log10((actEnergy[s] / c) + 1e-14) : -100;
      segDb.push(db);
      if (c > 0) {
        seen++;
        if (db < lo) lo = db;
        if (db > hi) hi = db;
      }
      actEnergy[s] = 0;
      counts[s] = 0;
    }
    if (!seen) return;

    // map this window's quiet-to-busy range onto 0..1, so the busiest
    // segment fills its bar and the floor stays low
    const range = Math.max(3, hi - lo);
    let max = 0;
    for (let s = 0; s < ACT_SEGMENTS; s++) {
      const norm = Math.max(0, Math.min(1, (segDb[s] - lo) / range));
      actSmooth[s] += (norm - actSmooth[s]) * 0.3;
      if (actSmooth[s] > max) max = actSmooth[s];
    }
    for (let s = 0; s < ACT_SEGMENTS; s++) {
      const fill = actBars[s];
      if (!fill) continue;
      const h = max > 0.02 ? actSmooth[s] / max : 0;
      fill.style.height = (Math.round(h * 100) + '%');
    }
  }

  initActivityBars();

  // ------------------------------------------------------------------ panadapter span
  //
  // The visible width of the scope. Switching it rebuilds the spectrum
  // window, the waterfall, the band plan and activity meter (all derived from
  // S.span), scales the scan step, and re-voices the live dongle.

  const SPANS = [24000, 48000, 96000];
  let spanIdx = 1;

  function applySpan() {
    S.span = SPANS[spanIdx % SPANS.length];
    elZoomBtn.textContent = (S.span / 1000) + 'k';
    if (ctx) liveK = calcK();
    if (S.source === 'rtl' && ws && ws.readyState === 1) sendCmd(0x02, liveK * S.span);
    resize();
    needDraw = true;
  }

  elZoomBtn.addEventListener('click', () => {
    spanIdx = (spanIdx + 1) % SPANS.length;
    applySpan();
  });

  function defaultBw(mode) {
    switch (mode) {
      case 'CW': return 300;
      case 'AM': return 6000;
      case 'FM': return 6000;
      default: return 2400;
    }
  }

  // The mode actually sent to the receiver for the band: the aviation band
  // is AM and the weather channels are FM whatever the controls say.
  function bandMode() {
    const b = BANDS[S.bandIdx];
    if (b.forceMode) return b.forceMode;
    return S.mode;
  }
  function bwRange(mode) {
    switch (mode) {
      case 'CW': return [100, 1000];
      case 'AM': return [3000, 8000];
      case 'FM': return [3000, 8000];
      default: return [1200, 3000];
    }
  }

  // ------------------------------------------------------------------ state

  const S = {
    bandIdx: 1,
    dial: 7185000,
    fc: 7185000,
    mode: 'LSB',
    bw: 2400,
    volume: 0.6,
    squelch: 0,
    stepIdx: 2,
    powered: false,
    span: 48000,
    source: 'sim',
  };
  S.dial = BANDS[S.bandIdx].def.f;
  S.fc = S.dial;

  // ------------------------------------------------------------------ dom

  const $ = (id) => document.getElementById(id);
  const elBands = $('bands');
  const elModes = $('modes');
  const elFreq = $('freqDigits');
  const elBandName = $('bandName');
  const elModeName = $('modeName');
  const elBwName = $('bwName');
  const elMeterFill = $('smeterFill');
  const elMeterText = $('smeterText');
  const elPower = $('power');
  const elOverlay = $('offOverlay');
  const elScope = $('scope');
  const elPan = $('pan');
  const elFall = $('fall');
  const elVol = $('vol');
  const elSql = $('sql');
  const elBw = $('bw');
  const elStepSel = $('stepSel');
  const elEntry = $('entry');
  const elEntryInput = $('entryInput');
  const elSourceBtn = $('sourceBtn');
  const elSrcModal = $('srcModal');
  const elSrcSim = $('srcSim');
  const elSrcRtl = $('srcRtl');
  const elRtlHost = $('rtlHost');
  const elRtlPort = $('rtlPort');
  const elRtlConnect = $('rtlConnect');
  const elRtlStatus = $('rtlStatus');
  const elMemBtn = $('memBtn');
  const elMemModal = $('memModal');
  const elMemName = $('memName');
  const elMemWhat = $('memWhat');
  const elMemList = $('memList');
  const elAudio = $('audio');
  const elNrBtn = $('nrBtn');
  const elNchBtn = $('nchBtn');
  const elNchInfo = $('nchInfo');
  const elCwText = $('cwText');
  const elRecBtn = $('recBtn');
  const elClipsBtn = $('clipsBtn');
  const elPeakBtn = $('peakBtn');
  const elSmHistBtn = $('smHistBtn');
  const elSmHist = $('smHist');
  const elZoomBtn = $('zoomBtn');
  const elClipList = $('clipList');
  const elClipsModal = $('clipsModal');
  const elScanBtn = $('scanBtn');
  const elScanLog = $('scanLog');
  const elScanLogList = $('scanLogList');
  const elScanLogCount = $('scanLogCount');
  const elScanLogClear = $('scanLogClear');
  const elSweepPanel = $('sweepPanel');
  const elSweepChart = $('sweepChart');
  const elSweepInfo = $('sweepInfo');
  const elSweepBtn = $('sweepBtn');
  const elSweepClear = $('sweepClear');
  const elScanDir = $('scanDir');
  const elScanThr = $('scanThr');
  const elScanThrVal = $('scanThrVal');
  const elAtimerBtn = $('atimerBtn');
  const elAtimerModal = $('atimerModal');
  const elAtimerTime = $('atimerTime');
  const elAtimerThr = $('atimerThr');
  const elAtimerInfo = $('atimerInfo');
  const elAlertBtn = $('alertBtn');
  const elAlertThr = $('alertThr');
  const elAlertThrVal = $('alertThrVal');
  const elAlertBanner = $('alertBanner');
  const elAlertText = $('alertText');
  const elFreqBtn = $('freqBtn');
  const elDsgOpen = $('dsgOpen');
  const elDsgModal = $('dsgModal');
  const elDsgGainAuto = $('dsgGainAuto');
  const elDsgGainMan = $('dsgGainMan');
  const elDsgGain = $('dsgGain');
  const elDsgGainVal = $('dsgGainVal');
  const elDsgPpm = $('dsgPpm');
  const elDsgBias = $('dsgBias');
  const elDsgStatus = $('dsgStatus');
  const elEtherBox = $('etherBox');
  const elEthNoise = $('ethNoise');
  const elEthSig = $('ethSig');
  const elEthGain = $('ethGain');
  const elEthNoiseVal = $('ethNoiseVal');
  const elEthSigVal = $('ethSigVal');
  const elEthGainVal = $('ethGainVal');
  const elEthPpm = $('ethPpm');
  const elKnob = $('knob');
  const elKnobPos = $('knobPos');
  const elLogCapBtn = $('logCapBtn');
  const elLogCopy = $('logCopy');
  const elLogClear = $('logClear');
  const elLogList = $('logList');
  const elShareBtn = $('shareBtn');
  const elShareModal = $('shareModal');
  const elShareText = $('shareText');
  const elNightBtn = $('nightBtn');
  const elShotBtn = $('shotBtn');
  const elGalBtn = $('galBtn');
  const elGalModal = $('galModal');
  const elShotList = $('shotList');
  const elRstBtn = $('rstBtn');
  const elRstCopy = $('rstCopy');
  const elRstOut = $('rstOut');
  const elSchedBtn = $('schedBtn');
  const elSchedModal = $('schedModal');
  const elSchedTime = $('schedTime');
  const elSchedDur = $('schedDur');
  const elSchedInfo = $('schedInfo');
  const elHotBtn = $('hotBtn');
  const elHotModal = $('hotModal');
  const elHotInput = $('hotInput');
  const elHotList = $('hotList');
  const elPlayer = $('player');
  const elPlPlay = $('plPlay');
  const elPlSeek = $('plSeek');
  const elPlTime = $('plTime');
  const elPlSpeed = $('plSpeed');
  const elDwPanel = $('dwPanel');
  const elDwA = $('dwA');
  const elDwB = $('dwB');
  const elDwMeta = $('dwMeta');
  const elDwMeter = $('dwMeter');
  const elDwS = $('dwS');
  const elDwClear = $('dwClear');
  const elDwBtn = $('dwBtn');
  const elHelpBtn = $('helpBtn');
  const elHelpModal = $('helpModal');
  const elSetBtn = $('setBtn');
  const elSetModal = $('setModal');
  const elSetFsSm = $('setFsSm');
  const elSetFsMd = $('setFsMd');
  const elSetFsLg = $('setFsLg');
  const elSetAwake = $('setAwake');
  const elSetFlash = $('setFlash');
  const elSetLoCut = $('setLoCut');
  const elSetHiCut = $('setHiCut');
  const elSetOutCal = $('setOutCal');
  const elSetLoCutVal = $('setLoCutVal');
  const elSetHiCutVal = $('setHiCutVal');
  const elSetOutCalVal = $('setOutCalVal');
  const elSetWfMap = $('setWfMap');

  const panCtx = elPan.getContext('2d');
  const audioCtx = elAudio.getContext('2d');
  const fallCtx = elFall.getContext('2d');

  // audio-domain processing state
  const AUDIO_MAX = 3500;   // Hz shown on the audio strip
  S.nr = false;
  S.nch = false;
  S.nchF = 1000;

  // ------------------------------------------------------------------ audio

  let ctx = null;
  let node = null;
  let outHP = null, outLP = null, outGain = null;

  function post(msg) {
    if (node) node.port.postMessage(msg);
  }

  async function powerOn() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) throw new Error('Web Audio is not available in this browser');
        ctx = new AC({ latencyHint: 'interactive' });
        if (!ctx.audioWorklet) throw new Error('AudioWorklet needs iOS 14.5+ / a modern browser');
        await ctx.audioWorklet.addModule('worklet.js');
        node = new AudioWorkletNode(ctx, 'radio-processor', {
          numberOfInputs: 0,
          numberOfOutputs: 1,
          outputChannelCount: [1],
        });
        node.port.onmessage = onFrame;
        // output chain: worklet -> high-pass (low-cut) -> low-pass (high-cut)
        // -> calibration gain -> destination
        outHP = ctx.createBiquadFilter();
        outHP.type = 'highpass';
        outHP.frequency.value = settings.toneLo;
        outHP.Q.value = 0.707;
        outLP = ctx.createBiquadFilter();
        outLP.type = 'lowpass';
        outLP.frequency.value = settings.toneHi;
        outLP.Q.value = 0.707;
        outGain = ctx.createGain();
        outGain.gain.value = settings.outCal;
        node.connect(outHP);
        outHP.connect(outLP);
        outLP.connect(outGain);
        outGain.connect(ctx.destination);
        S.span = SPANS[spanIdx];
        liveK = calcK();
        applySource();
        if (S.source === 'rtl') {
          sendCmd(0x02, liveK * S.span);
          sendCmd(0x01, Math.round(S.fc));
        }
        resize();
      }
      await ctx.resume();
      S.powered = true;
      post({ type: 'power', on: true });
      if (S.source === 'rtl') post({ type: 'flush' });
      syncAll();
      if (typeof dwPushProbe === 'function') dwPushProbe();
      elOverlay.classList.add('hidden');
      elPower.classList.add('on');
      if (typeof applyWakeLock === 'function') applyWakeLock();
    } catch (err) {
      const p = elOverlay.querySelector('p');
      if (p) p.textContent = String(err.message || err);
    }
  }

  async function powerOff() {
    S.powered = false;
    post({ type: 'power', on: false });
    if (ctx) {
      try { await ctx.suspend(); } catch (e) { /* ignore */ }
    }
    elOverlay.classList.remove('hidden');
    elPower.classList.remove('on');
    if (typeof applyWakeLock === 'function') applyWakeLock();
  }

  function syncAll() {
    const b = BANDS[S.bandIdx];
    post({ type: 'stations', list: b.stations });
    post({ type: 'bw', bw: S.bw });
    post({ type: 'mode', mode: bandMode() });
    post({ type: 'fc', fc: S.fc });
    post({ type: 'tune', dial: S.dial });
    post({ type: 'volume', volume: S.volume });
    post({ type: 'squelch', thresh: squelchThresh(), db: squelchDb() });
    post({ type: 'notch', on: S.nch, f: S.nchF });
    post({ type: 'nr', on: S.nr });
    pushEther();
  }

  function squelchThresh() {
    if (S.squelch <= 0) return 0;
    return Math.pow(10, (-75 + 0.7 * S.squelch) / 10);
  }

  // The same setting expressed as dB above the measured band noise, which is
  // what the worklet uses when the source is a live dongle.
  function squelchDb() {
    if (S.squelch <= 0) return -100;
    return 0.7 * S.squelch - 26.1;
  }

  // ------------------------------------------------------------------ source

  let ws = null;
  let liveK = 5;
  let gotHeader = false;

  function calcK() {
    const fs = S.span || 48000;
    return Math.max(4, Math.ceil(240000 / fs));
  }

  function sendCmd(cmd, param) {
    if (!ws || ws.readyState !== 1) return;
    const b = new Uint8Array(5);
    b[0] = cmd;
    b[1] = (param >>> 24) & 255;
    b[2] = (param >>> 16) & 255;
    b[3] = (param >>> 8) & 255;
    b[4] = param & 255;
    ws.send(b);
  }

  function tuneDongle() {
    if (S.source !== 'rtl') return;
    sendCmd(0x01, Math.max(0, Math.round(S.fc)));
    post({ type: 'flush' });
  }

  function applySource() {
    post({ type: 'source', live: S.source === 'rtl', k: liveK });
  }

  function setStatus(text, cls) {
    elRtlStatus.textContent = text;
    elRtlStatus.className = 'src-status' + (cls ? ' ' + cls : '');
  }

  function refreshSourceUI() {
    const live = S.source === 'rtl';
    elSrcSim.classList.toggle('active', !live);
    elSrcRtl.classList.toggle('active', live);
    elSourceBtn.textContent = live ? 'RTL' : 'SIM';
    elSourceBtn.classList.toggle('live', live);
    elRtlConnect.textContent = live ? 'Disconnect' : 'Connect';
    elRtlConnect.classList.toggle('on', live);
    elDsgOpen.classList.toggle('hidden', !live);
    elEtherBox.classList.toggle('hidden', live);
  }

  function connectRtl() {
    const hostRaw = elRtlHost.value.trim();
    const portRaw = elRtlPort.value.trim() || '1234';
    if (!hostRaw) {
      setStatus('Enter the host running rtl_tcp', 'err');
      return;
    }
    try {
      localStorage.setItem('rtlHost', hostRaw);
      localStorage.setItem('rtlPort', portRaw);
    } catch (e) { /* storage may be off */ }

    const scheme = /^wss:\/\//i.test(hostRaw) ? 'wss://'
      : /^ws:\/\//i.test(hostRaw) ? 'ws://'
        : (location.protocol === 'https:' ? 'wss://' : 'ws://');
    const host = hostRaw.replace(/^wss?:\/\//i, '').replace(/\/+$/, '');
    const url = scheme + host + (/:\d+$/.test(host) ? '' : ':' + portRaw);

    if (ws) {
      const old = ws;
      ws = null;
      try { old.close(); } catch (e) { /* ignore */ }
    }

    let sock;
    try {
      sock = new WebSocket(url);
    } catch (err) {
      setStatus('Bad address: ' + url, 'err');
      return;
    }
    ws = sock;
    sock.binaryType = 'arraybuffer';
    gotHeader = false;
    liveK = calcK();
    liveOffsetReady = false;
    let errMsg = '';
    setStatus('Connecting to ' + url + ' …', '');

    sock.onopen = () => {
      if (ws !== sock) return;
      setStatus('Connected — ' + (liveK * S.span) + ' Hz', 'ok');
      sendCmd(0x02, liveK * S.span);   // sample rate
      sendCmd(0x03, 0);                // automatic gain
      applyDongleSettings();            // gain / ppm / bias-T from the sheet
      sendCmd(0x01, Math.max(0, Math.round(S.fc)));  // centre frequency
      S.source = 'rtl';
      refreshSourceUI();
      updateDsgUI();
      applySource();
    };

    sock.onmessage = (ev) => {
      if (ws !== sock || S.source !== 'rtl') return;
      if (typeof ev.data === 'string') return;
      let buf = new Uint8Array(ev.data);
      if (!gotHeader) {
        gotHeader = true;
        if (buf.length >= 12 && buf[0] === 0x52 && buf[1] === 0x54 && buf[2] === 0x4c && buf[3] === 0x30) {
          buf = buf.slice(12);
        }
      }
      if (buf.length & 1) buf = buf.subarray(0, buf.length - 1);
      if (!buf.length) return;
      if (node && S.powered) node.port.postMessage({ type: 'iq', buf }, [buf.buffer]);
    };

    sock.onerror = () => {
      if (ws !== sock) return;
      errMsg = 'Could not open ' + url + ' — check the bridge is running and reachable';
    };

    sock.onclose = () => {
      if (ws !== sock) return;
      ws = null;
      const wasLive = S.source === 'rtl';
      S.source = 'sim';
      refreshSourceUI();
      updateDsgUI();
      if (node) applySource();
      setStatus(errMsg || (wasLive ? 'Disconnected — back to the simulated band'
        : 'Connection closed before rtl_tcp answered'), errMsg ? 'err' : '');
    };
  }

  function disconnectRtl() {
    const old = ws;
    ws = null;
    if (old) {
      try { old.close(); } catch (e) { /* ignore */ }
    }
    S.source = 'sim';
    refreshSourceUI();
    updateDsgUI();
    if (node) applySource();
    setStatus('Using the simulated band', '');
  }

  // ------------------------------------------------------------------ ether controls

  // Simulated-source front end: band noise, station strength and gain before
  // the demodulator. Sliders are 0..100 with 50 as unity.
  const ether = { noise: 1, sig: 1, gain: 1, ppm: 0 };

  function sliderToScale(v) {
    return Math.pow(v / 50, 2);      // 0 -> 0, 50 -> 1x, 100 -> 4x
  }

  function fmtScale(v) {
    return v >= 10 ? v.toFixed(0) + '×' : v.toFixed(1) + '×';
  }

  function pushEther() {
    post({ type: 'ether', noise: ether.noise, sig: ether.sig, gain: ether.gain });
    post({ type: 'crystal', ppm: ether.ppm });
  }

  function updateEtherUI() {
    elEthNoise.value = String(Math.round(50 * Math.sqrt(ether.noise)));
    elEthSig.value = String(Math.round(50 * Math.sqrt(ether.sig)));
    elEthGain.value = String(Math.round(50 * Math.sqrt(ether.gain)));
    elEthNoiseVal.textContent = fmtScale(ether.noise);
    elEthSigVal.textContent = fmtScale(ether.sig);
    elEthGainVal.textContent = fmtScale(ether.gain);
    if (elEthPpm.value !== String(ether.ppm)) elEthPpm.value = String(ether.ppm);
    elEtherBox.classList.toggle('hidden', S.source !== 'sim');
  }

  function onEtherInput() {
    ether.noise = sliderToScale(Number(elEthNoise.value));
    ether.sig = sliderToScale(Number(elEthSig.value));
    ether.gain = sliderToScale(Number(elEthGain.value));
    updateEtherUI();
    pushEther();
  }
  elEthNoise.addEventListener('input', onEtherInput);
  elEthSig.addEventListener('input', onEtherInput);
  elEthGain.addEventListener('input', onEtherInput);

  function setCrystalPpm(v) {
    if (!isFinite(v)) v = 0;
    ether.ppm = Math.max(-50, Math.min(50, Math.round(v)));
    updateEtherUI();
    post({ type: 'crystal', ppm: ether.ppm });
  }
  elEthPpm.addEventListener('change', () => setCrystalPpm(parseFloat(elEthPpm.value)));
  $('ethPpmDown').addEventListener('click', () => setCrystalPpm(ether.ppm - 1));
  $('ethPpmUp').addEventListener('click', () => setCrystalPpm(ether.ppm + 1));

  // ------------------------------------------------------------------ dongle settings

  // Remembered rtl_tcp settings. Gain is in tenths of a dB, ppm an integer,
  // biasT a boolean; they are replayed to the dongle on every connect.
  const DSG_KEY = 'rtlSettings.v1';
  const dongle = { gainAuto: true, gainTenths: 297, ppm: 0, biasT: false };

  function loadDongleSettings() {
    try {
      const raw = localStorage.getItem(DSG_KEY);
      if (!raw) return;
      const o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        if (typeof o.gainAuto === 'boolean') dongle.gainAuto = o.gainAuto;
        if (isFinite(o.gainTenths)) dongle.gainTenths = Math.max(0, Math.min(495, Math.round(o.gainTenths)));
        if (isFinite(o.ppm)) dongle.ppm = Math.max(-999, Math.min(999, Math.round(o.ppm)));
        if (typeof o.biasT === 'boolean') dongle.biasT = o.biasT;
      }
    } catch (e) { /* storage may be off */ }
  }

  function saveDongleSettings() {
    try {
      localStorage.setItem(DSG_KEY, JSON.stringify(dongle));
    } catch (e) { /* ignore */ }
  }

  function updateDsgUI() {
    elDsgGainAuto.classList.toggle('active', dongle.gainAuto);
    elDsgGainMan.classList.toggle('active', !dongle.gainAuto);
    elDsgGain.value = String(dongle.gainTenths);
    elDsgGainVal.textContent = (dongle.gainTenths / 10).toFixed(1);
    elDsgGain.disabled = dongle.gainAuto;
    elDsgGain.closest('.dsg-slider').classList.toggle('dimmed', dongle.gainAuto);
    if (elDsgPpm.value !== String(dongle.ppm)) elDsgPpm.value = String(dongle.ppm);
    elDsgBias.textContent = dongle.biasT ? 'ON' : 'OFF';
    elDsgBias.classList.toggle('on', dongle.biasT);
    elDsgOpen.classList.toggle('hidden', S.source !== 'rtl');
    if (S.source === 'rtl') {
      elDsgStatus.textContent = 'Connected — settings apply to the dongle immediately';
      elDsgStatus.className = 'src-status ok';
    } else {
      elDsgStatus.textContent = 'Not connected';
      elDsgStatus.className = 'src-status';
    }
  }

  // Send every current setting to the dongle (called on connect).
  function applyDongleSettings() {
    sendCmd(0x03, dongle.gainAuto ? 0 : 1);          // gain mode
    if (!dongle.gainAuto) sendCmd(0x04, dongle.gainTenths);  // tuner gain, 0.1 dB units
    sendCmd(0x05, dongle.ppm);                        // frequency correction
    sendCmd(0x0e, dongle.biasT ? 1 : 0);              // bias tee
  }

  elDsgOpen.addEventListener('click', () => {
    updateDsgUI();
    elDsgModal.classList.remove('hidden');
  });
  $('dsgClose').addEventListener('click', () => elDsgModal.classList.add('hidden'));

  elDsgGainAuto.addEventListener('click', () => {
    dongle.gainAuto = true;
    saveDongleSettings();
    updateDsgUI();
    sendCmd(0x03, 0);
  });
  elDsgGainMan.addEventListener('click', () => {
    dongle.gainAuto = false;
    saveDongleSettings();
    updateDsgUI();
    sendCmd(0x03, 1);
    sendCmd(0x04, dongle.gainTenths);
  });
  elDsgGain.addEventListener('input', () => {
    dongle.gainTenths = Number(elDsgGain.value);
    saveDongleSettings();
    updateDsgUI();
    if (!dongle.gainAuto) sendCmd(0x04, dongle.gainTenths);
  });

  function setPpm(v) {
    if (!isFinite(v)) v = 0;
    dongle.ppm = Math.max(-999, Math.min(999, Math.round(v)));
    saveDongleSettings();
    updateDsgUI();
    sendCmd(0x05, dongle.ppm);
  }
  elDsgPpm.addEventListener('change', () => {
    setPpm(parseFloat(elDsgPpm.value));
  });
  $('dsgPpmDown').addEventListener('click', () => setPpm(dongle.ppm - 1));
  $('dsgPpmUp').addEventListener('click', () => setPpm(dongle.ppm + 1));

  elDsgBias.addEventListener('click', () => {
    dongle.biasT = !dongle.biasT;
    saveDongleSettings();
    updateDsgUI();
    sendCmd(0x0e, dongle.biasT ? 1 : 0);
  });

  // ------------------------------------------------------------------ memories

  const MEM_KEY = 'memories.v1';
  let memories = [];

  function formatBw(bw) {
    return bw >= 1000 ? (bw / 1000).toFixed(1) + 'k' : bw + ' Hz';
  }

  function defaultMemName(f, mode) {
    const b = BANDS.find((x) => f >= x.lo && f <= x.hi);
    return [b ? b.name : '', formatMHz(f) + ' MHz', mode].filter(Boolean).join(' ');
  }

  function clampBw(mode, bw) {
    const [lo, hi] = bwRange(mode);
    const v = Math.round(Number(bw) || defaultBw(mode));
    return Math.max(lo, Math.min(hi, v));
  }

  function loadMemories() {
    memories = [];
    try {
      const raw = localStorage.getItem(MEM_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return;
      memories = arr
        .filter((m) => m && typeof m.f === 'number' && isFinite(m.f) && m.f > 0)
        .map((m) => {
          const mode = MODES.indexOf(m.mode) >= 0 ? m.mode : 'USB';
          return {
            name: String(m.name || '').slice(0, 40) || defaultMemName(m.f, mode),
            f: Math.round(m.f),
            mode,
            bw: clampBw(mode, m.bw),
          };
        });
    } catch (e) {
      memories = [];
    }
  }

  function persistMemories() {
    try {
      localStorage.setItem(MEM_KEY, JSON.stringify(memories));
    } catch (e) { /* storage may be off */ }
  }

  function renderMemories() {
    elMemList.innerHTML = '';
    if (!memories.length) {
      const empty = document.createElement('div');
      empty.className = 'mem-empty';
      empty.textContent = 'No memories yet — tune to a signal and save it here.';
      elMemList.appendChild(empty);
      return;
    }
    memories.forEach((m, i) => {
      const row = document.createElement('div');
      row.className = 'mem-row';

      const go = document.createElement('button');
      go.className = 'mem-go';
      const nm = document.createElement('span');
      nm.className = 'mem-name';
      nm.textContent = m.name;
      const sub = document.createElement('span');
      sub.className = 'mem-sub';
      sub.textContent = formatMHz(m.f) + ' MHz · ' + m.mode + ' · ' + formatBw(m.bw);
      go.appendChild(nm);
      go.appendChild(sub);
      go.addEventListener('click', () => {
        recallMemory(i);
        closeMemories();
      });

      const del = document.createElement('button');
      del.className = 'mem-del';
      del.textContent = '✕';
      del.setAttribute('aria-label', 'Delete ' + m.name);
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        memories.splice(i, 1);
        persistMemories();
        renderMemories();
      });

      row.appendChild(go);
      row.appendChild(del);
      elMemList.appendChild(row);
    });
  }

  function recallMemory(i) {
    const m = memories[i];
    if (!m) return;
    const idx = BANDS.findIndex((b) => m.f >= b.lo && m.f <= b.hi);
    if (idx >= 0) S.bandIdx = idx;
    S.mode = (idx >= 0 && BANDS[idx].forceMode) ? BANDS[idx].forceMode : m.mode;
    S.bw = clampBw(S.mode, (idx >= 0 && BANDS[idx].forceMode) ? Math.max(6000, m.bw) : m.bw);
    S.dial = m.f;
    S.fc = m.f;
    syncAll();
    tuneDongle();
    refreshChips();
    syncBwSlider();
    renderReadout();
    needDraw = true;
  }

  function saveCurrentMemory() {
    const typed = elMemName.value.trim();
    const name = (typed || defaultMemName(S.dial, S.mode)).slice(0, 40);
    memories.unshift({ name, f: S.dial, mode: S.mode, bw: S.bw });
    persistMemories();
    elMemName.value = '';
    renderMemories();
    elMemName.blur();
  }

  function openMemories() {
    elMemWhat.textContent = formatHz(S.dial) + ' · ' + S.mode + ' · ' + formatBw(S.bw);
    renderMemories();
    elMemModal.classList.remove('hidden');
  }

  function closeMemories() {
    elMemModal.classList.add('hidden');
    elMemName.blur();
  }

  // ------------------------------------------------------------------ display

  function formatHz(f) {
    return String(Math.round(f)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function formatMHz(f) {
    return (f / 1e6).toFixed(3);
  }

  function renderReadout() {
    elFreq.textContent = formatHz(S.dial);
    const b = BANDS[S.bandIdx];
    // name the plan portion the dial is sitting in, when there is one
    let bandText = b.name;
    const plan = activePlan();
    for (let i = 0; i < plan.length; i++) {
      if (S.dial >= plan[i].lo && S.dial <= plan[i].hi) { bandText = b.name + ' ' + plan[i].t; break; }
    }
    elBandName.textContent = bandText;
    elModeName.textContent = bandMode();
    elBwName.textContent = formatBw(S.bw);
  }

  function buildChips() {
    elBands.innerHTML = '';
    BANDS.forEach((b, i) => {
      const btn = document.createElement('button');
      btn.className = 'chip' + (i === S.bandIdx ? ' active' : '');
      btn.textContent = b.name;
      btn.addEventListener('click', () => selectBand(i));
      elBands.appendChild(btn);
    });

    elModes.innerHTML = '';
    MODES.forEach((m) => {
      const btn = document.createElement('button');
      btn.className = 'chip' + (m === S.mode ? ' active' : '');
      btn.textContent = m;
      btn.dataset.mode = m;
      btn.addEventListener('click', () => selectMode(m));
      elModes.appendChild(btn);
    });
  }

  function refreshChips() {
    Array.from(elBands.children).forEach((c, i) => c.classList.toggle('active', i === S.bandIdx));
    Array.from(elModes.children).forEach((c) => c.classList.toggle('active', c.dataset.mode === S.mode));
  }

  function selectBand(i) {
    const b = BANDS[i];
    S.bandIdx = i;
    S.dial = b.def.f;
    S.fc = b.def.f;
    S.mode = b.forceMode || b.def.mode;
    S.bw = defaultBw(S.mode);
    syncAll();
    tuneDongle();
    refreshChips();
    syncBwSlider();
    renderReadout();
    drawKnob();
    needDraw = true;
  }

  function selectMode(m) {
    S.mode = m;
    S.bw = defaultBw(m);
    post({ type: 'bw', bw: S.bw });
    post({ type: 'mode', mode: bandMode() });
    refreshChips();
    syncBwSlider();
    renderReadout();
  }

  function syncBwSlider() {
    const [lo, hi] = bwRange(bandMode());
    elBw.min = String(lo);
    elBw.max = String(hi);
    elBw.value = String(S.bw);
  }

  function setDial(f) {
    const b = BANDS[S.bandIdx];
    f = Math.round(Math.max(b.lo, Math.min(b.hi, f)));
    S.dial = f;
    if (Math.abs(f - S.fc) > S.span * 0.42) {
      S.fc = f;
      post({ type: 'fc', fc: f });
      if (S.source === 'rtl') tuneDongle();
    }
    post({ type: 'tune', dial: f });
    renderReadout();
    drawKnob();
    needDraw = true;
    if (typeof dwTouched === 'function') dwTouched();
  }

  // the scan step follows the span: a narrow window steps more finely
  function scanStep() {
    return Math.max(1000, Math.round(S.span / 8));
  }

  // ------------------------------------------------------------------ dual watch
  //
  // A second slot (B) keeps its own frequency, mode and filter. Tapping the
  // A or B strip swaps the receiver between them; while tuned on one, the
  // worklet probes the other's strength for the S-meter peek.

  let dwSlotB = null;       // { f, bandIdx, mode, bw } or null = not stored
  let dwSlotA_cache = null;
  let dwActive = 'A';

  function dwCurrentSlot() {
    return { f: S.dial, bandIdx: S.bandIdx, mode: S.mode, bw: S.bw };
  }

  function dwApplySlot(slot) {
    if (!slot) return;
    S.bandIdx = slot.bandIdx;
    S.mode = slot.mode;
    S.bw = slot.bw;
    S.dial = slot.f;
    S.fc = slot.f;
    syncAll();
    tuneDongle();
    refreshChips();
    syncBwSlider();
    renderReadout();
    drawKnob();
    needDraw = true;
  }

  function dwLabel(slot) {
    return slot ? formatMHz(slot.f) + ' ' + slot.mode : 'B — empty';
  }

  // the frequency the viewer is NOT tuned to (the one the peek watches)
  function dwOtherFreq() {
    if (dwActive === 'A') return dwSlotB ? dwSlotB.f : null;
    return (dwSlotA_cache || dwCurrentSlot()).f;
  }

  function updateDWUI() {
    const on = !!dwSlotB;
    elDwPanel.classList.toggle('hidden', !on);
    if (!on) return;
    const aSlot = dwActive === 'A' ? dwCurrentSlot() : dwSlotA_cache;
    elDwA.textContent = 'A ' + dwLabel(aSlot || dwCurrentSlot());
    elDwB.textContent = 'B ' + dwLabel(dwSlotB);
    elDwA.classList.toggle('active', dwActive === 'A');
    elDwB.classList.toggle('active', dwActive === 'B');
    const otherF = dwOtherFreq();
    elDwMeta.textContent = 'peak on ' + formatMHz(otherF);
  }

  function dwPushProbe() {
    if (!dwSlotB) {
      post({ type: 'dw', on: false });
      return;
    }
    const otherF = dwOtherFreq();
    dwLastProbeF = otherF;
    post({ type: 'dw', on: true, f: otherF });
  }

  // store the currently tuned station as the second slot
  function dwStoreB() {
    if (dwSlotB) { dwClearB(); return; }
    dwActive = 'A';
    dwSlotA_cache = null;
    dwSlotB = dwCurrentSlot();
    dwPushProbe();
    updateDWUI();
  }

  function dwClearB() {
    dwSlotB = null;
    dwSlotA_cache = null;
    dwActive = 'A';
    post({ type: 'dw', on: false });
    updateDWUI();
  }

  // swap between A and B with one tap
  function dwSwap(to) {
    if (!dwSlotB) return;
    if (to === dwActive) return;
    const cur = dwCurrentSlot();
    if (dwActive === 'A') {
      dwSlotA_cache = cur;
      dwActive = 'B';
      dwApplySlot(dwSlotB);
    } else {
      dwSlotB = cur;
      dwActive = 'A';
      dwApplySlot(dwSlotA_cache || cur);
    }
    dwPushProbe();
    updateDWUI();
  }

  elDwA.addEventListener('click', () => dwSwap('A'));
  elDwB.addEventListener('click', () => dwSwap('B'));
  elDwClear.addEventListener('click', dwClearB);
  elDwBtn.addEventListener('click', () => {
    if (dwSlotB) dwClearB(); else dwStoreB();
  });

  // ---- help sheet ----

  elHelpBtn.addEventListener('click', () => elHelpModal.classList.remove('hidden'));
  $('helpClose').addEventListener('click', () => elHelpModal.classList.add('hidden'));

  // while dual watch is on, keep the probe pointed at the other slot and
  // refresh the strip's labels whenever the dial is tuned by hand
  let dwLastProbeF = -1;

  function dwTouched() {
    if (!dwSlotB) return;
    const otherF = dwOtherFreq();
    if (otherF !== dwLastProbeF) {
      dwLastProbeF = otherF;
      dwPushProbe();
    }
    updateDWUI();
  }

  // strength peek for the frequency not currently tuned
  function dwShowStrength(s) {
    const frac = s <= 9 ? Math.max(0, s) / 9 * 0.6 : Math.min(1, 0.6 + ((s - 9) / 18) * 0.4);
    elDwMeter.style.width = (frac * 100).toFixed(1) + '%';
    let txt;
    if (s < 0.5) txt = 'S 0';
    else if (s < 9.5) txt = 'S ' + Math.max(1, Math.round(s));
    else txt = 'S9+' + Math.max(0, Math.round((s - 9) * 6));
    elDwS.textContent = txt;
  }

  // ------------------------------------------------------------------ canvases

  let panW = 0, panH = 0, panDpr = 1;
  let audioW = 0, audioH = 0;
  let fallW = 0, fallH = 0, fallImg = null;

  function resize() {
    panDpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = elPan.clientWidth;
    const ph = elPan.clientHeight;
    if (pw && ph) {
      panW = pw;
      panH = ph;
      elPan.width = Math.round(pw * panDpr);
      elPan.height = Math.round(ph * panDpr);
      panCtx.setTransform(panDpr, 0, 0, panDpr, 0, 0);
    }

    const aw = elAudio.clientWidth;
    const ah = elAudio.clientHeight;
    if (aw && ah) {
      audioW = aw;
      audioH = ah;
      elAudio.width = Math.round(aw * panDpr);
      elAudio.height = Math.round(ah * panDpr);
      audioCtx.setTransform(panDpr, 0, 0, panDpr, 0, 0);
    }

    const fw = elFall.clientWidth;
    const fh = elFall.clientHeight;
    if (fw && fh && (fw !== fallW || fh !== fallH)) {
      fallW = fw;
      fallH = fh;
      elFall.width = fw;
      elFall.height = fh;
      fallImg = fallCtx.createImageData(fw, fh);
      const d = fallImg.data;
      for (let i = 3; i < d.length; i += 4) d[i] = 255;
      fallCtx.putImageData(fallImg, 0, 0);
    }
    needDraw = true;
  }

  // waterfall colour map
  const LUT = (() => {
    const stops = [
      [0.00, [0, 0, 4]],
      [0.18, [0, 0, 62]],
      [0.34, [0, 44, 132]],
      [0.50, [0, 132, 190]],
      [0.66, [64, 214, 190]],
      [0.80, [226, 236, 122]],
      [0.90, [255, 172, 52]],
      [1.00, [255, 255, 255]],
    ];
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let a = stops[0], b = stops[stops.length - 1];
      for (let k = 0; k < stops.length - 1; k++) {
        if (t >= stops[k][0] && t <= stops[k + 1][0]) { a = stops[k]; b = stops[k + 1]; break; }
      }
      const f = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      lut[i * 3] = a[1][0] + (b[1][0] - a[1][0]) * f;
      lut[i * 3 + 1] = a[1][1] + (b[1][1] - a[1][1]) * f;
      lut[i * 3 + 2] = a[1][2] + (b[1][2] - a[1][2]) * f;
    }
    return lut;
  })();

  const DB_MIN = -92;
  const DB_MAX = -24;

  let latestSpec = null;
  let smooth = new Float32Array(1024).fill(DB_MIN);
  let meterS = 0;
  let needDraw = true;
  let latestAudio = null;
  let audioSmooth = null;
  const AUDIO_DB_MIN = -72;
  const AUDIO_DB_MAX = -8;

  // Live dongles arrive with an unknown absolute level, so the panadapter is
  // auto-levelled: the band noise (spectrum median) is pinned near the bottom
  // of the colour scale.
  let liveOffset = 0;
  let liveOffsetReady = false;
  const specSortBuf = new Float32Array(1024);

  let cwText = '';

  function pushCwChar(ch) {
    cwText += ch;
    if (cwText.length > 48) cwText = cwText.slice(-48);
    // refreshCwHighlight drops leading spaces and marks wanted calls
    refreshCwHighlight();
  }

  function onFrame(m) {
    if (m.type === 'rec') {
      if (recCapture) {
        recChunks.push(m.buf);
        recSamples += m.buf.length;
      }
      return;
    }
    if (m.type === 'recEnd') {
      finishRecording();
      return;
    }
    if (m.type === 'cw') {
      if (typeof m.ch === 'string' && m.ch.length) {
        pushCwChar(m.ch);
        if (capturing && capCW) capBuf += m.ch;
      }
      return;
    }
    if (m.type === 'audio') {
      latestAudio = m.spec;
      needDraw = true;
      return;
    }
    if (m.type === 'dws') {
      if (dwSlotB) dwShowStrength(m.s);
      return;
    }
    if (m.type === 'probe') {
      sweepProbeResult(m.id, m.s);
      return;
    }
    if (m.type !== 'frame') return;
    if (S.source === 'rtl' && m.spec) {
      const s = m.spec;
      let j = 0;
      for (let i = 2; i < s.length && j < specSortBuf.length; i += 4) specSortBuf[j++] = s[i];
      if (j > 8) {
        const part = specSortBuf.subarray(0, j);
        part.sort();
        const med = part[j >> 1];
        const want = -76 - med;
        if (!liveOffsetReady) {
          liveOffset = want;
          liveOffsetReady = true;
        } else {
          liveOffset += (want - liveOffset) * 0.08;
        }
      }
    }
    latestSpec = m.spec;
    meterS = m.s;
    // band activity meter: accumulate the panadapter data and flush on a
    // short cadence so the bars move smoothly rather than per frame
    if (m.spec && S.powered) {
      const ab = activityBand();
      if (ab) activityAccumulate(m.spec, ab);
      const now = performance.now();
      if (now - actLast >= 250) {
        actLast = now;
        activityFlush();
      }
    }
    if (scanning) scanMeter(m.s);
    if (alertArmed) alertMeter(m.s);
    if (rstMeasuring) rstSample(m.s);
    updateMeter(m.s);
    needDraw = true;
  }

  // ---- S-meter history plot ----
  //
  // A short strip under the S-meter that keeps the last minute of readings
  // (one point per half-second) so steady signals, fades and peaks are
  // visible at a glance. Toggled from the control bar; turning it on starts
  // a fresh plot.

  const SM_HIST_POINTS = 120;      // 60 s at 500 ms per point
  const SM_HIST_MS = 500;
  let smHistOn = false;
  let smHist = new Float32Array(SM_HIST_POINTS);
  let smHistCount = 0;
  let smHistLast = 0;
  const smHistCtx = elSmHist.getContext('2d');

  function smHistClear() {
    smHist.fill(0);
    smHistCount = 0;
    smHistLast = 0;
    drawSmHist();
  }

  function smHistSample(s) {
    if (!smHistOn) return;
    const now = performance.now();
    if (now - smHistLast < SM_HIST_MS) return;
    smHistLast = now;
    // shift left by one and append
    smHist.copyWithin(0, 1);
    smHist[SM_HIST_POINTS - 1] = s;
    if (smHistCount < SM_HIST_POINTS) smHistCount++;
    drawSmHist();
  }

  function drawSmHist() {
    const w = 110, h = 26;
    if (elSmHist.width !== w * 2) { elSmHist.width = w * 2; elSmHist.height = h * 2; smHistCtx.scale(2, 2); }
    const c = smHistCtx;
    c.clearRect(0, 0, w, h);
    c.fillStyle = nightMode ? '#030000' : '#04070b';
    c.fillRect(0, 0, w, h);
    const C = PAL();
    // S9 reference line
    const s9y = h - (9 / 30) * (h - 2) - 1;
    c.strokeStyle = 'rgba(120, 150, 180, 0.35)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, Math.round(s9y) + 0.5);
    c.lineTo(w, Math.round(s9y) + 0.5);
    c.stroke();

    if (smHistCount < 2) return;
    const start = SM_HIST_POINTS - smHistCount;
    c.beginPath();
    for (let i = start; i < SM_HIST_POINTS; i++) {
      const x = ((i - start) / (SM_HIST_POINTS - 1)) * w;
      const v = Math.max(0, Math.min(30, smHist[i]));
      const y = h - 1 - (v / 30) * (h - 2);
      if (i === start) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.strokeStyle = C.curve;
    c.lineWidth = 1.2;
    c.stroke();
  }

  function setSmHist(on) {
    smHistOn = !!on;
    elSmHistBtn.classList.toggle('on', smHistOn);
    elSmHist.classList.toggle('hidden', !smHistOn);
    smHistClear();
  }

  elSmHistBtn.addEventListener('click', () => setSmHist(!smHistOn));

  function updateMeter(s) {
    const frac = s <= 9 ? Math.max(0, s) / 9 * 0.6 : Math.min(1, 0.6 + ((s - 9) / 18) * 0.4);
    elMeterFill.style.width = (frac * 100).toFixed(1) + '%';
    let txt;
    if (s < 0.5) txt = 'S 0';
    else if (s < 9.5) txt = 'S ' + Math.max(1, Math.round(s));
    else txt = 'S9+' + Math.max(0, Math.round((s - 9) * 6));
    elMeterText.textContent = txt;
    smHistSample(s);
  }

  function niceStep(x) {
    const cand = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000];
    for (let i = 0; i < cand.length; i++) if (cand[i] >= x) return cand[i];
    return cand[cand.length - 1];
  }

  function draw() {
    needDraw = false;
    if (!panW || !panH) return;

    const spec = latestSpec;
    const N = smooth.length;
    const specOff = S.source === 'rtl' ? liveOffset : 0;
    if (spec) {
      for (let i = 0; i < N; i++) {
        const v = spec[i] + specOff;
        smooth[i] = v > smooth[i] ? smooth[i] + (v - smooth[i]) * 0.7 : smooth[i] + (v - smooth[i]) * 0.22;
      }
    }

    // ---- panadapter ----
    const C = PAL();
    panCtx.clearRect(0, 0, panW, panH);
    panCtx.fillStyle = C.panBg;
    panCtx.fillRect(0, 0, panW, panH);

    // frequency grid + labels
    const span = S.span;
    const tick = niceStep(span / 5);
    const fcStart = S.fc - span / 2;
    panCtx.font = '9px ui-monospace, monospace';
    panCtx.textAlign = 'center';
    panCtx.textBaseline = 'top';
    const first = Math.ceil(fcStart / tick) * tick;
    for (let f = first; f < fcStart + span; f += tick) {
      const x = ((f - fcStart) / span) * panW;
      panCtx.strokeStyle = C.grid;
      panCtx.beginPath();
      panCtx.moveTo(Math.round(x) + 0.5, 0);
      panCtx.lineTo(Math.round(x) + 0.5, panH);
      panCtx.stroke();
      panCtx.fillStyle = C.gridText;
      panCtx.fillText(formatMHz(f), x, panH - 12);
    }

    // spectrum curve
    if (spec) {
      const grad = panCtx.createLinearGradient(0, 0, 0, panH);
      grad.addColorStop(0, C.curveFill0);
      grad.addColorStop(1, C.curveFill1);

      panCtx.beginPath();
      panCtx.moveTo(0, panH);
      for (let x = 0; x < panW; x++) {
        const i0 = Math.floor((x * N) / panW);
        const i1 = Math.max(i0 + 1, Math.floor(((x + 1) * N) / panW));
        let m = -200;
        for (let i = i0; i < i1 && i < N; i++) if (smooth[i] > m) m = smooth[i];
        const t = Math.max(0, Math.min(1, (m - DB_MIN) / (DB_MAX - DB_MIN)));
        panCtx.lineTo(x, panH - t * (panH - 16));
      }
      panCtx.lineTo(panW, panH);
      panCtx.closePath();
      panCtx.fillStyle = grad;
      panCtx.fill();

      panCtx.beginPath();
      for (let x = 0; x < panW; x++) {
        const i0 = Math.floor((x * N) / panW);
        const i1 = Math.max(i0 + 1, Math.floor(((x + 1) * N) / panW));
        let m = -200;
        for (let i = i0; i < i1 && i < N; i++) if (smooth[i] > m) m = smooth[i];
        const t = Math.max(0, Math.min(1, (m - DB_MIN) / (DB_MAX - DB_MIN)));
        const y = panH - t * (panH - 16);
        if (x === 0) panCtx.moveTo(x, y); else panCtx.lineTo(x, y);
      }
      panCtx.strokeStyle = C.curve;
      panCtx.lineWidth = 1;
      panCtx.stroke();
    }

    // ---- one-minute peak markers ----
    if (spec) peakUpdate(smooth, N, S.fc, S.span);
    drawPeaks(N);

    // ---- band plan strip along the bottom of the panadapter ----
    drawPlan();

    // tuning cursor
    const tuned = S.dial + (S.mode === 'CW' ? 700 : 0);
    const tx = ((tuned - (S.fc - span / 2)) / span) * panW;
    if (tx >= -2 && tx <= panW + 2) {
      panCtx.strokeStyle = C.cursor;
      panCtx.lineWidth = 1;
      panCtx.beginPath();
      panCtx.moveTo(Math.round(tx) + 0.5, 0);
      panCtx.lineTo(Math.round(tx) + 0.5, panH);
      panCtx.stroke();
      panCtx.fillStyle = C.cursor;
      panCtx.beginPath();
      panCtx.moveTo(tx - 4, panH - 14);
      panCtx.lineTo(tx + 4, panH - 14);
      panCtx.lineTo(tx, panH - 7);
      panCtx.closePath();
      panCtx.fill();
    }

    // ---- audio strip ----
    drawAudio();

    // ---- waterfall ----
    if (spec && fallW && fallH && fallImg) {
      const lut = currentLut();
      const d = fallImg.data;
      if (fallH > 1) d.copyWithin(fallW * 4, 0, (fallH - 1) * fallW * 4);
      const scale = 255 / (DB_MAX - DB_MIN);
      for (let x = 0; x < fallW; x++) {
        const i0 = Math.floor((x * N) / fallW);
        const i1 = Math.max(i0 + 1, Math.floor(((x + 1) * N) / fallW));
        let m = -200;
        for (let i = i0; i < i1 && i < N; i++) if (smooth[i] > m) m = smooth[i];
        let v = Math.round((m - DB_MIN) * scale);
        if (v < 0) v = 0; else if (v > 255) v = 255;
        const o = x * 4;
        d[o] = lut[v * 3];
        d[o + 1] = lut[v * 3 + 1];
        d[o + 2] = lut[v * 3 + 2];
        d[o + 3] = 255;
      }
      fallCtx.putImageData(fallImg, 0, 0);
    }
  }

  // ---- night-vision palette ----
  //
  // Night mode is a red-on-black interface for field use after dark. The
  // canvas drawings pick their colours from NIGHT so they match the CSS
  // palette, and the waterfall uses a red-only ramp.

  const NIGHT = {
    panBg: '#030000',
    grid: 'rgba(140, 30, 22, 0.25)',
    gridText: 'rgba(200, 70, 50, 0.6)',
    curve: '#ff5442',
    curveFill0: 'rgba(255, 84, 66, 0.40)',
    curveFill1: 'rgba(255, 84, 66, 0.02)',
    cursor: '#ff5442',
    audioBg: '#030000',
    audioFill0: 'rgba(255, 84, 66, 0.30)',
    audioFill1: 'rgba(255, 84, 66, 0.02)',
    audioLine: 'rgba(255, 110, 90, 0.85)',
    audioNotch: '#ff3a2a',
    audioBand: 'rgba(255, 60, 40, 0.16)',
    planBg: 'rgba(20, 4, 4, 0.72)',
    planRule: 'rgba(120, 30, 22, 0.5)',
    knobArc: '#3a1010',
    knobBody0: '#3a1210',
    knobBody1: '#120404',
    knobEdge: '#3a1010',
    peak: '255, 84, 66',
  };
  const DAY = {
    panBg: '#04070b',
    grid: 'rgba(70, 100, 130, 0.22)',
    gridText: 'rgba(120, 150, 180, 0.65)',
    curve: '#57dcff',
    curveFill0: 'rgba(71, 215, 255, 0.45)',
    curveFill1: 'rgba(71, 215, 255, 0.02)',
    cursor: '#ffb454',
    audioBg: '#04070b',
    audioFill0: 'rgba(120, 210, 235, 0.35)',
    audioFill1: 'rgba(120, 210, 235, 0.02)',
    audioLine: 'rgba(130, 220, 240, 0.85)',
    audioNotch: '#ff5d5d',
    audioBand: 'rgba(255, 93, 93, 0.16)',
    planBg: 'rgba(8, 14, 20, 0.72)',
    planRule: 'rgba(40, 60, 80, 0.5)',
    knobArc: '#16222e',
    knobBody0: '#26343f',
    knobBody1: '#0d141c',
    knobEdge: '#1b2733',
    peak: '255, 180, 84',
  };

  let nightMode = false;
  let LUT_NIGHT = null;

  function nightLut() {
    if (LUT_NIGHT) return LUT_NIGHT;
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      // black -> dark red -> orange-red -> pale red
      const r = Math.round(255 * Math.min(1, t * 1.35));
      const g = Math.round(90 * Math.pow(t, 2.6));
      const b = Math.round(40 * Math.pow(t, 3.2));
      lut[i * 3] = r;
      lut[i * 3 + 1] = g;
      lut[i * 3 + 2] = b;
    }
    LUT_NIGHT = lut;
    return lut;
  }

  const PAL = () => (nightMode ? NIGHT : DAY);

  // ---- waterfall colour maps ----
  //
  // map: 'rainbow' (default), 'grey' (monochrome) or 'amber' (amber on black,
  // high contrast). The night-vision mode keeps its own red ramp unless the
  // user picked a map other than the default; the pick is remembered.

  let LUT_GREY = null;
  let LUT_AMBER = null;
  let waterfallMap = 'rainbow';   // mirrored from settings.wfMap

  function greyLut() {
    if (LUT_GREY) return LUT_GREY;
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const v = Math.round(Math.pow(i / 255, 0.85) * 255);
      lut[i * 3] = v; lut[i * 3 + 1] = v; lut[i * 3 + 2] = v;
    }
    LUT_GREY = lut;
    return lut;
  }

  function amberLut() {
    if (LUT_AMBER) return LUT_AMBER;
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      // black -> deep amber -> bright amber -> pale yellow
      const r = Math.round(255 * Math.min(1, Math.pow(t, 0.75) * 1.15));
      const g = Math.round(180 * Math.pow(t, 1.15));
      const b = Math.round(60 * Math.pow(t, 4.0));
      lut[i * 3] = r; lut[i * 3 + 1] = g; lut[i * 3 + 2] = b;
    }
    LUT_AMBER = lut;
    return lut;
  }

  // the map in force right now
  function currentLut() {
    if (waterfallMap === 'grey') return greyLut();
    if (waterfallMap === 'amber') return amberLut();
    return nightMode ? nightLut() : LUT;
  }

  function waterfallMapLabel() {
    if (waterfallMap === 'grey') return 'GREY';
    if (waterfallMap === 'amber') return 'AMBER';
    return 'RAINBOW';
  }

  // ---- one-minute peak memory ----
  //
  // The window is cut into fixed frequency slices (PEAK_SLICES across the
  // span). Each slice remembers the strongest level seen in it and when, and
  // forgets it after a minute of not being matched.

  const PEAK_SLICES = 128;
  const PEAK_HOLD_MS = 60000;

  let peaksOn = false;
  let peakMem = new Float32Array(PEAK_SLICES);
  let peakT = new Float32Array(PEAK_SLICES);
  let peakFc = 0;
  let peakSpan = 0;

  function peakClear() {
    peakMem.fill(0);
    peakT.fill(0);
  }

  function peakUpdate(buf, N, fc, span) {
    if (!peaksOn) return;
    const now = performance.now();
    if (peakFc !== fc || peakSpan !== span) {
      // the window moved: the slices no longer mean the same frequencies
      peakClear();
      peakFc = fc;
      peakSpan = span;
    }
    for (let s = 0; s < PEAK_SLICES; s++) {
      const i0 = Math.floor((s * N) / PEAK_SLICES);
      const i1 = Math.floor(((s + 1) * N) / PEAK_SLICES);
      let m = 0;
      for (let i = i0; i < i1 && i < N; i++) if (buf[i] > m) m = buf[i];
      const age = now - peakT[s];
      if (m > 0 && (m > peakMem[s] || age > PEAK_HOLD_MS)) {
        peakMem[s] = m;
        peakT[s] = now;
      } else if (peakT[s] && age > PEAK_HOLD_MS) {
        peakMem[s] = 0;
        peakT[s] = 0;
      }
    }
  }

  function drawPeaks(N) {
    if (!peaksOn) return;
    const now = performance.now();
    for (let s = 0; s < PEAK_SLICES; s++) {
      const v = peakMem[s];
      if (!v) continue;
      const age = now - peakT[s];
      if (age > PEAK_HOLD_MS) continue;
      // fade out over the last third of the minute
      const fade = Math.min(1, Math.max(0, (PEAK_HOLD_MS - age) / (PEAK_HOLD_MS * 0.35)));
      const t = Math.max(0, Math.min(1, (v - DB_MIN) / (DB_MAX - DB_MIN)));
      const y = panH - t * (panH - 16);
      const x = ((s + 0.5) / PEAK_SLICES) * panW;
      panCtx.fillStyle = 'rgba(' + PAL().peak + ', ' + (0.55 * fade).toFixed(3) + ')';
      panCtx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  function drawPlan() {
    const plan = activePlan();
    if (!plan.length) return;
    const span = S.span;
    const fcStart = S.fc - span / 2;
    const fcEnd = fcStart + span;

    // faint background so the strip reads as a band-plan band
    const PC = PAL();
    panCtx.fillStyle = PC.planBg;
    panCtx.fillRect(0, panH - 30, panW, 30);
    panCtx.fillStyle = PC.planRule;
    panCtx.fillRect(0, panH - 30, panW, 1);

    panCtx.save();
    panCtx.beginPath();
    panCtx.rect(0, panH - 30, panW, 30);
    panCtx.clip();

    for (let i = 0; i < plan.length; i++) {
      const seg = plan[i];
      if (seg.hi < fcStart || seg.lo > fcEnd) continue;
      const x0 = ((seg.lo - fcStart) / span) * panW;
      const x1 = ((seg.hi - fcStart) / span) * panW;
      const col = PLAN_COLOURS[seg.k] || PLAN_COLOURS.phone;
      const w = x1 - x0;

      panCtx.fillStyle = col.bar;
      panCtx.fillRect(x0, panH - 24, w, 12);
      panCtx.strokeStyle = col.bar;
      panCtx.lineWidth = 1;
      panCtx.strokeRect(Math.round(x0) + 0.5, panH - 24.5, Math.round(w), 12);

      // label only where it fits, centred on the visible part of the segment
      const vx0 = Math.max(0, x0);
      const vx1 = Math.min(panW, x1);
      const cx = (vx0 + vx1) / 2;
      panCtx.font = '9px ui-monospace, monospace';
      panCtx.textAlign = 'center';
      panCtx.textBaseline = 'middle';
      const tw = panCtx.measureText(seg.t).width;
      if (tw + 6 <= vx1 - vx0) {
        panCtx.fillStyle = col.text;
        panCtx.fillText(seg.t, cx, panH - 18);
      }
    }
    panCtx.restore();
  }

  function drawAudio() {
    if (!audioW || !audioH) return;
    const AC = PAL();
    const w = audioW, h = audioH;
    audioCtx.clearRect(0, 0, w, h);
    audioCtx.fillStyle = AC.audioBg;
    audioCtx.fillRect(0, 0, w, h);

    const spec = latestAudio;
    if (spec) {
      if (!audioSmooth || audioSmooth.length !== spec.length) {
        audioSmooth = new Float32Array(spec.length).fill(AUDIO_DB_MIN);
      }
      for (let i = 0; i < spec.length; i++) {
        const v = spec[i];
        audioSmooth[i] = v > audioSmooth[i]
          ? audioSmooth[i] + (v - audioSmooth[i]) * 0.6
          : audioSmooth[i] + (v - audioSmooth[i]) * 0.25;
      }
    }

    // notch band
    if (S.nch) {
      const half = S.nchF / 16;   // ~1/2 of the -3 dB width (Q = 8)
      const x0 = ((S.nchF - half) / AUDIO_MAX) * w;
      const x1 = ((S.nchF + half) / AUDIO_MAX) * w;
      audioCtx.fillStyle = AC.audioBand;
      audioCtx.fillRect(x0, 0, Math.max(2, x1 - x0), h);
    }

    // output tone band: dim what the low-cut and high-cut remove
    if (settings.toneLo > 0 || settings.toneHi < AUDIO_MAX) {
      const lx = (settings.toneLo / AUDIO_MAX) * w;
      const hx = (settings.toneHi / AUDIO_MAX) * w;
      audioCtx.fillStyle = AC.audioBand;
      if (lx > 0) audioCtx.fillRect(0, 0, lx, h);
      if (hx < w) audioCtx.fillRect(hx, 0, w - hx, h);
      audioCtx.strokeStyle = AC.audioNotch;
      audioCtx.lineWidth = 1;
      audioCtx.beginPath();
      audioCtx.moveTo(Math.round(lx) + 0.5, 0); audioCtx.lineTo(Math.round(lx) + 0.5, h);
      audioCtx.moveTo(Math.round(hx) + 0.5, 0); audioCtx.lineTo(Math.round(hx) + 0.5, h);
      audioCtx.stroke();
    }

    // audio spectrum
    if (spec) {
      const hzPerBin = (S.span / 4) / 256;
      const yOf = (db) => {
        const t = Math.max(0, Math.min(1, (db - AUDIO_DB_MIN) / (AUDIO_DB_MAX - AUDIO_DB_MIN)));
        return h - t * (h - 12);
      };
      const grad = audioCtx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, AC.audioFill0);
      grad.addColorStop(1, AC.audioFill1);
      audioCtx.beginPath();
      audioCtx.moveTo(0, h);
      for (let x = 0; x <= w; x++) {
        const f0 = (x / w) * AUDIO_MAX;
        const f1 = ((x + 1) / w) * AUDIO_MAX;
        const i0 = Math.floor(f0 / hzPerBin);
        const i1 = Math.max(i0 + 1, Math.floor(f1 / hzPerBin));
        let m = -200;
        for (let i = i0; i < i1 && i < audioSmooth.length; i++) if (audioSmooth[i] > m) m = audioSmooth[i];
        audioCtx.lineTo(x, yOf(m));
      }
      audioCtx.lineTo(w, h);
      audioCtx.closePath();
      audioCtx.fillStyle = grad;
      audioCtx.fill();

      audioCtx.beginPath();
      for (let x = 0; x <= w; x++) {
        const f0 = (x / w) * AUDIO_MAX;
        const f1 = ((x + 1) / w) * AUDIO_MAX;
        const i0 = Math.floor(f0 / hzPerBin);
        const i1 = Math.max(i0 + 1, Math.floor(f1 / hzPerBin));
        let m = -200;
        for (let i = i0; i < i1 && i < audioSmooth.length; i++) if (audioSmooth[i] > m) m = audioSmooth[i];
        const y = yOf(m);
        if (x === 0) audioCtx.moveTo(x, y); else audioCtx.lineTo(x, y);
      }
      audioCtx.strokeStyle = AC.audioLine;
      audioCtx.lineWidth = 1;
      audioCtx.stroke();
    }

    // notch marker
    if (S.nch) {
      const nx = (S.nchF / AUDIO_MAX) * w;
      audioCtx.strokeStyle = AC.audioNotch;
      audioCtx.lineWidth = 1;
      audioCtx.beginPath();
      audioCtx.moveTo(Math.round(nx) + 0.5, 0);
      audioCtx.lineTo(Math.round(nx) + 0.5, h);
      audioCtx.stroke();
      audioCtx.fillStyle = AC.audioNotch;
      audioCtx.beginPath();
      audioCtx.moveTo(nx - 4, 10);
      audioCtx.lineTo(nx + 4, 10);
      audioCtx.lineTo(nx, 2);
      audioCtx.closePath();
      audioCtx.fill();
    }

    // labels
    audioCtx.font = '9px ui-monospace, monospace';
    audioCtx.textBaseline = 'bottom';
    audioCtx.fillStyle = AC.gridText;
    audioCtx.textAlign = 'left';
    audioCtx.fillText('AUDIO', 4, h - 3);
    audioCtx.textAlign = 'right';
    audioCtx.fillText('3.5k', w - 4, h - 3);
    if (S.nch) {
      audioCtx.textAlign = 'left';
      audioCtx.fillStyle = '#ff8a8a';
      audioCtx.fillText('NCH ' + (S.nchF >= 1000 ? (S.nchF / 1000).toFixed(2) + 'k' : S.nchF + 'Hz'), 4, h - 14);
    }
  }

  function loop() {
    if (needDraw) draw();
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ input

  let drag = null;

  elScope.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, dial: S.dial, moved: false, id: e.pointerId };
    try { elScope.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });

  elScope.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) drag.moved = true;
    if (drag.moved) {
      const hzPerPx = S.span / Math.max(1, elPan.clientWidth);
      setDial(drag.dial - dx * hzPerPx);
    }
  });

  function endDrag(e) {
    if (!drag) return;
    if (!drag.moved && e.type === 'pointerup') {
      const r = elPan.getBoundingClientRect();
      const px = e.clientX - r.left;
      const f = S.fc + (px / r.width - 0.5) * S.span;
      setDial(f);
    }
    drag = null;
  }
  elScope.addEventListener('pointerup', endDrag);
  elScope.addEventListener('pointercancel', endDrag);

  elPower.addEventListener('click', () => {
    if (S.powered) powerOff(); else powerOn();
  });
  $('bigPower').addEventListener('click', powerOn);

  elStepSel.addEventListener('click', () => {
    S.stepIdx = (S.stepIdx + 1) % STEPS.length;
    elStepSel.textContent = STEPS[S.stepIdx] >= 1000 ? STEPS[S.stepIdx] / 1000 + 'k' : String(STEPS[S.stepIdx]);
  });
  $('stepUp').addEventListener('click', () => setDial(S.dial + STEPS[S.stepIdx]));
  $('stepDown').addEventListener('click', () => setDial(S.dial - STEPS[S.stepIdx]));

  elVol.addEventListener('input', () => {
    S.volume = Number(elVol.value) / 100;
    post({ type: 'volume', volume: S.volume });
  });
  elSql.addEventListener('input', () => {
    S.squelch = Number(elSql.value);
    post({ type: 'squelch', thresh: squelchThresh(), db: squelchDb() });
  });
  elBw.addEventListener('input', () => {
    S.bw = Number(elBw.value);
    post({ type: 'bw', bw: S.bw });
    renderReadout();
  });

  // ---- tuning knob ----

  const knobCtx = elKnob.getContext('2d');
  const KNOB_SIZE = 96;
  const knobDpr = Math.min(window.devicePixelRatio || 1, 2);
  elKnob.width = KNOB_SIZE * knobDpr;
  elKnob.height = KNOB_SIZE * knobDpr;
  knobCtx.scale(knobDpr, knobDpr);

  let knobDragging = false;
  let knobLastAngle = 0;
  let knobLastY = 0;
  let knobLastVel = 0;      // Hz per ms, for the inertia after release
  let knobMoveTime = 0;
  let knobRaf = 0;

  function knobAngle() {
    const b = BANDS[S.bandIdx];
    const span = Math.max(1, b.hi - b.lo);
    const frac = Math.max(0, Math.min(1, (S.dial - b.lo) / span));
    return frac * 270;       // degrees, 0 = band low end
  }

  function drawKnob() {
    const c = knobCtx;
    const cx = 48, cy = 48, r = 40;
    c.clearRect(0, 0, KNOB_SIZE, KNOB_SIZE);

    // scale arc over the 270° travel
    const a0 = (135) * Math.PI / 180;          // 135° -> 405° sweep, gap at bottom
    const a1 = a0 + 270 * Math.PI / 180;
    const KC = PAL();
    c.lineWidth = 3;
    c.strokeStyle = KC.knobArc;
    c.beginPath();
    c.arc(cx, cy, r, a0, a1);
    c.stroke();

    // tick marks
    for (let i = 0; i <= 27; i++) {
      const a = a0 + (i / 27) * (270 * Math.PI / 180);
      const rr = r + 3;
      c.strokeStyle = i % 9 === 0 ? 'rgba(255,180,84,0.55)' : 'rgba(97,117,138,0.5)';
      c.lineWidth = i % 9 === 0 ? 2 : 1;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      c.lineTo(cx + Math.cos(a) * (rr + (i % 9 === 0 ? 4 : 2)), cy + Math.sin(a) * (rr + (i % 9 === 0 ? 4 : 2)));
      c.stroke();
    }

    // knob body
    const g = c.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, r);
    g.addColorStop(0, KC.knobBody0);
    g.addColorStop(1, KC.knobBody1);
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, r - 2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = KC.knobEdge;
    c.lineWidth = 1.5;
    c.stroke();

    // pointer mark
    const pa = (a0 + (knobAngle() / 270) * (270 * Math.PI / 180));
    c.strokeStyle = KC.cursor;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx + Math.cos(pa) * (r - 16), cy + Math.sin(pa) * (r - 16));
    c.lineTo(cx + Math.cos(pa) * (r - 6), cy + Math.sin(pa) * (r - 6));
    c.stroke();
    c.fillStyle = KC.cursor;
    c.beginPath();
    c.arc(cx, cy, 4, 0, Math.PI * 2);
    c.fill();

    // readout of position within the band
    const b = BANDS[S.bandIdx];
    const mid = (b.lo + b.hi) / 2;
    const off = S.dial - mid;
    elKnobPos.textContent = Math.abs(off) < 1000
      ? 'band centre'
      : (off > 0 ? '+' : '−') + formatBw(Math.abs(off)) + ' from centre';
  }

  function knobAngleOf(e) {
    const r = elKnob.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    return { a: Math.atan2(dy, dx), d: Math.sqrt(dx * dx + dy * dy) };
  }

  function knobApply(deltaHz, now) {
    if (!deltaHz) return;
    const before = S.dial;
    setDial(S.dial + deltaHz);
    const moved = S.dial - before;
    if (now) {
      const dt = Math.max(1, now - knobMoveTime);
      knobLastVel = moved / dt;
      knobMoveTime = now;
    }
  }

  function knobInertia() {
    knobRaf = 0;
    if (knobDragging) return;
    if (Math.abs(knobLastVel) < 0.05) { knobLastVel = 0; return; }
    const now = performance.now();
    const dt = Math.min(32, now - knobMoveTime);
    knobMoveTime = now;
    knobLastVel *= Math.pow(0.9, dt / 16);   // decays quickly
    const before = S.dial;
    setDial(S.dial + knobLastVel * dt);
    if (S.dial === before && Math.abs(knobLastVel) < 0.5) { knobLastVel = 0; return; }
    knobRaf = requestAnimationFrame(knobInertia);
  }

  elKnob.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    knobDragging = true;
    knobLastVel = 0;
    if (knobRaf) cancelAnimationFrame(knobRaf);
    knobRaf = 0;
    try { elKnob.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const p = knobAngleOf(e);
    knobLastAngle = p.a;
    knobLastY = e.clientY;
    knobMoveTime = performance.now();
  });

  elKnob.addEventListener('pointermove', (e) => {
    if (!knobDragging) return;
    const now = performance.now();
    const r = elKnob.getBoundingClientRect();
    const px = e.clientX - (r.left + r.width / 2);
    const py = e.clientY - (r.top + r.height / 2);
    const dist = Math.sqrt(px * px + py * py);
    const centre = r.width * 0.28;

    // Hz per degree of rotation, scaled up the further the touch is from
    // the knob's centre
    const hzPerDeg = STEPS[S.stepIdx] * 0.5;
    const rate = 1 + Math.min(4, Math.max(0, (dist - centre) / (r.width * 0.22)));

    let delta = 0;
    if (dist >= centre) {
      // circular drag: rotation about the knob centre drives the dial
      const a = Math.atan2(py, px);
      let da = a - knobLastAngle;
      if (da > Math.PI) da -= Math.PI * 2;
      else if (da < -Math.PI) da += Math.PI * 2;
      knobLastAngle = a;
      delta = (da * 180 / Math.PI) * hzPerDeg * rate;
      knobLastY = e.clientY;
    } else {
      // near the centre a circle is too small to read, so use vertical drag
      const dy = knobLastY - e.clientY;
      knobLastY = e.clientY;
      delta = dy * hzPerDeg * rate * 1.2;
      knobLastAngle = Math.atan2(py, px);
    }
    knobApply(delta, now);
  });

  function knobRelease(e) {
    if (!knobDragging) return;
    knobDragging = false;
    // if the finger rested before lifting, don't keep spinning
    if (performance.now() - knobMoveTime > 120) knobLastVel = 0;
    if (!knobRaf && knobLastVel) knobRaf = requestAnimationFrame(knobInertia);
  }
  elKnob.addEventListener('pointerup', knobRelease);
  elKnob.addEventListener('pointercancel', knobRelease);

  // ---- call log ----

  const LOG_SECS = 6;          // capture length
  const MAX_LOG = 100;

  let logEntries = [];
  let capturing = false;
  let capCW = false;           // this capture is gathering the CW decoder
  let capBuf = '';             // text gathered during the capture
  let capLeft = 0;
  let capTimer = 0;
  let capMeta = null;
  let recog = null;
  let recogStop = null;

  function utcStamp(d) {
    const t = new Date(d);
    const p = (n) => String(n).padStart(2, '0');
    return p(t.getUTCHours()) + ':' + p(t.getUTCMinutes()) + ':' + p(t.getUTCSeconds()) + 'Z';
  }

  function dateStamp(d) {
    const t = new Date(d);
    const p = (n) => String(n).padStart(2, '0');
    return t.getUTCFullYear() + '-' + p(t.getUTCMonth() + 1) + '-' + p(t.getUTCDate());
  }

  function logLine(entry) {
    return dateStamp(entry.t) + ' ' + utcStamp(entry.t) + ' ' + entry.band + ' ' +
      formatMHz(entry.f) + ' ' + entry.mode + '  ' + entry.text;
  }

  function renderLog() {
    elLogList.innerHTML = '';
    if (!logEntries.length) {
      const empty = document.createElement('div');
      empty.className = 'log-empty';
      empty.textContent = 'No entries yet — tap CAPTURE while a signal is in.';
      elLogList.appendChild(empty);
      return;
    }
    logEntries.forEach((entry) => {
      const row = document.createElement('div');
      row.className = 'log-row';
      const meta = document.createElement('span');
      meta.className = 'log-meta';
      meta.textContent = utcStamp(entry.t) + ' · ' + entry.band + ' · ' +
        formatMHz(entry.f) + ' MHz · ' + entry.mode;
      const text = document.createElement('span');
      text.className = 'log-text';
      text.textContent = entry.text;
      row.appendChild(meta);
      row.appendChild(text);
      elLogList.appendChild(row);
    });
  }

  function addLogEntry(entry) {
    logEntries.unshift(entry);
    if (logEntries.length > MAX_LOG) logEntries.length = MAX_LOG;
    renderLog();
  }

  function capUpdate() {
    elLogCapBtn.textContent = '■ ' + Math.max(0, Math.ceil(capLeft / 1000)) + 's';
    elLogCapBtn.classList.add('busy');
  }

  function finishCapture() {
    if (!capturing) return;
    capturing = false;
    clearInterval(capTimer);
    capTimer = 0;
    if (recog && recogStop) {
      try { recogStop(); } catch (e) { /* ignore */ }
    }
    // give the recognizer a moment to flush its final result
    setTimeout(() => flushCapture(0), 400);
  }

  // Turn whatever was gathered into a log entry (or say nothing was heard)
  function flushCapture(extra) {
    const text = (capBuf + (extra || '')).replace(/\s+/g, ' ').trim();
    const meta = capMeta;
    const captured = capCW;
    capBuf = '';
    capMeta = null;
    recog = null;
    recogStop = null;
    capCW = false;
    elLogCapBtn.textContent = 'CAPTURE';
    elLogCapBtn.classList.remove('busy');
    if (!meta) return;
    if (!text) {
      addLogEntry({
        t: Date.now(), f: meta.f, band: meta.band, mode: meta.mode,
        text: captured && S.mode === 'CW' ? '(no CW decoded)' : '(nothing heard)',
      });
    } else {
      addLogEntry({ t: Date.now(), f: meta.f, band: meta.band, mode: meta.mode, text });
    }
  }

  // Speech: the browser's speech recognizer listens to the demodulated audio
  // through a cloned audio stream, where the browser supports it.
  async function startSpeechCapture() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.continuous = true;
    r.interimResults = false;
    r.lang = 'en-US';
    r.onresult = (ev) => {
      let s = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) s += ' ' + ev.results[i][0].transcript;
      }
      if (s.trim()) capBuf = (capBuf + ' ' + s.trim()).replace(/\s+/g, ' ').trim();
    };
    r.onerror = () => { /* no transcription available: capture still logs the spot */ };
    recog = r;
    recogStop = () => { try { r.stop(); } catch (e) { /* ignore */ } };
    try { r.start(); } catch (e) {
      recog = null;
      recogStop = null;
    }
  }

  async function startCapture() {
    if (capturing) {
      finishCapture();
      return;
    }
    if (!S.powered) await powerOn();
    capBuf = '';
    capCW = false;
    capMeta = { f: S.dial, band: BANDS[S.bandIdx].name, mode: S.mode };
    capturing = true;
    capLeft = LOG_SECS * 1000;
    capUpdate();
    if (S.mode === 'CW') capCW = true;      // the decoder's output is gathered
    else await startSpeechCapture();
    clearInterval(capTimer);
    capTimer = setInterval(() => {
      capLeft -= 250;
      if (capLeft <= 0) finishCapture();
      else capUpdate();
    }, 250);
  }

  elLogCapBtn.addEventListener('click', () => { startCapture(); });

  elLogCopy.addEventListener('click', async () => {
    if (!logEntries.length) return;
    const text = logEntries.map(logLine).join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      elLogCopy.textContent = 'COPIED';
      setTimeout(() => { elLogCopy.textContent = 'COPY'; }, 1200);
    } catch (e) {
      elLogCopy.textContent = 'FAILED';
      setTimeout(() => { elLogCopy.textContent = 'COPY'; }, 1200);
    }
  });

  elLogClear.addEventListener('click', () => {
    logEntries = [];
    renderLog();
  });

  // ---- scan ----

  const SCAN_DWELL = 220;        // ms before stepping on
  const SCAN_HOLD = 700;         // ms a signal must stay above threshold

  let scanning = false;
  let scanDir = 1;
  let scanThr = 8;
  let scanGoodSince = 0;
  let scanPeak = 0;
  let scanNextStep = 0;
  let scanTimer = 0;
  let scanLog = [];       // { f, mode, when, s }

  function scanSLabel(s) {
    if (s < 9.5) return 'S' + Math.max(1, Math.round(s));
    return 'S9+' + Math.max(0, Math.round((s - 9) * 6));
  }

  function renderScanLog() {
    elScanLog.classList.toggle('hidden', !scanLog.length);
    elScanLogCount.textContent = scanLog.length + ' found';
    if (!scanLog.length) { elScanLogList.innerHTML = ''; return; }
    elScanLogList.innerHTML = '';
    scanLog.forEach((e, i) => {
      const row = document.createElement('button');
      row.className = 'scan-log-row';
      const tt = new Date(e.when);
      const p = (n) => String(n).padStart(2, '0');
      const clock = p(tt.getHours()) + ':' + p(tt.getMinutes()) + ':' + p(tt.getSeconds());
      const f = document.createElement('span');
      f.className = 'scan-log-f';
      f.textContent = formatHz(e.f);
      const m = document.createElement('span');
      m.className = 'scan-log-m';
      m.textContent = e.mode + ' · ' + clock;
      const sl = document.createElement('span');
      sl.className = 'scan-log-s';
      sl.textContent = scanSLabel(e.s);
      row.appendChild(f); row.appendChild(m); row.appendChild(sl);
      row.addEventListener('click', () => scanLogJump(i));
      elScanLogList.appendChild(row);
    });
  }

  function scanLogAdd(f, mode, when, s) {
    scanLog.unshift({ f, mode, when, s: s || 0 });
    if (scanLog.length > 40) scanLog.length = 40;
    renderScanLog();
  }

  // Tap an entry: retune to the frequency it was found on.
  function scanLogJump(i) {
    const e = scanLog[i];
    if (!e) return;
    const idx = BANDS.findIndex((b) => e.f >= b.lo && e.f <= b.hi);
    if (idx >= 0) {
      S.bandIdx = idx;
      S.fc = e.f;
      S.dial = e.f;
      S.mode = BANDS[idx].forceMode || e.mode;
      S.bw = clampBw(S.mode, S.bw);
      syncAll();
      tuneDongle();
      refreshChips();
      syncBwSlider();
      renderReadout();
      drawKnob();
      needDraw = true;
    } else {
      setDial(e.f);
    }
  }

  elScanLogClear.addEventListener('click', () => {
    scanLog = [];
    renderScanLog();
  });

  // ---- band sweep chart ----
  //
  // Steps the selected band in the scanner's step, measures the strength at
  // each step with the worklet probe (without moving the dial), and draws the
  // result as a bar chart. Tap a bar to tune there.

  let sweepData = [];       // { f, s }
  let sweeping = false;
  let sweepBandIdx = -1;
  let sweepPending = null;
  let sweepTimer = 0;

  function sweepChartCtx() {
    const c = elSweepChart.getContext('2d');
    return c;
  }

  function drawSweep() {
    const w = elSweepChart.clientWidth || 300;
    const h = 64;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (elSweepChart.width !== Math.round(w * dpr) || elSweepChart.height !== Math.round(h * dpr)) {
      elSweepChart.width = Math.round(w * dpr);
      elSweepChart.height = Math.round(h * dpr);
    }
    const c = sweepChartCtx();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#04070b';
    c.fillRect(0, 0, w, h);
    if (!sweepData.length) return;
    const n = sweepData.length;
    const bw = w / n;
    let max = 1;
    for (let i = 0; i < n; i++) if (sweepData[i].s > max) max = sweepData[i].s;
    for (let i = 0; i < n; i++) {
      const v = Math.max(0, Math.min(1, sweepData[i].s / Math.max(9, max)));
      const bh = Math.max(1, v * (h - 4));
      // green at the bottom, amber for the stronger bars
      c.fillStyle = sweepData[i].s >= 7 ? '#ffb454' : '#4fd07a';
      c.fillRect(i * bw + 0.5, h - bh, Math.max(1, bw - 1), bh);
    }
  }

  function sweepStart() {
    if (sweeping) { sweepStop(false); return; }
    if (!S.powered) { powerOn().then(() => sweepStart()); return; }
    const b = BANDS[S.bandIdx];
    const step = Math.max(1000, Math.round((b.hi - b.lo) / 96));
    sweepBandIdx = S.bandIdx;
    sweepData = [];
    for (let f = b.lo; f < b.hi; f += step) sweepData.push({ f, s: 0 });
    sweeping = true;
    sweepIdx = 0;
    elSweepPanel.classList.remove('hidden');
    elSweepBtn.classList.add('on');
    elSweepInfo.textContent = 'sweeping…';
    drawSweep();
    sweepStep();
  }

  // ask the worklet for the next step's strength
  function sweepStep() {
    if (!sweeping) return;
    if (sweepIdx >= sweepData.length) { sweepStop(true); return; }
    const d = sweepData[sweepIdx];
    sweepPending = { id: (sweepIdx + 1) + Math.random() * 1e6, f: d.f, i: sweepIdx };
    post({ type: 'probe', f: d.f, id: sweepPending.id });
    clearTimeout(sweepTimer);
    sweepTimer = setTimeout(() => {
      // the probe did not answer in time: skip this step
      if (sweeping && sweepPending && sweepPending.i === sweepIdx) {
        sweepPending = null;
        sweepIdx++;
        drawSweep();
        sweepStep();
      }
    }, 60);
  }

  function sweepProbeResult(id, s) {
    if (!sweeping || !sweepPending) return;
    if (sweepPending.i !== sweepIdx) return;       // a stale answer
    sweepData[sweepIdx].s = s;
    sweepPending = null;
    clearTimeout(sweepTimer);
    sweepIdx++;
    drawSweep();
    if (sweeping) sweepStep();
  }

  let sweepIdx = 0;

  function sweepStop(done) {
    sweeping = false;
    sweepPending = null;
    clearTimeout(sweepTimer);
    sweepTimer = 0;
    elSweepBtn.classList.remove('on');
    if (done) {
      let best = 0;
      for (let i = 0; i < sweepData.length; i++) if (sweepData[i].s > (sweepData[best] ? sweepData[best].s : 0)) best = i;
      const b = BANDS[sweepBandIdx] || BANDS[S.bandIdx];
      elSweepInfo.textContent = b.name + ' · peak ' + sweepData[best].s.toFixed(0) + ' at ' + formatMHz(sweepData[best].f);
    } else {
      elSweepInfo.textContent = 'stopped';
    }
    drawSweep();
  }

  elSweepBtn.addEventListener('click', sweepStart);
  elSweepClear.addEventListener('click', () => {
    if (sweeping) sweepStop(false);
    elSweepPanel.classList.add('hidden');
  });
  elSweepChart.addEventListener('pointerdown', (e) => {
    if (!sweepData.length) return;
    const r = elSweepChart.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
    const i = Math.max(0, Math.min(sweepData.length - 1, Math.floor((x / r.width) * sweepData.length)));
    const f = sweepData[i].f;
    const idx = BANDS.findIndex((b) => f >= b.lo && f <= b.hi);
    if (idx >= 0) {
      S.bandIdx = idx;
      S.fc = f;
      S.dial = f;
      const b = BANDS[idx];
      S.mode = b.forceMode || S.mode;
      S.bw = clampBw(S.mode, S.bw);
      syncAll();
      tuneDongle();
      refreshChips();
      syncBwSlider();
      renderReadout();
      drawKnob();
      needDraw = true;
    } else {
      setDial(f);
    }
  });

  function updateScanUI() {
    elScanBtn.classList.toggle('on', scanning);
    elScanBtn.textContent = scanning ? '■ SCAN' : 'SCAN';
    elScanDir.textContent = scanDir > 0 ? '↑ UP' : '↓ DN';
    elScanThrVal.textContent = 'S' + scanThr;
  }

  function startScan() {
    if (scanning) return;
    if (alertArmed) disarmAlert();
    scanning = true;
    scanGoodSince = 0;
    scanNextStep = 0;
    clearInterval(scanTimer);
    scanTimer = setInterval(scanTick, 60);
    updateScanUI();
  }

  function stopScan() {
    if (!scanning) return;
    scanning = false;
    if (scanTimer) {
      clearInterval(scanTimer);
      scanTimer = 0;
    }
    scanGoodSince = 0;
    updateScanUI();
  }

  // Called on each S-meter frame while scanning.
  function scanMeter(s) {
    const now = Date.now();
    if (s >= scanThr) {
      if (!scanGoodSince) { scanGoodSince = now; scanPeak = s; }
      else {
        if (s > scanPeak) scanPeak = s;
        if (now - scanGoodSince >= SCAN_HOLD) {
          // the signal has stayed up long enough: park here and log it
          scanLogAdd(S.dial, S.mode, now, scanPeak);
          stopScan();
        }
      }
    } else {
      scanGoodSince = 0;
    }
  }

  function scanTick() {
    if (!scanning) return;
    if (!S.powered) {
      stopScan();
      return;
    }
    const now = Date.now();
    if (now < scanNextStep) return;
    const b = BANDS[S.bandIdx];
    let next = S.dial + scanDir * scanStep();
    if (next > b.hi) next = b.lo;
    else if (next < b.lo) next = b.hi;
    setDial(next);
    scanGoodSince = 0;
    scanNextStep = now + SCAN_DWELL;
  }

  elScanBtn.addEventListener('click', () => {
    if (scanning) stopScan();
    else startScan();
  });
  elScanDir.addEventListener('click', () => {
    scanDir = -scanDir;
    updateScanUI();
  });
  elScanThr.addEventListener('input', () => {
    scanThr = Number(elScanThr.value);
    updateScanUI();
  });

  // ---- alert timer ----
  //
  // One-shot: at the chosen time the activity alert arms on the tuned
  // frequency with the chosen threshold and a banner confirms it.

  const ATIMER_KEY = 'alertTimer.v1';
  let atimer = null;       // { at: ms, thr: S value }
  let atimerTimer = 0;
  let atimerFiring = false;

  function atimerClock(ms) {
    const t = new Date(ms);
    const p = (n) => String(n).padStart(2, '0');
    return p(t.getHours()) + ':' + p(t.getMinutes());
  }

  function atimerCountdown(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return h + 'h ' + String(m).padStart(2, '0') + 'm';
    if (m > 0) return m + 'm ' + String(sec).padStart(2, '0') + 's';
    return sec + 's';
  }

  function saveAtimer() {
    try {
      if (atimer) localStorage.setItem(ATIMER_KEY, JSON.stringify(atimer));
      else localStorage.removeItem(ATIMER_KEY);
    } catch (e) { /* ignore */ }
  }

  function loadAtimer() {
    try {
      const raw = localStorage.getItem(ATIMER_KEY);
      if (!raw) return;
      const o = JSON.parse(raw);
      if (o && isFinite(o.at) && o.at > Date.now() && isFinite(o.thr)) {
        atimer = { at: o.at, thr: Math.max(1, Math.min(30, Math.round(o.thr))) };
      }
    } catch (e) {
      atimer = null;
    }
  }

  function updateAtimerUI() {
    if (!atimer) {
      elAtimerBtn.textContent = 'TIMER';
      elAtimerBtn.classList.remove('timer');
      return;
    }
    const left = atimer.at - Date.now();
    elAtimerBtn.textContent = '⏰ ' + atimerCountdown(left);
    elAtimerBtn.classList.add('timer');
  }

  function atimerTick() {
    if (!atimer) return;
    updateAtimerUI();
    const now = Date.now();
    if (now >= atimer.at && !atimerFiring) {
      atimerFiring = true;
      const job = atimer;
      atimer = null;
      saveAtimer();
      updateAtimerUI();
      // arm the activity alert with the saved threshold on the tuned frequency
      alertThr = job.thr;
      elAlertThr.value = String(alertThr);
      updateAlertUI();
      if (scanning) stopScan();
      if (!S.powered) powerOn().then(armNow).catch(() => { atimerFiring = false; });
      else armNow();
      function armNow() {
        armAlert();
        atimerFiring = false;
        // confirmation banner
        elAlertText.textContent = 'Alert armed on ' + formatHz(S.dial) + ' MHz · S' + alertThr + ' (timer ' + atimerClock(job.at) + ')';
        elAlertBanner.classList.remove('hidden');
      }
    }
  }

  function armAtimer() {
    const parts = String(elAtimerTime.value || '').split(':');
    const hh = parseInt(parts[0], 10);
    const mm = parseInt(parts[1], 10);
    let thr = parseFloat(elAtimerThr.value);
    if (!isFinite(hh) || !isFinite(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
      elAtimerInfo.textContent = 'Give a time like 06:30';
      elAtimerInfo.className = 'src-status err';
      return;
    }
    if (!isFinite(thr)) thr = alertThr;
    thr = Math.max(1, Math.min(30, Math.round(thr)));
    elAtimerThr.value = String(thr);
    const now = new Date();
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    if (at.getTime() <= Date.now() + 1000) at.setDate(at.getDate() + 1);   // next occurrence
    atimer = { at: at.getTime(), thr };
    saveAtimer();
    updateAtimerUI();
    elAtimerInfo.textContent = 'Arms the alert at ' + atimerClock(atimer.at) + ' with threshold S' + thr +
      ', in ' + atimerCountdown(atimer.at - Date.now());
    elAtimerInfo.className = 'src-status ok';
    if (!atimerTimer) atimerTimer = setInterval(atimerTick, 500);
  }

  function cancelAtimer() {
    atimer = null;
    atimerFiring = false;
    saveAtimer();
    if (atimerTimer) {
      clearInterval(atimerTimer);
      atimerTimer = 0;
    }
    updateAtimerUI();
    elAtimerInfo.textContent = 'No alert timer set.';
    elAtimerInfo.className = 'src-status';
  }

  elAtimerBtn.addEventListener('click', () => {
    updateAtimerUI();
    elAtimerModal.classList.remove('hidden');
  });
  $('atimerClose').addEventListener('click', () => elAtimerModal.classList.add('hidden'));
  $('atimerArm').addEventListener('click', armAtimer);
  $('atimerCancel').addEventListener('click', cancelAtimer);

  // ---- activity alert ----

  let alertArmed = false;
  let alertThr = 9;
  let alertAboveSince = 0;
  let alertFlashTimer = 0;

  function updateAlertUI() {
    elAlertBtn.classList.toggle('on', alertArmed);
    elAlertBtn.textContent = alertArmed ? '● ARMED' : 'ALERT';
    elAlertThrVal.textContent = 'S' + alertThr;
  }

  function armAlert() {
    if (alertArmed || scanning) return;
    alertArmed = true;
    alertAboveSince = 0;
    updateAlertUI();
  }

  function disarmAlert() {
    alertArmed = false;
    alertAboveSince = 0;
    updateAlertUI();
  }

  // Called on each S-meter frame while armed.
  function alertMeter(s) {
    const now = Date.now();
    if (s >= alertThr) {
      if (!alertAboveSince) alertAboveSince = now;
      else if (now - alertAboveSince >= 250) fireAlert();
    } else {
      alertAboveSince = 0;
    }
  }

  function playChime() {
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1175, now + 0.14);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.35, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    } catch (e) { /* ignore */ }
  }

  function fireAlert() {
    const f = S.dial;
    disarmAlert();
    playChime();

    elAlertText.textContent = 'Signal on ' + formatHz(f) + ' MHz · S' + alertThr;
    elAlertBanner.classList.remove('hidden');

    if (settings.flash) {
      elFreqBtn.classList.remove('flash');
      void elFreqBtn.offsetWidth;
      elFreqBtn.classList.add('flash');
      const meterBar = elMeterFill.parentElement;
      if (meterBar) {
        meterBar.classList.remove('flash');
        void meterBar.offsetWidth;
        meterBar.classList.add('flash');
      }
      clearTimeout(alertFlashTimer);
      alertFlashTimer = setTimeout(() => {
        elFreqBtn.classList.remove('flash');
        if (meterBar) meterBar.classList.remove('flash');
      }, 2800);
    }

    try {
      if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    } catch (e) { /* ignore */ }
  }

  elAlertBtn.addEventListener('click', () => {
    if (alertArmed) disarmAlert();
    else armAlert();
  });
  elAlertThr.addEventListener('input', () => {
    alertThr = Number(elAlertThr.value);
    updateAlertUI();
  });
  $('alertDismiss').addEventListener('click', () => {
    elAlertBanner.classList.add('hidden');
    elFreqBtn.classList.remove('flash');
  });

  // ---- audio processing: noise reduction and notch ----

  function notchLabel() {
    return S.nchF >= 1000 ? (S.nchF / 1000).toFixed(2) + 'k' : S.nchF + ' Hz';
  }

  function updateProcUI() {
    elNrBtn.classList.toggle('on', S.nr);
    elNchBtn.classList.toggle('on', S.nch);
    elNchInfo.textContent = (S.nr ? 'NR on' : 'NR off') + ' · ' + (S.nch ? 'notch ' + notchLabel() : 'notch off');
  }

  function setNr(on) {
    S.nr = !!on;
    post({ type: 'nr', on: S.nr });
    updateProcUI();
    needDraw = true;
  }

  function setNotch(on, f) {
    if (f != null) S.nchF = Math.max(150, Math.min(AUDIO_MAX, Math.round(f)));
    if (on != null) S.nch = !!on;
    post({ type: 'notch', on: S.nch, f: S.nchF });
    updateProcUI();
    needDraw = true;
  }

  elNrBtn.addEventListener('click', () => setNr(!S.nr));
  elNchBtn.addEventListener('click', () => setNotch(!S.nch, null));

  elPeakBtn.addEventListener('click', () => {
    peaksOn = !peaksOn;
    peakClear();
    peakFc = S.fc;
    peakSpan = S.span;
    elPeakBtn.classList.toggle('on', peaksOn);
    needDraw = true;
  });

  let audioDrag = false;

  function audioPick(e) {
    const r = elAudio.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
    setNotch(true, (x / Math.max(1, r.width)) * AUDIO_MAX);
  }

  elAudio.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    audioDrag = true;
    try { elAudio.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    audioPick(e);
  });
  elAudio.addEventListener('pointermove', (e) => { if (audioDrag) audioPick(e); });
  elAudio.addEventListener('pointerup', () => { audioDrag = false; });
  elAudio.addEventListener('pointercancel', () => { audioDrag = false; });

  // ---- recording ----

  const MAX_CLIP_SEC = 120;
  const MAX_CLIPS = 8;

  let clips = [];
  let recChunks = [];
  let recSamples = 0;
  let recCapture = false;
  let recording = false;
  let recStart = 0;
  let recMeta = null;
  let recTimer = 0;
  let recMaxSec = MAX_CLIP_SEC;   // a scheduled capture has its own length
  let player = null;
  let playingIdx = -1;

  // ---- scheduled recording ----

  const SCHED_KEY = 'schedRec.v1';
  let sched = null;        // one pending schedule: { at, dur, f, band, mode }
  let schedTimer = 0;
  let schedFiring = false;

  function fmtClock(ms) {
    const t = new Date(ms);
    const p = (n) => String(n).padStart(2, '0');
    return p(t.getHours()) + ':' + p(t.getMinutes());
  }

  function fmtCountdown(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return h + 'h ' + String(m).padStart(2, '0') + 'm';
    if (m > 0) return m + 'm ' + String(sec).padStart(2, '0') + 's';
    return sec + 's';
  }

  function saveSched() {
    try {
      if (sched) localStorage.setItem(SCHED_KEY, JSON.stringify(sched));
      else localStorage.removeItem(SCHED_KEY);
    } catch (e) { /* ignore */ }
  }

  function loadSched() {
    try {
      const raw = localStorage.getItem(SCHED_KEY);
      if (!raw) return;
      const o = JSON.parse(raw);
      if (o && isFinite(o.at) && o.at > Date.now() && isFinite(o.dur) && o.dur > 0) {
        sched = {
          at: o.at, dur: o.dur, f: o.f,
          band: o.band || BANDS[S.bandIdx].name,
          mode: o.mode || 'USB',
        };
      }
    } catch (e) {
      sched = null;
    }
  }

  function updateSchedUI() {
    if (!sched) {
      elSchedBtn.textContent = 'SCHED';
      elSchedBtn.classList.remove('sched');
      elSchedInfo.textContent = 'No recording scheduled.';
      elSchedInfo.className = 'src-status';
      return;
    }
    const left = sched.at - Date.now();
    elSchedBtn.textContent = '⏱ ' + fmtCountdown(left);
    elSchedBtn.classList.add('sched');
    const dmin = Math.round(sched.dur / 60000);
    elSchedInfo.textContent = 'Recording ' + formatMHz(sched.f) + ' MHz ' + sched.mode +
      ' at ' + fmtClock(sched.at) + ' for ' + dmin + ' min';
    elSchedInfo.className = 'src-status ok';
  }

  function schedTick() {
    if (!sched) return;
    const now = Date.now();
    updateSchedUI();
    if (now >= sched.at && !schedFiring) {
      schedFiring = true;
      const job = sched;
      // start the capture on the frequency and mode it was armed for
      const idx = BANDS.findIndex((x) => x.name === job.band);
      if (idx >= 0) {
        S.bandIdx = idx;
        S.fc = job.f;
        S.dial = job.f;
        syncAll();
        refreshChips();
      } else {
        setDial(job.f);
      }
      S.mode = BANDS[S.bandIdx].forceMode || job.mode;
      S.bw = clampBw(S.mode, S.bw);
      syncAll();
      tuneDongle();
      refreshChips();
      syncBwSlider();
      renderReadout();
      drawKnob();
      needDraw = true;
      recMaxSec = Math.max(1, Math.round(job.dur / 1000));
      if (recording) stopRecording();
      const fired = job;
      // the capture ends on its own after the scheduled length; the survival
      // reporting lives in updateRecUI, so mark it done once it starts
      startRecording().then(() => {
        schedFiring = false;
        if (sched === fired) {
          sched = null;
          saveSched();
        }
        updateSchedUI();
      });
    }
  }

  function armSched() {
    const parts = String(elSchedTime.value || '').split(':');
    const hh = parseInt(parts[0], 10);
    const mm = parseInt(parts[1], 10);
    const durMin = parseFloat(elSchedDur.value);
    if (!isFinite(hh) || !isFinite(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
      elSchedInfo.textContent = 'Give a start time like 14:30';
      elSchedInfo.className = 'src-status err';
      return;
    }
    if (!isFinite(durMin) || durMin <= 0) {
      elSchedInfo.textContent = 'Duration must be at least 1 minute';
      elSchedInfo.className = 'src-status err';
      return;
    }
    const now = new Date();
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    if (at.getTime() <= Date.now() + 1000) at.setDate(at.getDate() + 1);   // next occurrence
    sched = {
      at: at.getTime(),
      dur: Math.round(Math.min(30, durMin) * 60000),
      f: S.dial,
      band: BANDS[S.bandIdx].name,
      mode: S.mode,
    };
    saveSched();
    const nowMs = Date.now();
    updateSchedUI();
    elSchedInfo.textContent = 'Armed for ' + fmtClock(sched.at) + ' — recording ' +
      formatMHz(sched.f) + ' MHz ' + sched.mode + ' for ' + Math.round(sched.dur / 60000) + ' min, in ' +
      fmtCountdown(sched.at - nowMs);
    elSchedInfo.className = 'src-status ok';
    if (!schedTimer) schedTimer = setInterval(schedTick, 500);
  }

  function cancelSched() {
    sched = null;
    schedFiring = false;
    saveSched();
    if (schedTimer) {
      clearInterval(schedTimer);
      schedTimer = 0;
    }
    updateSchedUI();
  }

  elSchedBtn.addEventListener('click', () => {
    updateSchedUI();
    elSchedModal.classList.remove('hidden');
  });
  $('schedClose').addEventListener('click', () => elSchedModal.classList.add('hidden'));
  $('schedArm').addEventListener('click', armSched);
  $('schedCancel').addEventListener('click', () => {
    cancelSched();
    elSchedModal.classList.add('hidden');
  });
  elSchedTime.addEventListener('change', () => {
    const now = new Date();
    const parts = String(elSchedTime.value || '').split(':');
    const hh = parseInt(parts[0], 10), mm = parseInt(parts[1], 10);
    if (isFinite(hh) && isFinite(mm)) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
      const tomorrow = at.getTime() <= Date.now() + 1000;
      elSchedInfo.textContent = tomorrow
        ? 'Start time is in the past — arms for tomorrow'
        : 'Arms for today at ' + fmtClock(at.getTime());
      elSchedInfo.className = 'src-status';
    }
  });

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function updateRecUI() {
    if (!recording) {
      elRecBtn.textContent = 'REC';
      elRecBtn.classList.remove('rec');
      return;
    }
    const el = (Date.now() - recStart) / 1000;
    elRecBtn.textContent = '■ ' + fmtTime(el);
    elRecBtn.classList.add('rec');
    if (el >= recMaxSec) stopRecording();
  }

  async function startRecording() {
    if (recording) return;
    if (!S.powered) await powerOn();
    // a manual start is a normal-length clip unless a schedule set its length
    if (!recMaxSec || recMaxSec === 0) recMaxSec = MAX_CLIP_SEC;
    recChunks = [];
    recSamples = 0;
    recCapture = true;
    recStart = Date.now();
    recMeta = { f: S.dial, band: BANDS[S.bandIdx].name, mode: S.mode };
    recording = true;
    post({ type: 'rec', on: true });
    updateRecUI();
    clearInterval(recTimer);
    recTimer = setInterval(updateRecUI, 250);
  }

  function stopRecording() {
    if (!recording) return;
    recording = false;
    if (recTimer) {
      clearInterval(recTimer);
      recTimer = 0;
    }
    post({ type: 'rec', on: false });
    recMaxSec = MAX_CLIP_SEC;
    updateRecUI();
  }

  // 16-bit mono WAV from the captured float chunks
  function encodeWav(chunks, total, sampleRate) {
    const buffer = new ArrayBuffer(44 + total * 2);
    const view = new DataView(buffer);
    const tag = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };
    tag(0, 'RIFF');
    view.setUint32(4, 36 + total * 2, true);
    tag(8, 'WAVE');
    tag(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    tag(36, 'data');
    view.setUint32(40, total * 2, true);
    let o = 44;
    for (let c = 0; c < chunks.length; c++) {
      const ch = chunks[c];
      for (let i = 0; i < ch.length; i++) {
        let s = ch[i];
        if (s > 1) s = 1; else if (s < -1) s = -1;
        view.setInt16(o, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
        o += 2;
      }
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  function finishRecording() {
    recCapture = false;
    const sr = ctx ? ctx.sampleRate : 48000;
    if (recSamples < 2000) {
      recChunks = [];
      recSamples = 0;
      return;
    }
    const blob = encodeWav(recChunks, recSamples, sr);
    const meta = recMeta || { f: S.dial, band: BANDS[S.bandIdx].name, mode: S.mode };
    if (playingIdx >= 0) stopPlayback();
    clips.unshift({
      url: URL.createObjectURL(blob),
      f: meta.f,
      band: meta.band,
      mode: meta.mode,
      dur: recSamples / sr,
      when: Date.now(),
    });
    while (clips.length > MAX_CLIPS) {
      const old = clips.pop();
      URL.revokeObjectURL(old.url);
    }
    recChunks = [];
    recSamples = 0;
    recMeta = null;
    renderClips();
  }

  function renderClips() {
    elClipList.innerHTML = '';
    if (!clips.length) {
      const empty = document.createElement('div');
      empty.className = 'mem-empty';
      empty.textContent = 'No recordings yet — tap REC in the control bar to capture what you are hearing.';
      elClipList.appendChild(empty);
      return;
    }
    clips.forEach((c, i) => {
      const row = document.createElement('div');
      row.className = 'clip-row';

      const go = document.createElement('button');
      go.className = 'clip-go' + (i === playingIdx ? ' playing' : '');
      const nm = document.createElement('span');
      nm.className = 'clip-name';
      nm.textContent = c.band + ' · ' + formatMHz(c.f) + ' MHz ' + c.mode;
      const sub = document.createElement('span');
      sub.className = 'clip-sub';
      const t = new Date(c.when);
      const clock = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
      sub.textContent = fmtTime(c.dur) + ' · ' + clock + (i === playingIdx ? ' · playing' : ' · tap to play');
      go.appendChild(nm);
      go.appendChild(sub);
      go.addEventListener('click', () => playClip(i));

      const dl = document.createElement('button');
      dl.className = 'clip-btn';
      dl.textContent = '⬇';
      dl.setAttribute('aria-label', 'Download recording');
      dl.addEventListener('click', (e) => {
        e.stopPropagation();
        downloadClip(i);
      });

      const del = document.createElement('button');
      del.className = 'clip-btn';
      del.textContent = '✕';
      del.setAttribute('aria-label', 'Delete recording');
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        if (playingIdx === i) stopPlayback();
        const removed = clips.splice(i, 1)[0];
        if (removed) URL.revokeObjectURL(removed.url);
        if (playingIdx > i) playingIdx--;
        renderClips();
      });

      row.appendChild(go);
      row.appendChild(dl);
      row.appendChild(del);
      elClipList.appendChild(row);
    });
  }

  const SPEEDS = [0.5, 1, 2];
  let playSpeed = 1;
  let plSeeking = false;

  function fmtPos(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function playerDuration() {
    if (player && isFinite(player.duration) && player.duration > 0) return player.duration;
    const clip = clips[playingIdx];
    return clip ? clip.dur : 0;
  }

  function updatePlayerUI() {
    const active = !!player;
    elPlayer.classList.toggle('hidden', !active);
    if (!active) return;
    const dur = playerDuration();
    const pos = Math.min(dur, player.currentTime || 0);
    if (!plSeeking) elPlSeek.value = String(dur > 0 ? Math.round((pos / dur) * 1000) : 0);
    elPlTime.textContent = fmtPos(pos) + ' / ' + fmtPos(dur);
    elPlPlay.textContent = player.paused ? '▶' : '❚❚';
    elPlSpeed.textContent = (playSpeed === 0.5 ? '0.5' : String(playSpeed)) + 'x';
  }

  function playClip(i) {
    if (playingIdx === i) {
      stopPlayback();
      return;
    }
    stopPlayback();
    const clip = clips[i];
    if (!clip) return;
    const audio = new Audio(clip.url);
    player = audio;
    playingIdx = i;
    applyPlaySpeed();
    audio.onended = () => {
      if (player === audio) {
        player = null;
        playingIdx = -1;
      }
      renderClips();
      updatePlayerUI();
    };
    audio.onloadedmetadata = updatePlayerUI;
    audio.ontimeupdate = () => { if (player === audio) updatePlayerUI(); };
    audio.play().catch(() => {
      if (player === audio) {
        player = null;
        playingIdx = -1;
      }
      renderClips();
      updatePlayerUI();
    });
    renderClips();
    updatePlayerUI();
  }

  function applyPlaySpeed() {
    if (!player) return;
    try {
      player.playbackRate = playSpeed;
      if ('preservesPitch' in player) player.preservesPitch = false;   // keep the tone honest when slowed
    } catch (e) { /* ignore */ }
  }

  function stopPlayback() {
    if (player) {
      try { player.pause(); } catch (e) { /* ignore */ }
      player.onended = null;
      player.onloadedmetadata = null;
      player.ontimeupdate = null;
      player = null;
    }
    playingIdx = -1;
    renderClips();
    updatePlayerUI();
  }

  elPlPlay.addEventListener('click', () => {
    if (!player) return;
    if (player.paused) {
      player.play().catch(() => {});
    } else {
      player.pause();
    }
    updatePlayerUI();
  });

  elPlSpeed.addEventListener('click', () => {
    const idx = SPEEDS.indexOf(playSpeed);
    playSpeed = SPEEDS[(idx + 1) % SPEEDS.length];
    applyPlaySpeed();
    updatePlayerUI();
  });

  // scrubber: dragging seeks the clip
  function seekFromSlider() {
    if (!player) return;
    const dur = playerDuration();
    if (!(dur > 0)) return;
    const frac = Number(elPlSeek.value) / 1000;
    player.currentTime = Math.max(0, Math.min(dur, frac * dur));
    elPlTime.textContent = fmtPos(player.currentTime) + ' / ' + fmtPos(dur);
  }
  elPlSeek.addEventListener('input', () => {
    plSeeking = true;
    seekFromSlider();
  });
  elPlSeek.addEventListener('change', () => {
    plSeeking = false;
    seekFromSlider();
  });
  elPlSeek.addEventListener('pointerup', () => {
    if (plSeeking) { plSeeking = false; seekFromSlider(); }
  });

  function downloadClip(i) {
    const clip = clips[i];
    if (!clip) return;
    const a = document.createElement('a');
    a.href = clip.url;
    a.download = clip.band + '_' + clip.f + 'Hz_' + clip.mode + '.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  elRecBtn.addEventListener('click', () => {
    if (recording) stopRecording();
    else {
      recMaxSec = MAX_CLIP_SEC;
      startRecording();
    }
  });
  elClipsBtn.addEventListener('click', () => {
    renderClips();
    elClipsModal.classList.remove('hidden');
  });
  $('clipsClose').addEventListener('click', () => elClipsModal.classList.add('hidden'));

  // ---- memories ----

  elMemBtn.addEventListener('click', openMemories);
  $('memClose').addEventListener('click', closeMemories);
  $('memSave').addEventListener('click', saveCurrentMemory);
  elMemName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveCurrentMemory();
  });

  // ---- source picker ----

  elSourceBtn.addEventListener('click', () => {
    elSrcModal.classList.remove('hidden');
    if (!S.powered) setStatus('Saving for when the receiver is powered on', '');
  });
  $('srcClose').addEventListener('click', () => elSrcModal.classList.add('hidden'));
  elSrcSim.addEventListener('click', () => disconnectRtl());
  elSrcRtl.addEventListener('click', () => connectRtl());
  elRtlConnect.addEventListener('click', () => {
    if (S.source === 'rtl') disconnectRtl(); else connectRtl();
  });

  // ---- frequency entry ----

  function openEntry() {
    elEntry.classList.remove('hidden');
    elEntryInput.value = '';
    elEntryInput.focus();
  }
  function closeEntry() {
    elEntry.classList.add('hidden');
    elEntryInput.blur();
  }
  // "HRO 7185000 LSB 2400" — frequency in Hz, mode, filter width. Compact
  // enough to read out or drop into a QR code.
  function shareCode() {
    return 'HRO ' + S.dial + ' ' + S.mode + ' ' + S.bw;
  }

  function parseShareCode(raw) {
    const m = /^HRO\s+(\d{4,9})\s+([A-Za-z]{2,3})\s+(\d{2,5})$/i.exec(raw);
    if (!m) return null;
    const f = parseInt(m[1], 10);
    const mode = m[2].toUpperCase();
    const bw = parseInt(m[3], 10);
    if (!isFinite(f) || f <= 0) return null;
    if (MODES.indexOf(mode) < 0) return null;
    return { f, mode, bw: clampBw(mode, bw) };
  }

  // Move the receiver to an f/mode/bw and keep everything in step.
  function tuneTo(f, mode, bw) {
    const idx = BANDS.findIndex((x) => f >= x.lo && f <= x.hi);
    if (idx >= 0) S.bandIdx = idx;
    const b = BANDS[S.bandIdx];
    const forced = idx >= 0 && !!b.forceMode;
    S.mode = forced ? b.forceMode : mode;
    S.bw = clampBw(S.mode, forced ? Math.max(6000, bw) : bw);
    S.dial = Math.round(f);
    S.fc = Math.round(f);
    syncAll();
    tuneDongle();
    refreshChips();
    syncBwSlider();
    renderReadout();
    drawKnob();
    needDraw = true;
  }

  // ---- display options ----

  const SET_KEY = 'displaySettings.v1';
  // fs: s|m|l text size; toneLo/toneHi: output low-cut/high-cut in Hz;
  // outCal: audio output calibration multiplier (1 = unity)
  const settings = { fs: 'm', awake: false, flash: true, toneLo: 40, toneHi: 3400, outCal: 1, wfMap: 'rainbow' };
  const TONE_LO_MAX = 800, TONE_HI_MIN = 1200, TONE_HI_MAX = 3500;

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SET_KEY);
      if (!raw) return;
      const o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return;
      if (o.fs === 's' || o.fs === 'm' || o.fs === 'l') settings.fs = o.fs;
      if (typeof o.awake === 'boolean') settings.awake = o.awake;
      if (typeof o.flash === 'boolean') settings.flash = o.flash;
      if (isFinite(o.toneLo)) settings.toneLo = Math.max(0, Math.min(TONE_LO_MAX, Math.round(o.toneLo)));
      if (isFinite(o.toneHi)) settings.toneHi = Math.max(TONE_HI_MIN, Math.min(TONE_HI_MAX, Math.round(o.toneHi)));
      if (isFinite(o.outCal)) settings.outCal = Math.max(0, Math.min(2, Number(o.outCal)));
      if (o.wfMap === 'rainbow' || o.wfMap === 'grey' || o.wfMap === 'amber') settings.wfMap = o.wfMap;
    } catch (e) { /* storage may be off */ }
  }

  function saveSettings() {
    try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
  }

  let wakeLock = null;

  async function applyWakeLock() {
    const want = settings.awake && S.powered;
    if (!want || !('wakeLock' in navigator)) {
      if (wakeLock && wakeLock.release) {
        try { await wakeLock.release(); } catch (e) { /* ignore */ }
      }
      wakeLock = null;
      return;
    }
    if (wakeLock) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (e) {
      wakeLock = null;
    }
  }

  function updateSettingsUI() {
    document.body.classList.remove('fs-s', 'fs-m', 'fs-l');
    document.body.classList.add('fs-' + settings.fs);
    elSetFsSm.classList.toggle('active', settings.fs === 's');
    elSetFsMd.classList.toggle('active', settings.fs === 'm');
    elSetFsLg.classList.toggle('active', settings.fs === 'l');
    elSetAwake.textContent = settings.awake ? 'ON' : 'OFF';
    elSetAwake.classList.toggle('active', settings.awake);
    elSetFlash.textContent = settings.flash ? 'ON' : 'OFF';
    elSetFlash.classList.toggle('active', settings.flash);
    // output tone block
    elSetLoCut.value = String(settings.toneLo);
    elSetHiCut.value = String(settings.toneHi);
    elSetOutCal.value = String(Math.round(settings.outCal * 100));
    elSetLoCutVal.textContent = settings.toneLo + ' Hz';
    elSetHiCutVal.textContent = (settings.toneHi / 1000).toFixed(2) + ' kHz';
    elSetOutCalVal.textContent = Math.round(settings.outCal * 100) + '%';
    elSetWfMap.textContent = waterfallMapLabel();
  }

  // push the tone settings into the live Web Audio output chain
  function applyToneAudio() {
    if (!ctx) return;
    try {
      if (outHP) outHP.frequency.value = settings.toneLo;
      if (outLP) outLP.frequency.value = settings.toneHi;
      if (outGain) outGain.gain.value = settings.outCal;
    } catch (e) { /* ignore */ }
  }

  function setSettings() {
    saveSettings();
    updateSettingsUI();
    applyWakeLock();
    applyToneAudio();
    needDraw = true;
  }

  elSetBtn.addEventListener('click', () => {
    updateSettingsUI();
    elSetModal.classList.remove('hidden');
  });
  $('setClose').addEventListener('click', () => elSetModal.classList.add('hidden'));
  elSetFsSm.addEventListener('click', () => { settings.fs = 's'; setSettings(); });
  elSetFsMd.addEventListener('click', () => { settings.fs = 'm'; setSettings(); });
  elSetFsLg.addEventListener('click', () => { settings.fs = 'l'; setSettings(); });
  elSetAwake.addEventListener('click', () => { settings.awake = !settings.awake; setSettings(); });
  elSetFlash.addEventListener('click', () => { settings.flash = !settings.flash; setSettings(); });

  elSetLoCut.addEventListener('input', () => {
    settings.toneLo = Number(elSetLoCut.value);
    if (settings.toneLo > settings.toneHi - 100) settings.toneLo = Math.max(0, settings.toneHi - 100);
    setSettings();
  });
  elSetHiCut.addEventListener('input', () => {
    settings.toneHi = Number(elSetHiCut.value);
    if (settings.toneHi < settings.toneLo + 100) settings.toneHi = Math.min(TONE_HI_MAX, settings.toneLo + 100);
    setSettings();
  });
  elSetOutCal.addEventListener('input', () => {
    settings.outCal = Number(elSetOutCal.value) / 100;
    setSettings();
  });

  // waterfall colour map: cycle rainbow -> grey -> amber
  const WF_MAPS = ['rainbow', 'grey', 'amber'];
  elSetWfMap.addEventListener('click', () => {
    const i = WF_MAPS.indexOf(settings.wfMap);
    settings.wfMap = WF_MAPS[(i + 1) % WF_MAPS.length];
    waterfallMap = settings.wfMap;
    setSettings();
    needDraw = true;
  });

  // re-acquire the wake lock when the page comes back
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && settings.awake) applyWakeLock();
  });

  // ---- night-vision mode ----

  const NIGHT_KEY = 'nightMode';

  function setNight(on, persist) {
    nightMode = !!on;
    document.body.classList.toggle('night', nightMode);
    elNightBtn.classList.toggle('on', nightMode);
    if (persist) {
      try { localStorage.setItem(NIGHT_KEY, nightMode ? '1' : '0'); } catch (e) { /* ignore */ }
    }
    // repaint everything that carries the palette
    if (fallImg && fallW && fallH) {
      const d = fallImg.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 255;
      }
    }
    drawKnob();
    needDraw = true;
    if (fallW && fallH) needDraw = true;
  }

  elNightBtn.addEventListener('click', () => setNight(!nightMode, true));

  try {
    setNight(localStorage.getItem(NIGHT_KEY) === '1', false);
  } catch (e) { /* storage may be off */ }

  // ---- wanted callsign hotlist ----

  const HOT_KEY = 'hotlist.v1';
  let hotlist = [];   // { call: 'W1AW', note: '...', worked: false }

  function loadHotlist() {
    hotlist = [];
    try {
      const raw = localStorage.getItem(HOT_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return;
      hotlist = arr
        .filter((h) => h && typeof h.call === 'string' && h.call.trim())
        .map((h) => ({
          call: h.call.trim().toUpperCase().slice(0, 12),
          note: String(h.note || '').slice(0, 60),
          worked: !!h.worked,
        }));
    } catch (e) {
      hotlist = [];
    }
  }

  function persistHotlist() {
    try { localStorage.setItem(HOT_KEY, JSON.stringify(hotlist)); } catch (e) { /* ignore */ }
  }

  function renderHotlist() {
    elHotList.innerHTML = '';
    if (!hotlist.length) {
      const empty = document.createElement('div');
      empty.className = 'mem-empty';
      empty.textContent = 'No wanted calls yet — paste your contest or DX list above.';
      elHotList.appendChild(empty);
      return;
    }
    hotlist.forEach((h, i) => {
      const row = document.createElement('div');
      row.className = 'hot-row' + (h.worked ? ' worked' : '');
      row.addEventListener('click', () => {
        h.worked = !h.worked;
        persistHotlist();
        renderHotlist();
        refreshCwHighlight();
      });
      const call = document.createElement('span');
      call.className = 'hot-call';
      call.textContent = h.call;
      const note = document.createElement('span');
      note.className = 'hot-note';
      note.textContent = h.note;
      const del = document.createElement('button');
      del.className = 'hot-del';
      del.textContent = '✕';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        hotlist.splice(i, 1);
        persistHotlist();
        renderHotlist();
        refreshCwHighlight();
      });
      row.appendChild(call);
      row.appendChild(note);
      row.appendChild(del);
      elHotList.appendChild(row);
    });
  }

  function addHotlistLines() {
    const raw = elHotInput.value || '';
    const lines = raw.split(/\r?\n/);
    let added = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      // first whitespace-separated token is the call; the rest is a note
      const sp = line.search(/[\s,;]/);
      let call = sp >= 0 ? line.slice(0, sp) : line;
      let note = sp >= 0 ? line.slice(sp + 1).replace(/^[,;\s]+/, '') : '';
      call = call.toUpperCase().replace(/[^A-Z0-9/]/g, '');
      if (!call) continue;
      if (hotlist.some((h) => h.call === call)) continue;
      hotlist.push({ call: call.slice(0, 12), note: note.slice(0, 60), worked: false });
      added++;
    }
    if (added) {
      elHotInput.value = '';
      persistHotlist();
      renderHotlist();
      refreshCwHighlight();
    }
  }

  elHotBtn.addEventListener('click', () => {
    renderHotlist();
    elHotModal.classList.remove('hidden');
  });
  $('hotClose').addEventListener('click', () => elHotModal.classList.add('hidden'));
  $('hotSave').addEventListener('click', addHotlistLines);

  // Highlight hotlist calls inside the CW text: exact call matches (or a
  // call that is still being typed at the end of the text) in strong green,
  // and any partial match on a wanted call in amber.
  function refreshCwHighlight() {
    const text = cwText.toUpperCase();
    // DOM build is cheap: split text into spans by match ranges
    const wanted = hotlist.filter((h) => !h.worked && h.call.length >= 3);
    const marks = [];
    for (let i = 0; i < wanted.length; i++) {
      const call = wanted[i].call;
      const idx = text.lastIndexOf(call);
      if (idx >= 0) {
        // full match: highlight that call
        if (cwMarkFree(marks, idx, idx + call.length)) {
          marks.push({ from: idx, to: idx + call.length, full: true });
        }
        continue;
      }
      // partial match on the trailing characters that are still being decoded
      for (let len = Math.min(call.length - 1, text.length); len >= 2; len--) {
        const tail = text.slice(-len);
        if (call.indexOf(tail) === 0) {
          const from = text.length - len;
          if (cwMarkFree(marks, from, text.length)) {
            marks.push({ from, to: text.length, full: false });
          }
          break;
        }
      }
    }
    if (!marks.length) {
      elCwText.textContent = cwText.replace(/^ +/, '') || '—';
      return;
    }
    marks.sort((a, b) => a.from - b.from);
    elCwText.innerHTML = '';
    let pos = 0;
    for (let i = 0; i < marks.length; i++) {
      const m = marks[i];
      if (m.from > pos) elCwText.appendChild(document.createTextNode(cwText.slice(pos, m.from)));
      const node = document.createElement(m.full ? 'em' : 'mark');
      node.textContent = cwText.slice(m.from, m.to);
      elCwText.appendChild(node);
      pos = m.to;
    }
    if (pos < cwText.length) elCwText.appendChild(document.createTextNode(cwText.slice(pos)));
    // trim leading spaces shown
    const first = elCwText.firstChild;
    if (first && first.nodeType === 3) first.textContent = first.textContent.replace(/^ +/, '');
  }

  // Reject overlaps so a shorter call never splits an earlier match
  function cwMarkFree(marks, from, to) {
    for (let i = 0; i < marks.length; i++) {
      if (from < marks[i].to && to > marks[i].from) return false;
    }
    return true;
  }

  // ---- waterfall snapshots ----

  const MAX_SHOTS = 12;
  let shots = [];

  // Compose the current panadapter and waterfall into one PNG image.
  function captureSnapshot() {
    if (!panW || !panH || !fallW || !fallH) return;
    draw();   // make sure the canvases hold the latest frame
    const gap = 2;
    const out = document.createElement('canvas');
    out.width = Math.max(panW, fallW);
    out.height = panH + gap + fallH;
    const g = out.getContext('2d');
    g.fillStyle = nightMode ? '#030000' : '#04070b';
    g.fillRect(0, 0, out.width, out.height);
    g.drawImage(elPan, 0, 0);
    g.drawImage(elFall, 0, panH + gap);
    const url = out.toDataURL('image/png');
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const clock = p(now.getHours()) + ':' + p(now.getMinutes()) + ':' + p(now.getSeconds());
    shots.unshift({
      url,
      f: S.dial,
      band: BANDS[S.bandIdx].name,
      mode: S.mode,
      when: Date.now(),
      clock,
    });
    if (shots.length > MAX_SHOTS) shots.length = MAX_SHOTS;
    if (!elGalModal.classList.contains('hidden')) renderShots();
    flashShotBtn();
  }

  let shotFlashTimer = 0;
  function flashShotBtn() {
    elShotBtn.textContent = 'SAVED';
    elShotBtn.classList.add('on');
    clearTimeout(shotFlashTimer);
    shotFlashTimer = setTimeout(() => {
      elShotBtn.textContent = 'SNAP';
      elShotBtn.classList.remove('on');
    }, 900);
  }

  function renderShots() {
    elShotList.innerHTML = '';
    if (!shots.length) {
      const empty = document.createElement('div');
      empty.className = 'log-empty';
      empty.textContent = 'No snapshots yet — tap SNAP in the control bar to capture what the scope is showing.';
      elShotList.appendChild(empty);
      return;
    }
    shots.forEach((shot, i) => {
      const card = document.createElement('div');
      card.className = 'shot-card';

      const img = document.createElement('img');
      img.src = shot.url;
      img.alt = shot.band + ' ' + formatMHz(shot.f) + ' MHz ' + shot.mode;

      const meta = document.createElement('span');
      meta.className = 'shot-meta';
      meta.textContent = shot.band + ' · ' + formatMHz(shot.f) + ' MHz · ' + shot.mode + ' · ' + shot.clock;

      const btns = document.createElement('div');
      btns.className = 'shot-btns';
      const dl = document.createElement('button');
      dl.textContent = 'SAVE';
      dl.addEventListener('click', () => downloadShot(i));
      const del = document.createElement('button');
      del.textContent = 'DEL';
      del.addEventListener('click', () => {
        shots.splice(i, 1);
        renderShots();
      });
      btns.appendChild(dl);
      btns.appendChild(del);

      card.appendChild(img);
      card.appendChild(meta);
      card.appendChild(btns);
      elShotList.appendChild(card);
    });
  }

  function downloadShot(i) {
    const shot = shots[i];
    if (!shot) return;
    const a = document.createElement('a');
    a.href = shot.url;
    a.download = 'snapshot_' + shot.band + '_' + shot.f + 'Hz_' + shot.mode + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  elShotBtn.addEventListener('click', captureSnapshot);
  elGalBtn.addEventListener('click', () => {
    renderShots();
    elGalModal.classList.remove('hidden');
  });
  $('galClose').addEventListener('click', () => elGalModal.classList.add('hidden'));

  // ---- RST signal report ----

  const RST_SECS = 4;
  let rstMeasuring = false;
  let rstLeft = 0;
  let rstSum = 0;
  let rstSumSq = 0;
  let rstCount = 0;
  let rstTimer = 0;
  let rstReport = '';

  function rstStrengthWord(s) {
    if (s < 1) return 'faint';
    if (s < 4) return 'fair';
    if (s < 7) return 'good';
    if (s < 9) return 'strong';
    return 'very strong';
  }

  function rstSample(s) {
    rstSum += s;
    rstSumSq += s * s;
    rstCount++;
  }

  function finishRst() {
    if (!rstMeasuring) return;
    rstMeasuring = false;
    clearInterval(rstTimer);
    rstTimer = 0;
    elRstBtn.textContent = 'MEASURE';
    elRstBtn.classList.remove('busy');
    if (!rstCount) {
      elRstOut.className = 'rst-out';
      elRstOut.textContent = 'No S-meter readings came in — check the receiver is powered.';
      rstReport = '';
      return;
    }
    const mean = rstSum / rstCount;
    const variance = Math.max(0, rstSumSq / rstCount - mean * mean);
    const spread = Math.sqrt(variance);

    // strength: old RST scale 1..5 maps to S units
    const S = Math.max(0, Math.min(9, Math.round(mean)));
    let stg;
    if (S <= 0) stg = 1;
    else if (S <= 3) stg = 2;
    else if (S <= 6) stg = 3;
    else if (S <= 8) stg = 4;
    else stg = 5;

    // readability: a clean, steady signal is easy to read; a weak one with
    // heavy fast fading is hard, so it follows the mean level and spread
    let read;
    if (mean >= 6 && spread < 2) read = 5;
    else if (mean >= 4 && spread < 3) read = 4;
    else if (mean >= 2) read = 3;
    else if (mean >= 0.8) read = 2;
    else read = 1;

    const isCw = S.mode === 'CW' || S.mode === 'LSB' || S.mode === 'USB';
    let tone;
    if (S.mode === 'CW') {
      // a clean steady note reads T9; fading worsens the note
      tone = spread < 1.2 ? 9 : spread < 2.5 ? 8 : spread < 4 ? 7 : 6;
    }

    const rst = isCw
      ? (S.mode === 'CW' ? String(read) + stg + tone : String(read) + stg)
      : String(read) + stg;
    const strengthTxt = stg === 5 || S >= 9 ? 'S' + Math.max(0, Math.round(mean)) : 'S' + S;

    rstReport = formatMHz(S.dial) + ' MHz ' + S.mode + ' — RST ' + rst +
      ' (' + strengthTxt + ', ' + rstStrengthWord(S) + ', ' + (spread < 1.5 ? 'steady' : spread < 3 ? 'slight fade' : 'fading') + ')';

    elRstOut.className = 'rst-out ready';
    elRstOut.innerHTML = '';
    const big = document.createElement('span');
    big.className = 'rst-big';
    big.textContent = 'RST ' + rst;
    elRstOut.appendChild(big);
    elRstOut.appendChild(document.createTextNode(
      '  ' + strengthTxt + ' · ' + rstStrengthWord(S) + ' · ' + (spread < 1.5 ? 'steady' : spread < 3 ? 'slight fade' : 'fading')
    ));
  }

  async function startRst() {
    if (rstMeasuring) {
      finishRst();
      return;
    }
    if (!S.powered) await powerOn();
    rstMeasuring = true;
    rstSum = 0;
    rstSumSq = 0;
    rstCount = 0;
    rstLeft = RST_SECS * 1000;
    rstReport = '';
    elRstOut.className = 'rst-out';
    elRstOut.textContent = 'Measuring… hold the signal';
    elRstBtn.classList.add('busy');
    elRstBtn.textContent = '■ ' + RST_SECS + 's';
    clearInterval(rstTimer);
    rstTimer = setInterval(() => {
      rstLeft -= 250;
      if (rstLeft <= 0) finishRst();
      else elRstBtn.textContent = '■ ' + Math.max(0, Math.ceil(rstLeft / 1000)) + 's';
    }, 250);
  }

  elRstBtn.addEventListener('click', () => { startRst(); });
  elRstCopy.addEventListener('click', async () => {
    if (!rstReport) return;
    const btn = elRstCopy;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(rstReport);
      } else {
        const ta = document.createElement('textarea');
        ta.value = rstReport;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      btn.textContent = 'COPIED';
    } catch (e) {
      btn.textContent = 'FAILED';
    }
    setTimeout(() => { btn.textContent = 'COPY'; }, 1200);
  });

  // ---- share ----

  elShareBtn.addEventListener('click', () => {
    elShareText.textContent = shareCode();
    elShareModal.classList.remove('hidden');
  });
  $('shareClose').addEventListener('click', () => elShareModal.classList.add('hidden'));
  $('shareCopy').addEventListener('click', async () => {
    const text = elShareText.textContent;
    const btn = $('shareCopy');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      btn.textContent = 'COPIED';
    } catch (e) {
      btn.textContent = 'FAILED';
    }
    setTimeout(() => { btn.textContent = 'Copy'; }, 1200);
  });

  function submitEntry() {
    const raw = elEntryInput.value.trim().replace(/,/g, '.');
    if (!raw) { closeEntry(); return; }
    // a shared tuning code pasted straight in
    const code = parseShareCode(raw);
    if (code) {
      closeEntry();
      tuneTo(code.f, code.mode, code.bw);
      return;
    }
    const hasDot = raw.indexOf('.') >= 0;
    const num = parseFloat(raw);
    if (!isFinite(num) || num <= 0) { closeEntry(); return; }
    let hz;
    if (hasDot) hz = num * 1e6;
    else if (num < 100000) hz = num * 1e3;
    else hz = num;
    closeEntry();
    const idx = BANDS.findIndex((b) => hz >= b.lo && hz <= b.hi);
    if (idx >= 0 && idx !== S.bandIdx) {
      S.bandIdx = idx;
      S.fc = Math.round(hz);
      S.dial = Math.round(hz);
      syncAll();
      tuneDongle();
      refreshChips();
      renderReadout();
      drawKnob();
      needDraw = true;
    } else {
      setDial(hz);
    }
  }

  $('freqBtn').addEventListener('click', openEntry);
  $('entryCancel').addEventListener('click', closeEntry);
  $('entryOk').addEventListener('click', submitEntry);
  elEntryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitEntry();
  });

  // ------------------------------------------------------------------ start

  if (window.ResizeObserver) {
    new ResizeObserver(() => resize()).observe(elScope);
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && S.powered && ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  });

  elStepSel.textContent = STEPS[S.stepIdx] >= 1000 ? STEPS[S.stepIdx] / 1000 + 'k' : String(STEPS[S.stepIdx]);
  elVol.value = String(Math.round(S.volume * 100));
  drawKnob();
  try {
    elRtlHost.value = localStorage.getItem('rtlHost') || '';
    elRtlPort.value = localStorage.getItem('rtlPort') || '1234';
  } catch (e) { /* storage may be off */ }
  refreshSourceUI();
  loadMemories();
  loadDongleSettings();
  updateDsgUI();
  updateEtherUI();
  updateProcUI();
  updateScanUI();
  updateAlertUI();
  renderLog();
  loadSched();
  updateSchedUI();
  if (sched) schedTimer = setInterval(schedTick, 500);
  loadHotlist();
  refreshCwHighlight();
  loadSettings();
  waterfallMap = settings.wfMap;
  updateSettingsUI();
  applyToneAudio();
  loadAtimer();
  updateAtimerUI();
  if (atimer) atimerTimer = setInterval(atimerTick, 500);

  buildChips();
  syncBwSlider();
  renderReadout();
  applySpan();
  resize();
  draw();
  requestAnimationFrame(loop);

  // installable + offline: register the service worker that caches the shell
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* not fatal */ });
    });
  }
})();
