import * as THREE from 'three';

function createCobbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#3f3630';
  ctx.fillRect(0, 0, 256, 256);

  const colors = ['#78716c', '#8c837c', '#6b645e', '#948b83', '#57534e'];
  for (let row = 0; row < 8; row += 1) {
    const offset = (row % 2) * 16;
    for (let col = 0; col < 8; col += 1) {
      const x = (col * 32 + offset) % 256;
      const y = row * 32;
      ctx.fillStyle = colors[(row * 7 + col * 3) % colors.length];
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, 26, 25, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(28, 25, 23, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAlpineGrassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1f4428';
  ctx.fillRect(0, 0, 256, 256);

  const shades = ['#2a5a2f', '#366931', '#1b3a22', '#447232'];
  for (let i = 0; i < 420; i += 1) {
    ctx.fillStyle = shades[i % shades.length];
    const x = (i * 47) % 256;
    const y = (i * 83) % 256;
    ctx.fillRect(x, y, 5, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addTieredPineTree(parent, x, z, scale, leanZ, mats) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.rotation.z = leanZ;

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.32 * scale, 2.4 * scale, 6),
    mats.trunk
  );
  trunk.position.y = 1.2 * scale;
  tree.add(trunk);

  const tiers = [
    { r: 1.95, h: 2.3, y: 2.6, mat: mats.pineDark },
    { r: 1.6, h: 2.1, y: 4.1, mat: mats.pineMid },
    { r: 1.25, h: 1.9, y: 5.5, mat: mats.pineMid },
    { r: 0.85, h: 1.7, y: 6.75, mat: mats.pineGold },
  ];
  for (const t of tiers) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(t.r * scale, t.h * scale, 7),
      t.mat
    );
    cone.position.y = t.y * scale;
    tree.add(cone);
  }
  parent.add(tree);
}

function addBoulder(parent, x, z, sx, sy, sz, mats) {
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 0), mats.rock);
  rock.scale.set(sx, sy, sz);
  rock.position.set(x, sy * 0.45, z);
  rock.rotation.set(x * 0.3, z * 0.5, 0.2);
  parent.add(rock);

  // Mossy grass cap on top of boulder
  const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.92, 0), mats.pineMid);
  moss.scale.set(sx * 0.85, sy * 0.28, sz * 0.85);
  moss.position.set(x, sy * 0.82, z);
  parent.add(moss);
}

function addTeslaPylon(parent, x, z, mats, lightningBolts) {
  const pylon = new THREE.Group();
  pylon.position.set(x, 0, z);

  // Heavy base & blue industrial column
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 0.65, 8), mats.darkMetal);
  base.position.y = 0.32;
  const lowerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 2.2, 10), mats.teslaBlue);
  lowerPipe.position.y = 1.5;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.32, 10), mats.whiteTrim);
  collar.position.y = 2.65;
  const upperPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.35, 10), mats.teslaBlue);
  upperPipe.position.y = 3.45;
  const coilRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 8, 18), mats.darkMetal);
  coilRing1.rotation.x = Math.PI / 2;
  coilRing1.position.y = 1.9;
  const coilRing2 = coilRing1.clone();
  coilRing2.position.y = 3.95;

  // Curved black side intake pipes (matching screenshot!)
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.95, 8), mats.darkMetal);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(side * 0.62, 1.65, 0);
    const down = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 8), mats.darkMetal);
    down.position.set(side * 1.02, 0.95, 0);
    pylon.add(arm, down);
  }

  // Crackling vertical cyan/white lightning arc segments
  const arcGroup = new THREE.Group();
  arcGroup.position.y = 4.2;
  const boltSegs = [];
  for (let i = 0; i < 6; i += 1) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.12 - i * 0.01, 0.72, 5),
      i % 2 === 0 ? mats.lightningCore : mats.lightningGlow
    );
    seg.position.set((i % 2 === 0 ? 1 : -1) * 0.14, i * 0.58 + 0.3, 0);
    seg.rotation.z = (i % 2 === 0 ? -1 : 1) * 0.32;
    arcGroup.add(seg);
    boltSegs.push(seg);
  }

  const halo = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mats.lightningGlow);
  halo.position.y = 4.25;
  pylon.add(base, lowerPipe, collar, upperPipe, coilRing1, coilRing2, halo, arcGroup);
  parent.add(pylon);

  lightningBolts.push({ arcGroup, halo, boltSegs, phase: x * 0.7 + z * 0.4 });
}

function addShippingContainer(parent, x, z, rotY, colorMat, accentMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.7, 2.4), colorMat);
  body.position.y = 1.35;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 2.46), accentMat);
  stripe.position.set(-1.1, 1.35, 0);
  g.add(body, stripe);
  parent.add(g);
}

function addCrateAndBarrel(parent, x, z, mats) {
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, 1.3), mats.woodCrate);
  crate.position.set(x, 0.62, z);
  crate.rotation.y = 0.25;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 1.15, 10), mats.barrel);
  barrel.position.set(x + 1.2, 0.58, z + 0.55);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 6, 12), mats.darkMetal);
  band.rotation.x = Math.PI / 2;
  band.position.set(x + 1.2, 0.82, z + 0.55);
  parent.add(crate, barrel, band);
}

function addPowerPole(parent, x, z, mats) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 9.2, 7), mats.trunk);
  pole.position.y = 4.6;
  const cross1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.16), mats.trunk);
  cross1.position.y = 8.4;
  const cross2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.14), mats.trunk);
  cross2.position.y = 7.6;
  g.add(pole, cross1, cross2);
  parent.add(g);
}

function addAlpineFlowerAndGrass(parent, x, z, flowerMat, grassMat) {
  // Grass blades tuft
  for (let i = 0; i < 3; i += 1) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 4), grassMat);
    blade.position.set(x + (i - 1) * 0.18, 0.34, z + (i % 2) * 0.14);
    blade.rotation.z = (i - 1) * 0.25;
    parent.add(blade);
  }
  // Glowing blue/violet alpine flower
  const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), flowerMat);
  blossom.position.set(x + 0.28, 0.32, z - 0.16);
  parent.add(blossom);
}

/**
 * Builds the stylized "Pine Ridge Outpost" 3D map (tiered alpine pines, cobblestone trail,
 * orange power hoses, crackling blue Tesla lightning pylons, rocky cliffs, shipping containers,
 * wooden crates & barrels, power poles, and glowing blue/violet wildflowers).
 * Works cleanly for both Open-World Map Travel and Battle Arenas!
 */
export function buildPineOutpostEnvironment(parentGroup, { originX = 0, originZ = 0, radius = 30 } = {}) {
  const group = new THREE.Group();
  group.name = 'PineRidgeOutpost';
  group.position.set(originX, 0, originZ);
  parentGroup.add(group);

  const grassTex = createAlpineGrassTexture();
  const cobbleTex = createCobbleTexture();

  const mats = {
    ground: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 }),
    cobble: new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.86 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#452c1e', roughness: 0.95 }),
    pineDark: new THREE.MeshStandardMaterial({ color: '#14452f', roughness: 0.85 }),
    pineMid: new THREE.MeshStandardMaterial({ color: '#2b612b', roughness: 0.82 }),
    pineGold: new THREE.MeshStandardMaterial({ color: '#6b8e23', roughness: 0.78 }),
    rock: new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.9 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.65 }),
    teslaBlue: new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.38, metalness: 0.55 }),
    whiteTrim: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4 }),
    lightningCore: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    lightningGlow: new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.92,
      toneMapped: false,
    }),
    orangeCable: new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.42, metalness: 0.25 }),
    containerOrange: new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65, metalness: 0.3 }),
    containerTeal: new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.62, metalness: 0.35 }),
    graffitiOrange: new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.55 }),
    woodCrate: new THREE.MeshStandardMaterial({ color: '#92623a', roughness: 0.88 }),
    barrel: new THREE.MeshStandardMaterial({ color: '#6c4427', roughness: 0.85 }),
    flowerBlue: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 0.9,
    }),
    flowerViolet: new THREE.MeshStandardMaterial({
      color: '#818cf8',
      emissive: new THREE.Color('#4f46e5'),
      emissiveIntensity: 0.85,
    }),
  };

  // 1. Lush Alpine Grass Base
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(radius + 4, radius + 5, 0.4, 36), mats.ground);
  floor.position.y = -0.14;
  group.add(floor);

  // 2. Winding Cobblestone Canyon Trail through the center
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(5.6, radius * 1.75), mats.cobble);
  trail.rotation.x = -Math.PI / 2;
  trail.position.set(0, 0.1, 0);
  group.add(trail);

  // 3. Orange Industrial Cables / Hoses snaking across the cobblestone path!
  for (const zOff of [7.5, -4.5, -14.0]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 0.22, zOff + 1.2),
      new THREE.Vector3(-1.2, 0.24, zOff - 0.4),
      new THREE.Vector3(1.6, 0.24, zOff + 0.6),
      new THREE.Vector3(4.4, 0.22, zOff - 0.9),
    ]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.16, 8, false), mats.orangeCable);
    group.add(hose);
    for (const tVal of [0.25, 0.55, 0.8]) {
      const pt = curve.getPoint(tVal);
      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 6, 12), mats.darkMetal);
      clamp.position.copy(pt);
      clamp.rotation.y = Math.PI / 2;
      group.add(clamp);
    }
  }

  // 4. Crackling Blue Tesla Lightning Pylons flanking the canyon trail
  const lightningBolts = [];
  const pylonCoords = [
    [-5.8, 5.2],
    [5.8, -3.4],
    [-7.5, -11.5],
    [7.2, 10.5],
  ];
  for (const [px, pz] of pylonCoords) {
    addTeslaPylon(group, px, pz, mats, lightningBolts);
  }

  // 5. Rocky Canyon Cliff Boulders lining the trail & perimeter
  const boulders = [
    [-6.2, 9.0, 2.4, 1.5, 2.0],
    [6.4, 6.2, 2.8, 1.7, 2.2],
    [-11.5, 2.5, 4.2, 2.9, 3.2],
    [11.8, -1.5, 4.4, 3.1, 3.5],
    [-12.5, -9.0, 4.6, 3.4, 3.8],
    [12.2, -11.5, 4.0, 2.8, 3.4],
    [0.5, -21.5, 6.2, 4.2, 3.6],
    [-9.5, -19.0, 5.0, 3.6, 3.4],
    [10.0, -18.5, 4.8, 3.4, 3.4],
  ];
  for (const [bx, bz, sx, sy, sz] of boulders) {
    addBoulder(group, bx, bz, sx, sy, sz, mats);
  }

  // 6. Shipping Containers, Wooden Crates & Barrels for tactical cover
  addShippingContainer(group, -8.8, -2.5, 0.22, mats.containerOrange, mats.graffitiOrange);
  addShippingContainer(group, 9.6, 2.8, -0.35, mats.containerTeal, mats.graffitiOrange);
  addCrateAndBarrel(group, -4.6, -6.5, mats);
  addCrateAndBarrel(group, 4.4, -8.2, mats);
  addCrateAndBarrel(group, 5.0, 1.8, mats);

  // 7. Wooden Utility Power Poles
  addPowerPole(group, 8.2, -13.5, mats);
  addPowerPole(group, -9.2, 11.5, mats);

  // 8. Layered Stylized Alpine Pine Forest ringing the canyon
  const pines = [
    [-14, 14, 1.35, 0.04],
    [-16, 6, 1.5, -0.06],
    [-15, -4, 1.4, 0.05],
    [-14, -14, 1.6, -0.05],
    [-7, -20, 1.55, 0.08],
    [-1, -23, 1.7, -0.04],
    [6, -21, 1.6, 0.06],
    [14, -15, 1.55, -0.06],
    [16, -6, 1.45, 0.05],
    [15, 5, 1.5, -0.04],
    [14, 14, 1.35, 0.05],
    [-9, 17, 1.25, -0.05],
    [9, 17, 1.3, 0.04],
    [-21, -2, 1.8, 0.03],
    [21, -4, 1.75, -0.05],
    [-19, -18, 1.85, 0.04],
    [19, -18, 1.8, -0.04],
    [0, 21, 1.4, 0.02],
  ];
  for (const [tx, tz, sc, lean] of pines) {
    if (Math.hypot(tx, tz) < radius + 2) {
      addTieredPineTree(group, tx, tz, sc, lean, mats);
    }
  }

  // 9. Glowing Alpine Flowers & Tall Grass Tufts along the trail
  const flowerSpots = [
    [-3.1, 8.2], [3.2, 6.8], [-3.4, 2.1], [3.3, 1.2],
    [-3.2, -3.5], [3.4, -5.0], [-3.5, -9.2], [3.1, -11.4],
    [-5.2, 3.0], [5.4, -1.0],
  ];
  flowerSpots.forEach(([fx, fz], idx) => {
    addAlpineFlowerAndGrass(
      group,
      fx,
      fz,
      idx % 2 === 0 ? mats.flowerBlue : mats.flowerViolet,
      mats.pineGold
    );
  });

  return {
    group,
    materials: mats,
    lightningBolts,
    update(t) {
      for (const b of lightningBolts) {
        b.arcGroup.rotation.y = t * 5.5 + b.phase;
        const flicker = 0.82 + Math.sin(t * 28 + b.phase) * 0.25;
        b.arcGroup.scale.set(flicker, 0.92 + Math.cos(t * 22 + b.phase) * 0.14, flicker);
        b.halo.rotation.y = -t * 3.2;
        b.halo.scale.setScalar(0.85 + Math.sin(t * 14 + b.phase) * 0.22);
      }
    },
  };
}
