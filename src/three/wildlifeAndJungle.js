import * as THREE from 'three';
import { isNearRoadOrZoo } from './countryRoads';

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// === ANIMAL BUILDERS ===
function createDeer(isStag, mats) {
  const root = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.96), mats.deerFur);
  body.position.set(0, 0.78, 0);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.14), mats.whiteFur);
  tail.position.set(0, 0.88, -0.52);

  // Articulated legs
  const makeLeg = (lx, lz) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.62, lz);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.1), mats.deerDark);
    leg.position.y = -0.31;
    pivot.add(leg);
    return pivot;
  };
  const legFL = makeLeg(-0.14, 0.34);
  const legFR = makeLeg(0.14, 0.34);
  const legBL = makeLeg(-0.14, -0.34);
  const legBR = makeLeg(0.14, -0.34);

  // Articulated neck & head (dips to graze!)
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.92, 0.38);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.22), mats.deerFur);
  neck.position.set(0, 0.22, 0.06);
  neck.rotation.x = 0.22;

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.36), mats.deerFur);
  head.position.set(0, 0.46, 0.2);

  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.08), mats.deerFur);
  earL.position.set(-0.14, 0.58, 0.1);
  earL.rotation.z = 0.4;
  const earR = earL.clone();
  earR.position.x = 0.14;
  earR.rotation.z = -0.4;
  neckPivot.add(neck, head, earL, earR);

  if (isStag) {
    for (const side of [-1, 1]) {
      const antlerMain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.03, 0.42, 5),
        mats.antler
      );
      antlerMain.position.set(side * 0.12, 0.72, 0.14);
      antlerMain.rotation.z = -side * 0.42;
      const antlerTip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.02, 0.22, 5),
        mats.antler
      );
      antlerTip.position.set(side * 0.24, 0.78, 0.2);
      antlerTip.rotation.z = -side * 0.15;
      antlerTip.rotation.x = 0.35;
      neckPivot.add(antlerMain, antlerTip);
    }
  }

  root.add(body, tail, legFL, legFR, legBL, legBR, neckPivot);
  return { root, legFL, legFR, legBL, legBR, neckPivot };
}

function createBunny(furMat, mats) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), furMat);
  body.scale.set(0.95, 0.85, 1.2);
  body.position.set(0, 0.2, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), furMat);
  head.position.set(0, 0.34, 0.2);

  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.06), furMat);
  earL.position.set(-0.07, 0.52, 0.18);
  earL.rotation.z = 0.14;
  const earR = earL.clone();
  earR.position.x = 0.07;
  earR.rotation.z = -0.14;

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mats.whiteFur);
  tail.position.set(0, 0.22, -0.25);

  root.add(body, head, earL, earR, tail);
  return { root, earL, earR };
}

function createDuck(isMallard, mats) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 10, 8),
    isMallard ? mats.deerDark : mats.whiteFur
  );
  body.scale.set(0.9, 0.7, 1.35);
  body.position.set(0, 0.12, 0);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 10, 8),
    isMallard ? mats.mallardHead : mats.whiteFur
  );
  head.position.set(0, 0.28, 0.2);

  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.12), mats.beak);
  beak.position.set(0, 0.26, 0.32);

  root.add(body, head, beak);
  return { root };
}

function createBird(bodyMat, wingMat) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 6), bodyMat);
  body.rotation.x = Math.PI / 2;

  const wingL = new THREE.Group();
  wingL.position.set(-0.06, 0.02, 0);
  const wingLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.03, 0.22), wingMat);
  wingLMesh.position.x = -0.27;
  wingL.add(wingLMesh);

  const wingR = new THREE.Group();
  wingR.position.set(0.06, 0.02, 0);
  const wingRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.03, 0.22), wingMat);
  wingRMesh.position.x = 0.27;
  wingR.add(wingRMesh);

  root.add(body, wingL, wingR);
  return { root, wingL, wingR };
}

function createButterfly(wingMat) {
  const root = new THREE.Group();
  const wingL = new THREE.Group();
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.14), wingMat);
  wl.position.x = -0.08;
  wingL.add(wl);

  const wingR = new THREE.Group();
  const wr = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.14), wingMat);
  wr.position.x = 0.08;
  wingR.add(wr);

  root.add(wingL, wingR);
  return { root, wingL, wingR };
}

// === MAJESTIC FLYING DRAGON ===
function createDragon(scaleHex, wingHex, glowHex) {
  const root = new THREE.Group();
  const scaleMat = new THREE.MeshStandardMaterial({
    color: scaleHex,
    roughness: 0.38,
    metalness: 0.28,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: '#fde68a',
    roughness: 0.5,
    metalness: 0.15,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: wingHex,
    emissive: new THREE.Color(glowHex),
    emissiveIntensity: 0.25,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowHex,
    emissive: new THREE.Color(glowHex),
    emissiveIntensity: 1.8,
    toneMapped: false,
  });

  // Sculpted muscular torso + belly armor + dorsal ridge spikes
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 2.2), scaleMat);
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.24, 1.95), bellyMat);
  belly.position.y = -0.34;
  root.add(torso, belly);

  for (let s = 0; s < 5; s += 1) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 4), glowMat);
    spike.position.set(0, 0.56, 0.78 - s * 0.42);
    spike.rotation.x = -0.25;
    root.add(spike);
  }

  // Sinuous neck + horned dragon head + glowing eyes + fire/ice breath orb
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.35, 8), scaleMat);
  neck.rotation.x = Math.PI * 0.36;
  neck.position.set(0, 0.42, 1.48);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.76, 2.15);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.88), scaleMat);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.62), scaleMat);
  snout.position.set(0, -0.06, 0.68);
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.75, 6), bellyMat);
    horn.position.set(side * 0.26, 0.46, -0.28);
    horn.rotation.x = -0.68;
    horn.rotation.z = -side * 0.28;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), glowMat);
    eye.position.set(side * 0.32, 0.1, 0.24);
    headGroup.add(horn, eye);
  }
  const breath = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.65, 8), glowMat);
  breath.rotation.x = Math.PI / 2;
  breath.position.set(0, -0.06, 1.75);
  breath.visible = false;
  headGroup.add(skull, snout, breath);
  root.add(neck, headGroup);

  // Huge articulated dragon wings (2-section swept bat-style wings!)
  const makeWing = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.46, 0.28, 0.25);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.22), scaleMat);
    arm.position.set(side * 1.15, 0, 0.15);
    const innerMem = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.05, 1.65), wingMat);
    innerMem.position.set(side * 1.15, -0.04, -0.58);
    const outerMem = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.05, 1.15), wingMat);
    outerMem.position.set(side * 2.95, -0.06, -0.45);
    outerMem.rotation.y = -side * 0.22;
    pivot.add(arm, innerMem, outerMem);
    return pivot;
  };
  const wingL = makeWing(-1);
  const wingR = makeWing(1);
  root.add(wingL, wingR);

  // Articulated 3-segment waving dragon tail with glowing spade tip
  const tailSegs = [];
  let parentObj = root;
  for (let i = 0; i < 3; i += 1) {
    const tPivot = new THREE.Group();
    tPivot.position.set(0, i === 0 ? 0.02 : 0, i === 0 ? -1.08 : -1.05);
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 - i * 0.03, 0.24 - i * 0.04, 1.1, 7),
      scaleMat
    );
    seg.rotation.x = Math.PI / 2;
    seg.position.z = -0.52;
    tPivot.add(seg);
    if (i === 2) {
      const spade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 4), glowMat);
      spade.rotation.x = -Math.PI / 2;
      spade.position.z = -1.25;
      tPivot.add(spade);
    }
    parentObj.add(tPivot);
    tailSegs.push(tPivot);
    parentObj = tPivot;
  }

  return { root, wingL, wingR, tailSegs, breath, headGroup };
}

// === ROYAL SAVANNA LION ===
function createLion(mats) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 1.32), mats.lionFur);
  body.position.set(0, 0.78, 0);

  // Rich sculpted layered lion mane
  const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 1), mats.lionMane);
  mane.scale.set(1.02, 1.08, 0.92);
  mane.position.set(0, 0.98, 0.62);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.44), mats.lionFur);
  head.position.set(0, 0.96, 0.92);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.22), mats.lionLight);
  snout.position.set(0, 0.88, 1.18);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.06), mats.blackFur);
  nose.position.set(0, 0.94, 1.3);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 6), mats.lionFur);
    ear.position.set(side * 0.2, 1.18, 0.86);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), mats.blackFur);
    eye.position.set(side * 0.13, 1.04, 1.14);
    root.add(ear, eye);
  }

  const makeLeg = (lx, lz) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.58, lz);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.18), mats.lionFur);
    leg.position.y = -0.29;
    pivot.add(leg);
    return pivot;
  };
  const legFL = makeLeg(-0.22, 0.44);
  const legFR = makeLeg(0.22, 0.44);
  const legBL = makeLeg(-0.22, -0.44);
  const legBR = makeLeg(0.22, -0.44);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.88, -0.66);
  const tailShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.72, 6), mats.lionFur);
  tailShaft.rotation.x = -0.65;
  tailShaft.position.set(0, -0.22, -0.25);
  const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 6), mats.lionMane);
  tuft.position.set(0, -0.48, -0.5);
  tailPivot.add(tailShaft, tuft);

  root.add(body, mane, head, snout, nose, legFL, legFR, legBL, legBR, tailPivot);
  return { root, legFL, legFR, legBL, legBR, tailPivot };
}

// === GENTLE GIANT ELEPHANT ===
function createElephant(mats) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.08, 1), mats.elephantGray);
  body.scale.set(0.95, 0.92, 1.28);
  body.position.set(0, 1.52, 0);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), mats.elephantGray);
  head.position.set(0, 1.85, 1.25);

  const makeEar = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.55, 1.92, 1.15);
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.1), mats.elephantDark);
    ear.position.x = side * 0.3;
    pivot.add(ear);
    return pivot;
  };
  const earL = makeEar(-1);
  const earR = makeEar(1);

  // Curved ivory tusks
  for (const side of [-1, 1]) {
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.72, 7), mats.ivory);
    tusk.position.set(side * 0.28, 1.48, 1.85);
    tusk.rotation.x = Math.PI * 0.38;
    tusk.rotation.z = -side * 0.15;
    root.add(tusk);
  }

  // Animated swinging trunk
  const trunkPivot = new THREE.Group();
  trunkPivot.position.set(0, 1.68, 1.82);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 1.22, 8), mats.elephantGray);
  trunk.position.set(0, -0.56, 0.12);
  trunk.rotation.x = 0.2;
  trunkPivot.add(trunk);

  const makeLeg = (lx, lz) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.95, lz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.95, 8), mats.elephantDark);
    leg.position.y = -0.47;
    pivot.add(leg);
    return pivot;
  };
  const legFL = makeLeg(-0.54, 0.72);
  const legFR = makeLeg(0.54, 0.72);
  const legBL = makeLeg(-0.54, -0.72);
  const legBR = makeLeg(0.54, -0.72);

  root.add(body, head, earL, earR, trunkPivot, legFL, legFR, legBL, legBR);
  return { root, earL, earR, trunkPivot, legFL, legFR, legBL, legBR };
}

// === TALL SPOTTED GIRAFFE ===
function createGiraffe(mats) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 1.22), mats.giraffeGold);
  body.position.set(0, 1.48, 0);

  // Cute brown spots on sides
  for (const side of [-1, 1]) {
    for (let s = 0; s < 3; s += 1) {
      const spot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.22), mats.deerDark);
      spot.position.set(side * 0.32, 1.44 + (s % 2) * 0.16, -0.35 + s * 0.35);
      root.add(spot);
    }
  }

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 1.72, 0.45);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.75, 0.3), mats.giraffeGold);
  neck.position.set(0, 0.85, 0.14);
  neck.rotation.x = 0.16;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.48), mats.giraffeGold);
  head.position.set(0, 1.78, 0.36);
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6), mats.deerDark);
    horn.position.set(side * 0.09, 2.0, 0.25);
    neckPivot.add(horn);
  }
  neckPivot.add(neck, head);

  const makeLeg = (lx, lz) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 1.2, lz);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.2, 0.13), mats.giraffeGold);
    leg.position.y = -0.6;
    pivot.add(leg);
    return pivot;
  };
  const legFL = makeLeg(-0.2, 0.44);
  const legFR = makeLeg(0.2, 0.44);
  const legBL = makeLeg(-0.2, -0.44);
  const legBR = makeLeg(0.2, -0.44);

  root.add(body, neckPivot, legFL, legFR, legBL, legBR);
  return { root, neckPivot, legFL, legFR, legBL, legBR };
}

// === CUTE GIANT PANDA ===
function createPanda(mats) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 10), mats.whiteFur);
  body.scale.set(1.0, 0.92, 1.15);
  body.position.set(0, 0.62, 0);

  const shoulderBand = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.42, 0.48), mats.blackFur);
  shoulderBand.position.set(0, 0.68, 0.26);

  const head = new THREE.Group();
  head.position.set(0, 0.96, 0.64);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), mats.whiteFur);
  head.add(skull);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mats.blackFur);
    ear.position.set(side * 0.26, 0.28, -0.02);
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.06), mats.blackFur);
    patch.position.set(side * 0.13, 0.04, 0.33);
    head.add(ear, patch);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 6), mats.blackFur);
  nose.position.set(0, -0.06, 0.36);
  head.add(nose);

  const makeLeg = (lx, lz) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.38, lz);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.24), mats.blackFur);
    leg.position.y = -0.19;
    pivot.add(leg);
    return pivot;
  };
  const legFL = makeLeg(-0.3, 0.32);
  const legFR = makeLeg(0.3, 0.32);
  const legBL = makeLeg(-0.3, -0.32);
  const legBR = makeLeg(0.3, -0.32);

  root.add(body, shoulderBand, head, legFL, legFR, legBL, legBR);
  return { root, head, legFL, legFR, legBL, legBR };
}

// === JUNGLE FLORA BUILDERS ===
function createPalmTree(height, mats, rand) {
  const tree = new THREE.Group();
  const segs = 5;
  const segH = height / segs;
  let curY = 0;
  let curX = 0;

  for (let s = 0; s < segs; s += 1) {
    const rBot = 0.28 - s * 0.032;
    const rTop = 0.25 - s * 0.032;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, segH + 0.08, 7),
      mats.palmTrunk
    );
    const lean = s * 0.065;
    seg.position.set(curX + Math.sin(lean) * segH * 0.5, curY + segH * 0.5, 0);
    seg.rotation.z = -lean;
    tree.add(seg);
    curX += Math.sin(lean) * segH;
    curY += Math.cos(lean) * segH;
  }

  // Crown of 6 sweeping tropical palm fronds + coconuts
  const crown = new THREE.Group();
  crown.position.set(curX, curY, 0);
  for (let f = 0; f < 6; f += 1) {
    const a = (f / 6) * Math.PI * 2 + rand() * 0.25;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = a;
    const frondA = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.06, 1.85),
      f % 2 === 0 ? mats.jungleLeafBright : mats.jungleLeafMid
    );
    frondA.position.set(0, 0.25, 0.85);
    frondA.rotation.x = -0.28;
    const frondB = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.05, 1.35),
      mats.jungleLeafBright
    );
    frondB.position.set(0, -0.08, 2.05);
    frondB.rotation.x = 0.42;
    frondPivot.add(frondA, frondB);
    crown.add(frondPivot);
  }
  for (let c = 0; c < 3; c += 1) {
    const a = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 6), mats.coconut);
    nut.position.set(Math.cos(a) * 0.24, -0.18, Math.sin(a) * 0.24);
    crown.add(nut);
  }
  tree.add(crown);
  return tree;
}

function createJungleBroadleafTree(scale, mats, rand) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.44, 3.2, 8),
    mats.jungleTrunk
  );
  trunk.position.y = 1.6;
  tree.add(trunk);

  const canopySpecs = [
    { x: 0, y: 3.9, z: 0, r: 1.9, m: mats.jungleLeafDark },
    { x: -1.1, y: 3.45, z: 0.6, r: 1.45, m: mats.jungleLeafMid },
    { x: 1.15, y: 3.55, z: -0.5, r: 1.5, m: mats.jungleLeafMid },
    { x: 0.25, y: 4.85, z: 0.25, r: 1.38, m: mats.jungleLeafBright },
    { x: -0.6, y: 4.35, z: -0.85, r: 1.2, m: mats.jungleLeafBright },
  ];
  for (const sp of canopySpecs) {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(sp.r * (0.9 + rand() * 0.2), 1),
      sp.m
    );
    puff.scale.set(1.12, 0.78, 1.12);
    puff.position.set(sp.x, sp.y, sp.z);
    tree.add(puff);
  }
  tree.scale.setScalar(scale);
  return tree;
}

function createJungleFern(mats, rand) {
  const fern = new THREE.Group();
  const blades = 6;
  for (let i = 0; i < blades; i += 1) {
    const a = (i / blades) * Math.PI * 2 + rand() * 0.2;
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.04, 1.1),
      i % 2 === 0 ? mats.jungleLeafBright : mats.jungleLeafMid
    );
    leaf.position.set(Math.sin(a) * 0.48, 0.28, Math.cos(a) * 0.48);
    leaf.rotation.y = a;
    leaf.rotation.x = 0.42;
    fern.add(leaf);
  }
  return fern;
}

/**
 * Populates the 3D world with animated wildlife (deer, bunnies, ducks, tropical birds, butterflies)
 * and a rich, dense tropical jungle expansion (palms, giant broadleaf trees, ferns, boulders).
 */
export function createWildlifeAndJungle() {
  const root = new THREE.Group();
  root.name = 'WildlifeAndJungle';
  const rand = seededRand(7741);

  const mats = {
    deerFur: new THREE.MeshStandardMaterial({ color: '#b47444', roughness: 0.75 }),
    deerDark: new THREE.MeshStandardMaterial({ color: '#784826', roughness: 0.8 }),
    whiteFur: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 }),
    blackFur: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.75 }),
    caramelFur: new THREE.MeshStandardMaterial({ color: '#d4a373', roughness: 0.72 }),
    lionFur: new THREE.MeshStandardMaterial({ color: '#d99b38', roughness: 0.72 }),
    lionLight: new THREE.MeshStandardMaterial({ color: '#f3d299', roughness: 0.72 }),
    lionMane: new THREE.MeshStandardMaterial({ color: '#6b3410', roughness: 0.85 }),
    elephantGray: new THREE.MeshStandardMaterial({ color: '#788494', roughness: 0.82 }),
    elephantDark: new THREE.MeshStandardMaterial({ color: '#5c6675', roughness: 0.85 }),
    ivory: new THREE.MeshStandardMaterial({ color: '#fef9e7', roughness: 0.35 }),
    giraffeGold: new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.72 }),
    antler: new THREE.MeshStandardMaterial({ color: '#e7d7c1', roughness: 0.65 }),
    mallardHead: new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.45 }),
    beak: new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.4 }),
    birdRed: new THREE.MeshStandardMaterial({ color: '#f43f5e', roughness: 0.45 }),
    birdCyan: new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.45 }),
    birdGold: new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.45 }),
    palmTrunk: new THREE.MeshStandardMaterial({ color: '#7c5335', roughness: 0.88 }),
    jungleTrunk: new THREE.MeshStandardMaterial({ color: '#4d3321', roughness: 0.9 }),
    coconut: new THREE.MeshStandardMaterial({ color: '#452412', roughness: 0.85 }),
    jungleLeafDark: new THREE.MeshStandardMaterial({ color: '#1f562b', roughness: 0.72 }),
    jungleLeafMid: new THREE.MeshStandardMaterial({ color: '#2e7536', roughness: 0.7 }),
    jungleLeafBright: new THREE.MeshStandardMaterial({ color: '#4ea043', roughness: 0.66 }),
    mossRock: new THREE.MeshStandardMaterial({ color: '#5b6c5c', roughness: 0.84 }),
  };

  const bflyMats = [
    new THREE.MeshBasicMaterial({ color: '#fb923c', side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: '#fde047', side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: '#f472b6', side: THREE.DoubleSide }),
  ];

  const snappable = [];
  const windTrees = [];
  const deerList = [];
  const bunnyList = [];
  const duckList = [];
  const birdList = [];
  const butterflyList = [];
  const dragonList = [];
  const lionList = [];
  const elephantList = [];
  const giraffeList = [];
  const pandaList = [];

  // === 0. MAJESTIC FLYING DRAGONS (3 Sky Dragons soaring above the valley!) ===
  [
    { scale: '#dc2626', wing: '#991b1b', glow: '#fb923c', r: 34, alt: 17.5, speed: 0.24, ph: 0 },
    { scale: '#2563eb', wing: '#1e40af', glow: '#38bdf8', r: 44, alt: 22.0, speed: -0.2, ph: 2.1 },
    { scale: '#eab308', wing: '#a16207', glow: '#fef08a', r: 39, alt: 25.5, speed: 0.22, ph: 4.3 },
  ].forEach((cfg) => {
    const dr = createDragon(cfg.scale, cfg.wing, cfg.glow);
    dr.root.scale.setScalar(1.35);
    root.add(dr.root);
    dragonList.push({
      ...dr,
      orbitR: cfg.r,
      altitude: cfg.alt,
      speed: cfg.speed,
      phase: cfg.ph,
      mode: 'sky',
      isMounted: false,
    });
  });

  // Friendly Rideable Golden-Crimson Dragon hovering near the front-left lawn so player can mount & fly!
  const rideDragon = createDragon('#e11d48', '#9f1239', '#fbbf24');
  rideDragon.root.position.set(-5.8, 1.5, 14.5);
  rideDragon.root.rotation.y = Math.PI * 0.85;
  rideDragon.root.scale.setScalar(1.05);
  root.add(rideDragon.root);
  dragonList.push({
    ...rideDragon,
    homeX: -5.8,
    homeZ: 14.5,
    baseY: 1.5,
    orbitR: 0,
    altitude: 1.5,
    speed: 0,
    phase: 1.2,
    mode: 'hover',
    isMounted: false,
  });

  // === 0b. ROYAL SAVANNA LIONS (4 Lions patrolling clearings & hills) ===
  [
    { x: -24, z: 32, r: 4.8 },
    { x: 24, z: 32, r: 4.8 },
    { x: -38, z: -8, r: 5.5 },
    { x: 38, z: -8, r: 5.5 },
  ].forEach((cfg, i) => {
    const l = createLion(mats);
    l.root.position.set(cfg.x, 0.1, cfg.z);
    l.root.scale.setScalar(1.15);
    root.add(l.root);
    lionList.push({
      ...l,
      homeX: cfg.x,
      homeZ: cfg.z,
      baseY: 0.1,
      radius: cfg.r,
      speed: 0.32 + i * 0.05,
      phase: i * 1.6,
    });
  });

  // === 0c. GENTLE GIANT ELEPHANTS (3 Elephants strolling the jungle meadows) ===
  [
    { x: -40, z: 18, r: 5.2 },
    { x: 40, z: 18, r: 5.2 },
    { x: 0, z: -34, r: 6.0 },
  ].forEach((cfg, i) => {
    const el = createElephant(mats);
    el.root.position.set(cfg.x, 0.1, cfg.z);
    el.root.scale.setScalar(1.1);
    root.add(el.root);
    elephantList.push({
      ...el,
      homeX: cfg.x,
      homeZ: cfg.z,
      baseY: 0.1,
      radius: cfg.r,
      speed: 0.2 + i * 0.04,
      phase: i * 2.2,
    });
  });

  // === 0d. TALL SPOTTED GIRAFFES (3 Giraffes grazing near the tall jungle trees) ===
  [
    { x: -34, z: -26, r: 4.0 },
    { x: 34, z: -26, r: 4.0 },
    { x: 20, z: 38, r: 4.2 },
  ].forEach((cfg, i) => {
    const gf = createGiraffe(mats);
    gf.root.position.set(cfg.x, 0.1, cfg.z);
    gf.root.scale.setScalar(1.15);
    root.add(gf.root);
    giraffeList.push({
      ...gf,
      homeX: cfg.x,
      homeZ: cfg.z,
      baseY: 0.1,
      radius: cfg.r,
      speed: 0.24 + i * 0.04,
      phase: i * 1.9,
    });
  });

  // === 0e. CUTE GIANT PANDAS (3 Pandas waddling near ponds & palms) ===
  [
    { x: -19, z: 27, r: 2.6 },
    { x: 19, z: 27, r: 2.6 },
    { x: -12, z: -23, r: 3.0 },
  ].forEach((cfg, i) => {
    const pd = createPanda(mats);
    pd.root.position.set(cfg.x, 0.1, cfg.z);
    root.add(pd.root);
    pandaList.push({
      ...pd,
      homeX: cfg.x,
      homeZ: cfg.z,
      baseY: 0.1,
      radius: cfg.r,
      speed: 0.36 + i * 0.06,
      phase: i * 1.4,
    });
  });

  // === 1. ANIMATED FOREST DEER (6 graceful deer roaming meadows & jungle edges) ===
  const deerZones = [
    { x: -33, z: -2, r: 4.5, stag: true },
    { x: -30, z: -18, r: 4.2, stag: false },
    { x: 33, z: -2, r: 4.5, stag: true },
    { x: 31, z: -18, r: 4.2, stag: false },
    { x: -8, z: -25, r: 5.0, stag: true },
    { x: 10, z: 27, r: 4.5, stag: false },
  ];
  deerZones.forEach((dz, i) => {
    const d = createDeer(dz.stag, mats);
    d.root.position.set(dz.x, 0.2, dz.z);
    root.add(d.root);
    deerList.push({
      ...d,
      homeX: dz.x,
      homeZ: dz.z,
      baseY: 0.2,
      radius: dz.r,
      speed: 0.34 + (i % 3) * 0.08,
      phase: i * 1.45,
    });
  });

  // === 2. ANIMATED HOPPING BUNNIES (8 cute rabbits around parks, ponds & meadows) ===
  const bunnyZones = [
    { x: -19, z: 22 },
    { x: -16, z: 24 },
    { x: 19, z: 22 },
    { x: 16, z: 24 },
    { x: -25, z: 2 },
    { x: 25, z: 2 },
    { x: -6, z: 23 },
    { x: 7, z: 23 },
  ];
  bunnyZones.forEach((bz, i) => {
    const furMat = i % 2 === 0 ? mats.whiteFur : mats.caramelFur;
    const b = createBunny(furMat, mats);
    b.root.position.set(bz.x, 0.1, bz.z);
    root.add(b.root);
    bunnyList.push({
      ...b,
      homeX: bz.x,
      homeZ: bz.z,
      baseY: 0.1,
      radius: 2.2 + (i % 3) * 0.6,
      speed: 0.72 + (i % 3) * 0.15,
      phase: i * 1.1,
    });
  });

  // === 3. ANIMATED SWIMMING POND DUCKS (6 ducks gliding on the twin Crystal Ponds) ===
  const pondCenters = [
    { x: -20.5, z: 34.0, rx: 2.8, rz: 1.9 },
    { x: 16.5, z: 39.5, rx: 2.8, rz: 1.9 },
  ];
  pondCenters.forEach((pc, pIdx) => {
    for (let k = 0; k < 3; k += 1) {
      const duck = createDuck(k === 0, mats);
      duck.root.position.set(pc.x, 0.2, pc.z);
      root.add(duck.root);
      duckList.push({
        ...duck,
        cx: pc.x,
        cz: pc.z,
        rx: pc.rx * (0.45 + k * 0.2),
        rz: pc.rz * (0.45 + k * 0.2),
        baseY: 0.2,
        speed: (0.42 + k * 0.12) * (pIdx === 0 ? 1 : -1),
        phase: k * 2.1 + pIdx,
      });
    }
  });

  // === 4. ANIMATED SOARING TROPICAL BIRDS / PARROTS (10 birds circling the sky) ===
  const birdMats = [
    [mats.birdRed, mats.birdGold],
    [mats.birdCyan, mats.birdGold],
    [mats.birdGold, mats.birdRed],
  ];
  for (let i = 0; i < 10; i += 1) {
    const pair = birdMats[i % birdMats.length];
    const bird = createBird(pair[0], pair[1]);
    root.add(bird.root);
    birdList.push({
      ...bird,
      orbitR: 22 + (i % 5) * 9,
      altitude: 12.5 + (i % 4) * 3.8,
      speed: (0.28 + (i % 4) * 0.06) * (i % 2 === 0 ? 1 : -1),
      flapSpeed: 8.5 + (i % 3) * 1.8,
      phase: i * 0.95,
    });
  }

  // === 5. ANIMATED FLUTTERING JUNGLE BUTTERFLIES (14 butterflies near ponds & lawns) ===
  for (let i = 0; i < 14; i += 1) {
    const bf = createButterfly(bflyMats[i % bflyMats.length]);
    const bx = (i % 2 === 0 ? -1 : 1) * (10 + (i % 5) * 4.5);
    const bz = 8 + (i % 4) * 5.2;
    bf.root.position.set(bx, 1.5, bz);
    root.add(bf.root);
    butterflyList.push({
      ...bf,
      homeX: bx,
      homeZ: bz,
      baseY: 1.3 + (i % 3) * 0.45,
      phase: i * 1.3,
    });
  }

  // === 6. EXTRA LUSH TROPICAL JUNGLE EXPANSION ===
  // 28 Curved Tropical Palm Trees framing the ponds, meadows, and outer jungle hills
  for (let i = 0; i < 28; i += 1) {
    const a = (i / 28) * Math.PI * 2 + 0.11;
    const r = i < 10 ? 31 + (i % 3) * 5 : 46 + (i % 4) * 15;
    const px = Math.cos(a) * r;
    const pz = Math.sin(a) * r;
    // Keep central storefront corridor, roads & Safari Zoo 100% clear
    if (pz > 4 && pz < 24 && Math.abs(px) < 17) continue;
    if (isNearRoadOrZoo(px, pz, 4.2)) continue;
    const h = 4.6 + rand() * 2.4;
    const palm = createPalmTree(h, mats, rand);
    palm.position.set(px, 0, pz);
    palm.rotation.y = rand() * Math.PI * 2;
    root.add(palm);
    snappable.push({ obj: palm, x: px, z: pz, yOffset: -0.08 });
    windTrees.push({ obj: palm, tx: px, tz: pz, phase: i * 0.82, amp: 0.055 });
  }

  // 42 Dense Multi-Canopy Giant Jungle Trees creating a lush tropical forest ring
  for (let i = 0; i < 42; i += 1) {
    const a = (i / 42) * Math.PI * 2 + (i % 3) * 0.06;
    const r = 42 + (i % 5) * 16 + (rand() - 0.5) * 6;
    const tx = Math.cos(a) * r;
    const tz = Math.sin(a) * r;
    if (tz > 10 && tz < 30 && Math.abs(tx) < 14) continue;
    if (isNearRoadOrZoo(tx, tz, 4.6)) continue;
    const sc = 0.95 + rand() * 0.65;
    const jTree = createJungleBroadleafTree(sc, mats, rand);
    jTree.position.set(tx, 0, tz);
    jTree.rotation.y = rand() * Math.PI * 2;
    root.add(jTree);
    snappable.push({ obj: jTree, x: tx, z: tz, yOffset: -0.1 });
    windTrees.push({ obj: jTree, tx, tz, phase: i * 0.67 + 2, amp: 0.048 });
  }

  // 55 Lush Jungle Ferns & Mossy Jungle Boulders for rich tropical undergrowth
  for (let i = 0; i < 55; i += 1) {
    const a = (i / 55) * Math.PI * 2 + rand() * 0.18;
    const r = 27 + (i % 6) * 11 + rand() * 5;
    const fx = Math.cos(a) * r;
    const fz = Math.sin(a) * r;
    if (fz > 4 && fz < 22 && Math.abs(fx) < 15) continue;
    if (isNearRoadOrZoo(fx, fz, 3.6)) continue;

    if (i % 4 === 0) {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.65 + rand() * 0.65, 1),
        mats.mossRock
      );
      rock.scale.set(1.3, 0.62, 1.1);
      rock.position.set(fx, 0, fz);
      rock.rotation.y = rand() * Math.PI;
      root.add(rock);
      snappable.push({ obj: rock, x: fx, z: fz, yOffset: 0.15 });
    } else {
      const fern = createJungleFern(mats, rand);
      fern.position.set(fx, 0, fz);
      fern.scale.setScalar(0.85 + rand() * 0.7);
      fern.rotation.y = rand() * Math.PI * 2;
      root.add(fern);
      snappable.push({ obj: fern, x: fx, z: fz, yOffset: 0.02 });
    }
  }

  return {
    group: root,
    snappable,
    windTrees,
    deerList,
    bunnyList,
    duckList,
    birdList,
    butterflyList,
    dragonList,
    lionList,
    elephantList,
    giraffeList,
    pandaList,
    groundSampler: null,
  };
}

/**
 * Snaps all jungle flora & ground/pond animals onto the actual loaded terrain height.
 */
export function snapWildlifeToGround(wildlife, sampleY, worldBuildings) {
  if (!wildlife || !sampleY) return;
  wildlife.groundSampler = sampleY;

  for (const item of wildlife.snappable) {
    item.obj.position.y = sampleY(item.x, item.z) + (item.yOffset || 0);
  }
  for (const list of [
    wildlife.deerList,
    wildlife.bunnyList,
    wildlife.lionList,
    wildlife.elephantList,
    wildlife.giraffeList,
    wildlife.pandaList,
  ]) {
    for (const a of list || []) {
      a.baseY = sampleY(a.homeX, a.homeZ);
      a.root.position.y = a.baseY;
    }
  }
  // Match pond duck water level to the snapped Crystal Garden Ponds
  const ponds = worldBuildings?.ponds || [];
  for (const duck of wildlife.duckList) {
    const matchPond = ponds.find(
      (p) => Math.hypot(p.x - duck.cx, p.z - duck.cz) < 2
    );
    duck.baseY = matchPond ? matchPond.obj.position.y + 0.1 : sampleY(duck.cx, duck.cz) + 0.14;
    duck.root.position.y = duck.baseY;
  }
}

export function updateWildlifeAndJungle(wildlife, t, dt = 0.016, camPos = null) {
  if (!wildlife) return;
  const cx = camPos ? camPos.x : 0;
  const cz = camPos ? camPos.z : 0;
  const smoothPos = 1 - Math.exp(-5.0 * dt);
  const smoothHead = 1 - Math.exp(-6.5 * dt);

  // 1. Animated Jungle Palm & Broadleaf Wind Sway (distance-culled > 95m for phone CPU savings)
  for (const wt of wildlife.windTrees) {
    if (camPos) {
      const dx = wt.tx - cx;
      const dz = wt.tz - cz;
      if (dx * dx + dz * dz > 9025) continue;
    }
    const wave = Math.sin(t * 1.35 + wt.tx * 0.07 + wt.tz * 0.05);
    const gust = Math.sin(t * 2.8 + wt.phase) * 0.02;
    wt.obj.rotation.z = wave * wt.amp + gust;
    wt.obj.rotation.x = Math.cos(t * 1.1 + wt.phase) * (wt.amp * 0.6);
  }

  // 2. Animated Roaming & Grazing Deer (frame-rate-independent dt smoothing!)
  for (const d of wildlife.deerList) {
    if (d.isMounted) continue;
    const cycle = (t * 0.25 + d.phase) % 6.0;
    const grazing = cycle > 4.2;
    const walkPhase = t * d.speed + d.phase;
    const nx = d.homeX + Math.cos(walkPhase) * d.radius;
    const nz = d.homeZ + Math.sin(walkPhase) * d.radius * 0.8;

    if (!grazing) {
      const dx = nx - d.root.position.x;
      const dz = nz - d.root.position.z;
      d.root.position.x += dx * smoothPos;
      d.root.position.z += dz * smoothPos;
      if (Math.hypot(dx, dz) > 0.01) {
        d.root.rotation.y = Math.atan2(dx, dz);
      }
      const swing = Math.sin(t * 5.2 + d.phase) * 0.42;
      d.legFL.rotation.x = swing;
      d.legBR.rotation.x = swing;
      d.legFR.rotation.x = -swing;
      d.legBL.rotation.x = -swing;
      d.neckPivot.rotation.x += (0 - d.neckPivot.rotation.x) * smoothHead;
    } else {
      const relax = Math.exp(-8 * dt);
      d.legFL.rotation.x *= relax;
      d.legFR.rotation.x *= relax;
      d.legBL.rotation.x *= relax;
      d.legBR.rotation.x *= relax;
      const targetDip = 0.85 + Math.sin(t * 4.5 + d.phase) * 0.12;
      d.neckPivot.rotation.x += (targetDip - d.neckPivot.rotation.x) * smoothHead;
    }
  }

  // 3. Animated Hopping Bunnies
  for (const b of wildlife.bunnyList) {
    const a = t * b.speed + b.phase;
    const hop = Math.abs(Math.sin(t * 4.6 + b.phase));
    const bx = b.homeX + Math.cos(a) * b.radius;
    const bz = b.homeZ + Math.sin(a * 1.2) * b.radius;
    const dx = bx - b.root.position.x;
    const dz = bz - b.root.position.z;
    b.root.position.set(bx, b.baseY + hop * 0.34, bz);
    if (Math.hypot(dx, dz) > 0.002) {
      b.root.rotation.y = Math.atan2(dx, dz);
    }
    b.earL.rotation.x = -hop * 0.35;
    b.earR.rotation.x = -hop * 0.35;
  }

  // 4. Animated Swimming Pond Ducks
  for (const duck of wildlife.duckList) {
    const a = t * duck.speed + duck.phase;
    const x = duck.cx + Math.cos(a) * duck.rx;
    const z = duck.cz + Math.sin(a) * duck.rz;
    const dx = -Math.sin(a) * duck.rx * duck.speed;
    const dz = Math.cos(a) * duck.rz * duck.speed;
    duck.root.position.set(x, duck.baseY + Math.sin(t * 3.2 + duck.phase) * 0.025, z);
    duck.root.rotation.y = Math.atan2(dx, dz);
  }

  // 5. Animated Soaring Tropical Birds (flapping wings & circling overhead)
  for (const bird of wildlife.birdList) {
    const a = t * bird.speed + bird.phase;
    const x = Math.cos(a) * bird.orbitR;
    const z = Math.sin(a) * bird.orbitR - 4;
    const y = bird.altitude + Math.sin(t * 1.4 + bird.phase) * 1.4;
    const vx = -Math.sin(a) * bird.speed;
    const vz = Math.cos(a) * bird.speed;
    bird.root.position.set(x, y, z);
    bird.root.rotation.y = Math.atan2(vx, vz);
    bird.root.rotation.z = bird.speed > 0 ? 0.18 : -0.18;
    const flap = Math.sin(t * bird.flapSpeed + bird.phase) * 0.58;
    bird.wingL.rotation.z = flap;
    bird.wingR.rotation.z = -flap;
  }

  // 6. Animated Fluttering Butterflies (skip tiny butterflies > 65m from camera)
  for (const bf of wildlife.butterflyList) {
    if (camPos) {
      const dx = bf.homeX - cx;
      const dz = bf.homeZ - cz;
      if (dx * dx + dz * dz > 4225) continue;
    }
    const x = bf.homeX + Math.sin(t * 1.2 + bf.phase) * 2.2;
    const z = bf.homeZ + Math.cos(t * 0.95 + bf.phase * 1.3) * 2.2;
    const y = bf.baseY + Math.sin(t * 2.4 + bf.phase) * 0.45;
    bf.root.position.set(x, y, z);
    bf.root.rotation.y = Math.atan2(
      Math.cos(t * 1.2 + bf.phase),
      -Math.sin(t * 0.95 + bf.phase * 1.3)
    );
    const flutter = Math.sin(t * 18 + bf.phase) * 0.78;
    bf.wingL.rotation.y = flutter;
    bf.wingR.rotation.y = -flutter;
  }

  const sampleGround = wildlife.groundSampler;

  // 7. Animated Majestic Flying Dragons (powerful wingbeats, waving tails & periodic fire/ice breath!)
  for (const dr of wildlife.dragonList || []) {
    const flap = Math.sin(t * 4.2 + dr.phase) * 0.56;
    dr.wingL.rotation.z = flap;
    dr.wingR.rotation.z = -flap;
    for (let i = 0; i < dr.tailSegs.length; i += 1) {
      dr.tailSegs[i].rotation.y = Math.sin(t * 3.8 - i * 0.8 + dr.phase) * 0.28;
    }
    if (dr.isMounted) continue;
    if (dr.mode === 'hover') {
      const gy = sampleGround ? sampleGround(dr.root.position.x, dr.root.position.z) : 0;
      dr.root.position.y = Math.max(gy + 1.4, dr.baseY) + Math.sin(t * 2.2) * 0.28;
      dr.breath.visible = false;
      continue;
    }
    const a = t * dr.speed + dr.phase;
    const x = Math.cos(a) * dr.orbitR;
    const z = Math.sin(a) * dr.orbitR - 4;
    const y = dr.altitude + Math.sin(t * 1.1 + dr.phase) * 2.4;
    const vx = -Math.sin(a) * dr.speed;
    const vz = Math.cos(a) * dr.speed;
    dr.root.position.set(x, y, z);
    dr.root.rotation.y = Math.atan2(vx, vz);
    dr.root.rotation.z = dr.speed > 0 ? 0.22 : -0.22;

    const breathCycle = (t + dr.phase * 1.5) % 7.5;
    dr.breath.visible = breathCycle < 1.8;
    if (dr.breath.visible) {
      const s = 0.75 + Math.sin((breathCycle / 1.8) * Math.PI) * 0.65;
      dr.breath.scale.set(s, s, s);
    }
  }

  // 8. Animated Striding Lions
  for (const l of wildlife.lionList || []) {
    if (l.isMounted) continue;
    const a = t * l.speed + l.phase;
    const x = l.homeX + Math.cos(a) * l.radius;
    const z = l.homeZ + Math.sin(a) * l.radius * 0.82;
    const vx = -Math.sin(a) * l.radius * l.speed;
    const vz = Math.cos(a) * l.radius * 0.82 * l.speed;
    const gy = sampleGround ? sampleGround(x, z) : l.baseY;
    l.root.position.set(x, gy, z);
    l.root.rotation.y = Math.atan2(vx, vz);
    const sw = Math.sin(t * 5.2 + l.phase) * 0.45;
    l.legFL.rotation.x = sw;
    l.legBR.rotation.x = sw;
    l.legFR.rotation.x = -sw;
    l.legBL.rotation.x = -sw;
    l.tailPivot.rotation.z = Math.sin(t * 3.6 + l.phase) * 0.35;
  }

  // 9. Animated Giant Elephants (flapping ears & swinging trunks!)
  for (const el of wildlife.elephantList || []) {
    if (el.isMounted) continue;
    const a = t * el.speed + el.phase;
    const x = el.homeX + Math.cos(a) * el.radius;
    const z = el.homeZ + Math.sin(a) * el.radius;
    const vx = -Math.sin(a) * el.radius * el.speed;
    const vz = Math.cos(a) * el.radius * el.speed;
    const gy = sampleGround ? sampleGround(x, z) : el.baseY;
    el.root.position.set(x, gy, z);
    el.root.rotation.y = Math.atan2(vx, vz);
    const sw = Math.sin(t * 3.0 + el.phase) * 0.32;
    el.legFL.rotation.x = sw;
    el.legBR.rotation.x = sw;
    el.legFR.rotation.x = -sw;
    el.legBL.rotation.x = -sw;
    el.earL.rotation.y = 0.25 + Math.sin(t * 2.6 + el.phase) * 0.28;
    el.earR.rotation.y = -0.25 - Math.sin(t * 2.6 + el.phase) * 0.28;
    el.trunkPivot.rotation.x = Math.sin(t * 2.1 + el.phase) * 0.28;
  }

  // 10. Animated Tall Giraffes
  for (const gf of wildlife.giraffeList || []) {
    if (gf.isMounted) continue;
    const a = t * gf.speed + gf.phase;
    const x = gf.homeX + Math.cos(a) * gf.radius;
    const z = gf.homeZ + Math.sin(a) * gf.radius * 0.85;
    const vx = -Math.sin(a) * gf.radius * gf.speed;
    const vz = Math.cos(a) * gf.radius * 0.85 * gf.speed;
    const gy = sampleGround ? sampleGround(x, z) : gf.baseY;
    gf.root.position.set(x, gy, z);
    gf.root.rotation.y = Math.atan2(vx, vz);
    const sw = Math.sin(t * 3.8 + gf.phase) * 0.35;
    gf.legFL.rotation.x = sw;
    gf.legBR.rotation.x = sw;
    gf.legFR.rotation.x = -sw;
    gf.legBL.rotation.x = -sw;
    gf.neckPivot.rotation.x = Math.sin(t * 1.4 + gf.phase) * 0.14;
  }

  // 11. Animated Waddling Giant Pandas
  for (const pd of wildlife.pandaList || []) {
    if (pd.isMounted) continue;
    const a = t * pd.speed + pd.phase;
    const x = pd.homeX + Math.cos(a) * pd.radius;
    const z = pd.homeZ + Math.sin(a) * pd.radius;
    const vx = -Math.sin(a) * pd.radius * pd.speed;
    const vz = Math.cos(a) * pd.radius * pd.speed;
    const gy = sampleGround ? sampleGround(x, z) : pd.baseY;
    pd.root.position.set(x, gy, z);
    pd.root.rotation.y = Math.atan2(vx, vz);
    pd.root.rotation.z = Math.sin(t * 4.2 + pd.phase) * 0.08;
    const sw = Math.sin(t * 4.2 + pd.phase) * 0.38;
    pd.legFL.rotation.x = sw;
    pd.legBR.rotation.x = sw;
    pd.legFR.rotation.x = -sw;
    pd.legBL.rotation.x = -sw;
    pd.head.rotation.y = Math.sin(t * 1.8 + pd.phase) * 0.25;
  }
}
