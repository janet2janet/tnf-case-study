// sound.jsx
// Lightweight Web Audio synthesizer for kinetic-typography SFX.
// All sounds are synthesized on the fly — no audio files needed.

const SoundEngine = (() => {
  let ctx = null;
  let masterGain = null;
  let enabled = false;
  let unlocked = false;
  let reelBuffer = null;   // decoded tick.mp3

  const init = () => {
    if (ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.6;
      masterGain.connect(ctx.destination);
    } catch (e) {
      console.warn('AudioContext not available', e);
    }
  };

  // Load reel.mp3 once and cache the decoded buffer
  const loadReel = () => {
    if (reelBuffer || !ctx) return;
    fetch('tick2.mp3')
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(ab => ctx.decodeAudioData(ab))
      .then(buf => { reelBuffer = buf; console.log('tick2.mp3 loaded ✓'); })
      .catch(e => console.warn('tick2.mp3 load failed:', e));
  };

  const unlock = () => {
    init();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => { unlocked = true; loadReel(); });
    } else {
      unlocked = true;
      loadReel();
    }
  };

  const setEnabled = (v) => { enabled = !!v; if (enabled) unlock(); };
  const setVolume = (v) => { if (masterGain) masterGain.gain.value = v; };
  const isUnlocked = () => unlocked;

  const env = (gain, attack, hold, release, peak = 1) => {
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + attack);
    gain.gain.setValueAtTime(peak, t + attack + hold);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
  };

  // —— Sound primitives ——

  // ── Core mechanical click — lock pawl catching ──────────────────────────────
  // freq: pitch centre (default 2800 = standard click; lower = heavier thunk)
  // vol:  peak gain (default 1)
  const _click = (freq, vol) => {
    if (!enabled || !ctx) return;
    freq = freq || 2800; vol = vol || 1;
    const t = ctx.currentTime;

    // Noise body through bandpass — gives the "clunk" of a physical mechanism
    const dur = 0.022;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 2.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.75, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(masterGain);
    src.start(t); src.stop(t + dur + 0.003);

    // Snap transient — short sine sweep for the mechanical engagement
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.4, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.35, t + 0.010);
    og.gain.setValueAtTime(vol * 0.55, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.013);
    osc.connect(og).connect(masterGain);
    osc.start(t); osc.stop(t + 0.015);
  };

  // Tick — single keypress from tick.mp3
  const tick = () => {
    if (!enabled || !ctx) return;
    const t = ctx.currentTime;
    if (reelBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = reelBuffer;
      src.start(t, 0); // plays full 197ms clip
    }
  };

  // Heavier thunk — big text stomp
  const thud = () => { _click(1100, 1.2); _click(2800, 0.45); };

  // Bright click — stat reveal
  const ding = (freq) => _click(freq ? freq * 0.6 : 3600, 0.9);

  // Soft pop — divider / small element
  const pop = () => _click(2200, 0.7);

  // Double-click — scene transition (two pawl steps)
  const whoosh = () => { _click(2600, 1); setTimeout(() => _click(2400, 0.85), 90); };

  // Bass drop → replaced with a low heavy click
  const drop = () => _click(800, 1.1);

  // Static burst → replaced with 3 rapid clicks (like a lock spinning one position)
  const staticBurst = () => {
    _click(3000, 0.8);
    setTimeout(() => _click(2800, 0.65), 55);
    setTimeout(() => _click(2600, 0.5), 110);
  };

  // Cheer → replaced with a rapid ratchet spin (8 quick clicks decelerating)
  const cheer = () => {
    const gaps = [0, 55, 105, 150, 200, 255, 315, 380];
    gaps.forEach((ms, i) => setTimeout(() => _click(2600 - i * 80, 0.9 - i * 0.08), ms));
  };

  // typeBlip → same as tick but lighter
  const typeBlip = () => _click(3200, 0.6);


  return {
    init, unlock, setEnabled, setVolume, isUnlocked,
    tick, pop, thud, whoosh, ding, staticBurst, cheer, drop, typeBlip,
  };
})();

// React hook: triggers SFX when the playhead crosses cue times.
// `cues` = [{ t: 1.2, s: 'thud' }, { t: 2.0, s: 'pop' }, ...]
function useSoundCues(cues, enabled = true) {
  const { time, playing } = useTimeline();
  const lastTimeRef = React.useRef(time);

  React.useEffect(() => {
    const prev = lastTimeRef.current;
    if (!playing || !enabled || Math.abs(time - prev) > 0.4) {
      // skip on scrub (large jumps) or paused
      lastTimeRef.current = time;
      return;
    }
    for (const cue of cues) {
      if (prev < cue.t && time >= cue.t) {
        const fn = SoundEngine[cue.s];
        if (fn) fn(cue.arg);
      }
    }
    lastTimeRef.current = time;
  }, [time, playing, enabled, cues]);
}

Object.assign(window, { SoundEngine, useSoundCues });
