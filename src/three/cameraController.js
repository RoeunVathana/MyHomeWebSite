import * as THREE from 'three';
import { DEFAULT_CAMERA, STORES, STORE_LIST } from '../config/stores';

export function getResponsiveFov(width, height) {
  const aspect = width / Math.max(height, 1);
  if (aspect < 0.62) return 72;
  if (aspect < 0.78) return 64;
  if (aspect < 1.05) return 54;
  if (aspect < 1.35) return 46;
  return 42;
}

function easeInOutQuint(t) {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function quadBezierPoint(p0, p1, p2, t, out) {
  const inv = 1 - t;
  out.set(
    inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
    inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
    inv * inv * p0.z + 2 * inv * t * p1.z + t * t * p2.z
  );
  return out;
}

/**
 * Manages ultra-smooth Bezier camera flights, momentum-damped wheel zoom,
 * cursor-guided doorway steering, scroll-to-enter proximity, and ground clamping.
 */
export function createCameraController(camera, controls, baseFov) {
  const scratchOffset = new THREE.Vector3();
  let heightSampler = null;

  const sampleGroundY = (x, z) => (heightSampler ? heightSampler(x, z) : 0);

  const ctrl = {
    baseFov,
    targetFov: baseFov,
    flight: null,
    wheelGoal: null,
    zoomVelocity: 0,
    scrollEnterArmed: true,
    pendingEnter: null,

    setHeightSampler(fn) {
      heightSampler = fn || null;
    },

    setBaseFov(fov) {
      ctrl.baseFov = fov;
      if (!ctrl.flight) {
        ctrl.targetFov = fov;
      }
    },

    cancelFlight() {
      ctrl.flight = null;
      ctrl.pendingEnter = null;
      ctrl.targetFov = ctrl.baseFov;
    },

    startCommand(command, onDoorTarget) {
      if (!command) return;
      ctrl.zoomVelocity = 0;
      ctrl.wheelGoal = null;

      if (command.type === 'enter') {
        const cfg = STORES[command.key];
        if (!cfg) return;
        onDoorTarget(cfg.key);

        const startPos = camera.position.clone();
        const endPos = new THREE.Vector3(...cfg.enterPosition);
        // Sweeping curved control point in front of the store doorway
        const midPos = new THREE.Vector3(
          THREE.MathUtils.lerp(startPos.x, cfg.centerX, 0.72),
          Math.max(2.3, THREE.MathUtils.lerp(startPos.y, 2.35, 0.55)),
          Math.max(5.8, THREE.MathUtils.lerp(startPos.z, 6.2, 0.6))
        );

        ctrl.flight = {
          startPos,
          midPos,
          endPos,
          startTarget: controls.target.clone(),
          endTarget: new THREE.Vector3(...cfg.enterTarget),
          elapsed: 0,
          duration: 1.25,
          mode: 'enter',
        };
        ctrl.targetFov = Math.max(ctrl.baseFov - 4, 34);
        ctrl.pendingEnter = { key: cfg.key, elapsed: 0, completed: false };
      } else if (command.type === 'store') {
        const cfg = STORES[command.key];
        if (!cfg) return;
        onDoorTarget(cfg.key);

        const startPos = camera.position.clone();
        const endPos = new THREE.Vector3(...cfg.position);
        const midPos = startPos.clone().lerp(endPos, 0.5);
        midPos.y += 0.65;

        ctrl.flight = {
          startPos,
          midPos,
          endPos,
          startTarget: controls.target.clone(),
          endTarget: new THREE.Vector3(...cfg.target),
          elapsed: 0,
          duration: 1.0,
          mode: 'store',
        };
        ctrl.targetFov = ctrl.baseFov;
        ctrl.pendingEnter = null;
      } else if (command.type === 'reset') {
        onDoorTarget(null);
        const startPos = camera.position.clone();
        const endPos = new THREE.Vector3(...DEFAULT_CAMERA.position);
        const midPos = startPos.clone().lerp(endPos, 0.5);
        midPos.y += 1.0;

        ctrl.flight = {
          startPos,
          midPos,
          endPos,
          startTarget: controls.target.clone(),
          endTarget: new THREE.Vector3(...DEFAULT_CAMERA.target),
          elapsed: 0,
          duration: 1.05,
          mode: 'reset',
        };
        ctrl.targetFov = ctrl.baseFov;
        ctrl.pendingEnter = null;
      }
    },

    handleWheel(event, { hoveredStoreKey, isWebsiteOpen }) {
      if (isWebsiteOpen || ctrl.pendingEnter) return;
      event.preventDefault();

      // Cancel any active flight smoothly if user scrolls manually
      if (ctrl.flight) {
        ctrl.flight = null;
        ctrl.targetFov = ctrl.baseFov;
      }

      // Normalize wheel delta across mouse wheels & trackpads
      const clampedDelta = THREE.MathUtils.clamp(event.deltaY, -120, 120);
      ctrl.zoomVelocity += clampedDelta * 0.042;
      ctrl.zoomVelocity = THREE.MathUtils.clamp(ctrl.zoomVelocity, -22, 22);

      if (event.deltaY < 0 && hoveredStoreKey) {
        const store = STORES[hoveredStoreKey];
        if (store) {
          if (!ctrl.wheelGoal) ctrl.wheelGoal = new THREE.Vector3();
          ctrl.wheelGoal.set(store.centerX, 1.55, 0.1);
        }
      } else if (event.deltaY > 0) {
        ctrl.wheelGoal = null;
      }
    },

    update({
      dt,
      autoRotate,
      isWebsiteOpen,
      openDoorKey,
      doorRigs,
      onOpenDoor,
      onScrollEnterStore,
      onEnterComplete,
    }) {
      // 1. Smoothly animate camera FOV
      if (Math.abs(camera.fov - ctrl.targetFov) > 0.02) {
        const fovAlpha = 1 - Math.exp(-5.0 * dt);
        camera.fov += (ctrl.targetFov - camera.fov) * fovAlpha;
        camera.updateProjectionMatrix();
      }

      // 2. Silky Bezier Camera Flight (no OrbitControls damping fight during flight)
      if (ctrl.flight) {
        const f = ctrl.flight;
        f.elapsed += dt;
        const raw = Math.min(f.elapsed / f.duration, 1);
        const eased =
          f.mode === 'enter' ? easeInOutQuint(raw) : easeOutQuart(raw);

        quadBezierPoint(f.startPos, f.midPos, f.endPos, eased, camera.position);
        controls.target.lerpVectors(f.startTarget, f.endTarget, eased);
        camera.lookAt(controls.target);

        if (raw >= 1) {
          camera.position.copy(f.endPos);
          controls.target.copy(f.endTarget);
          ctrl.flight = null;
          controls.update();
        }
      } else {
        // 3. Smooth Momentum-Damped Wheel Zoom
        if (Math.abs(ctrl.zoomVelocity) > 0.005) {
          scratchOffset.subVectors(camera.position, controls.target);
          const dist = scratchOffset.length();
          const nextDist = THREE.MathUtils.clamp(
            dist + ctrl.zoomVelocity * dt * (0.48 + dist * 0.048),
            controls.minDistance,
            controls.maxDistance
          );
          scratchOffset.setLength(nextDist);
          camera.position.copy(controls.target).add(scratchOffset);
          ctrl.zoomVelocity *= Math.exp(-5.8 * dt);
        } else {
          ctrl.zoomVelocity = 0;
        }

        // 4. Smooth Cursor-Guided Doorway Steering
        if (ctrl.wheelGoal) {
          const steerAlpha = 1 - Math.exp(-6.5 * dt);
          controls.target.lerp(ctrl.wheelGoal, steerAlpha);
          if (controls.target.distanceTo(ctrl.wheelGoal) < 0.03) {
            ctrl.wheelGoal = null;
          }
        }

        // 5. Slow 360° Auto-Orbit when idle
        controls.autoRotate =
          Boolean(autoRotate) &&
          !ctrl.pendingEnter &&
          !isWebsiteOpen &&
          !openDoorKey &&
          Math.abs(ctrl.zoomVelocity) < 0.05;

        controls.update();
      }

      // 6. Terrain-Aware Sky-Look Ground Clearance:
      //    Samples actual hill/terrain height under the camera so orbiting behind hills
      //    NEVER clips inside a hill (zero floating trees or sky-void cutouts!),
      //    while still letting you freely tilt UP to see the sky, clouds, sun & moon!
      const camGroundY = sampleGroundY(camera.position.x, camera.position.z);
      const minCamY = Math.max(1.65, camGroundY + 1.25);
      if (camera.position.y < minCamY) {
        const lift = minCamY - camera.position.y;
        camera.position.y += lift;
        controls.target.y += lift;
      } else if (!ctrl.flight && controls.target.y > 3.6 && camera.position.y > minCamY) {
        const drop = Math.min(controls.target.y - 3.6, camera.position.y - minCamY);
        camera.position.y -= drop;
        controls.target.y -= drop;
      }
      if (controls.target.y < 1.2) controls.target.y = 1.2;

      // 7. Scroll-Zoom Proximity Door Opening & Auto-Enter
      let proximityKey = null;
      let proximityOpen = 0;

      if (camera.position.z > 6.5) {
        ctrl.scrollEnterArmed = true;
      }

      if (!isWebsiteOpen && !ctrl.pendingEnter && !ctrl.flight) {
        let bestStore = null;
        let bestDx = Infinity;
        for (const store of STORE_LIST) {
          const dx = Math.abs(camera.position.x - store.centerX);
          if (dx < 1.55 && dx < bestDx) {
            bestDx = dx;
            bestStore = store;
          }
        }

        if (bestStore && camera.position.y < 3.8) {
          const dz = camera.position.z - 1.06;
          if (dz > -0.6 && dz < 5.6) {
            proximityKey = bestStore.key;
            proximityOpen = THREE.MathUtils.clamp((5.6 - dz) / 3.2, 0, 1);

            // Only open website when actively scrolling inward into the home doorway
            if (dz < 2.1 && ctrl.zoomVelocity < -0.15 && ctrl.scrollEnterArmed) {
              ctrl.scrollEnterArmed = false;
              ctrl.zoomVelocity = 0;
              onOpenDoor(bestStore.key);
              onScrollEnterStore?.(bestStore.key);
            }
          }
        }
      }

      // 8. Complete Click-to-Enter Door Transition
      if (ctrl.pendingEnter && !ctrl.pendingEnter.completed) {
        ctrl.pendingEnter.elapsed += dt;
        const activeDoor = doorRigs[ctrl.pendingEnter.key];
        const doorOpened = activeDoor ? activeDoor.progress > 0.85 : true;
        const flightDone = !ctrl.flight;

        if ((doorOpened && flightDone) || ctrl.pendingEnter.elapsed >= 1.35) {
          ctrl.pendingEnter.completed = true;
          onEnterComplete?.(ctrl.pendingEnter.key);
        }
      }

      return { proximityKey, proximityOpen };
    },
  };

  return ctrl;
}
