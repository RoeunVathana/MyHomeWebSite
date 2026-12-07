/**
 * Zero-dependency Web Audio 3D World Sound Engine:
 * - Dynamic Car Engine (revs smoothly with driving speed & turbo boost!)
 * - Animal & Dragon sounds (Dragon roar + fire breath + wingbeats, Lion roar, Elephant trumpet, hoofbeats)
 * - Express Train whistle & Railroad Crossing bell (spatial distance attenuation)
 * - Punchy Shotgun blast & hit impact
 */
export function createWorldAudio() {
  let ctx = null;
  let muted = false;
  let noiseBuffer = null;

  // Continuous car engine oscillator nodes
  let engineOsc = null;
  let engineSub = null;
  let engineGain = null;
  let engineFilter = null;

  let stepTimer = 0;
  let bellTimer = 0;
  let hornCooldown = 0;

  const ensureContext = () => {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const len = ctx.sampleRate * 1.0;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBuffer = buf;
    }
    return ctx;
  };

  // Unlock audio cleanly on first user gesture
  const unlock = () => {
    ensureContext();
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  const startCarEngine = () => {
    const c = ensureContext();
    if (!c || engineOsc) return;
    engineOsc = c.createOscillator();
    engineSub = c.createOscillator();
    engineFilter = c.createBiquadFilter();
    engineGain = c.createGain();

    engineOsc.type = 'sawtooth';
    engineSub.type = 'triangle';
    engineOsc.frequency.value = 62;
    engineSub.frequency.value = 31;

    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 260;

    engineGain.gain.value = 0.001;

    engineOsc.connect(engineFilter);
    engineSub.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(c.destination);

    engineOsc.start();
    engineSub.start();
  };

  const stopCarEngine = () => {
    if (!engineOsc) return;
    try {
      engineOsc.stop();
      engineSub.stop();
      engineOsc.disconnect();
      engineSub.disconnect();
      engineFilter.disconnect();
      engineGain.disconnect();
    } catch {
      // ignore
    }
    engineOsc = null;
    engineSub = null;
    engineFilter = null;
    engineGain = null;
  };

  const playNoiseBurst = (duration, filterFreq, gainVal, q = 1.0) => {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = q;
    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration);
  };

  const playDragonRoar = () => {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    const filter = c.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.72);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.72);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.76);
    playNoiseBurst(0.65, 320, 0.12, 0.8);
  };

  const playLionRoar = () => {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.55);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.6);
    playNoiseBurst(0.45, 420, 0.09, 1.2);
  };

  const playElephantTrumpet = () => {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.62);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.66);
  };

  const playAnimalChirp = () => {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.28);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.31);
  };

  const playCarStart = () => {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(75, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.36);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  };

  return {
    setMuted(isMuted) {
      muted = Boolean(isMuted);
      if (muted) {
        stopCarEngine();
      }
    },

    isMuted() {
      return muted;
    },

    playMountSound(kind) {
      if (muted) return;
      if (kind === 'car') {
        playCarStart();
        startCarEngine();
      } else if (kind === 'dragon') {
        playDragonRoar();
      } else if (kind === 'lion') {
        playLionRoar();
      } else if (kind === 'elephant') {
        playElephantTrumpet();
      } else {
        playAnimalChirp();
      }
    },

    playDismountSound() {
      stopCarEngine();
    },

    playShotgun(isDragon = false) {
      if (muted) return;
      if (isDragon) {
        // Dragon Fire Breath whoosh!
        playNoiseBurst(0.45, 580, 0.2, 0.7);
        playDragonRoar();
        return;
      }
      // Punchy Shotgun Boom
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.18);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.21);
      playNoiseBurst(0.16, 950, 0.18, 0.9);
    },

    playHit() {
      if (muted) return;
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.08);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    },

    updateDrivingAndAmbient({ dt, activeMount, speed, trainDist, crossingNear }) {
      if (muted) {
        stopCarEngine();
        return;
      }
      hornCooldown = Math.max(0, hornCooldown - dt);

      // 1. Dynamic Car Engine Revving
      if (activeMount?.kind === 'car') {
        startCarEngine();
        if (engineOsc && ctx) {
          const ratio = Math.min(1.5, speed / 14);
          const targetFreq = 58 + ratio * 115;
          engineOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.08);
          engineSub.frequency.setTargetAtTime(targetFreq * 0.5, ctx.currentTime, 0.08);
          engineFilter.frequency.setTargetAtTime(220 + ratio * 650, ctx.currentTime, 0.08);
          engineGain.gain.setTargetAtTime(0.045 + ratio * 0.045, ctx.currentTime, 0.08);
        }
      } else {
        stopCarEngine();
      }

      // 2. Rhythmic Animal Gallop / Elephant Steps / Dragon Wing Whoosh while riding!
      if (activeMount && activeMount.kind !== 'car') {
        stepTimer -= dt;
        const interval =
          activeMount.kind === 'dragon'
            ? 0.55
            : activeMount.kind === 'elephant'
              ? 0.52
              : Math.max(0.22, 0.44 - speed * 0.015);
        if (stepTimer <= 0 && (speed > 0.6 || activeMount.kind === 'dragon')) {
          stepTimer = interval;
          if (activeMount.kind === 'dragon') {
            playNoiseBurst(0.24, 240, 0.075, 0.7);
          } else if (activeMount.kind === 'elephant') {
            playNoiseBurst(0.12, 120, 0.09, 1.4);
          } else {
            playNoiseBurst(0.06, 360, 0.055, 1.5);
          }
        }
      }

      // 3. Spatial Express Train Horn Whistle & Railroad Crossing Bell!
      if (crossingNear && trainDist < 48) {
        const vol = Math.max(0.015, (1 - trainDist / 48) * 0.085);
        bellTimer -= dt;
        if (bellTimer <= 0) {
          bellTimer = 0.48;
          const c = ensureContext();
          if (c) {
            const now = c.currentTime;
            const osc = c.createOscillator();
            const g = c.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1180, now);
            g.gain.setValueAtTime(vol, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
            osc.connect(g);
            g.connect(c.destination);
            osc.start(now);
            osc.stop(now + 0.34);
          }
        }
        if (hornCooldown <= 0 && trainDist < 34) {
          hornCooldown = 9.0;
          const c = ensureContext();
          if (c) {
            const now = c.currentTime;
            for (const freq of [293.66, 369.99]) {
              const osc = c.createOscillator();
              const g = c.createGain();
              osc.type = 'sawtooth';
              osc.frequency.setValueAtTime(freq, now);
              const f = c.createBiquadFilter();
              f.type = 'lowpass';
              f.frequency.value = 900;
              g.gain.setValueAtTime(vol * 0.85, now);
              g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
              osc.connect(f);
              f.connect(g);
              g.connect(c.destination);
              osc.start(now);
              osc.stop(now + 0.8);
            }
          }
        }
      }
    },

    dispose() {
      stopCarEngine();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
