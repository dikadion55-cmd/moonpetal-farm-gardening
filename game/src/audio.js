// Moonpetal Farm — small synthesized sounds, no audio files.
// A soft pluck when you plant, a shimmer when you water, a chime when
// you harvest, and a low moon-note when the day ends.

export class Chimes {
  constructor() {
    this.ctx = null;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  note(freq, delay, dur, type, gain) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + delay + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + dur + 0.05);
  }

  plant() { this.note(392, 0, 0.18, 'triangle', 0.12); this.note(523, 0.06, 0.2, 'triangle', 0.1); }
  water() { this.note(660, 0, 0.12, 'sine', 0.08); this.note(880, 0.08, 0.16, 'sine', 0.08); }
  harvest() { this.note(523, 0, 0.14, 'triangle', 0.12); this.note(659, 0.07, 0.14, 'triangle', 0.12); this.note(784, 0.14, 0.24, 'triangle', 0.12); }
  buy() { this.note(587, 0, 0.1, 'square', 0.05); }
  dayEnd() { this.note(262, 0, 0.5, 'sine', 0.1); this.note(392, 0.15, 0.5, 'sine', 0.08); }
  denied() { this.note(180, 0, 0.15, 'square', 0.05); }
}
