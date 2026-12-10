/* Generated sound for TurboPi Quest: Web Audio oscillators only, no audio files.
   Starts on the first user click (browser rule) and degrades silently where Web Audio is missing. */
(function (root) {
  function pingInterval(cm) {
    if (cm == null || cm > 150) return null;
    if (cm <= 20) return 0.12;
    return +(0.12 + (cm - 20) / 130 * 0.88).toFixed(4);
  }
  function humFreq(speed) { return 60 + 120 * Math.max(0, Math.min(1, speed)); }

  function createAudio() {
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    const VOL = 0.45;
    let ctx = null, master = null, hum = null, humGain = null, filt = null, pingT = 0, muted = false;
    const a = { started: false };

    a.start = () => {
      if (a.started || !AC) return;
      try {
        ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : VOL; master.connect(ctx.destination);
        hum = ctx.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 60;
        filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
        humGain = ctx.createGain(); humGain.gain.value = 0;
        hum.connect(filt); filt.connect(humGain); humGain.connect(master); hum.start();
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        a.started = true;
      } catch (e) { a.started = false; }
    };
    a.setMuted = (b) => { muted = !!b; if (master) master.gain.value = muted ? 0 : VOL; };
    a.muted = () => muted;
    a.gainValue = () => master ? master.gain.value : null;

    function tone(type, f0, f1, dur, vol, when) {
      if (!a.started) return;
      const t = ctx.currentTime + (when || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
    }

    a.update = (s, dt) => {
      if (!a.started) return;
      const t = ctx.currentTime, sp = Math.max(0, Math.min(1, s.speed || 0));
      hum.frequency.setTargetAtTime(humFreq(sp), t, 0.08);
      humGain.gain.setTargetAtTime(sp > 0.02 ? 0.035 + 0.06 * sp : 0, t, 0.12);
      const iv = pingInterval(s.sonarCm);
      if (iv == null) { pingT = 0; return; }
      pingT += dt;
      if (pingT >= iv) { pingT = 0; tone('sine', 1760, 1500, 0.07, 0.12); }
    };
    a.horn = () => { tone('square', 415, 0, 0.32, 0.06); tone('square', 520, 0, 0.32, 0.05); };
    a.chime = () => { [659, 784, 988].forEach((f, i) => tone('triangle', f, 0, 0.35, 0.1, i * 0.09)); };
    return a;
  }

  const api = { pingInterval, humFreq, createAudio };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameAudio = api;
})(typeof window !== 'undefined' ? window : globalThis);
