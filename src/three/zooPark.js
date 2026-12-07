import * as THREE from 'three';

function createZooSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Rich tropical emerald-to-forest gradient backing
  const grad = ctx.createLinearGradient(0, 0, 768, 192);
  grad.addColorStop(0, '#064e3b');
  grad.addColorStop(0.5, '#047857');
  grad.addColorStop(1, '#064e3b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 192);

  // Warm gold double border
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 748, 172);
  ctx.strokeStyle = '#a3e635';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 724, 148);

  // Title text (English + Khmer សួនសត្វ)
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🦁  SAFARI ZOO PARK  🐘', 384, 92);

  ctx.fillStyle = '#ecfdf5';
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.fillText('សួនសត្វ  •  ROEUNVATHANA', 384, 148);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDirectionSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#065f46';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🦁 សួនសត្វ ZOO  →', 256, 78);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPlazaPaverTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256;
  const cy = 256;

  // Warm sandstone & cream stone plaza base
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 256);
  bg.addColorStop(0, '#f1f5f9');
  bg.addColorStop(0.55, '#e2e8f0');
  bg.addColorStop(0.88, '#cbd5e1');
  bg.addColorStop(1, '#94a3b8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Decorative concentric paver rings & radial joints
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
  ctx.lineWidth = 3;
  for (const r of [96, 148, 198, 240]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96);
    ctx.lineTo(cx + Math.cos(a) * 252, cy + Math.sin(a) * 252);
    ctx.stroke();
  }

  // Golden mosaic accent ring
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.65)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 174, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFenceEnclosure(w, d, gateSide, mats) {
  const g = new THREE.Group();
  const postStep = 2.4;

  const addSide = (x0, z0, x1, z1, hasGate) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const steps = Math.max(2, Math.round(len / postStep));
    const yaw = Math.atan2(dx, dz);

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      if (hasGate && t > 0.34 && t < 0.66) continue;
      const px = x0 + dx * t;
      const pz = z0 + dz * t;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 1.35, 6),
        mats.wood
      );
      post.position.set(px, 0.65, pz);
      g.add(post);
    }

    const addRail = (tA, tB) => {
      const rLen = len * (tB - tA);
      const midT = (tA + tB) * 0.5;
      const rx = x0 + dx * midT;
      const rz = z0 + dz * midT;
      for (const ry of [0.45, 0.98]) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.07, 0.09, rLen),
          mats.woodLight
        );
        rail.position.set(rx, ry, rz);
        rail.rotation.y = yaw;
        g.add(rail);
      }
    };

    if (hasGate) {
      addRail(0, 0.34);
      addRail(0.66, 1);
    } else {
      addRail(0, 1);
    }
  };

  addSide(-w / 2, d / 2, w / 2, d / 2, gateSide === 'front');
  addSide(w / 2, d / 2, w / 2, -d / 2, gateSide === 'right');
  addSide(w / 2, -d / 2, -w / 2, -d / 2, gateSide === 'back');
  addSide(-w / 2, -d / 2, -w / 2, d / 2, gateSide === 'left');

  // Sturdy stone-footed corner pillars topped with warm glowing safari lanterns!
  for (const [cx, cz] of [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [-w / 2, d / 2],
    [w / 2, d / 2],
  ]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.55, 0.34), mats.darkStone);
    pillar.position.set(cx, 0.72, cz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.42), mats.gold);
    cap.position.set(cx, 1.54, cz);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mats.lantern);
    orb.position.set(cx, 1.72, cz);
    g.add(pillar, cap, orb);
  }
  return g;
}

// Lightweight expressive zoo animals (rideable too!)
function createZooAnimalMesh(kind, mats) {
  const root = new THREE.Group();
  const makeLeg = (lx, ly, lz, w, h, mat) => {
    const p = new THREE.Group();
    p.position.set(lx, ly, lz);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
    m.position.y = -h / 2;
    p.add(m);
    return p;
  };

  if (kind === 'lion') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.58, 1.35), mats.lionFur);
    body.position.y = 0.8;
    const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 1), mats.lionMane);
    mane.position.set(0, 1.0, 0.64);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 0.44), mats.lionFur);
    head.position.set(0, 0.98, 0.94);
    const legFL = makeLeg(-0.22, 0.58, 0.45, 0.18, 0.58, mats.lionFur);
    const legFR = makeLeg(0.22, 0.58, 0.45, 0.18, 0.58, mats.lionFur);
    const legBL = makeLeg(-0.22, 0.58, -0.45, 0.18, 0.58, mats.lionFur);
    const legBR = makeLeg(0.22, 0.58, -0.45, 0.18, 0.58, mats.lionFur);
    root.add(body, mane, head, legFL, legFR, legBL, legBR);
    return { root, legFL, legFR, legBL, legBR };
  }

  if (kind === 'elephant') {
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), mats.elephantGray);
    body.scale.set(0.95, 0.92, 1.26);
    body.position.y = 1.55;
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), mats.elephantGray);
    head.position.set(0, 1.88, 1.25);
    const trunkPivot = new THREE.Group();
    trunkPivot.position.set(0, 1.7, 1.82);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 1.22, 8), mats.elephantGray);
    trunk.position.set(0, -0.56, 0.12);
    trunkPivot.add(trunk);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.76, 0.1), mats.elephantDark);
      ear.position.set(s * 0.85, 1.92, 1.15);
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.72, 7), mats.ivory);
      tusk.position.set(s * 0.28, 1.5, 1.85);
      tusk.rotation.x = Math.PI * 0.38;
      root.add(ear, tusk);
    }
    const legFL = makeLeg(-0.54, 0.95, 0.7, 0.44, 0.95, mats.elephantDark);
    const legFR = makeLeg(0.54, 0.95, 0.7, 0.44, 0.95, mats.elephantDark);
    const legBL = makeLeg(-0.54, 0.95, -0.7, 0.44, 0.95, mats.elephantDark);
    const legBR = makeLeg(0.54, 0.95, -0.7, 0.44, 0.95, mats.elephantDark);
    root.add(body, head, trunkPivot, legFL, legFR, legBL, legBR);
    return { root, trunkPivot, legFL, legFR, legBL, legBR };
  }

  if (kind === 'giraffe') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.68, 1.24), mats.giraffeGold);
    body.position.y = 1.5;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.8, 0.3), mats.giraffeGold);
    neck.position.set(0, 2.55, 0.56);
    neck.rotation.x = 0.15;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.48), mats.giraffeGold);
    head.position.set(0, 3.5, 0.78);
    const legFL = makeLeg(-0.2, 1.2, 0.44, 0.14, 1.2, mats.giraffeGold);
    const legFR = makeLeg(0.2, 1.2, 0.44, 0.14, 1.2, mats.giraffeGold);
    const legBL = makeLeg(-0.2, 1.2, -0.44, 0.14, 1.2, mats.giraffeGold);
    const legBR = makeLeg(0.2, 1.2, -0.44, 0.14, 1.2, mats.giraffeGold);
    root.add(body, neck, head, legFL, legFR, legBL, legBR);
    return { root, legFL, legFR, legBL, legBR };
  }

  // Panda
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 10), mats.whiteFur);
  body.scale.set(1, 0.92, 1.15);
  body.position.y = 0.62;
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 0.46), mats.blackFur);
  band.position.set(0, 0.68, 0.25);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), mats.whiteFur);
  head.position.set(0, 0.96, 0.64);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), mats.blackFur);
    ear.position.set(s * 0.25, 1.24, 0.62);
    root.add(ear);
  }
  const legFL = makeLeg(-0.3, 0.38, 0.32, 0.22, 0.38, mats.blackFur);
  const legFR = makeLeg(0.3, 0.38, 0.32, 0.22, 0.38, mats.blackFur);
  const legBL = makeLeg(-0.3, 0.38, -0.32, 0.22, 0.38, mats.blackFur);
  const legBR = makeLeg(0.3, 0.38, -0.32, 0.22, 0.38, mats.blackFur);
  root.add(body, band, head, legFL, legFR, legBL, legBR);
  return { root, legFL, legFR, legBL, legBR };
}

/**
 * Builds the Grand Safari Zoo Park (សួនសត្វ) at (48, 44) with a Welcome Archway,
 * roadside directional sign from the village, 4 fenced themed animal habitats,
 * bamboo grove, centerpiece zoo fountain, benches, visitors, and rideable zoo animals!
 */
export function createZooPark() {
  const root = new THREE.Group();
  root.name = 'SafariZooPark';

  const ZOO_X = 48;
  const ZOO_Z = 44;

  const mats = {
    wood: new THREE.MeshStandardMaterial({ color: '#784824', roughness: 0.85 }),
    woodLight: new THREE.MeshStandardMaterial({ color: '#a4683a', roughness: 0.8 }),
    stone: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.65 }),
    darkStone: new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.7 }),
    gold: new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.3, metalness: 0.7 }),
    water: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.45,
    }),
    lantern: new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: new THREE.Color('#fbbf24'),
      emissiveIntensity: 1.5,
    }),
    bamboo: new THREE.MeshStandardMaterial({ color: '#4d9a3e', roughness: 0.62 }),
    sand: new THREE.MeshStandardMaterial({ color: '#d4b483', roughness: 0.92 }),
    lionFur: new THREE.MeshStandardMaterial({ color: '#d99b38', roughness: 0.72 }),
    lionMane: new THREE.MeshStandardMaterial({ color: '#6b3410', roughness: 0.85 }),
    elephantGray: new THREE.MeshStandardMaterial({ color: '#788494', roughness: 0.82 }),
    elephantDark: new THREE.MeshStandardMaterial({ color: '#5c6675', roughness: 0.85 }),
    ivory: new THREE.MeshStandardMaterial({ color: '#fef9e7', roughness: 0.35 }),
    giraffeGold: new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.72 }),
    whiteFur: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 }),
    blackFur: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.75 }),
  };

  const snappable = [];
  const zooAnimals = [];

  // === 1. ROADSIDE DIRECTIONAL SIGN AT VILLAGE ENTRANCE ("🦁 សួនសត្វ ZOO →") ===
  const dirSign = new THREE.Group();
  dirSign.position.set(6.2, 0, 19.5);
  dirSign.rotation.y = -0.58;
  const dirPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 8), mats.wood);
  dirPost.position.y = 1.3;
  const dirBoardMat = new THREE.MeshStandardMaterial({
    map: createDirectionSignTexture(),
    emissiveMap: null,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.2,
    roughness: 0.35,
  });
  dirBoardMat.emissiveMap = dirBoardMat.map;
  const dirBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.12), dirBoardMat);
  dirBoard.position.y = 2.45;
  dirSign.add(dirPost, dirBoard);
  root.add(dirSign);
  snappable.push({ obj: dirSign, x: 6.2, z: 19.5, yOffset: -0.05 });

  // === 2. GRAND ZOO WELCOME ARCHWAY & TICKET KIOSK ===
  const gateX = ZOO_X - 11.5;
  const gateZ = ZOO_Z - 11.5;
  const archGroup = new THREE.Group();
  archGroup.position.set(gateX, 0, gateZ);
  archGroup.rotation.y = Math.PI * 0.75; // Faces directly toward the incoming Zoo Road!

  for (const side of [-1, 1]) {
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.4, 1.15), mats.darkStone);
    colBase.position.set(side * 3.1, 0.3, 0);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.6, 10), mats.wood);
    col.position.set(side * 3.1, 2.7, 0);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.lantern);
    lamp.position.set(side * 3.1, 5.25, 0);
    archGroup.add(colBase, col, lamp);
  }
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.42, 0.48), mats.wood);
  crossBeam.position.set(0, 4.75, 0);
  const signTex = createZooSignTexture();
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.25,
    roughness: 0.3,
  });
  const archSign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.45, 0.18), signMat);
  archSign.position.set(0, 5.55, 0);
  archGroup.add(crossBeam, archSign);
  root.add(archGroup);
  snappable.push({ obj: archGroup, x: gateX, z: gateZ, yOffset: -0.05 });

  // === 3. CENTRAL ROYAL ZOO PLAZA, MULTI-TIER FOUNTAIN, LANTERNS & PLANTERS ===
  const plazaGroup = new THREE.Group();
  plazaGroup.position.set(ZOO_X, 0, ZOO_Z);
  const plazaPaverMat = new THREE.MeshStandardMaterial({
    map: createPlazaPaverTexture(),
    roughness: 0.68,
    metalness: 0.08,
  });
  const plazaDisc = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.9, 32), [
    mats.darkStone,
    plazaPaverMat,
    mats.darkStone,
  ]);
  plazaDisc.position.y = -0.32;
  const plazaRim = new THREE.Mesh(new THREE.TorusGeometry(7.25, 0.14, 10, 40), mats.gold);
  plazaRim.rotation.x = Math.PI / 2;
  plazaRim.position.y = 0.14;

  // Multi-tiered Illuminated Crystal Fountain
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.85, 0.72, 24), mats.darkStone);
  fBase.position.y = 0.46;
  const fRim = new THREE.Mesh(new THREE.TorusGeometry(2.52, 0.12, 10, 28), mats.stone);
  fRim.rotation.x = Math.PI / 2;
  fRim.position.y = 0.84;
  const fWater = new THREE.Mesh(new THREE.CylinderGeometry(2.34, 2.34, 0.18, 24), mats.water);
  fWater.position.y = 0.76;
  const fSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.48, 2.1, 12), mats.stone);
  fSpire.position.y = 1.55;
  const fTierBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.42, 0.34, 18), mats.darkStone);
  fTierBowl.position.y = 1.85;
  const fTierWater = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.12, 18), mats.water);
  fTierWater.position.y = 2.02;
  const fOrb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), mats.water);
  fOrb.position.y = 2.95;
  const fRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.05, 8, 24), mats.lantern);
  fRing.rotation.x = Math.PI / 2;
  fRing.position.y = 2.95;
  plazaGroup.add(plazaDisc, plazaRim, fBase, fRim, fWater, fSpire, fTierBowl, fTierWater, fOrb, fRing);

  // 4 Benches + 4 Glowing Safari Garden Lamp Posts + Tropical Flower Planters around the Plaza
  const planterMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.78 });
  const blossomMat = new THREE.MeshStandardMaterial({
    color: '#fb7185',
    emissive: new THREE.Color('#f43f5e'),
    emissiveIntensity: 0.45,
  });
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bench = new THREE.Group();
    bench.position.set(Math.cos(a) * 4.55, 0.14, Math.sin(a) * 4.55);
    bench.rotation.y = -a;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 1.75), mats.woodLight);
    seat.position.y = 0.42;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 1.75), mats.wood);
    back.position.set(-0.22, 0.7, 0);
    bench.add(seat, back);
    plazaGroup.add(bench);

    // Warm Safari Lamp Post + Flower Planter at outer plaza edge
    const la = a + Math.PI / 4;
    const lx = Math.cos(la) * 6.35;
    const lz = Math.sin(la) * 6.35;
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.1, 8), mats.darkStone);
    lampPost.position.set(lx, 1.65, lz);
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.lantern);
    lampBulb.position.set(lx, 3.3, lz);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.45, 10), mats.wood);
    pot.position.set(lx * 0.84, 0.35, lz * 0.84);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), planterMat);
    bush.position.set(lx * 0.84, 0.78, lz * 0.84);
    const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), blossomMat);
    flower.position.set(lx * 0.84, 1.15, lz * 0.84);
    plazaGroup.add(lampPost, lampBulb, pot, bush, flower);
  }

  // Clean sandstone park walkways with dark stone borders connecting Plaza cleanly to all 4 Habitats (ZERO fence overlap!)
  [
    { dx: -10.2, dz: 6.6 },   // -> Lion Savanna
    { dx: 10.6, dz: -6.0 },   // -> Elephant Sanctuary
    { dx: 10.0, dz: 8.6 },    // -> Giraffe Meadow
    { dx: -0.8, dz: -11.2 },  // -> Panda Bamboo Garden
  ].forEach((wp) => {
    const len = Math.hypot(wp.dx, wp.dz);
    const walk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.36, len), mats.stone);
    walk.position.set(wp.dx * 0.5, -0.05, wp.dz * 0.5);
    walk.rotation.y = Math.atan2(wp.dx, wp.dz);
    const border = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.28, len), mats.darkStone);
    border.position.set(wp.dx * 0.5, -0.08, wp.dz * 0.5);
    border.rotation.y = Math.atan2(wp.dx, wp.dz);
    plazaGroup.add(border, walk);
  });

  root.add(plazaGroup);
  snappable.push({ obj: plazaGroup, x: ZOO_X, z: ZOO_Z, yOffset: 0.22, footprint: 6.5 });

  // === 4. FOUR CLEANLY SPACED THEMED ZOO HABITATS WITH LIVE ANIMALS ===
  const habitats = [
    {
      name: 'Lion Savanna',
      kind: 'lion',
      label: 'Zoo Lion',
      icon: '🦁',
      cx: ZOO_X - 14.5,
      cz: ZOO_Z + 9.2,
      w: 11,
      d: 10,
      gate: 'right',
      floorMat: mats.sand,
      count: 2,
      speed: 11.5,
      boost: 16.5,
      seatY: 1.05,
    },
    {
      name: 'Elephant Sanctuary',
      kind: 'elephant',
      label: 'Zoo Elephant',
      icon: '🐘',
      cx: ZOO_X + 15.0,
      cz: ZOO_Z - 8.2,
      w: 12,
      d: 11,
      gate: 'left',
      floorMat: null,
      count: 2,
      speed: 8.5,
      boost: 12.0,
      seatY: 2.35,
    },
    {
      name: 'Giraffe Meadow',
      kind: 'giraffe',
      label: 'Zoo Giraffe',
      icon: '🦒',
      cx: ZOO_X + 14.2,
      cz: ZOO_Z + 12.0,
      w: 11,
      d: 10,
      gate: 'left',
      floorMat: null,
      count: 2,
      speed: 10.5,
      boost: 14.5,
      seatY: 1.9,
    },
    {
      name: 'Panda Bamboo Garden',
      kind: 'panda',
      label: 'Zoo Panda',
      icon: '🐼',
      cx: ZOO_X - 1.0,
      cz: ZOO_Z - 15.5,
      w: 11,
      d: 9,
      gate: 'front',
      floorMat: null,
      count: 2,
      speed: 8.0,
      boost: 11.5,
      seatY: 1.05,
    },
  ];

  habitats.forEach((hab, hIdx) => {
    const hg = new THREE.Group();
    hg.position.set(hab.cx, 0, hab.cz);

    const fence = createFenceEnclosure(hab.w, hab.d, hab.gate, mats);
    hg.add(fence);

    if (hab.floorMat) {
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(hab.w - 0.5, 0.9, hab.d - 0.5),
        hab.floorMat
      );
      pad.position.y = -0.36;
      hg.add(pad);
    }

    // Habitat-specific props (Elephant splash pool, Panda bamboo stalks, Lion savanna rock)
    if (hab.kind === 'elephant') {
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.22, 16), mats.water);
      pool.position.set(1.8, 0.08, -1.2);
      hg.add(pool);
    } else if (hab.kind === 'panda') {
      for (let b = 0; b < 10; b += 1) {
        const stalk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 3.2 + (b % 3) * 0.7, 6),
          mats.bamboo
        );
        stalk.position.set(-4.2 + b * 0.9, 1.6, -3.2 + (b % 2) * 0.8);
        hg.add(stalk);
      }
    } else if (hab.kind === 'lion') {
      const denRock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), mats.darkStone);
      denRock.scale.set(1.4, 0.85, 1.1);
      denRock.position.set(-2.6, 0.8, 2.2);
      hg.add(denRock);
    }

    root.add(hg);
    snappable.push({ obj: hg, x: hab.cx, z: hab.cz, yOffset: 0.16, footprint: 4.5 });

    // Spawn 2 animated rideable animals inside each habitat
    for (let k = 0; k < hab.count; k += 1) {
      const animal = createZooAnimalMesh(hab.kind, mats);
      const ax = hab.cx + (k === 0 ? -1.8 : 1.8);
      const az = hab.cz + (k === 0 ? -1.2 : 1.4);
      animal.root.position.set(ax, 0.1, az);
      root.add(animal.root);
      zooAnimals.push({
        ...animal,
        kind: hab.kind,
        label: hab.label,
        icon: hab.icon,
        homeX: hab.cx,
        homeZ: hab.cz,
        baseY: 0.1,
        radiusX: hab.w * 0.28,
        radiusZ: hab.d * 0.28,
        speed: hab.speed,
        boost: hab.boost,
        seatY: hab.seatY,
        roamSpeed: 0.32 + k * 0.14 + hIdx * 0.03,
        phase: hIdx * 1.9 + k * 3.1,
        isMounted: false,
      });
    }
  });

  return {
    group: root,
    snappable,
    zooAnimals,
    fountainOrb: fOrb,
    groundSampler: null,
  };
}

export function snapZooToGround(zoo, sampleY) {
  if (!zoo || !sampleY) return;
  zoo.groundSampler = sampleY;

  for (const item of zoo.snappable) {
    let gy = sampleY(item.x, item.z);
    if (item.footprint) {
      const f = item.footprint;
      gy = Math.max(
        gy,
        sampleY(item.x + f, item.z + f),
        sampleY(item.x - f, item.z + f),
        sampleY(item.x + f, item.z - f),
        sampleY(item.x - f, item.z - f)
      );
    }
    item.obj.position.y = gy + (item.yOffset || 0);
    item.obj.updateMatrix();
    item.obj.matrixAutoUpdate = false;
  }
  for (const a of zoo.zooAnimals) {
    a.baseY = sampleY(a.homeX, a.homeZ);
    a.root.position.y = a.baseY;
  }
}

export function updateZooPark(zoo, t) {
  if (!zoo) return;
  if (zoo.fountainOrb) {
    zoo.fountainOrb.position.y = 2.65 + Math.sin(t * 3.2) * 0.14;
    zoo.fountainOrb.rotation.y = t * 1.4;
  }
  const sampleY = zoo.groundSampler;
  for (const a of zoo.zooAnimals) {
    if (a.isMounted) continue;
    const ang = t * a.roamSpeed + a.phase;
    const x = a.homeX + Math.cos(ang) * a.radiusX;
    const z = a.homeZ + Math.sin(ang) * a.radiusZ;
    const vx = -Math.sin(ang) * a.radiusX * a.roamSpeed;
    const vz = Math.cos(ang) * a.radiusZ * a.roamSpeed;
    const gy = sampleY ? sampleY(x, z) : a.baseY;
    a.root.position.set(x, gy, z);
    a.root.rotation.y = Math.atan2(vx, vz);
    const sw = Math.sin(t * 4.4 + a.phase) * 0.4;
    if (a.legFL) {
      a.legFL.rotation.x = sw;
      a.legBR.rotation.x = sw;
      a.legFR.rotation.x = -sw;
      a.legBL.rotation.x = -sw;
    }
    if (a.trunkPivot) {
      a.trunkPivot.rotation.x = Math.sin(t * 2.2 + a.phase) * 0.28;
    }
  }
}
