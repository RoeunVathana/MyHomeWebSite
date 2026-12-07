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
  ring.position.y = 0.07;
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
  // 3D Shotgun held in right hand (visible after picking up a shotgun!)
  const shotgun = new THREE.Group();
  shotgun.position.set(0, -0.34, 0.28);
  const sgBarrel = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.1, 0.68),
    jacketMat
  );
  const sgAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.05, 0.28),
    limeMat
  );
  sgAccent.position.set(0, 0.04, 0.12);
  shotgun.add(sgBarrel, sgAccent);
  shotgun.visible = false;
  armR.add(armRMesh, cuffR, shotgun);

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
  return {
    root,
    bodyGroup,
    legL,
    legR,
    armL,
    armR,
    head,
    ring,
    shotgun,
    sgBarrel,
    sgAccent,
    materials: { jacketMat, pantsMat, neonMat, limeMat },
  };
}

/**
 * Third-person playable character controller with WASD/Arrow + Touch D-pad input,
 * smooth acceleration, jumping, wall collision, automatic door opening, and
 * walk-into-home website entry.
 */
export function createPlayerController(scene, camera, controls) {
  const avatar = createPlayerMesh();
  scene.add(avatar.root);
  const baseCameraFov = camera.fov;
  let currentFovOffset = 0;

  // Sleek 3D First-Person Viewmodel Weapon (shown in FPP mode with walk bob, recoil & reload tilt)
  const fppWeapon = new THREE.Group();
  fppWeapon.name = 'FirstPersonWeaponViewmodel';
  const fppBodyMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.32,
    metalness: 0.65,
  });
  const fppAccentMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: new THREE.Color('#38bdf8'),
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const fppBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.72), fppBodyMat);
  const fppStrip = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.045, 0.42), fppAccentMat);
  fppStrip.position.set(0, 0.055, -0.05);
  const fppMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.16, 8), fppAccentMat);
  fppMuzzle.rotation.x = Math.PI / 2;
  fppMuzzle.position.set(0, 0.01, -0.4);
  const fppGrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.11), fppBodyMat);
  fppGrip.position.set(0, -0.11, 0.16);
  fppGrip.rotation.x = 0.28;
  fppWeapon.add(fppBarrel, fppStrip, fppMuzzle, fppGrip);
  fppWeapon.visible = false;
  scene.add(fppWeapon);
  const fppRight = new THREE.Vector3();
  const fppUp = new THREE.Vector3();
  const fppForward = new THREE.Vector3();
  const mouseOrbitOffset = new THREE.Vector3();
  const mouseSpherical = new THREE.Spherical();

  const SPAWN_POS = new THREE.Vector3(0, 0.14, 6.2);
  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
    descend: false,
  };
  const touchInput = { x: 0, y: 0, sprint: false, jump: false, descend: false };

  const velocity = new THREE.Vector3();
  const moveDir = new THREE.Vector3();
  const camForward = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const desiredCamPos = new THREE.Vector3();
  const desiredTarget = new THREE.Vector3();
  const prevAvatarPos = new THREE.Vector3();
  const moveDelta = new THREE.Vector3();
  let heightSampler = null;
  let worldPickups = [];
  let mountables = [];
  let shootableAnimals = [];
  let battleTargets = [];
  let trainCarsRef = [];
  let roadCarsRef = [];
  let worldAudio = null;
  let bumpCooldown = 0;
  let portalInteractHandler = null;
  let weaponSwitchHandler = null;
  let hitFeedbackHandler = null;
  let arenaBounds = null;
  let infiniteReserve = false;

  // 3D Weapon projectiles + Muzzle flash + Roaming AI Rival Players
  const bullets3D = [];
  const bulletGeom = new THREE.SphereGeometry(0.11, 8, 8);
  const bulletMat = new THREE.MeshBasicMaterial({ color: '#fde047' });
  const muzzleFlashMat = new THREE.MeshBasicMaterial({
    color: '#fef08a',
    transparent: true,
    opacity: 0.95,
    toneMapped: false,
  });
  const muzzleFlash = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), muzzleFlashMat);
  muzzleFlash.visible = false;
  scene.add(muzzleFlash);
  let muzzleFlashTimer = 0;

  const rivals = [
    { x: -12, z: 8, angle: 0.4 },
    { x: 12, z: 8, angle: -0.4 },
    { x: -14, z: -10, angle: 1.1 },
    { x: 14, z: -10, angle: -1.1 },
    { x: 0, z: 16, angle: Math.PI },
    { x: -22, z: 10.5, angle: 0.2 },
    { x: 22, z: 10.5, angle: -0.2 },
    { x: -25, z: -4, angle: 1.5 },
    { x: 25, z: -4, angle: -1.5 },
    { x: -16, z: -14, angle: 0.8 },
    { x: 16, z: -14, angle: -0.8 },
  ].map((cfg, idx) => {
    const m = createPlayerMesh();
    m.root.position.set(cfg.x, SPAWN_POS.y, cfg.z);
    m.ring.material = new THREE.MeshBasicMaterial({ color: '#f43f5e' });
    m.root.visible = false;
    scene.add(m.root);
    return {
      mesh: m,
      homeX: cfg.x,
      homeZ: cfg.z,
      hp: 100,
      respawn: 0,
      phase: idx * 1.7,
    };
  });

  const state = {
    active: false,
    facingYaw: Math.PI, // Facing -Z (toward the 4 homes)
    groundY: SPAWN_POS.y,
    verticalVel: 0,
    jumpOffset: 0,
    walkCycle: 0,
    enterArmed: true,
    nearbyStoreKey: null,
    hasShotgun: true,
    weaponId: 'shotgun',
    weaponName: 'Nova Shotgun',
    weaponDamage: 16,
    weaponPellets: 5,
    weaponSpread: 0.08,
    weaponFireCooldown: 0.36,
    weaponBulletSpeed: 36,
    weaponBulletLife: 1.05,
    weaponMagSize: 16,
    weaponReloadTime: 1.05,
    ammo: 16,
    reserveAmmo: 48,
    reloadTimer: 0,
    weaponLevel: 1,
    stamina: 100,
    isCrouching: false,
    cameraMode: 'third',
    fppRecoil: 0,
    kills: 0,
    fireCooldown: 0,
    battleFrozen: false,
    hasMouseAim: false,
    lockedRival: null,
    activeMount: null,
    nearbyMount: null,
    mountStatusKey: '',
    flyAltitude: 2.0,
    dragonBreathTimer: 0,
  };

  // Mouse-aim raycaster + 3D ground reticle + overhead enemy target-lock marker
  const aimRaycaster = new THREE.Raycaster();
  const aimNdc = new THREE.Vector2(0, 0);
  const centerNdc = new THREE.Vector2(0, 0);
  const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.0);
  const aimPoint = new THREE.Vector3();
  const shotDir = new THREE.Vector3();
  const rivalCenter = new THREE.Vector3();

  const aimReticle = new THREE.Group();
  aimReticle.visible = false;
  const reticleRingMat = new THREE.MeshBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const reticleRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.62, 28),
    reticleRingMat
  );
  reticleRing.rotation.x = -Math.PI / 2;
  const reticleDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.11, 14),
    reticleRingMat
  );
  reticleDot.rotation.x = -Math.PI / 2;
  aimReticle.add(reticleRing, reticleDot);
  scene.add(aimReticle);

  // Floating red target-lock diamond above locked enemy
  const lockMarkerMat = new THREE.MeshBasicMaterial({
    color: '#f43f5e',
    transparent: true,
    opacity: 0.95,
    toneMapped: false,
  });
  const lockMarker = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    lockMarkerMat
  );
  lockMarker.visible = false;
  scene.add(lockMarker);

  // Hit-spark burst pool (flashes when pellets hit an enemy)
  const sparks = [];
  const sparkGeom = new THREE.SphereGeometry(0.16, 8, 6);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: '#fde047',
    transparent: true,
    opacity: 0.95,
    toneMapped: false,
  });

  const updateMouseTarget = () => {
    if (!state.active) return;
    // Always raycast from exact screen center (0, 0) so target & bullets match the crosshair 100%!
    aimRaycaster.setFromCamera(centerNdc, camera);

    // 1. Magnetic target-lock: find closest living rival OR animal/battle enemy along the crosshair ray
    let bestTarget = null;
    let bestDist = 1.95;

    for (const rv of rivals) {
      if (rv.hp <= 0 || !rv.mesh.root.visible) continue;
      rivalCenter.set(
        rv.mesh.root.position.x,
        rv.mesh.root.position.y + 0.9,
        rv.mesh.root.position.z
      );
      const dToRay = aimRaycaster.ray.distanceToPoint(rivalCenter);
      if (dToRay < bestDist) {
        bestDist = dToRay;
        bestTarget = {
          obj: rv.mesh.root,
          lockY: 2.15,
          hitY: 0.9,
        };
      }
    }

    for (const an of [...shootableAnimals, ...battleTargets]) {
      if (an.hp <= 0 || !an.obj.visible || an.entity.isMounted) continue;
      rivalCenter.set(
        an.obj.position.x,
        an.obj.position.y + an.hitY,
        an.obj.position.z
      );
      const dToRay = aimRaycaster.ray.distanceToPoint(rivalCenter);
      if (dToRay < Math.max(bestDist, an.hitRadius * 1.15) && dToRay < bestDist) {
        bestDist = dToRay;
        bestTarget = an;
      }
    }

    state.lockedRival = bestTarget;
    if (bestTarget) {
      aimPoint.set(
        bestTarget.obj.position.x,
        bestTarget.obj.position.y + bestTarget.hitY,
        bestTarget.obj.position.z
      );
      return;
    }

    // 2. Otherwise intersect ground plane along exact center crosshair ray (or 36m straight ahead if aiming up)
    aimPlane.constant = -(avatar.root.position.y + 0.2);
    const hit = aimRaycaster.ray.intersectPlane(aimPlane, aimPoint);
    if (!hit || aimPoint.distanceTo(camera.position) > 48) {
      aimPoint.copy(camera.position).addScaledVector(aimRaycaster.ray.direction, 36);
    }
  };

  const sampleGroundY = (x, z) => {
    if (!heightSampler) return SPAWN_POS.y;
    return Math.max(SPAWN_POS.y, heightSampler(x, z));
  };

  const resetToSpawn = (zOverride = SPAWN_POS.z, xOverride = SPAWN_POS.x) => {
    avatar.root.position.set(xOverride, SPAWN_POS.y, zOverride);
    avatar.root.rotation.y = Math.PI;
    state.facingYaw = Math.PI;
    velocity.set(0, 0, 0);
    state.verticalVel = 0;
    state.jumpOffset = 0;
    state.enterArmed = true;
    prevAvatarPos.copy(avatar.root.position);
  };

  const teleportTo = ({ x = SPAWN_POS.x, z = SPAWN_POS.z, y = null, yaw = Math.PI } = {}) => {
    dismountCurrent();
    const groundY = y == null ? sampleGroundY(x, z) : Number(y);
    avatar.root.position.set(Number(x) || 0, Number.isFinite(groundY) ? groundY : SPAWN_POS.y, Number(z) || 0);
    avatar.root.rotation.y = yaw;
    state.facingYaw = yaw;
    velocity.set(0, 0, 0);
    state.verticalVel = 0;
    state.jumpOffset = 0;
    state.enterArmed = true;
    state.nearbyStoreKey = null;
    state.mountStatusKey = '';
    prevAvatarPos.copy(avatar.root.position);
    controls.target.set(
      avatar.root.position.x,
      avatar.root.position.y + 1.35,
      avatar.root.position.z
    );
    camera.position.set(
      avatar.root.position.x,
      avatar.root.position.y + 3.6,
      avatar.root.position.z + 6.8
    );
    controls.update();
  };

  resetToSpawn();

  const dismountCurrent = () => {
    const m = state.activeMount;
    if (!m) return;
    m.entity.isMounted = false;
    if (m.entity.driver) m.entity.driver.visible = true;
    m.obj.rotation.z = 0;
    m.obj.rotation.x = 0;
    avatar.root.rotation.z = 0;
    if (m.kind === 'dragon') {
      m.entity.baseY = m.obj.position.y;
      if (m.entity.breath) m.entity.breath.visible = false;
    }
    // Step cleanly off beside the vehicle / animal
    const sideYaw = state.facingYaw + Math.PI / 2;
    const dropX = m.obj.position.x + Math.sin(sideYaw) * 1.8;
    const dropZ = m.obj.position.z + Math.cos(sideYaw) * 1.8;
    const gy = sampleGroundY(dropX, dropZ);
    avatar.root.position.set(dropX, gy, dropZ);
    avatar.bodyGroup.position.y = 0;
    avatar.legL.visible = true;
    avatar.legR.visible = true;
    avatar.ring.visible = true;
    state.activeMount = null;
    state.jumpOffset = 0;
    state.verticalVel = 0;
    prevAvatarPos.copy(avatar.root.position);
    worldAudio?.playDismountSound();
  };

  const findNearestMount = () => {
    let best = null;
    let bestDist = 4.8;
    for (const m of mountables) {
      const dist = Math.hypot(
        m.obj.position.x - avatar.root.position.x,
        m.obj.position.z - avatar.root.position.z
      );
      // Allow mounting sky dragons only when near ground/hovering
      const dy = Math.abs(m.obj.position.y - avatar.root.position.y);
      if (dist < bestDist && dy < 4.5) {
        bestDist = dist;
        best = m;
      }
    }
    return best;
  };

  const toggleMount = () => {
    if (!state.active) return;
    if (state.activeMount) {
      dismountCurrent();
      return;
    }
    const target = findNearestMount();
    if (!target) return;
    state.activeMount = target;
    target.entity.isMounted = true;
    if (target.entity.driver) target.entity.driver.visible = false;
    state.facingYaw = target.obj.rotation.y;
    state.jumpOffset = 0;
    state.verticalVel = 0;
    if (target.kind === 'dragon') {
      state.flyAltitude = Math.max(target.obj.position.y, sampleGroundY(target.obj.position.x, target.obj.position.z) + 2.2);
    }
    avatar.ring.visible = false;
    if (target.kind === 'car') {
      avatar.legL.visible = false;
      avatar.legR.visible = false;
    }
    worldAudio?.playMountSound(target.kind);
  };

  const setKeyFromCode = (code, pressed) => {
    if (code === 'KeyW' || code === 'ArrowUp') keys.up = pressed;
    else if (code === 'KeyS' || code === 'ArrowDown') keys.down = pressed;
    else if (code === 'KeyA' || code === 'ArrowLeft') keys.left = pressed;
    else if (code === 'KeyD' || code === 'ArrowRight') keys.right = pressed;
    else if (code === 'ShiftLeft' || code === 'ShiftRight') keys.sprint = pressed;
    else if (code === 'Space') keys.jump = pressed;
    else if (code === 'KeyC' || code === 'ControlLeft') keys.descend = pressed;
    else if (code === 'KeyE' && pressed) {
      if (portalInteractHandler && portalInteractHandler()) {
        return;
      }
      shootShotgun();
    } else if (code === 'KeyR' && pressed) {
      reloadShotgun();
    } else if (code === 'KeyF' && pressed) {
      toggleMount();
    } else if (code === 'KeyV' && pressed) {
      applyCameraMode(state.cameraMode === 'third' ? 'first' : 'third');
    } else if (pressed && /^Digit[1-7]$/.test(code)) {
      const slot = Number(code.slice(5));
      weaponSwitchHandler?.(slot);
    }
  };

  const shootShotgun = () => {
    if (!state.active || state.battleFrozen || !state.hasShotgun || state.fireCooldown > 0 || state.reloadTimer > 0) {
      return;
    }
    if (state.ammo <= 0) {
      if (!infiniteReserve && state.reserveAmmo <= 0) {
        worldAudio?.playEmptyClick?.();
        state.fireCooldown = 0.25;
        return;
      }
      reloadShotgun();
      return;
    }
    if (state.hasMouseAim) {
      updateMouseTarget();
      const dx = aimPoint.x - avatar.root.position.x;
      const dz = aimPoint.z - avatar.root.position.z;
      if (Math.hypot(dx, dz) > 0.25) {
        state.facingYaw = Math.atan2(dx, dz);
        avatar.root.rotation.y = state.facingYaw;
      }
    }
    state.ammo -= 1;
    state.fireCooldown = state.weaponFireCooldown;
    state.fppRecoil = 1.0;
    worldAudio?.playWeaponFire?.(state.weaponId, state.activeMount?.kind === 'dragon');
    if (state.activeMount?.kind === 'dragon') {
      state.dragonBreathTimer = 0.45;
    }
    // Always recompute exact center-crosshair endpoint before firing!
    updateMouseTarget();
    const bSpeed = state.weaponBulletSpeed;
    const originX =
      state.cameraMode === 'first'
        ? camera.position.x + Math.sin(state.facingYaw) * 0.45
        : avatar.root.position.x + Math.sin(state.facingYaw) * 0.65;
    const originY =
      state.cameraMode === 'first'
        ? camera.position.y - 0.1
        : avatar.root.position.y + (state.isCrouching ? 0.68 : 0.95);
    const originZ =
      state.cameraMode === 'first'
        ? camera.position.z + Math.cos(state.facingYaw) * 0.45
        : avatar.root.position.z + Math.cos(state.facingYaw) * 0.65;

    shotDir.set(aimPoint.x - originX, aimPoint.y - originY, aimPoint.z - originZ);
    if (shotDir.lengthSq() < 0.01) {
      camera.getWorldDirection(shotDir);
    } else {
      shotDir.normalize();
    }
    const baseYaw = Math.atan2(shotDir.x, shotDir.z);
    state.facingYaw = baseYaw;
    avatar.root.rotation.y = baseYaw;

    // Bright 3D muzzle flash burst at weapon barrel
    muzzleFlash.position.set(
      originX + shotDir.x * 0.38,
      originY + shotDir.y * 0.38,
      originZ + shotDir.z * 0.38
    );
    muzzleFlash.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    muzzleFlash.scale.setScalar(state.cameraMode === 'first' ? 0.65 : 1.05);
    muzzleFlash.visible = true;
    muzzleFlashTimer = 0.075;

    const vyBase = shotDir.y * bSpeed;
    const horizSpeed = Math.hypot(shotDir.x, shotDir.z) * bSpeed;
    const pellets = Math.max(1, state.weaponPellets);
    const spread = state.weaponSpread;
    const half = (pellets - 1) * 0.5;
    for (let i = 0; i < pellets; i += 1) {
      const offset = (i - half) * spread + (Math.random() - 0.5) * spread * 0.35;
      const a = baseYaw + offset;
      const mesh = new THREE.Mesh(bulletGeom, bulletMat);
      mesh.position.set(originX, originY, originZ);
      scene.add(mesh);
      bullets3D.push({
        mesh,
        vx: Math.sin(a) * horizSpeed,
        vy: vyBase,
        vz: Math.cos(a) * horizSpeed,
        life: state.weaponBulletLife,
        damage: state.weaponDamage,
      });
    }
  };

  const reloadShotgun = () => {
    if (
      !state.active ||
      state.battleFrozen ||
      state.reloadTimer > 0 ||
      state.ammo >= state.weaponMagSize ||
      (!infiniteReserve && state.reserveAmmo <= 0)
    ) {
      return;
    }
    state.reloadTimer = state.weaponReloadTime;
    worldAudio?.playReload?.(state.weaponId, state.weaponReloadTime);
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
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
        document.activeElement.blur();
      }
    }
    setKeyFromCode(event.code, true);
  };

  const handleKeyUp = (event) => {
    if (state.active && event.code === 'Space') {
      event.preventDefault();
    }
    setKeyFromCode(event.code, false);
  };

  const handleBlur = () => {
    keys.up = false;
    keys.down = false;
    keys.left = false;
    keys.right = false;
    keys.sprint = false;
    keys.jump = false;
    keys.descend = false;
    touchInput.x = 0;
    touchInput.y = 0;
    touchInput.sprint = false;
    touchInput.jump = false;
    touchInput.descend = false;
  };

  const applyCameraMode = (nextMode) => {
    const mode = nextMode === 'first' ? 'first' : 'third';
    state.cameraMode = mode;
    avatar.bodyGroup.visible = mode !== 'first';
    fppWeapon.visible = state.active && mode === 'first';
    state.lastCombatKey = '';
    if (!state.active) return mode;

    const eyeY = avatar.root.position.y + (state.isCrouching ? 1.05 : 1.48) + state.jumpOffset;
    if (mode === 'first') {
      controls.minDistance = 0.02;
      controls.maxDistance = 0.08;
      controls.maxPolarAngle = Math.PI * 0.84;
      controls.target.set(avatar.root.position.x, eyeY, avatar.root.position.z);
      camera.position.set(
        avatar.root.position.x - Math.sin(state.facingYaw) * 0.05,
        eyeY,
        avatar.root.position.z - Math.cos(state.facingYaw) * 0.05
      );
      controls.update();
    } else {
      controls.minDistance = 2.0;
      controls.maxDistance = 32;
      controls.maxPolarAngle = Math.PI * 0.54;
      controls.target.set(
        avatar.root.position.x,
        avatar.root.position.y + 1.35,
        avatar.root.position.z
      );
      camera.position.set(
        avatar.root.position.x - Math.sin(state.facingYaw) * 6.8,
        avatar.root.position.y + 3.6,
        avatar.root.position.z - Math.cos(state.facingYaw) * 6.8
      );
      controls.update();
    }
    return mode;
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleBlur);

  return {
    avatar,

    isActive() {
      return state.active;
    },

    setHeightSampler(fn) {
      heightSampler = fn || null;
    },

    setAudio(audio) {
      worldAudio = audio || null;
    },

    getMountAudioState() {
      return {
        activeMount: state.activeMount,
        speed: Math.hypot(velocity.x, velocity.z),
      };
    },

    setPickups(pickups) {
      worldPickups = pickups || [];
    },

    setWorldColliders(trainSys, roads) {
      trainCarsRef = trainSys?.cars || [];
      roadCarsRef = roads?.cars || [];
    },

    setBattleTargets(targets) {
      battleTargets = targets || [];
    },

    setPortalInteractHandler(fn) {
      portalInteractHandler = fn || null;
    },

    setWeaponSwitchHandler(fn) {
      weaponSwitchHandler = fn || null;
    },

    setHitFeedbackHandler(fn) {
      hitFeedbackHandler = fn || null;
    },

    setArenaBounds(origin, radius) {
      if (!origin || !radius) {
        arenaBounds = null;
      } else {
        arenaBounds = { x: origin.x, z: origin.z, radius: Math.max(6, radius - 1.0) };
      }
    },

    setInfiniteReserve(flag) {
      infiniteReserve = Boolean(flag);
    },

    setWeaponConfig(cfg) {
      if (!cfg) return;
      const changed = state.weaponId !== cfg.id;
      state.weaponId = cfg.id || 'shotgun';
      state.weaponName = cfg.name || 'Nova Shotgun';
      state.weaponDamage = cfg.damage || 18;
      state.weaponPellets = cfg.pellets || 1;
      state.weaponSpread = cfg.spread ?? 0.025;
      state.weaponFireCooldown = cfg.fireCooldown || 0.25;
      state.weaponBulletSpeed = cfg.bulletSpeed || 42;
      state.weaponBulletLife = cfg.bulletLife || 1.2;
      state.weaponMagSize = cfg.magSize || 16;
      state.weaponReloadTime = cfg.reloadTime || 1.05;
      state.weaponLevel = cfg.level || 1;
      state.ammo = state.weaponMagSize;
      state.reserveAmmo = cfg.reserveMax || 80;
      state.reloadTimer = 0;
      state.lastCombatKey = '';
      if (cfg.color) {
        bulletMat.color.set(cfg.color);
        muzzleFlashMat.color.set(cfg.color);
        avatar.sgAccent?.material?.color?.set?.(cfg.color);
        avatar.sgAccent?.material?.emissive?.set?.(cfg.color);
        fppAccentMat.color.set(cfg.color);
        fppAccentMat.emissive.set(cfg.color);
      }
      if (avatar.sgBarrel && cfg.barrelLen) {
        avatar.sgBarrel.scale.set(1, 1, cfg.barrelLen / 0.68);
        fppBarrel.scale.set(1, 1, cfg.barrelLen / 0.68);
      }
      if (changed && state.active) {
        worldAudio?.playWeaponSwitch?.();
      }
    },

    applySkin(skin) {
      if (!skin || !avatar.materials) return;
      avatar.materials.jacketMat.color.set(skin.jacket);
      avatar.materials.pantsMat.color.set(skin.pants);
      avatar.materials.neonMat.color.set(skin.neon);
      avatar.materials.neonMat.emissive.set(skin.neon);
      avatar.materials.limeMat.color.set(skin.accent);
      avatar.materials.limeMat.emissive.set(skin.accent);
    },

    toggleCameraMode() {
      return applyCameraMode(state.cameraMode === 'third' ? 'first' : 'third');
    },

    setCameraMode(mode) {
      return applyCameraMode(mode);
    },

    getAvatarPosition(out = new THREE.Vector3()) {
      return out.copy(avatar.root.position);
    },

    getFacingYaw() {
      return state.facingYaw;
    },

    teleportTo,

    setBattleFrozen(frozen) {
      state.battleFrozen = Boolean(frozen);
      if (state.battleFrozen) handleBlur();
    },

    resetCombatStats() {
      state.kills = 0;
      state.ammo = state.weaponMagSize || 16;
      state.reserveAmmo = Math.max(48, (state.weaponMagSize || 16) * 4);
      state.reloadTimer = 0;
      state.stamina = 100;
      state.lastCombatKey = '';
    },

    setWeaponLevel(level = 1) {
      state.weaponLevel = Math.max(1, Math.min(10, Number(level) || 1));
    },

    addAmmo(amount = 8) {
      state.reserveAmmo += Math.max(0, Number(amount) || 0);
    },

    setMountables(countryRoads, wildlife, zooPark) {
      const list = [];
      for (const za of zooPark?.zooAnimals || []) {
        list.push({
          kind: za.kind,
          label: za.label,
          icon: za.icon,
          obj: za.root,
          entity: za,
          speed: za.speed,
          boost: za.boost,
          seatY: za.seatY,
          seatZ: -0.05,
        });
      }
      for (const car of countryRoads?.cars || []) {
        const isMoto = car.vehicleKind === 'moto';
        list.push({
          kind: isMoto ? 'moto' : 'car',
          label: car.label || 'Country Car',
          icon: car.icon || (isMoto ? '🏍️' : '🚗'),
          obj: car.mesh,
          entity: car,
          speed: isMoto ? 17.5 : car.mode === 'parked' ? 14.5 : 12.5,
          boost: isMoto ? 27.0 : car.mode === 'parked' ? 22.0 : 18.5,
          seatY: isMoto ? 0.66 : 0.32,
          seatZ: isMoto ? -0.26 : -0.05,
        });
      }
      for (const dr of wildlife?.dragonList || []) {
        list.push({
          kind: 'dragon',
          label: 'Sky Dragon',
          icon: '🐉',
          obj: dr.root,
          entity: dr,
          speed: 15.5,
          boost: 24.0,
          seatY: 0.65,
          seatZ: 0.1,
        });
      }
      for (const l of wildlife?.lionList || []) {
        list.push({
          kind: 'lion',
          label: 'Royal Lion',
          icon: '🦁',
          obj: l.root,
          entity: l,
          speed: 11.5,
          boost: 16.5,
          seatY: 1.05,
          seatZ: -0.05,
        });
      }
      for (const el of wildlife?.elephantList || []) {
        list.push({
          kind: 'elephant',
          label: 'Giant Elephant',
          icon: '🐘',
          obj: el.root,
          entity: el,
          speed: 8.5,
          boost: 12.0,
          seatY: 2.35,
          seatZ: 0.1,
        });
      }
      for (const gf of wildlife?.giraffeList || []) {
        list.push({
          kind: 'giraffe',
          label: 'Giraffe',
          icon: '🦒',
          obj: gf.root,
          entity: gf,
          speed: 10.5,
          boost: 14.5,
          seatY: 1.9,
          seatZ: -0.1,
        });
      }
      for (const pd of wildlife?.pandaList || []) {
        list.push({
          kind: 'panda',
          label: 'Giant Panda',
          icon: '🐼',
          obj: pd.root,
          entity: pd,
          speed: 8.0,
          boost: 11.5,
          seatY: 1.05,
          seatZ: -0.05,
        });
      }
      for (const d of wildlife?.deerList || []) {
        list.push({
          kind: 'deer',
          label: 'Forest Deer',
          icon: '🦌',
          obj: d.root,
          entity: d,
          speed: 11.0,
          boost: 15.5,
          seatY: 0.95,
          seatZ: -0.05,
        });
      }
      mountables = list;

      // Register ALL wildlife & zoo animals as shootable/killable targets!
      const targets = [];
      const addTargets = (arr, maxHp, hitRadius, hitY, lockY) => {
        for (const entity of arr || []) {
          targets.push({
            obj: entity.root,
            entity,
            hp: maxHp,
            maxHp,
            hitRadius,
            hitY,
            lockY,
            respawn: 0,
          });
        }
      };
      addTargets(wildlife?.dragonList, 140, 2.4, 0.4, 2.2);
      addTargets(wildlife?.elephantList, 105, 1.9, 1.4, 3.2);
      addTargets(wildlife?.lionList, 100, 1.35, 0.8, 2.1);
      addTargets(wildlife?.giraffeList, 70, 1.3, 1.6, 4.1);
      addTargets(wildlife?.pandaList, 70, 1.15, 0.7, 1.9);
      addTargets(wildlife?.deerList, 70, 1.15, 0.8, 2.0);
      addTargets(wildlife?.bunnyList, 35, 0.9, 0.3, 1.1);
      addTargets(wildlife?.duckList, 35, 0.9, 0.25, 1.0);
      addTargets(wildlife?.birdList, 35, 1.3, 0.2, 1.0);
      addTargets(zooPark?.zooAnimals, 100, 1.5, 1.0, 2.5);
      shootableAnimals = targets;
    },

    toggleMount() {
      toggleMount();
    },

    triggerShoot() {
      shootShotgun();
    },

    reload() {
      reloadShotgun();
    },

    setMouseAim(ndcX, ndcY) {
      aimNdc.set(ndcX, ndcY);
      state.hasMouseAim = true;
      updateMouseTarget();
    },

    rotateByMouseDelta(dx, dy) {
      if (!state.active || state.battleFrozen) return;
      const clampedDx = THREE.MathUtils.clamp(dx, -65, 65);
      const clampedDy = THREE.MathUtils.clamp(dy, -65, 65);
      if (Math.abs(clampedDx) < 0.01 && Math.abs(clampedDy) < 0.01) return;

      const yawSens = state.cameraMode === 'first' ? 0.0046 : 0.0042;
      const pitchSens = state.cameraMode === 'first' ? 0.0036 : 0.0028;

      mouseOrbitOffset.copy(camera.position).sub(controls.target);
      mouseSpherical.setFromVector3(mouseOrbitOffset);
      mouseSpherical.theta -= clampedDx * yawSens;

      const minPhi = state.cameraMode === 'first' ? 0.25 : 0.32;
      const maxPhi = state.cameraMode === 'first' ? Math.PI - 0.25 : Math.PI * 0.52;
      mouseSpherical.phi = THREE.MathUtils.clamp(
        mouseSpherical.phi - clampedDy * pitchSens,
        minPhi,
        maxPhi
      );
      mouseSpherical.makeSafe();

      mouseOrbitOffset.setFromSpherical(mouseSpherical);
      camera.position.copy(controls.target).add(mouseOrbitOffset);
      camera.lookAt(controls.target);

      // Smoothly rotate player character to face the mouse-look horizontal direction!
      camera.getWorldDirection(fppForward);
      if (Math.hypot(fppForward.x, fppForward.z) > 0.01) {
        const lookYaw = Math.atan2(fppForward.x, fppForward.z);
        state.facingYaw += shortestAngleDelta(state.facingYaw, lookYaw) * 0.55;
        if (!state.activeMount) {
          avatar.root.rotation.y = state.facingYaw;
        }
      }
    },

    clearMouseAim() {
      state.hasMouseAim = false;
      state.lockedRival = null;
      aimReticle.visible = false;
      lockMarker.visible = false;
    },

    getCombatStats() {
      return {
        hasShotgun: state.hasShotgun,
        weaponId: state.weaponId,
        weaponName: state.weaponName,
        ammo: state.ammo,
        magSize: state.weaponMagSize,
        reserveAmmo: infiniteReserve ? 999 : state.reserveAmmo,
        reloading: state.reloadTimer > 0,
        stamina: Math.round(state.stamina),
        cameraMode: state.cameraMode,
        weaponLevel: state.weaponLevel,
        kills: state.kills,
      };
    },

    setActive(isActive) {
      if (state.active === isActive) return;
      state.active = isActive;
      state.battleFrozen = false;
      avatar.root.visible = isActive;
      for (const rv of rivals) {
        rv.mesh.root.visible = isActive && rv.hp > 0;
      }
      if (isActive) {
        controls.maxPolarAngle = Math.PI * 0.54;
        controls.minDistance = 2.0;
        controls.maxDistance = 32;
        state.cameraMode = 'third';
        avatar.bodyGroup.visible = true;
        fppWeapon.visible = false;
        state.hasShotgun = true;
        if (state.ammo < 12) state.ammo = state.weaponMagSize || 16;
        resetToSpawn();
        controls.target.set(
          avatar.root.position.x,
          avatar.root.position.y + 1.35,
          avatar.root.position.z
        );
        camera.position.set(
          avatar.root.position.x,
          avatar.root.position.y + 3.6,
          avatar.root.position.z + 6.8
        );
        controls.update();
      } else {
        dismountCurrent();
        state.cameraMode = 'third';
        avatar.bodyGroup.visible = true;
        fppWeapon.visible = false;
        if (Math.abs(currentFovOffset) > 0.05) {
          currentFovOffset = 0;
          camera.fov = baseCameraFov;
          camera.updateProjectionMatrix();
        }
        controls.minDistance = 0.5;
        controls.maxDistance = 115;
        controls.maxPolarAngle = Math.PI * 0.62;
        aimReticle.visible = false;
        lockMarker.visible = false;
        state.lockedRival = null;
        handleBlur();
      }
    },

    setTouchInput(x, y, autoSprint = false) {
      touchInput.x = x;
      touchInput.y = y;
      touchInput.sprint = Boolean(autoSprint);
    },

    setTouchAction(action, pressed) {
      if (action === 'sprint') touchInput.sprint = Boolean(pressed);
      else if (action === 'jump') touchInput.jump = Boolean(pressed);
      else if (action === 'descend') touchInput.descend = Boolean(pressed);
    },

    triggerJump() {
      if (state.active && state.jumpOffset <= 0.02) {
        state.verticalVel = 8.4;
      }
    },

    stepOutOfStore(storeKey) {
      const store = STORE_LIST.find((s) => s.key === storeKey);
      const x = store ? store.centerX : 0;
      resetToSpawn(3.35, x);
    },

    update({
      dt,
      t,
      isWebsiteOpen,
      onEnterStore,
      onNearbyStoreChange,
      onMountStatusChange,
      onCombatStatsChange,
    }) {
      if (!state.active) {
        return { proximityKey: null, proximityOpen: 0 };
      }

      if (state.battleFrozen) {
        velocity.set(0, 0, 0);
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

      const mount = state.activeMount;
      const isDescendHeld = keys.descend || touchInput.descend;
      state.isCrouching = !mount && isDescendHeld;
      const wantsBoost = (keys.sprint || touchInput.sprint) && !state.isCrouching;
      const isMoving = inputLen > 0.05;
      if (!mount && wantsBoost && isMoving && state.stamina > 2) {
        state.stamina = Math.max(0, state.stamina - 24 * dt);
      } else {
        state.stamina = Math.min(100, state.stamina + (isMoving ? 14 : 24) * dt);
      }
      const isBoosting = wantsBoost && (mount || state.stamina > 4);
      const baseSpeed = mount ? mount.speed : state.isCrouching ? 2.5 : 4.6;
      const boostSpeed = mount ? mount.boost : 7.4;
      const isJumpHeld = keys.jump || touchInput.jump;
      const maxSpeed = isBoosting ? boostSpeed : baseSpeed;
      const accel = 1 - Math.exp(-(mount?.kind === 'car' ? 6.5 : 10) * dt);
      velocity.x += (moveDir.x * maxSpeed - velocity.x) * accel;
      velocity.z += (moveDir.z * maxSpeed - velocity.z) * accel;

      // 2. Apply movement (clamped inside Battle Arena ring when in battle, unlimited in Lobby!)
      const curPos = mount ? mount.obj.position : avatar.root.position;
      let nextX = curPos.x + velocity.x * dt;
      let nextZ = curPos.z + velocity.z * dt;
      if (arenaBounds) {
        const dxA = nextX - arenaBounds.x;
        const dzA = nextZ - arenaBounds.z;
        const dA = Math.hypot(dxA, dzA);
        if (dA > arenaBounds.radius) {
          const s = arenaBounds.radius / dA;
          nextX = arenaBounds.x + dxA * s;
          nextZ = arenaBounds.z + dzA * s;
        }
      }

      // Prevent walking/driving through solid side/back walls of the store row (unless flying high on Dragon!)
      const flyingHigh = mount?.kind === 'dragon' && state.flyAltitude > 5.0;
      const inStoreZBand = nextZ > -1.7 && nextZ < 0.9;
      if (!flyingHigh && inStoreZBand && Math.abs(nextX) < 9.9) {
        const alignedDoor =
          !mount && STORE_LIST.some((s) => Math.abs(nextX - s.centerX) < 1.55);
        if (!alignedDoor || nextZ < -0.5) {
          nextZ = curPos.z;
        }
      }

      // Real-life solid collision: Express Train cars & other Vehicles physically block/push you (ZERO clipping inside!)
      bumpCooldown = Math.max(0, bumpCooldown - dt);
      if (!flyingHigh) {
        const myRadius = mount?.kind === 'car' ? 1.45 : mount ? 1.15 : 0.65;
        let finalX = nextX;
        let finalZ = nextZ;

        // 1. Solid Express Train collision (each train car is ~4.2m long x 1.5m wide)
        for (const tCar of trainCarsRef) {
          const dx = finalX - tCar.position.x;
          const dz = finalZ - tCar.position.z;
          const cosY = Math.cos(-tCar.rotation.y);
          const sinY = Math.sin(-tCar.rotation.y);
          // Transform player/car offset into train car's local OBB space
          const localX = dx * cosY - dz * sinY;
          const localZ = dx * sinY + dz * cosY;
          const halfW = 0.85 + myRadius;
          const halfL = 2.25 + myRadius;
          if (Math.abs(localX) < halfW && Math.abs(localZ) < halfL) {
            const penX = halfW - Math.abs(localX);
            const penZ = halfL - Math.abs(localZ);
            let pushLX = 0;
            let pushLZ = 0;
            if (penX < penZ) {
              pushLX = (localX >= 0 ? 1 : -1) * (penX + 0.08);
            } else {
              pushLZ = (localZ >= 0 ? 1 : -1) * (penZ + 0.08);
            }
            // Rotate push vector back to world XZ
            const wCos = Math.cos(tCar.rotation.y);
            const wSin = Math.sin(tCar.rotation.y);
            const pushWX = pushLX * wCos - pushLZ * wSin;
            const pushWZ = pushLX * wSin + pushLZ * wCos;
            finalX += pushWX;
            finalZ += pushWZ;
            velocity.x = pushWX * 6.0;
            velocity.z = pushWZ * 6.0;
            if (bumpCooldown <= 0) {
              bumpCooldown = 0.35;
              worldAudio?.playHit?.();
            }
          }
        }

        // 2. Solid collision with other road cars (cannot drive through another car!)
        for (const rCar of roadCarsRef) {
          if (mount && rCar.mesh === mount.obj) continue;
          const dx = finalX - rCar.mesh.position.x;
          const dz = finalZ - rCar.mesh.position.z;
          const dist = Math.hypot(dx, dz);
          const minDist = myRadius + 1.38;
          if (dist < minDist && dist > 0.001) {
            const push = (minDist - dist) + 0.04;
            const nx = dx / dist;
            const nz = dz / dist;
            finalX += nx * push;
            finalZ += nz * push;
            const dot = velocity.x * nx + velocity.z * nz;
            if (dot < 0) {
              velocity.x -= nx * dot * 1.25;
              velocity.z -= nz * dot * 1.25;
            }
            if (bumpCooldown <= 0) {
              bumpCooldown = 0.35;
              worldAudio?.playHit?.();
            }
          }
        }

        nextX = finalX;
        nextZ = finalZ;
      }

      const targetGroundY = sampleGroundY(nextX, nextZ);
      state.groundY = targetGroundY;

      if (mount) {
        mount.obj.position.x = nextX;
        mount.obj.position.z = nextZ;

        if (mount.kind === 'dragon') {
          // 3D Aerial Flight: Space/UP climbs higher, C/Ctrl/DOWN descends!
          const climbSpeed = 10.5;
          if (isJumpHeld) state.flyAltitude += climbSpeed * dt;
          if (isDescendHeld) state.flyAltitude -= climbSpeed * dt;
          state.flyAltitude = THREE.MathUtils.clamp(
            state.flyAltitude,
            targetGroundY + 1.5,
            52
          );
          mount.obj.position.y +=
            (state.flyAltitude - mount.obj.position.y) * (1 - Math.exp(-8 * dt));
          state.dragonBreathTimer = Math.max(0, state.dragonBreathTimer - dt);
          if (mount.entity.breath) {
            mount.entity.breath.visible = state.dragonBreathTimer > 0;
          }
        } else {
          // Cars & ground animals hug terrain slopes smoothly (with jump for animals!)
          if (mount.kind !== 'car') {
            if (isJumpHeld && state.jumpOffset <= 0.01) {
              state.verticalVel = 7.4;
            }
            state.verticalVel -= 18.5 * dt;
            state.jumpOffset = Math.max(0, state.jumpOffset + state.verticalVel * dt);
            if (state.jumpOffset === 0 && state.verticalVel < 0) state.verticalVel = 0;
          } else {
            state.jumpOffset = 0;
          }
          const baseLift = mount.kind === 'car' ? 0.18 : 0.0;
          mount.obj.position.y +=
            (targetGroundY + baseLift + state.jumpOffset - mount.obj.position.y) *
            (1 - Math.exp(-16 * dt));
        }

        // Smoothly steer car / moto / animal + realistic Moto GS corner lean, boost wheelie & car roll!
        const mSpeed = Math.hypot(velocity.x, velocity.z);
        let steerDelta = 0;
        if (mSpeed > 0.2) {
          const steerYaw = Math.atan2(velocity.x, velocity.z);
          steerDelta = shortestAngleDelta(mount.obj.rotation.y, steerYaw);
          mount.obj.rotation.y +=
            steerDelta *
            (1 - Math.exp(-(mount.kind === 'car' ? 8 : mount.kind === 'moto' ? 12 : 11) * dt));
        }

        if (mount.kind === 'moto') {
          const speedFactor = Math.min(1, mSpeed / 12);
          const targetBank = THREE.MathUtils.clamp(-steerDelta * 0.72 * speedFactor, -0.38, 0.38);
          const targetWheelie = isBoosting && mSpeed > 6 ? -0.14 : 0;
          mount.obj.rotation.z += (targetBank - mount.obj.rotation.z) * (1 - Math.exp(-10 * dt));
          mount.obj.rotation.x += (targetWheelie - mount.obj.rotation.x) * (1 - Math.exp(-8 * dt));
          avatar.root.rotation.z = mount.obj.rotation.z * 0.85;
        } else if (mount.kind === 'car') {
          const targetRoll = THREE.MathUtils.clamp(steerDelta * 0.16 * Math.min(1, mSpeed / 10), -0.08, 0.08);
          const targetPitch = isBoosting && mSpeed > 5 ? -0.035 : 0;
          mount.obj.rotation.z += (targetRoll - mount.obj.rotation.z) * (1 - Math.exp(-9 * dt));
          mount.obj.rotation.x += (targetPitch - mount.obj.rotation.x) * (1 - Math.exp(-8 * dt));
          avatar.root.rotation.z = 0;
        } else {
          avatar.root.rotation.z = 0;
        }

        // Animate ridden animal limbs in sync with riding speed
        const e = mount.entity;
        const mSwing = Math.sin(t * (5 + mSpeed * 0.45)) * 0.48 * Math.min(1, mSpeed / 4);
        if (e.legFL) {
          e.legFL.rotation.x = mSwing;
          e.legBR.rotation.x = mSwing;
          e.legFR.rotation.x = -mSwing;
          e.legBL.rotation.x = -mSwing;
        }
        if (e.tailPivot) e.tailPivot.rotation.z = Math.sin(t * 4.5) * 0.35;
        if (e.trunkPivot) e.trunkPivot.rotation.x = Math.sin(t * 2.5) * 0.25;
        if (e.earL && e.earR) {
          e.earL.rotation.y = 0.25 + Math.sin(t * 3.0) * 0.25;
          e.earR.rotation.y = -0.25 - Math.sin(t * 3.0) * 0.25;
        }

        // Seat player avatar smoothly on the car / animal!
        avatar.root.position.set(
          mount.obj.position.x + Math.sin(mount.obj.rotation.y) * mount.seatZ,
          mount.obj.position.y + mount.seatY,
          mount.obj.position.z + Math.cos(mount.obj.rotation.y) * mount.seatZ
        );
      } else {
        avatar.root.position.x = nextX;
        avatar.root.position.z = nextZ;
        const groundAlpha = 1 - Math.exp(-16 * dt);
        avatar.root.position.y +=
          (targetGroundY - avatar.root.position.y) * groundAlpha;

        // 3. On-foot Jump physics (crisp ~1.8m arc in both TPP and FPP!)
        if (isJumpHeld && state.jumpOffset <= 0.02) {
          state.verticalVel = 8.4;
        }
        state.verticalVel -= 19.5 * dt;
        state.jumpOffset = Math.max(0, state.jumpOffset + state.verticalVel * dt);
        if (state.jumpOffset === 0 && state.verticalVel < 0) {
          state.verticalVel = 0;
        }
      }

      // Report nearby or active mount status to React HUD
      const nearMount = mount ? null : findNearestMount();
      state.nearbyMount = nearMount;
      const nextStatusKey = mount
        ? `mounted:${mount.kind}:${mount.label}`
        : nearMount
          ? `near:${nearMount.kind}:${nearMount.label}`
          : '';
      if (nextStatusKey !== state.mountStatusKey) {
        state.mountStatusKey = nextStatusKey;
        if (mount) {
          onMountStatusChange?.({
            mounted: true,
            kind: mount.kind,
            label: mount.label,
            icon: mount.icon,
          });
        } else if (nearMount) {
          onMountStatusChange?.({
            mounted: false,
            kind: nearMount.kind,
            label: nearMount.label,
            icon: nearMount.icon,
          });
        } else {
          onMountStatusChange?.(null);
        }
      }

      // 4. Center-crosshair exact target-lock & smooth facing rotation
      updateMouseTarget();
      const speed = Math.hypot(velocity.x, velocity.z);
      if (state.cameraMode !== 'first') {
        const aimDx = aimPoint.x - avatar.root.position.x;
        const aimDz = aimPoint.z - avatar.root.position.z;
        if (Math.hypot(aimDx, aimDz) > 0.5) {
          const targetYaw = Math.atan2(aimDx, aimDz);
          state.facingYaw +=
            shortestAngleDelta(state.facingYaw, targetYaw) *
            (1 - Math.exp(-16 * dt));
        }
      }
      // Show subtle ground reticle ONLY in TPP when locked on, and NEVER float a giant ring in FPP!
      aimReticle.visible = state.cameraMode !== 'first' && Boolean(state.lockedRival);
      if (aimReticle.visible) {
        const retY = sampleGroundY(aimPoint.x, aimPoint.z) + 0.18;
        aimReticle.position.set(aimPoint.x, retY, aimPoint.z);
        reticleRing.rotation.z = t * 2.4;
      }
      if (state.lockedRival) {
        reticleRingMat.color.set('#f43f5e');
        const pulse = 1.05 + Math.sin(t * 10) * 0.16;
        aimReticle.scale.setScalar(pulse);
        lockMarker.visible = true;
        lockMarker.position.set(
          state.lockedRival.obj.position.x,
          state.lockedRival.obj.position.y +
            state.lockedRival.lockY +
            Math.sin(t * 6) * 0.12,
          state.lockedRival.obj.position.z
        );
        lockMarker.rotation.y = t * 4.2;
      } else {
        lockMarker.visible = false;
      }
      if (mount) {
        // Face forward naturally with the dragon, animal, or car (or toward locked target when aiming)
        avatar.root.rotation.y = state.lockedRival
          ? state.facingYaw
          : mount.obj.rotation.y;
        const rideBob = Math.sin(t * 4.5) * 0.025;
        if (mount.kind === 'car') {
          // Seated inside car holding the steering wheel
          avatar.bodyGroup.position.y = -0.28;
          avatar.bodyGroup.rotation.x = 0.05;
          avatar.legL.rotation.set(-1.35, 0, 0);
          avatar.legR.rotation.set(-1.35, 0, 0);
          avatar.armL.rotation.x = -1.12;
          avatar.armR.rotation.x = -1.12;
        } else if (mount.kind === 'moto') {
          // Leaning forward riding the Moto GS 1250 gripping wide handlebars!
          avatar.bodyGroup.position.y = -0.26 + rideBob * 0.5;
          avatar.bodyGroup.rotation.x = 0.24;
          avatar.legL.rotation.set(-0.95, 0, 0.26);
          avatar.legR.rotation.set(-0.95, 0, -0.26);
          avatar.armL.rotation.x = -1.22;
          avatar.armR.rotation.x = -1.22;
        } else {
          // Seated straddling the back of the Dragon or Animal!
          avatar.bodyGroup.position.y = -0.34 + rideBob;
          avatar.bodyGroup.rotation.x = mount.kind === 'dragon' ? 0.18 : 0.12;
          avatar.legL.rotation.set(-1.25, 0, 0.28);
          avatar.legR.rotation.set(-1.25, 0, -0.28);
          avatar.armL.rotation.x = -0.98;
          avatar.armR.rotation.x = state.hasShotgun ? -1.15 : -0.98;
        }
        avatar.head.rotation.y = Math.sin(t * 1.2) * 0.08;
        avatar.shotgun.visible = state.hasShotgun && mount.kind !== 'car';
      } else {
        avatar.root.rotation.y = state.facingYaw;

        const speedRatio = THREE.MathUtils.clamp(speed / 4.4, 0, 1.5);
        state.walkCycle += dt * (4.5 + speedRatio * 6.5);

        const swing = Math.sin(state.walkCycle) * 0.65 * Math.min(speedRatio, 1.2);
        const bob =
          state.jumpOffset > 0.01
            ? 0
            : Math.abs(Math.sin(state.walkCycle)) * 0.08 * Math.min(speedRatio, 1) +
              Math.sin(t * 2.4) * 0.012;

        avatar.bodyGroup.position.y = state.jumpOffset + bob - (state.isCrouching ? 0.24 : 0);
        avatar.bodyGroup.scale.y = state.isCrouching ? 0.78 : 1;
        avatar.bodyGroup.rotation.x = state.isCrouching ? 0.14 : state.jumpOffset > 0.08 ? 0.08 : 0;
        if (state.jumpOffset > 0.08) {
          // Crisp airborne jump pose in TPP!
          avatar.legL.rotation.set(-0.48, 0, 0);
          avatar.legR.rotation.set(0.35, 0, 0);
          avatar.armL.rotation.x = -0.55;
        } else {
          avatar.legL.rotation.set(swing, 0, 0);
          avatar.legR.rotation.set(-swing, 0, 0);
          avatar.armL.rotation.x = -swing * 0.85;
        }
        avatar.armR.rotation.x = swing * 0.85;
        avatar.head.rotation.y =
          Math.sin(t * 1.4) * 0.08 * (1 - Math.min(speedRatio, 1));
        avatar.ring.rotation.z = t * 1.2;
        avatar.shotgun.visible = state.hasShotgun;
        if (state.hasShotgun) {
          avatar.armR.rotation.x = -1.15;
        }
      }

      state.fireCooldown = Math.max(0, state.fireCooldown - dt);
      if (state.reloadTimer > 0) {
        state.reloadTimer = Math.max(0, state.reloadTimer - dt);
        if (state.reloadTimer === 0) {
          const needed = Math.max(0, state.weaponMagSize - state.ammo);
          if (infiniteReserve) {
            state.ammo = state.weaponMagSize;
          } else {
            const loaded = Math.min(needed, state.reserveAmmo);
            state.ammo += loaded;
            state.reserveAmmo -= loaded;
          }
        }
      }

      // Animate & collect Shotgun pickups inside Homes & Hotels
      for (const pk of worldPickups) {
        if (pk.collected) {
          pk.respawnTimer -= dt;
          if (pk.respawnTimer <= 0) {
            pk.collected = false;
            pk.mesh.visible = true;
          }
          continue;
        }
        pk.mesh.rotation.y = t * 1.8;
        pk.mesh.position.y = pk.baseY + Math.sin(t * 2.6) * 0.12;
        if (
          Math.hypot(
            avatar.root.position.x - pk.worldX,
            avatar.root.position.z - pk.worldZ
          ) < 1.85
        ) {
          pk.collected = true;
          pk.respawnTimer = 15;
          pk.mesh.visible = false;
          state.hasShotgun = true;
          state.ammo += 8;
        }
      }

      // Update Roaming AI Rivals
      for (const rv of rivals) {
        if (rv.hp <= 0) {
          rv.respawn -= dt;
          if (rv.respawn <= 0) {
            rv.hp = 100;
            rv.mesh.root.visible = true;
          }
          continue;
        }
        const rx = rv.homeX + Math.sin(t * 0.55 + rv.phase) * 3.2;
        const rz = rv.homeZ + Math.cos(t * 0.45 + rv.phase) * 3.2;
        const dx = rx - rv.mesh.root.position.x;
        const dz = rz - rv.mesh.root.position.z;
        rv.mesh.root.position.x = rx;
        rv.mesh.root.position.z = rz;
        rv.mesh.root.position.y = sampleGroundY(rx, rz);
        rv.mesh.root.rotation.y = Math.atan2(dx, dz);
        const sw = Math.sin(t * 6 + rv.phase) * 0.5;
        rv.mesh.legL.rotation.x = sw;
        rv.mesh.legR.rotation.x = -sw;
      }

      // Respawn defeated animals after 12 seconds so the ecosystem refreshes
      for (const an of [...shootableAnimals, ...battleTargets]) {
        if (an.hp <= 0) {
          an.respawn -= dt;
          if (an.respawn <= 0) {
            an.hp = an.maxHp;
            an.obj.visible = true;
          }
        }
      }

      // Update 3D Shotgun Bullets & Rival + Animal Hits
      for (let i = bullets3D.length - 1; i >= 0; i -= 1) {
        const b = bullets3D[i];
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += (b.vy || 0) * dt;
        b.mesh.position.z += b.vz * dt;
        b.life -= dt;
        let remove = b.life <= 0;

        if (!remove) {
          for (const rv of rivals) {
            if (rv.hp <= 0) continue;
            if (
              Math.hypot(
                b.mesh.position.x - rv.mesh.root.position.x,
                b.mesh.position.z - rv.mesh.root.position.z
              ) < 0.95 &&
              Math.abs(b.mesh.position.y - (rv.mesh.root.position.y + 0.9)) < 1.6
            ) {
              rv.hp -= 35;
              remove = true;
              worldAudio?.playHit();
              const sp = new THREE.Mesh(sparkGeom, sparkMat);
              sp.position.set(
                rv.mesh.root.position.x,
                rv.mesh.root.position.y + 0.95,
                rv.mesh.root.position.z
              );
              scene.add(sp);
              sparks.push({ mesh: sp, life: 0.22 });
              if (rv.hp <= 0) {
                rv.respawn = 5;
                rv.mesh.root.visible = false;
                state.kills += 1;
              }
              break;
            }
          }
        }

        if (!remove) {
          for (const an of [...shootableAnimals, ...battleTargets]) {
            if (an.hp <= 0 || !an.obj.visible || an.entity.isMounted) continue;
            const dXZ = Math.hypot(
              b.mesh.position.x - an.obj.position.x,
              b.mesh.position.z - an.obj.position.z
            );
            const dY = Math.abs(b.mesh.position.y - (an.obj.position.y + an.hitY));
            if (dXZ < an.hitRadius && dY < Math.max(1.8, an.hitRadius)) {
              an.hp -= b.damage || (35 + (state.weaponLevel - 1) * 7);
              remove = true;
              worldAudio?.playHit();
              const isKill = an.hp <= 0;
              hitFeedbackHandler?.({ isKill, x: an.obj.position.x, y: an.obj.position.y + an.hitY, z: an.obj.position.z });
              const sp = new THREE.Mesh(sparkGeom, sparkMat);
              sp.position.set(
                an.obj.position.x,
                an.obj.position.y + an.hitY,
                an.obj.position.z
              );
              scene.add(sp);
              sparks.push({ mesh: sp, life: 0.28 });
              if (isKill) {
                an.respawn = 12;
                an.obj.visible = Boolean(an.battleOwned);
                state.kills += 1;
                an.onDefeat?.(an);
                if (state.lockedRival === an) {
                  state.lockedRival = null;
                }
              }
              break;
            }
          }
        }

        if (remove) {
          scene.remove(b.mesh);
          bullets3D.splice(i, 1);
        }
      }

      // Report live kills, ammo, stamina, reload, weapon, camera mode & driver speed to HUD
      const staminaBucket = Math.round(state.stamina / 2) * 2;
      const speedKmh = mount ? Math.round(speed * 5.2) : 0;
      const speedBucket = Math.round(speedKmh / 3) * 3;
      const combatKey = `${state.kills}:${state.ammo}:${state.reserveAmmo}:${state.reloadTimer > 0 ? 1 : 0}:${staminaBucket}:${state.weaponId}:${state.cameraMode}:${speedBucket}:${isBoosting ? 1 : 0}`;
      if (combatKey !== state.lastCombatKey) {
        state.lastCombatKey = combatKey;
        onCombatStatsChange?.({
          kills: state.kills,
          ammo: state.ammo,
          magSize: state.weaponMagSize,
          reserveAmmo: infiniteReserve ? 999 : state.reserveAmmo,
          reloading: state.reloadTimer > 0,
          stamina: Math.round(state.stamina),
          weaponId: state.weaponId,
          weaponName: state.weaponName,
          cameraMode: state.cameraMode,
          speedKmh,
          isBoosting,
        });
      }

      // Animate muzzle flash & enemy hit sparks
      if (muzzleFlashTimer > 0) {
        muzzleFlashTimer -= dt;
        muzzleFlash.scale.multiplyScalar(0.84);
        if (muzzleFlashTimer <= 0) muzzleFlash.visible = false;
      }
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const sp = sparks[i];
        sp.life -= dt;
        sp.mesh.scale.setScalar(1 + (0.22 - sp.life) * 8);
        if (sp.life <= 0) {
          scene.remove(sp.mesh);
          sparks.splice(i, 1);
        }
      }

      // 5. Third-Person (TPP) / First-Person (FPP) Follow Camera
      moveDelta.subVectors(avatar.root.position, prevAvatarPos);
      camera.position.add(moveDelta);
      controls.target.add(moveDelta);
      prevAvatarPos.copy(avatar.root.position);

      const followAlpha = 1 - Math.exp(-8 * dt);
      state.fppRecoil = Math.max(0, state.fppRecoil - dt * 5.5);

      if (state.cameraMode === 'first') {
        const eyeOffset = mount
          ? mount.kind === 'car'
            ? 1.12
            : 1.38
          : state.isCrouching
            ? 1.05
            : 1.48;
        const eyeY = avatar.root.position.y + eyeOffset + (mount ? 0 : state.jumpOffset);
        desiredTarget.set(avatar.root.position.x, eyeY, avatar.root.position.z);
        controls.target.copy(desiredTarget);
        controls.autoRotate = false;
        controls.update();

        // Sync player aim yaw directly with First-Person camera look direction
        camera.getWorldDirection(fppForward);
        const horizLen = Math.hypot(fppForward.x, fppForward.z);
        if (horizLen > 0.01) {
          state.facingYaw = Math.atan2(fppForward.x, fppForward.z);
          avatar.root.rotation.y = state.facingYaw;
        }

        // Position & animate sleek 3D FPP weapon viewmodel in lower-right of view
        fppWeapon.visible = state.hasShotgun && mount?.kind !== 'car';
        if (fppWeapon.visible) {
          fppRight.crossVectors(fppForward, camera.up).normalize();
          fppUp.crossVectors(fppRight, fppForward).normalize();
          const bobX = Math.cos(state.walkCycle) * 0.018 * Math.min(1, speed / 4.2);
          const bobY = Math.abs(Math.sin(state.walkCycle)) * 0.022 * Math.min(1, speed / 4.2);
          const recoilZ = state.fppRecoil * 0.09;
          fppWeapon.position
            .copy(camera.position)
            .addScaledVector(fppForward, 0.56 - recoilZ)
            .addScaledVector(fppRight, 0.24 + bobX)
            .addScaledVector(fppUp, -0.22 - bobY - (state.reloadTimer > 0 ? 0.12 : 0));
          fppWeapon.quaternion.copy(camera.quaternion);
          if (state.fppRecoil > 0.01) {
            fppWeapon.rotateX(state.fppRecoil * 0.14);
          }
          if (state.reloadTimer > 0) {
            fppWeapon.rotateX(-0.55);
            fppWeapon.rotateZ(0.32);
          }
        }
      } else {
        fppWeapon.visible = false;
        const targetFovBoost =
          mount && speed > 4
            ? Math.min(11, (speed / 24) * 10 + (isBoosting ? 3 : 0))
            : isBoosting && speed > 4
              ? 4.5
              : 0;
        const nextFovOffset = currentFovOffset + (targetFovBoost - currentFovOffset) * (1 - Math.exp(-5 * dt));
        if (Math.abs(nextFovOffset - currentFovOffset) > 0.05) {
          currentFovOffset = nextFovOffset;
          camera.fov = baseCameraFov + currentFovOffset;
          camera.updateProjectionMatrix();
        }

        // Smooth over-the-shoulder / cinematic chase camera in TPP!
        desiredTarget.set(
          avatar.root.position.x,
          avatar.root.position.y + (mount ? 1.55 : 1.38) + state.jumpOffset * 0.4,
          avatar.root.position.z
        );
        controls.target.lerp(desiredTarget, followAlpha);

        // Gently swing TPP chase camera behind vehicle when driving Car or Moto GS!
        if ((mount?.kind === 'car' || mount?.kind === 'moto') && speed > 3.5) {
          const chaseDist = mount.kind === 'moto' ? 6.2 : 7.4;
          const chaseHeight = mount.kind === 'moto' ? 2.75 : 3.25;
          const idealX = mount.obj.position.x - Math.sin(mount.obj.rotation.y) * chaseDist;
          const idealZ = mount.obj.position.z - Math.cos(mount.obj.rotation.y) * chaseDist;
          const idealY = mount.obj.position.y + chaseHeight;
          const chaseAlpha = 1 - Math.exp(-2.2 * dt);
          camera.position.x += (idealX - camera.position.x) * chaseAlpha;
          camera.position.z += (idealZ - camera.position.z) * chaseAlpha;
          camera.position.y += (idealY - camera.position.y) * chaseAlpha;
        }

        controls.autoRotate = false;
        controls.update();
        // Always keep TPP camera strictly above the actual terrain at camera's XZ
        const camGroundY = sampleGroundY(camera.position.x, camera.position.z);
        const minPlayCamY = Math.max(1.05, camGroundY + 0.72, state.groundY + 0.65);
        if (camera.position.y < minPlayCamY) {
          camera.position.y = minPlayCamY;
        }
      }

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
      scene.remove(fppWeapon);
      scene.remove(muzzleFlash);
      muzzleFlash.geometry.dispose();
      muzzleFlashMat.dispose();
      fppBodyMat.dispose();
      fppAccentMat.dispose();
    },
  };
}
