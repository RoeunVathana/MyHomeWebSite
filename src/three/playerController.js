import * as THREE from 'three';
import { STORE_LIST } from '../config/stores';

function shortestAngleDelta(from, to) {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Builds a stylish low-poly 3D playable cyber-avatar matching the scene's art style.
 */
function createPlayerMesh() {
  const root = new THREE.Group();
  root.name = 'PlayableHero';

  const jacketMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.35,
    metalness: 0.35,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: '#f5d0b5',
    roughness: 0.6,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.55,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: '#334155',
    roughness: 0.5,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    roughness: 0.35,
  });
  const neonMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: new THREE.Color('#38bdf8'),
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const limeMat = new THREE.MeshStandardMaterial({
    color: '#a3e635',
    emissive: new THREE.Color('#a3e635'),
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  // Glowing ground ring under the player so you always see where you are
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.025, 10, 32),
    limeMat
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.03;
  root.add(ring);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Legs (pivoted at hip y = 0.54)
  const legL = new THREE.Group();
  legL.position.set(-0.12, 0.54, 0);
  const legLMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.44, 0.17),
    pantsMat
  );
  legLMesh.position.y = -0.22;
  const shoeL = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.11, 0.25),
    shoeMat
  );
  shoeL.position.set(0, -0.46, 0.04);
  legL.add(legLMesh, shoeL);

  const legR = new THREE.Group();
  legR.position.set(0.12, 0.54, 0);
  const legRMesh = legLMesh.clone();
  const shoeR = shoeL.clone();
  legR.add(legRMesh, shoeR);

  // Torso + Neon Hoodie Trim + Glowing Cyber Backpack
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.52, 0.28),
    jacketMat
  );
  torso.position.y = 0.82;

  const chestStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.44, 0.295),
    neonMat
  );
  chestStrip.position.y = 0.82;

  const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.36, 0.16),
    jacketMat
  );
  backpack.position.set(0, 0.84, -0.2);
  const packCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.14, 0.04),
    limeMat
  );
  packCore.position.set(0, 0.86, -0.285);

  // Arms (pivoted at shoulder y = 1.02)
  const armL = new THREE.Group();
  armL.position.set(-0.31, 1.02, 0);
  const armLMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.44, 0.15),
    jacketMat
  );
  armLMesh.position.y = -0.2;
  const cuffL = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.05, 0.16),
    neonMat
  );
  cuffL.position.y = -0.38;
  armL.add(armLMesh, cuffL);

  const armR = new THREE.Group();
  armR.position.set(0.31, 1.02, 0);
  const armRMesh = armLMesh.clone();
  const cuffR = cuffL.clone();
  armR.add(armRMesh, cuffR);

  // Head + Hair + Glowing Cyber Visor
  const head = new THREE.Group();
  head.position.set(0, 1.28, 0);
  const headBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.38, 0.38),
    skinMat
  );
  const hairTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.41, 0.14, 0.41),
    hairMat
  );
  hairTop.position.set(0, 0.15, -0.01);
  const hairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.41, 0.3, 0.14),
    hairMat
  );
  hairBack.position.set(0, 0.02, -0.15);
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.11, 0.06),
    neonMat
  );
  visor.position.set(0, 0.02, 0.185);
  head.add(headBox, hairTop, hairBack, visor);

  bodyGroup.add(legL, legR, torso, chestStrip, backpack, packCore, armL, armR, head);

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  root.visible = false;
  return { root, bodyGroup, legL, legR, armL, armR, head, ring };
}

/**
 * Third-person playable character controller with WASD/Arrow + Touch D-pad input,
 * smooth acceleration, jumping, wall collision, automatic door opening, and
 * walk-into-home website entry.
 */
export function createPlayerController(scene, camera, controls) {
  const avatar = createPlayerMesh();
  scene.add(avatar.root);

  const SPAWN_POS = new THREE.Vector3(0, 0.14, 6.2);
  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
  };
  const touchInput = { x: 0, y: 0, sprint: false };

  const velocity = new THREE.Vector3();
  const moveDir = new THREE.Vector3();
  const camForward = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const desiredCamPos = new THREE.Vector3();
  const desiredTarget = new THREE.Vector3();

  const state = {
    active: false,
    facingYaw: Math.PI, // Facing -Z (toward the 4 homes)
    verticalVel: 0,
    jumpOffset: 0,
    walkCycle: 0,
    enterArmed: true,
    nearbyStoreKey: null,
  };

  const resetToSpawn = (zOverride = SPAWN_POS.z, xOverride = SPAWN_POS.x) => {
    avatar.root.position.set(xOverride, SPAWN_POS.y, zOverride);
    avatar.root.rotation.y = Math.PI;
    state.facingYaw = Math.PI;
    velocity.set(0, 0, 0);
    state.verticalVel = 0;
    state.jumpOffset = 0;
    state.enterArmed = true;
  };

  resetToSpawn();

  const setKeyFromCode = (code, pressed) => {
    if (code === 'KeyW' || code === 'ArrowUp') keys.up = pressed;
    else if (code === 'KeyS' || code === 'ArrowDown') keys.down = pressed;
    else if (code === 'KeyA' || code === 'ArrowLeft') keys.left = pressed;
    else if (code === 'KeyD' || code === 'ArrowRight') keys.right = pressed;
    else if (code === 'ShiftLeft' || code === 'ShiftRight') keys.sprint = pressed;
    else if (code === 'Space') keys.jump = pressed;
  };

  const handleKeyDown = (event) => {
    if (!state.active) return;
    if (
      [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(event.code)
    ) {
      event.preventDefault();
    }
    setKeyFromCode(event.code, true);
  };

  const handleKeyUp = (event) => {
    setKeyFromCode(event.code, false);
  };

  const handleBlur = () => {
    keys.up = false;
    keys.down = false;
    keys.left = false;
    keys.right = false;
    keys.sprint = false;
    keys.jump = false;
    touchInput.x = 0;
    touchInput.y = 0;
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleBlur);

  return {
    avatar,

    setActive(isActive) {
      if (state.active === isActive) return;
      state.active = isActive;
      avatar.root.visible = isActive;
      if (isActive) {
        resetToSpawn();
      } else {
        handleBlur();
      }
    },

    setTouchInput(x, y) {
      touchInput.x = x;
      touchInput.y = y;
    },

    triggerJump() {
      if (state.active && state.jumpOffset <= 0.01) {
        state.verticalVel = 6.2;
      }
    },

    stepOutOfStore(storeKey) {
      const store = STORE_LIST.find((s) => s.key === storeKey);
      const x = store ? store.centerX : 0;
      resetToSpawn(3.35, x);
    },

    update({ dt, t, isWebsiteOpen, onEnterStore, onNearbyStoreChange }) {
      if (!state.active) {
        return { proximityKey: null, proximityOpen: 0 };
      }

      if (isWebsiteOpen) {
        velocity.set(0, 0, 0);
        return {
          proximityKey: state.nearbyStoreKey,
          proximityOpen: state.nearbyStoreKey ? 1 : 0,
        };
      }

      // 1. Read keyboard + touch input relative to camera horizontal direction
      let inputX = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + touchInput.x;
      let inputZ = (keys.up ? 1 : 0) - (keys.down ? 1 : 0) + touchInput.y;
      const inputLen = Math.hypot(inputX, inputZ);
      if (inputLen > 1) {
        inputX /= inputLen;
        inputZ /= inputLen;
      }

      camera.getWorldDirection(camForward);
      camForward.y = 0;
      if (camForward.lengthSq() < 0.0001) camForward.set(0, 0, -1);
      camForward.normalize();
      camRight.set(-camForward.z, 0, camForward.x);

      moveDir
        .set(0, 0, 0)
        .addScaledVector(camForward, inputZ)
        .addScaledVector(camRight, inputX);
      if (moveDir.lengthSq() > 0.0001) {
        moveDir.normalize();
      }

      const maxSpeed = keys.sprint ? 7.2 : 4.4;
      const accel = 1 - Math.exp(-10 * dt);
      velocity.x += (moveDir.x * maxSpeed - velocity.x) * accel;
      velocity.z += (moveDir.z * maxSpeed - velocity.z) * accel;

      // 2. Apply horizontal movement with smart storefront wall collision (doors stay open!)
      const nextX = THREE.MathUtils.clamp(
        avatar.root.position.x + velocity.x * dt,
        -12.5,
        12.5
      );
      let nextZ = THREE.MathUtils.clamp(
        avatar.root.position.z + velocity.z * dt,
        -7.2,
        10.8
      );

      // Prevent walking through solid side/back walls of the store row (-1.65 < z < 1.05)
      // while allowing smooth entry right through the 4 front doorways!
      const inStoreZBand = nextZ > -1.7 && nextZ < 0.9;
      if (inStoreZBand && Math.abs(nextX) < 9.9) {
        // Check if aligned with a store doorway opening
        const alignedDoor = STORE_LIST.some(
          (s) => Math.abs(nextX - s.centerX) < 1.55
        );
        if (!alignedDoor || nextZ < -0.5) {
          nextZ = avatar.root.position.z;
        }
      }

      avatar.root.position.x = nextX;
      avatar.root.position.z = nextZ;

      // 3. Jump physics
      if (keys.jump && state.jumpOffset <= 0.01) {
        state.verticalVel = 6.2;
      }
      state.verticalVel -= 18.5 * dt;
      state.jumpOffset = Math.max(0, state.jumpOffset + state.verticalVel * dt);
      if (state.jumpOffset === 0 && state.verticalVel < 0) {
        state.verticalVel = 0;
      }

      // 4. Smooth facing rotation & limb walking animations
      const speed = Math.hypot(velocity.x, velocity.z);
      if (speed > 0.15) {
        const targetYaw = Math.atan2(velocity.x, velocity.z);
        state.facingYaw +=
          shortestAngleDelta(state.facingYaw, targetYaw) *
          (1 - Math.exp(-12 * dt));
      }
      avatar.root.rotation.y = state.facingYaw;

      const speedRatio = THREE.MathUtils.clamp(speed / 4.4, 0, 1.5);
      state.walkCycle += dt * (4.5 + speedRatio * 6.5);

      const swing = Math.sin(state.walkCycle) * 0.65 * Math.min(speedRatio, 1.2);
      const bob =
        state.jumpOffset > 0.01
          ? 0
          : Math.abs(Math.sin(state.walkCycle)) * 0.08 * Math.min(speedRatio, 1) +
            Math.sin(t * 2.4) * 0.012;

      avatar.bodyGroup.position.y = state.jumpOffset + bob;
      avatar.legL.rotation.x = swing;
      avatar.legR.rotation.x = -swing;
      avatar.armL.rotation.x = -swing * 0.85;
      avatar.armR.rotation.x = swing * 0.85;
      avatar.head.rotation.y = Math.sin(t * 1.4) * 0.08 * (1 - Math.min(speedRatio, 1));
      avatar.ring.rotation.z = t * 1.2;

      // 5. Third-Person Smooth Follow Camera
      const followAlpha = 1 - Math.exp(-5.5 * dt);
      desiredTarget.set(
        avatar.root.position.x,
        avatar.root.position.y + 1.35 + state.jumpOffset * 0.35,
        avatar.root.position.z - 0.8
      );
      controls.target.lerp(desiredTarget, followAlpha);

      desiredCamPos.set(
        avatar.root.position.x * 0.92,
        avatar.root.position.y + 3.45,
        avatar.root.position.z + 6.4
      );
      camera.position.lerp(desiredCamPos, followAlpha);
      controls.autoRotate = false;
      controls.update();

      // 6. Store Doorway Proximity & Walk-Into-Home Detection
      let proximityKey = null;
      let proximityOpen = 0;

      if (avatar.root.position.z > 2.6) {
        state.enterArmed = true;
      }

      let nearestStore = null;
      let nearestDx = Infinity;
      for (const store of STORE_LIST) {
        const dx = Math.abs(avatar.root.position.x - store.centerX);
        if (dx < 1.85 && dx < nearestDx) {
          nearestDx = dx;
          nearestStore = store;
        }
      }

      if (nearestStore) {
        const dz = avatar.root.position.z - 1.06;
        if (dz > -0.6 && dz < 3.6) {
          proximityKey = nearestStore.key;
          proximityOpen = THREE.MathUtils.clamp((3.6 - dz) / 2.0, 0, 1);

          // Walked right through the open doorway -> open website!
          if (dz < 0.35 && state.enterArmed) {
            state.enterArmed = false;
            velocity.set(0, 0, 0);
            onEnterStore?.(nearestStore.key);
          }
        }
      }

      if (proximityKey !== state.nearbyStoreKey) {
        state.nearbyStoreKey = proximityKey;
        onNearbyStoreChange?.(proximityKey);
      }

      return { proximityKey, proximityOpen };
    },

    dispose() {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    },
  };
}
