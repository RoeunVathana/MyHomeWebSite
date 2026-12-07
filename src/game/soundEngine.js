// Procedural Web Audio API sound effects (zero external audio files needed)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.15, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise(duration, filterFreq = 900, gainVal = 0.2) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  playGunshot(weaponKey, distanceFactor = 1) {
    const vol = Math.max(0.03, Math.min(1, distanceFactor));
    if (weaponKey === 'pistol') {
      this.playNoise(0.09, 1800, 0.22 * vol);
      this.playTone(220, 0.08, 'triangle', 0.14 * vol, 70);
    } else if (weaponKey === 'ak47') {
      this.playNoise(0.11, 1400, 0.26 * vol);
      this.playTone(165, 0.09, 'sawtooth', 0.16 * vol, 55);
    } else if (weaponKey === 'shotgun') {
      this.playNoise(0.22, 950, 0.36 * vol);
      this.playTone(120, 0.16, 'sawtooth', 0.22 * vol, 40);
    } else if (weaponKey === 'sniper') {
      this.playNoise(0.28, 2200, 0.34 * vol);
      this.playTone(320, 0.22, 'sawtooth', 0.2 * vol, 45);
    }
  }

  playReload() {
    this.playTone(520, 0.05, 'square', 0.08, 380);
    setTimeout(() => this.playTone(760, 0.06, 'square', 0.09, 920), 110);
  }

  playPickup() {
    this.playTone(540, 0.08, 'sine', 0.12, 820);
    setTimeout(() => this.playTone(820, 0.1, 'sine', 0.12, 1080), 65);
  }

  playDoor() {
    this.playTone(160, 0.18, 'sawtooth', 0.07, 230);
  }

  playFootstep() {
    this.playNoise(0.035, 360, 0.045);
  }

  playCrateBreak() {
    this.playNoise(0.18, 650, 0.25);
    this.playTone(110, 0.14, 'triangle', 0.15, 45);
  }

  playExplosion() {
    this.playNoise(0.45, 420, 0.42);
    this.playTone(95, 0.38, 'sawtooth', 0.25, 28);
  }
}

export const soundEngine = new SoundEngine();
