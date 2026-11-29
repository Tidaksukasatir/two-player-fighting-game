// Ember Clash — small procedural sounds (Web Audio, no files). Everything is
// guarded: if audio is unavailable the game plays silently and never errors.
export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.16;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') void ctx.resume();
    } catch {
      ctx = null;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ctx || !master) return;
    try {
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // A sound that cannot play is never worth an error.
    }
  }

  function noise(dur, vol, low) {
    if (!ctx || !master) return;
    try {
      const t0 = ctx.currentTime;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = low;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(t0);
    } catch {
      // As above.
    }
  }

  return {
    ensure,
    play(name) {
      if (!ctx) return;
      if (name === 'jab') { tone(210, 0.06, 'square', 0.5); noise(0.05, 0.25, 3000); }
      else if (name === 'kick') { tone(120, 0.12, 'triangle', 0.8, 60); noise(0.1, 0.4, 1800); }
      else if (name === 'block') { tone(880, 0.045, 'square', 0.3); }
      else if (name === 'special') { tone(320, 0.18, 'sawtooth', 0.4, 980); }
      else if (name === 'projectileHit') { tone(160, 0.09, 'square', 0.5, 90); noise(0.08, 0.3, 2400); }
      else if (name === 'ko') { tone(95, 0.5, 'sine', 0.9, 38); noise(0.4, 0.5, 900); }
      else if (name === 'round') { tone(660, 0.09, 'sine', 0.5); setTimeout(() => tone(880, 0.14, 'sine', 0.5), 90); }
      else if (name === 'fight') { tone(440, 0.07, 'square', 0.45); setTimeout(() => tone(660, 0.12, 'square', 0.45), 70); }
      else if (name === 'jump') { tone(300, 0.08, 'sine', 0.25, 520); }
    },
  };
}
