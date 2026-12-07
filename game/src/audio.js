// The Clockwork Lighthouse — WebAudio-synthesised sounds only.
// No audio files, no network. Every sound is built from oscillators.
let ctx = null;
let muted = false;

function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      return null;
    }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, vol, when, slideTo) {
  const c = ac();
  if (!c || muted) return;
  const t0 = c.currentTime + (when || 0);
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || "sine";
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export const AudioFX = {
  click() {
    tone(720, 0.07, "triangle", 0.08);
  },
  chime() {
    tone(880, 0.35, "sine", 0.1);
    tone(1318, 0.5, "sine", 0.07, 0.08);
  },
  gull() {
    tone(1400, 0.16, "sawtooth", 0.05, 0, 900);
    tone(1500, 0.14, "sawtooth", 0.04, 0.18, 1000);
  },
  tick() {
    tone(1800, 0.04, "square", 0.04);
  },
  bell() {
    tone(523, 1.4, "sine", 0.14);
    tone(784, 1.1, "sine", 0.08, 0.02);
    tone(1046, 0.8, "sine", 0.05, 0.04);
  },
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, "triangle", 0.1, i * 0.12));
  },
  // A soft low knock for locked doors and wrong combinations.
  knock() {
    tone(180, 0.12, "sine", 0.12);
    tone(140, 0.14, "sine", 0.1, 0.1);
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
};
