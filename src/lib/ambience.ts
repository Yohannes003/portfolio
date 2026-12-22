/** A quiet generated drone. No audio files; starts only when a visitor asks. */
export interface Ambience {
  set: (on: boolean) => void;
  /** One deep film-trailer hit. Silent while the sound is off. */
  hit: () => void;
  close: () => void;
}

export function createAmbience(): Ambience {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.connect(master).connect(ctx.destination);

  for (const [freq, level] of [[55, 0.5], [82.4, 0.3], [110.3, 0.22], [164.8, 0.1], [220.6, 0.05]]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const drift = ctx.createOscillator();
    const depth = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.value = level;
    drift.frequency.value = 0.03 + Math.random() * 0.07;
    depth.gain.value = level * 0.6;
    drift.connect(depth).connect(gain.gain);
    osc.connect(gain).connect(filter);
    osc.start();
    drift.start();
  }

  return {
    set: (on) => {
      void ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(on ? 0.13 : 0, ctx.currentTime, on ? 1.2 : 0.25);
    },
    hit: () => {
      const now = ctx.currentTime;
      const boom = ctx.createOscillator();
      const level = ctx.createGain();
      boom.frequency.setValueAtTime(120, now);
      boom.frequency.exponentialRampToValueAtTime(32, now + 0.9);
      level.gain.setValueAtTime(0.0001, now);
      level.gain.exponentialRampToValueAtTime(3.2, now + 0.03);
      level.gain.exponentialRampToValueAtTime(0.0001, now + 3);
      boom.connect(level).connect(master);
      boom.start(now);
      boom.stop(now + 3.1);
    },
    close: () => void ctx.close(),
  };
}
