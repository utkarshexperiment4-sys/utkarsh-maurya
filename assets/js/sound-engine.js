// Pure Web Audio API Tactile Micro-Sound Synthesizer (Muted by Default)

class SoundEngine {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx = new AudioCtx();
      return this.ctx;
    } catch {
      return null;
    }
  }

  isEnabled() {
    return this.enabled;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.playSuccess();
    }
    return this.enabled;
  }

  playTone(freq, durationMs, gainVal, type = 'sine') {
    if (!this.enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.01);
  }

  playClick() {
    this.playTone(540, 10, 0.03, 'triangle');
  }

  playKey() {
    this.playTone(720, 8, 0.02, 'sine');
  }

  playHover() {
    this.playTone(420, 8, 0.012, 'sine');
  }

  playSuccess() {
    this.playTone(620, 14, 0.03, 'sine');
    setTimeout(() => this.playTone(880, 18, 0.025, 'sine'), 45);
  }
}

export const soundEngine = new SoundEngine();
