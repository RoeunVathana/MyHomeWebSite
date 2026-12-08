import { useEffect, useRef, useState } from 'react';

/**
 * Ergonomic Phone & iPad Touch Gameplay Controls (PUBG / COD Mobile layout):
 * - Bottom-left: Smooth 360° Analog Thumb Joystick (auto-boosts at outer edge)
 * - Bottom-right: Ergonomic arc with Hold-to-Fire, Jump/Fly Up, Reload (with ammo badge),
 *   Crouch/Fly Down, Boost, TPP/FPP toggle, and contextual Drive/Ride/Fly button.
 */
export default function MobilePlayControls({
  playControlsRef,
  mountStatus,
  combatStats,
}) {
  const baseRef = useRef(null);
  const pointerIdRef = useRef(null);
  const fireIntervalRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false });
  const [isFiring, setIsFiring] = useState(false);

  const stopFiring = () => {
    setIsFiring(false);
    if (fireIntervalRef.current) {
      window.clearInterval(fireIntervalRef.current);
      fireIntervalRef.current = null;
    }
  };

  useEffect(() => () => stopFiring(), []);

  const startFiring = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsFiring(true);
    playControlsRef.current?.shoot?.();
    if (!fireIntervalRef.current) {
      fireIntervalRef.current = window.setInterval(() => {
        playControlsRef.current?.shoot?.();
      }, 115);
    }
  };

  const updateStick = (clientX, clientY) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    const nx = dx / maxR;
    const ny = -dy / maxR;
    const mag = Math.hypot(nx, ny);

    setKnob({ x: dx, y: dy, active: true });
    playControlsRef.current?.setTouchInput(nx, ny, mag > 0.84);
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0, active: false });
    playControlsRef.current?.setTouchInput(0, 0, false);
  };

  const handleStickDown = (e) => {
    e.stopPropagation();
    e.preventDefault();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateStick(e.clientX, e.clientY);
  };

  const handleStickMove = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateStick(e.clientX, e.clientY);
  };

  const handleStickUp = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    resetStick();
  };

  const isFlyingDragon = mountStatus?.mounted && mountStatus?.kind === 'dragon';
  const isFpp = combatStats?.cameraMode === 'first';

  return (
    <div className="mobile-play-controls" aria-label="Touch game controls">
      {/* Compact live mobile stats pill (auto-hidden in Battle Mode where full HUD is shown) */}
      <div className="mobile-combat-badge">
        <span>🎯 {combatStats?.kills ?? 0}</span>
        <span className="mobile-badge-sep">·</span>
        <span>
          🔫 {combatStats?.reloading ? 'RELOAD' : `${combatStats?.ammo ?? 0}/${combatStats?.reserveAmmo >= 900 ? '∞' : combatStats?.reserveAmmo ?? 48}`}
        </span>
      </div>

      {/* Bottom-Left: 360° Smooth Analog Thumb Joystick */}
      <div
        ref={baseRef}
        className={`touch-joystick-base${knob.active ? ' active' : ''}`}
        onPointerDown={handleStickDown}
        onPointerMove={handleStickMove}
        onPointerUp={handleStickUp}
        onPointerCancel={handleStickUp}
        role="slider"
        aria-label="Movement joystick"
        aria-valuetext="Analog 360 movement"
      >
        <span className="joy-dir n">▲</span>
        <span className="joy-dir s">▼</span>
        <span className="joy-dir w">◀</span>
        <span className="joy-dir e">▶</span>
        <div
          className="touch-joystick-knob"
          style={{
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          }}
        />
      </div>

      {/* Bottom-Right: Ergonomic Mobile/iPad Thumb Action Arc */}
      <div className="touch-action-cluster">
        {mountStatus && (
          <button
            type="button"
            className={`touch-act-btn ride-btn${mountStatus.mounted ? ' mounted' : ''}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              playControlsRef.current?.toggleMount();
            }}
          >
            <span className="act-icon">{mountStatus.icon}</span>
            <span className="act-lbl">
              {mountStatus.mounted
                ? 'EXIT'
                : mountStatus.kind === 'car'
                  ? 'DRIVE'
                  : mountStatus.kind === 'dragon'
                    ? 'FLY'
                    : 'RIDE'}
            </span>
          </button>
        )}

        <button
          type="button"
          className={`touch-act-btn cam-btn${isFpp ? ' active' : ''}`}
          onPointerDown={(e) => {
            e.stopPropagation();
            playControlsRef.current?.toggleCameraMode?.();
          }}
        >
          <span className="act-icon">📷</span>
          <span className="act-lbl">{isFpp ? 'FPP' : 'TPP'}</span>
        </button>

        <button
          type="button"
          className="touch-act-btn boost-btn"
          onPointerDown={(e) => {
            e.stopPropagation();
            playControlsRef.current?.setTouchAction('sprint', true);
          }}
          onPointerUp={() => playControlsRef.current?.setTouchAction('sprint', false)}
          onPointerLeave={() => playControlsRef.current?.setTouchAction('sprint', false)}
          onPointerCancel={() => playControlsRef.current?.setTouchAction('sprint', false)}
        >
          <span className="act-icon">⚡</span>
          <span className="act-lbl">BOOST</span>
        </button>

        <button
          type="button"
          className="touch-act-btn down-btn"
          onPointerDown={(e) => {
            e.stopPropagation();
            playControlsRef.current?.setTouchAction('descend', true);
          }}
          onPointerUp={() => playControlsRef.current?.setTouchAction('descend', false)}
          onPointerLeave={() => playControlsRef.current?.setTouchAction('descend', false)}
          onPointerCancel={() => playControlsRef.current?.setTouchAction('descend', false)}
        >
          <span className="act-icon">{isFlyingDragon ? '⬇' : '🧎'}</span>
          <span className="act-lbl">{isFlyingDragon ? 'DOWN' : 'CROUCH'}</span>
        </button>

        <button
          type="button"
          className="touch-act-btn reload-btn"
          onPointerDown={(e) => {
            e.stopPropagation();
            playControlsRef.current?.reload?.();
          }}
        >
          <span className="act-icon">↻</span>
          <span className="act-lbl">
            {combatStats?.reloading ? '...' : `${combatStats?.ammo ?? 0}`}
          </span>
        </button>

        <button
          type="button"
          className={`touch-act-btn fire-btn${isFiring ? ' firing' : ''}`}
          onPointerDown={startFiring}
          onPointerUp={stopFiring}
          onPointerLeave={stopFiring}
          onPointerCancel={stopFiring}
        >
          <span className="act-icon">🔥</span>
          <span className="act-lbl">FIRE</span>
        </button>

        <button
          type="button"
          className="touch-act-btn jump-action-btn"
          onPointerDown={(e) => {
            e.stopPropagation();
            playControlsRef.current?.setTouchAction('jump', true);
            playControlsRef.current?.jump();
          }}
          onPointerUp={() => playControlsRef.current?.setTouchAction('jump', false)}
          onPointerLeave={() => playControlsRef.current?.setTouchAction('jump', false)}
          onPointerCancel={() => playControlsRef.current?.setTouchAction('jump', false)}
        >
          <span className="act-icon">{isFlyingDragon ? '⬆' : '🦘'}</span>
          <span className="act-lbl">{isFlyingDragon ? 'UP' : 'JUMP'}</span>
        </button>
      </div>
    </div>
  );
}
