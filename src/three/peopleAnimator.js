import * as THREE from 'three';

const STORE_KEY_BY_SHOPPER = {
  Shopper_S1: 'game',
  Shopper_S2: 'digital',
  Shopper_S3: 'reseller',
  Shopper_S4: 'youtube',
};

/**
 * Inspects the loaded GLB scene and collects all Guard_* and Shopper_*
 * character roots along with their body parts so every person can perform
 * smooth, natural procedural actions (waving, strolling, nodding, looking).
 */
export function collectPeople(gltfScene) {
  const people = [];
  if (!gltfScene) return people;

  gltfScene.traverse((obj) => {
    const name = obj.name || '';
    const isGuard = /^Guard_(Left|Mid|Right)$/.test(name);
    const isShopper = /^Shopper_S[1-4]$/.test(name);
    if (!isGuard && !isShopper) return;

    const parts = {
      armL: null,
      armR: null,
      legL: null,
      legR: null,
      shoeL: null,
      shoeR: null,
      torso: null,
      headGroup: [],
    };

    for (const child of obj.children) {
      const cn = child.name || '';
      if (cn.endsWith('_ArmL')) parts.armL = child;
      else if (cn.endsWith('_ArmR')) parts.armR = child;
      else if (cn.endsWith('_LegL')) parts.legL = child;
      else if (cn.endsWith('_LegR')) parts.legR = child;
      else if (cn.endsWith('_ShoeL')) parts.shoeL = child;
      else if (cn.endsWith('_ShoeR')) parts.shoeR = child;
      else if (cn.endsWith('_Torso')) parts.torso = child;
      else if (
        cn.includes('Head') ||
        cn.includes('Hair') ||
        cn.includes('Hat') ||
        cn.includes('Cap') ||
        cn.includes('Visor') ||
        cn.includes('Helmet') ||
        cn.includes('Eye')
      ) {
        parts.headGroup.push({
          obj: child,
          baseRotY: child.rotation.y,
          baseRotX: child.rotation.x,
          basePosY: child.position.y,
        });
      }
    }

    const index = people.length;
    people.push({
      name,
      type: isGuard ? 'guard' : 'shopper',
      storeKey: STORE_KEY_BY_SHOPPER[name] || null,
      root: obj,
      basePos: obj.position.clone(),
      baseRotY: obj.rotation.y,
      parts,
      baseArmLRotX: parts.armL ? parts.armL.rotation.x : 0,
      baseArmRRotX: parts.armR ? parts.armR.rotation.x : 0,
      baseArmRRotZ: parts.armR ? parts.armR.rotation.z : 0,
      baseLegLRotX: parts.legL ? parts.legL.rotation.x : 0,
      baseLegRRotX: parts.legR ? parts.legR.rotation.x : 0,
      baseShoeLZ: parts.shoeL ? parts.shoeL.position.z : 0,
      baseShoeRZ: parts.shoeR ? parts.shoeR.position.z : 0,
      phase: index * 1.45,
      strollRadius: isShopper ? 0.52 : 0,
      strollSpeed: 0.42 + (index % 3) * 0.08,
    });
  });

  return people;
}

/**
 * Smoothly animates all 7 characters every frame:
 * - Guards: breathing, scanning the plaza, and periodic friendly waves/salutes.
 * - Shoppers: strolling along their storefront, stepping legs/arms, pausing to
 *   admire & nod, and waving excitedly when their store's doors open!
 */
export function updatePeople(people, { t, openDoorKey, hoveredStoreKey }) {
  for (const p of people) {
    const ph = p.phase;

    if (p.type === 'guard') {
      // Gentle breathing & alert posture bob
      const breath = Math.sin(t * 2.1 + ph) * 0.018;
      p.root.position.y = p.basePos.y + Math.abs(breath);

      // Smoothly scan left & right across the plaza
      const scanYaw = Math.sin(t * 0.72 + ph) * 0.34;
      const scanPitch = Math.sin(t * 1.1 + ph) * 0.06;
      for (const h of p.parts.headGroup) {
        h.obj.rotation.y = h.baseRotY + scanYaw;
        h.obj.rotation.x = h.baseRotX + scanPitch;
      }

      // Periodic friendly wave every ~7 seconds
      const waveCycle = (t + ph * 1.3) % 7.2;
      const isWaving = waveCycle < 2.2;
      const waveEnv = isWaving ? Math.sin((waveCycle / 2.2) * Math.PI) : 0;

      if (p.parts.armR) {
        // Lift right arm forward/up and wave gently side-to-side
        p.parts.armR.rotation.x = p.baseArmRRotX - waveEnv * 1.35;
        p.parts.armR.rotation.z =
          p.baseArmRRotZ +
          waveEnv * (0.35 + Math.sin(t * 9.5 + ph) * 0.25);
      }
      if (p.parts.armL) {
        p.parts.armL.rotation.x =
          p.baseArmLRotX + Math.sin(t * 1.6 + ph) * 0.08;
      }
    } else {
      // === SHOPPER ACTIONS ===
      const isExcited =
        (openDoorKey && openDoorKey === p.storeKey) ||
        (hoveredStoreKey && hoveredStoreKey === p.storeKey);

      // Smooth stroll cycle: walk -> pause to look at store -> walk back -> pause
      const cycle = t * p.strollSpeed + ph;
      const rawWave = Math.sin(cycle);
      // Softly flatten peaks so shoppers pause briefly to admire the storefront
      const strollOffset = Math.tanh(rawWave * 1.65) * p.strollRadius;
      const walkVelocity = isExcited ? 0 : Math.cos(cycle);
      const walkStrength = isExcited
        ? 0
        : THREE.MathUtils.clamp(Math.abs(walkVelocity) * 1.35, 0, 1);

      // Position & subtle facing turn toward walking direction (or toward open store)
      if (!isExcited) {
        p.root.position.x = p.basePos.x + strollOffset;
      }
      const targetYaw = isExcited
        ? p.baseRotY + Math.sin(t * 2.5) * 0.12
        : p.baseRotY + walkVelocity * 0.42;
      p.root.rotation.y += (targetYaw - p.root.rotation.y) * 0.08;

      // Walking bounce or excited happy hop
      const stepPhase = t * 6.2 + ph;
      const bounce = isExcited
        ? Math.abs(Math.sin(t * 5.2 + ph)) * 0.065
        : Math.abs(Math.sin(stepPhase)) * 0.032 * walkStrength +
          Math.sin(t * 2.2 + ph) * 0.01;
      p.root.position.y = p.basePos.y + bounce;

      // Stride legs & shoes smoothly while walking
      const legSwing = Math.sin(stepPhase) * 0.42 * walkStrength;
      if (p.parts.legL) p.parts.legL.rotation.x = p.baseLegLRotX + legSwing;
      if (p.parts.legR) p.parts.legR.rotation.x = p.baseLegRRotX - legSwing;
      if (p.parts.shoeL) {
        p.parts.shoeL.position.z = p.baseShoeLZ - legSwing * 0.22;
      }
      if (p.parts.shoeR) {
        p.parts.shoeR.position.z = p.baseShoeRZ + legSwing * 0.22;
      }

      // Arms: swing naturally while walking, or gesture/wave when paused or excited
      const pauseGesture = 1 - walkStrength;
      if (p.parts.armL) {
        p.parts.armL.rotation.x =
          p.baseArmLRotX -
          legSwing * 0.85 +
          (isExcited ? -0.45 - Math.sin(t * 7 + ph) * 0.2 : 0);
      }
      if (p.parts.armR) {
        if (isExcited) {
          p.parts.armR.rotation.x = p.baseArmRRotX - 1.25;
          p.parts.armR.rotation.z =
            p.baseArmRRotZ + 0.3 + Math.sin(t * 10 + ph) * 0.28;
        } else {
          // Natural walk swing + curious point/gesture when admiring the store
          const pointAmt = pauseGesture * (0.5 + 0.5 * Math.sin(t * 1.4 + ph));
          p.parts.armR.rotation.x =
            p.baseArmRRotX + legSwing * 0.85 - pointAmt * 0.72;
          p.parts.armR.rotation.z = p.baseArmRRotZ + pointAmt * 0.12;
        }
      }

      // Head + Hair look around / nod enthusiastically at the storefront
      const headYaw = isExcited
        ? Math.sin(t * 3.0 + ph) * 0.18
        : Math.sin(t * 1.25 + ph) * 0.26;
      const headNod = isExcited
        ? Math.sin(t * 5.2 + ph) * 0.12
        : pauseGesture * Math.sin(t * 2.4 + ph) * 0.09;
      for (const h of p.parts.headGroup) {
        h.obj.rotation.y = h.baseRotY + headYaw;
        h.obj.rotation.x = h.baseRotX + headNod;
      }
    }
  }
}
