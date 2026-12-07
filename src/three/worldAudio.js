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
      if (kind === 'car' || kind === 'moto') {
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

    playWeaponFire(weaponId = 'shotgun', isDragon = false) {
      if (muted) return;
      if (isDragon) {
        playNoiseBurst(0.45, 580, 0.2, 0.7);
        playDragonRoar();
        return;
      }
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;

      const tone = (type, fStart, fEnd, dur, vol, delay = 0) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(fStart, now + delay);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), now + delay + dur);
        g.gain.setValueAtTime(vol, now + delay);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.01);
      };

      if (weaponId === 'pistol') {
        tone('triangle', 320, 65, 0.09, 0.2);
        playNoiseBurst(0.08, 1850, 0.16, 1.3);
      } else if (weaponId === 'assault') {
        tone('sawtooth', 220, 52, 0.1, 0.17);
        playNoiseBurst(0.11, 1350, 0.18, 1.0);
      } else if (weaponId === 'smg') {
        tone('square', 280, 75, 0.065, 0.13);
        playNoiseBurst(0.065, 2100, 0.14, 1.4);
      } else if (weaponId === 'precision') {
        tone('sawtooth', 480, 42, 0.26, 0.24);
        tone('sine', 1600, 320, 0.18, 0.11, 0.01);
        playNoiseBurst(0.24, 1100, 0.24, 0.8);
      } else if (weaponId === 'laser') {
        tone('sawtooth', 1480, 260, 0.15, 0.15);
        tone('sine', 2200, 520, 0.12, 0.1);
        playNoiseBurst(0.09, 3200, 0.08, 2.0);
      } else if (weaponId === 'energy') {
        tone('sawtooth', 190, 34, 0.3, 0.26);
        tone('sine', 720, 140, 0.24, 0.15);
        playNoiseBurst(0.22, 680, 0.2, 0.7);
      } else {
        // Punchy Shotgun Boom + crisp pump crack
        tone('triangle', 175, 34, 0.2, 0.28);
        playNoiseBurst(0.18, 920, 0.22, 0.85);
        tone('square', 620, 240, 0.04, 0.06, 0.19);
      }
    },

    playShotgun(isDragon = false) {
      this.playWeaponFire('shotgun', isDragon);
    },

    playReload(weaponId = 'assault', duration = 1.05) {
      if (muted) return;
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const d = Math.max(0.65, Math.min(2.0, Number(duration) || 1.05));

      const mechClick = (delay, fStart, fEnd, dur, vol, noiseFreq) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(fStart, now + delay);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), now + delay + dur);
        g.gain.setValueAtTime(vol, now + delay);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.01);

        if (noiseBuffer && noiseFreq) {
          const src = c.createBufferSource();
          src.buffer = noiseBuffer;
          const filter = c.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(noiseFreq, now + delay);
          filter.Q.value = 2.4;
          const ng = c.createGain();
          ng.gain.setValueAtTime(vol * 0.85, now + delay);
          ng.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
          src.connect(filter);
          filter.connect(ng);
          ng.connect(c.destination);
          src.start(now + delay);
          src.stop(now + delay + dur + 0.01);
        }
      };

      if (weaponId === 'laser' || weaponId === 'energy') {
        // Sci-fi energy cell eject + power-up recharge hum
        mechClick(0.02, 420, 180, 0.08, 0.14, 1800);
        mechClick(d * 0.45, 220, 680, 0.22, 0.13, 1200);
        mechClick(d * 0.84, 680, 1280, 0.12, 0.12, 2600);
      } else {
        // 1. Mag out click-slide
        mechClick(0.02, 520, 210, 0.08, 0.16, 2200);
        // 2. Fresh mag lock-in snap
        mechClick(d * 0.46, 240, 480, 0.09, 0.18, 1600);
        // 3. Metallic bolt rack (chk-chk!)
        mechClick(d * 0.78, 760, 420, 0.06, 0.15, 2800);
        mechClick(d * 0.88, 940, 560, 0.07, 0.17, 3200);
      }
    },

    playEmptyClick() {
      if (muted) return;
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.035);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    },

    playWeaponSwitch() {
      if (muted) return;
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
      g.gain.setValueAtTime(0.1, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.075);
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

      // 1. Dynamic Car & Moto GS Engine Revving
      if (activeMount?.kind === 'car' || activeMount?.kind === 'moto') {
        startCarEngine();
        if (engineOsc && ctx) {
          const isMoto = activeMount.kind === 'moto';
          const ratio = Math.min(1.6, speed / (isMoto ? 16 : 14));
          const targetFreq = isMoto ? 74 + ratio * 155 : 58 + ratio * 115;
          engineOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.07);
          engineSub.frequency.setTargetAtTime(targetFreq * 0.5, ctx.currentTime, 0.07);
          engineFilter.frequency.setTargetAtTime(240 + ratio * 760, ctx.currentTime, 0.07);
          engineGain.gain.setTargetAtTime(0.048 + ratio * 0.048, ctx.currentTime, 0.07);
        }
      } else {
        stopCarEngine();
      }

      // 2. Rhythmic Animal Gallop / Elephant Steps / Dragon Wing Whoosh while riding!
      if (activeMount && activeMount.kind !== 'car' && activeMount.kind !== 'moto') {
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
