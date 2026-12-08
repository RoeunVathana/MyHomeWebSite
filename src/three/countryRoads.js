import * as THREE from 'three';
import { addVehicleDriver } from './driverFigure';

function createAsphaltRoadTexture() {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#34404d';
  ctx.fillRect(0, 0, w, h);

  // Subtle realistic asphalt aggregate grain
  for (let i = 0; i < 3600; i += 1) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle =
      Math.random() > 0.5
        ? 'rgba(255, 255, 255, 0.055)'
        : 'rgba(10, 12, 16, 0.1)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle dark lane tracks
  ctx.fillStyle = 'rgba(15, 19, 25, 0.18)';
  ctx.fillRect(w * 0.22, 0, w * 0.14, h);
  ctx.fillRect(w * 0.64, 0, w * 0.14, h);

  // Crisp white shoulder edge lines
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(14, 0, 8, h);
  ctx.fillRect(w - 22, 0, 8, h);

  // Golden-yellow dashed country highway centerline
  ctx.fillStyle = '#facc15';
  for (let y = 24; y < h; y += 110) {
    ctx.fillRect(w / 2 - 5, y, 10, 58);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createTrafficLight(poleMat) {
  const g = new THREE.Group();
  const housingMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.45,
    metalness: 0.5,
  });

  // Tall vertical pole + overhead cantilever arm
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 4.4, 8),
    poleMat
  );
  pole.position.y = 2.2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.12), poleMat);
  arm.position.set(-1.1, 4.25, 0);

  // Signal box housing (double-sided lenses so visible from both directions!)
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 1.24, 0.44),
    housingMat
  );
  box.position.set(-1.85, 3.8, 0);

  const makeLens = (yOff, hex) => {
    const mat = new THREE.MeshBasicMaterial({
      color: hex,
      toneMapped: false,
    });
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), mat);
    lens.scale.set(1, 1, 1.65);
    lens.position.set(-1.85, 3.8 + yOff, 0);
    return { mesh: lens, mat };
  };

  const red = makeLens(0.36, '#ef4444');
  const yellow = makeLens(0.0, '#facc15');
  const green = makeLens(-0.36, '#22c55e');

  g.add(pole, arm, box, red.mesh, yellow.mesh, green.mesh);
  return { group: g, red, yellow, green };
}

function createCrosswalkTexture() {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Clean smooth intersection asphalt square
  ctx.fillStyle = '#252b34';
  ctx.fillRect(0, 0, w, h);

  // Subtle asphalt grain
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  // Crisp white zebra crosswalk stripes on all 4 sides of the intersection!
  ctx.fillStyle = '#f1f5f9';
  const stripeCount = 5;
  for (let i = 0; i < stripeCount; i += 1) {
    const pos = 44 + i * 38;
    // Top & bottom crosswalks
    ctx.fillRect(pos, 10, 20, 32);
    ctx.fillRect(pos, h - 42, 20, 32);
    // Left & right crosswalks
    ctx.fillRect(10, pos, 32, 20);
    ctx.fillRect(w - 42, pos, 32, 20);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createCountryCar(bodyHex, mats, isSport = false) {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyHex,
    roughness: 0.22,
    metalness: 0.62,
  });

  // Lower sculpted aerodynamic body + dark front grille & rear bumper
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.36, 2.38),
    bodyMat
  );
  chassis.position.y = 0.34;
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.14, 0.72),
    bodyMat
  );
  hood.position.set(0, 0.54, 0.72);
  hood.rotation.x = 0.14;
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.16, 0.06),
    mats.tire
  );
  grille.position.set(0, 0.3, 1.19);

  // Sleek panoramic tinted glass cabin + metallic roof + side mirrors
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.38, 1.2),
    mats.carGlass
  );
  cabin.position.set(0, 0.68, -0.14);
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.07, 1.0),
    bodyMat
  );
  roof.position.set(0, 0.89, -0.16);

  for (const sx of [-0.58, 0.58]) {
    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, 0.1),
      bodyMat
    );
    mirror.position.set(sx, 0.62, 0.36);
    car.add(mirror);
  }

  // Sport rear spoiler wing on sports cars
  if (isSport) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.22), mats.tire);
    wing.position.set(0, 0.68, -1.08);
    car.add(wing);
  }

  // 4 realistic wheels with gleaming silver alloy rims
  const wheelGeom = new THREE.CylinderGeometry(0.24, 0.24, 0.15, 12);
  wheelGeom.rotateZ(Math.PI / 2);
  const rimGeom = new THREE.CylinderGeometry(0.13, 0.13, 0.17, 10);
  rimGeom.rotateZ(Math.PI / 2);
  [
    [-0.56, 0.24, 0.72],
    [0.56, 0.24, 0.72],
    [-0.56, 0.24, -0.72],
    [0.56, 0.24, -0.72],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeom, mats.tire);
    w.position.set(wx, wy, wz);
    const rim = new THREE.Mesh(rimGeom, mats.rim);
    rim.position.set(wx, wy, wz);
    car.add(w, rim);
  });

  // Crisp LED Headlights (front +Z) & sleek full-width LED Taillight bar (back -Z)
  for (const sx of [-0.4, 0.4]) {
    const hl = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.1, 0.06),
      mats.headlight
    );
    hl.position.set(sx, 0.38, 1.19);
    car.add(hl);
  }
  const tailBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.04, 0.1, 0.06),
    mats.taillight
  );
  tailBar.position.set(0, 0.4, -1.19);

  car.add(chassis, hood, grille, cabin, roof, tailBar);
  return car;
}

/**
 * Builds an iconic stylized 3D BMW GS 1250 Adventure Motorcycle (Rallye edition):
 * signature beak fender, twin Boxer cylinders, golden USD forks, tall windshield,
 * wide handlebars with handguards, knobby wheels, chrome exhaust & rear panniers!
 */
function createMotoGS(mats) {
  const moto = new THREE.Group();
  moto.name = 'MotoGS1250';

  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25, metalness: 0.35 });
  const blueMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.28, metalness: 0.45 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.32, metalness: 0.35 });
  const goldForkMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.22, metalness: 0.78 });
  const engineMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.75 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.18, metalness: 0.88 });
  const seatMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 });
  const shieldMat = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.55,
    roughness: 0.12,
    metalness: 0.2,
  });

  // Front & rear spoked adventure wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.18, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.2, 12);
  rimGeo.rotateZ(Math.PI / 2);
  for (const wz of [0.84, -0.82]) {
    const tire = new THREE.Mesh(wheelGeo, mats.tire);
    tire.position.set(0, 0.36, wz);
    const rim = new THREE.Mesh(rimGeo, goldForkMat);
    rim.position.set(0, 0.36, wz);
    moto.add(tire, rim);
  }

  // Main tubular chassis, engine block & iconic protruding twin Boxer cylinders
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 1.25), engineMat);
  frame.position.set(0, 0.58, 0.0);
  const boxer = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.34), chromeMat);
  boxer.position.set(0, 0.48, 0.14);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.9, 8), chromeMat);
  exhaust.rotation.x = Math.PI / 2 - 0.22;
  exhaust.position.set(0.24, 0.54, -0.58);
  moto.add(frame, boxer, exhaust);

  // Sculpted Rallye fuel tank + signature GS beak front fender + blue/red side panels
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.68), whiteMat);
  tank.position.set(0, 0.94, 0.26);
  const tankStripe = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.54), blueMat);
  tankStripe.position.set(0, 0.92, 0.24);
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.58), blueMat);
  beak.position.set(0, 0.88, 0.82);
  beak.rotation.x = 0.22;
  const redTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.42), redMat);
  redTrim.position.set(0, 0.78, -0.35);
  moto.add(tank, tankStripe, beak, redTrim);

  // Two-tier adventure saddle seat + aluminum side pannier cases
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.72), seatMat);
  seat.position.set(0, 0.86, -0.34);
  for (const sx of [-0.36, 0.36]) {
    const pannier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.52), chromeMat);
    pannier.position.set(sx, 0.68, -0.68);
    moto.add(pannier);
  }
  moto.add(seat);

  // Golden inverted front forks, wide handlebars, handguards, tall windshield & LED lights
  for (const sx of [-0.14, 0.14]) {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.92, 8), goldForkMat);
    fork.position.set(sx, 0.78, 0.68);
    fork.rotation.x = -0.34;
    moto.add(fork);
  }
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.86, 8), mats.tire);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.18, 0.52);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.04), shieldMat);
  windshield.position.set(0, 1.24, 0.68);
  windshield.rotation.x = -0.38;
  const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), mats.headlight);
  headlight.position.set(0, 1.0, 0.78);
  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.06), mats.taillight);
  taillight.position.set(0, 0.86, -1.0);
  moto.add(handlebar, windshield, headlight, taillight);

  return moto;
}

function subdividePolyline(pts, maxStep = 1.6) {
  if (pts.length < 2) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const segs = Math.max(1, Math.ceil(dist / maxStep));
    for (let s = 1; s <= segs; s += 1) {
      const t = s / segs;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/**
 * Helper: builds a 100% continuous, seamless asphalt ribbon + stone side curbs
 * along a polyline, conforming smoothly to `sampleY(x, z)` with ZERO floating bridges!
 */
function buildContinuousRibbon(rawPts, width, closed, sampleY, roadMat, curbMat, sidewalkMat) {
  const group = new THREE.Group();
  const pts = subdividePolyline(rawPts, 1.55);
  const n = pts.length;
  if (n < 2) return group;

  const halfW = width * 0.5;
  const curbW = 0.2;
  const sidewalkW = width >= 3 ? 0.72 : 0.5;
  const skirtDepth = 0.44;

  // Precompute smooth tangents & terrain-hugging left/right heights at every vertex
  const leftPts = [];
  const rightPts = [];
  const curbL = [];
  const curbR = [];
  const sidewalkInnerL = [];
  const sidewalkOuterL = [];
  const sidewalkInnerR = [];
  const sidewalkOuterR = [];
  const cumLen = [0];

  for (let i = 0; i < n; i += 1) {
    const prev = pts[i === 0 ? (closed ? n - 2 : 0) : i - 1];
    const curr = pts[i];
    const next = pts[i === n - 1 ? (closed ? 1 : n - 1) : i + 1];
    if (i > 0) {
      cumLen.push(
        cumLen[i - 1] + Math.hypot(curr[0] - pts[i - 1][0], curr[1] - pts[i - 1][1])
      );
    }
    let tx = next[0] - prev[0];
    let tz = next[1] - prev[1];
    const tLen = Math.hypot(tx, tz) || 1;
    tx /= tLen;
    tz /= tLen;
    // Right perpendicular in XZ
    const rx = -tz;
    const rz = tx;

    const lx = curr[0] - rx * halfW;
    const lz = curr[1] - rz * halfW;
    const rrx = curr[0] + rx * halfW;
    const rrz = curr[1] + rz * halfW;

    // Hug the exact grass terrain closely on both edges (ZERO floating bridges AND ZERO grass poke-through!)
    const yc = sampleY(curr[0], curr[1]);
    const yl = sampleY(lx, lz);
    const yr = sampleY(rrx, rrz);
    const yL = Math.max(yl, yc - 0.12) + 0.11;
    const yR = Math.max(yr, yc - 0.12) + 0.11;

    const sidewalkLx = curr[0] - rx * (halfW + curbW + sidewalkW);
    const sidewalkLz = curr[1] - rz * (halfW + curbW + sidewalkW);
    const sidewalkRx = curr[0] + rx * (halfW + curbW + sidewalkW);
    const sidewalkRz = curr[1] + rz * (halfW + curbW + sidewalkW);
    const sidewalkLy = sampleY(sidewalkLx, sidewalkLz);
    const sidewalkRy = sampleY(sidewalkRx, sidewalkRz);

    leftPts.push([lx, yL, lz]);
    rightPts.push([rrx, yR, rrz]);
    curbL.push([curr[0] - rx * (halfW + curbW), yL - 0.02, curr[1] - rz * (halfW + curbW)]);
    curbR.push([curr[0] + rx * (halfW + curbW), yR - 0.02, curr[1] + rz * (halfW + curbW)]);
    sidewalkInnerL.push([curbL[i][0], curbL[i][1] + 0.025, curbL[i][2]]);
    sidewalkOuterL.push([
      sidewalkLx,
      Math.max(sidewalkLy, curbL[i][1] - 0.12) + 0.025,
      sidewalkLz,
    ]);
    sidewalkInnerR.push([curbR[i][0], curbR[i][1] + 0.025, curbR[i][2]]);
    sidewalkOuterR.push([
      sidewalkRx,
      Math.max(sidewalkRy, curbR[i][1] - 0.12) + 0.025,
      sidewalkRz,
    ]);
  }

  // 1. Continuous Asphalt Surface Strip (shared vertices -> ZERO cracks or stair-steps!)
  const roadPos = [];
  const roadUv = [];
  const roadIdx = [];
  for (let i = 0; i < n; i += 1) {
    const v = cumLen[i] / 6.5;
    roadPos.push(...leftPts[i], ...rightPts[i]);
    roadUv.push(0, v, 1, v);
    if (i < n - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      roadIdx.push(a, b, c, b, d, c);
    }
  }
  const roadGeom = new THREE.BufferGeometry();
  roadGeom.setAttribute('position', new THREE.Float32BufferAttribute(roadPos, 3));
  roadGeom.setAttribute('uv', new THREE.Float32BufferAttribute(roadUv, 2));
  roadGeom.setIndex(roadIdx);
  roadGeom.computeVertexNormals();
  const roadMesh = new THREE.Mesh(roadGeom, roadMat);
  roadMesh.matrixAutoUpdate = false;
  roadMesh.updateMatrix();
  group.add(roadMesh);

  // 2. Continuous Stone Curbs & Side Embankment Skirts (tucks cleanly into slopes!)
  const curbPos = [];
  const curbIdx = [];
  const addStrip = (stripA, stripB, dropB = 0) => {
    const base = curbPos.length / 3;
    for (let i = 0; i < n; i += 1) {
      curbPos.push(
        stripA[i][0],
        stripA[i][1],
        stripA[i][2],
        stripB[i][0],
        stripB[i][1] - dropB,
        stripB[i][2]
      );
      if (i < n - 1) {
        const a = base + i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        curbIdx.push(a, b, c, b, d, c);
      }
    }
  };
  addStrip(curbL, leftPts, 0);
  addStrip(rightPts, curbR, 0);
  addStrip(curbL, curbL, skirtDepth);
  addStrip(curbR, curbR, skirtDepth);

  const curbGeom = new THREE.BufferGeometry();
  curbGeom.setAttribute('position', new THREE.Float32BufferAttribute(curbPos, 3));
  curbGeom.setIndex(curbIdx);
  curbGeom.computeVertexNormals();
  const curbMesh = new THREE.Mesh(curbGeom, curbMat);
  curbMesh.matrixAutoUpdate = false;
  curbMesh.updateMatrix();
  group.add(curbMesh);

  // Continuous pedestrian shoulders frame the asphalt and separate it from the grass.
  const sidewalkPos = [];
  const sidewalkIdx = [];
  const addSurfaceStrip = (inner, outer) => {
    const base = sidewalkPos.length / 3;
    for (let i = 0; i < n; i += 1) {
      sidewalkPos.push(...inner[i], ...outer[i]);
      if (i < n - 1) {
        const a = base + i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        sidewalkIdx.push(a, b, c, b, d, c);
      }
    }
  };
  addSurfaceStrip(sidewalkInnerL, sidewalkOuterL);
  addSurfaceStrip(sidewalkOuterR, sidewalkInnerR);

  const sidewalkGeom = new THREE.BufferGeometry();
  sidewalkGeom.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(sidewalkPos, 3)
  );
  sidewalkGeom.setIndex(sidewalkIdx);
  sidewalkGeom.computeVertexNormals();
  const sidewalkMesh = new THREE.Mesh(sidewalkGeom, sidewalkMat);
  sidewalkMesh.matrixAutoUpdate = false;
  sidewalkMesh.updateMatrix();
  group.add(sidewalkMesh);

  return group;
}

// Ring road dimensions (exported so trees/ponds stay 100% clear of the roads!)
export const RING_ROAD_RX = 36.0;
export const RING_ROAD_RZ = 28.5;
export const RING_ROAD_CENTER_Z = 1.5;

/**
 * Returns true if (x, z) is too close to any road, highway, or the Safari Zoo Park,
 * so trees and ponds NEVER spawn on asphalt or inside the Zoo fountain!
 */
export function isNearRoadOrZoo(x, z, pad = 4.2) {
  // 1. Inside Safari Zoo Park footprint (center 48, 44)
  if (Math.hypot(x - 48, z - 44) < 23.5) return true;

  // 1b. Near Grand Outer Railway Loop (center 8, 10; rx 112, rz 98 — cleanly surrounds Safari Zoo!)
  const rxTrain = (x - 8.0) / 112.0;
  const rzTrain = (z - 10.0) / 98.0;
  if (Math.abs(Math.hypot(rxTrain, rzTrain) - 1.0) * 105 < pad + 1.8) return true;

  // 2. Near Town Ring Road oval
  const nx = x / RING_ROAD_RX;
  const nz = (z - RING_ROAD_CENTER_Z) / RING_ROAD_RZ;
  const ell = Math.hypot(nx, nz);
  if (Math.abs(ell - 1.0) * 32 < pad) return true;

  // 3. Near Main Front Country Highway (z = 16..125)
  if (z >= 14 && z <= 125) {
    const hx = Math.sin((z - 16) * 0.025) * 4.5;
    if (Math.abs(x - hx) < pad + 1.5) return true;
  }

  // 4. Near East & West Country Routes (|x| = 34..125)
  if (Math.abs(x) >= 34 && Math.abs(x) <= 125) {
    const dist = Math.abs(x);
    const swayZ = 2 + Math.sin((dist - 36) * 0.04) * 7.0;
    const targetZ = x < 0 ? swayZ : -swayZ + 4;
    if (Math.abs(z - targetZ) < pad + 1.2) return true;
  }

  // 5. Near Zoo Park Boulevard (branches cleanly off Front-Right Ring Road (18.5, 25.5) -> (44, 41.5))
  const ax = 18.5;
  const az = 25.5;
  const bx = 44.0;
  const bz = 41.5;
  const abx = bx - ax;
  const abz = bz - az;
  const t = THREE.MathUtils.clamp(
    ((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz),
    0,
    1
  );
  if (Math.hypot(x - (ax + abx * t), z - (az + abz * t)) < pad + 1.2) return true;

  return false;
}

/**
 * Builds a complete, 100% smooth continuous Country Road & Highway Network.
 */
export function createCountryRoads() {
  const root = new THREE.Group();
  root.name = 'CountryRoadNetwork';

  const asphaltTex = createAsphaltRoadTexture();
  const roadTopMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: 0.7,
    metalness: 0.08,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    roughness: 0.82,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: '#94a3b8',
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const poleMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.4,
    metalness: 0.65,
  });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: new THREE.Color('#fbbf24'),
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const carMats = {
    carGlass: new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.12,
      metalness: 0.78,
    }),
    tire: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 }),
    rim: new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.22,
      metalness: 0.88,
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: '#fef9c3',
      emissive: new THREE.Color('#fef08a'),
      emissiveIntensity: 1.9,
      toneMapped: false,
    }),
    taillight: new THREE.MeshStandardMaterial({
      color: '#fda4af',
      emissive: new THREE.Color('#f43f5e'),
      emissiveIntensity: 1.8,
      toneMapped: false,
    }),
  };

  // Define all smooth high-resolution route polylines (built into continuous ribbons after terrain loads!)
  const routeDefs = [];
  const lampPosts = [];

  // 1. Scenic Town Ring Road (cleanly encircles ALL 6 hotels & 6 villas with generous clearance!)
  const ringPts = [];
  const ringSteps = 48;
  for (let i = 0; i <= ringSteps; i += 1) {
    const a = (i / ringSteps) * Math.PI * 2;
    const x = Math.cos(a) * RING_ROAD_RX;
    const z = RING_ROAD_CENTER_Z + Math.sin(a) * RING_ROAD_RZ;
    ringPts.push([x, z]);
    if (i < ringSteps && i % 4 === 0) {
      lampPosts.push({
        x: Math.cos(a) * (RING_ROAD_RX + 2.1),
        z: RING_ROAD_CENTER_Z + Math.sin(a) * (RING_ROAD_RZ + 2.1),
        rotY: -a,
      });
    }
  }
  routeDefs.push({ pts: ringPts, width: 3.4, closed: true });

  // 2. Main Front Country Highway (extends smoothly to horizon)
  const frontHighway = [];
  for (let z = 16; z <= 122; z += 5) {
    const x = Math.sin((z - 16) * 0.025) * 4.5;
    frontHighway.push([x, z]);
    if (z >= 26 && z <= 96 && (z - 26) % 15 === 0) {
      lampPosts.push({ x: x + 2.4, z, rotY: Math.PI / 2 });
    }
  }
  routeDefs.push({ pts: frontHighway, width: 3.6, closed: false });

  // 3. West & East Country Routes (winding out through the jungle & hills)
  const westRoute = [];
  const eastRoute = [];
  for (let dist = 35.5; dist <= 122; dist += 5.5) {
    const swayZ = 2 + Math.sin((dist - 36) * 0.04) * 7.0;
    westRoute.push([-dist, swayZ]);
    eastRoute.push([dist, -swayZ + 4]);
    if (dist > 44 && dist < 105 && Math.round(dist) % 16 === 0) {
      lampPosts.push({ x: -dist, z: swayZ + 2.2, rotY: Math.PI });
      lampPosts.push({ x: dist, z: -swayZ + 6.2, rotY: Math.PI });
    }
  }
  routeDefs.push({ pts: westRoute, width: 3.1, closed: false });
  routeDefs.push({ pts: eastRoute, width: 3.1, closed: false });

  // 4. Paved Zoo Park Boulevard (branches cleanly off Front-Right Ring Road -> Safari Zoo Archway!)
  const zooRoute = [];
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const x = THREE.MathUtils.lerp(18.5, 44.0, t);
    const z = THREE.MathUtils.lerp(25.5, 41.5, t);
    zooRoute.push([x, z]);
    if (i > 1 && i < 7 && i % 3 === 0) {
      lampPosts.push({ x: x - 1.7, z: z + 2.0, rotY: -0.6 });
    }
  }
  routeDefs.push({ pts: zooRoute, width: 3.4, closed: false });

  // 5. Clean Hotel Driveway Spurs connecting hotels smoothly to the outer Ring Road
  const driveways = [
    [[-27.5, 13.5], [-31.0, 14.8], [-34.2, 15.6]],
    [[-21.0, -5.5], [-28.5, -6.2], [-35.5, -6.5]],
    [[27.5, 13.5], [31.0, 14.8], [34.2, 15.6]],
    [[21.0, -5.5], [28.5, -6.2], [35.5, -6.5]],
  ];
  for (const drv of driveways) {
    routeDefs.push({ pts: drv, width: 2.2, closed: false });
  }

  // Create streetlight meshes (snapped cleanly after terrain loads)
  const decorations = [];
  for (const lp of lampPosts) {
    const lg = new THREE.Group();
    lg.position.set(lp.x, 0, lp.z);
    lg.rotation.y = lp.rotY;
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.065, 2.8, 7),
      poleMat
    );
    pole.position.y = 1.4;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.07), poleMat);
    arm.position.set(-0.22, 2.75, 0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), lampGlowMat);
    bulb.position.set(-0.46, 2.66, 0);
    lg.add(pole, arm, bulb);
    root.add(lg);
    decorations.push({ obj: lg, x: lp.x, z: lp.z, yOffset: -0.05 });
  }

  // Twin Marble & Gold Entrance Gate Pillars + Blooming Cherry Blossom & Golden Trees
  const marbleMat = new THREE.MeshStandardMaterial({
    color: '#f1f5f9',
    roughness: 0.38,
    metalness: 0.12,
  });
  const goldCapMat = new THREE.MeshStandardMaterial({
    color: '#facc15',
    roughness: 0.28,
    metalness: 0.72,
  });
  const sakuraPinkMat = new THREE.MeshStandardMaterial({
    color: '#f9a8d4',
    emissive: new THREE.Color('#f472b6'),
    emissiveIntensity: 0.15,
    roughness: 0.68,
  });
  const goldenBloomMat = new THREE.MeshStandardMaterial({
    color: '#fde047',
    emissive: new THREE.Color('#eab308'),
    emissiveIntensity: 0.15,
    roughness: 0.68,
  });
  const woodBarkMat = new THREE.MeshStandardMaterial({
    color: '#5c3d28',
    roughness: 0.88,
  });

  for (const side of [-1, 1]) {
    const gx = side * 4.85;
    const gz = 28.5;
    const pillar = new THREE.Group();
    pillar.position.set(gx, 0, gz);
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 0.85), curbMat);
    colBase.position.y = 0.2;
    const colShaft = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.2, 0.58), marbleMat);
    colShaft.position.y = 1.5;
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.76), goldCapMat);
    colCap.position.y = 2.66;
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lampGlowMat);
    lantern.position.y = 2.98;
    pillar.add(colBase, colShaft, colCap, lantern);
    root.add(pillar);
    decorations.push({ obj: pillar, x: gx, z: gz, yOffset: -0.05 });
  }

  [
    { x: -8.5, z: 24.5, pink: true, sc: 1.05 },
    { x: 9.5, z: 33.5, pink: false, sc: 1.05 },
    { x: -12.5, z: 34.5, pink: false, sc: 1.15 },
    { x: -7.5, z: 39.0, pink: true, sc: 0.95 },
    { x: 8.5, z: 42.0, pink: true, sc: 0.98 },
  ].forEach((bt) => {
    const tree = new THREE.Group();
    tree.position.set(bt.x, 0, bt.z);
    tree.scale.setScalar(bt.sc);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.26, 2.1, 8),
      woodBarkMat
    );
    trunk.position.y = 1.05;
    const bMat = bt.pink ? sakuraPinkMat : goldenBloomMat;
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), bMat);
    c1.position.set(-0.35, 2.55, 0.15);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 1), bMat);
    c2.position.set(0.38, 2.85, -0.15);
    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), bMat);
    c3.position.set(0.0, 3.45, 0.1);
    tree.add(trunk, c1, c2, c3);
    root.add(tree);
    decorations.push({ obj: tree, x: bt.x, z: bt.z, yOffset: -0.08 });
  });

  // === 5a. CLEAN INTERSECTION CROSSWALK PADS (no messy overlapping yellow lines!) ===
  const crosswalkMat = new THREE.MeshStandardMaterial({
    map: createCrosswalkTexture(),
    roughness: 0.78,
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const intersections = [
    { x: 1.4, z: 30.0, rotY: 0 },       // Front Highway × Ring Road
    { x: 19.2, z: 25.6, rotY: -0.52 },  // Zoo Boulevard × Ring Road
    { x: -36.0, z: 1.8, rotY: 0 },      // West Route × Ring Road
    { x: 36.0, z: 3.6, rotY: 0 },       // East Route × Ring Road
  ];
  for (const ix of intersections) {
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), crosswalkMat);
    pad.rotation.x = -Math.PI / 2;
    pad.rotation.z = ix.rotY;
    pad.position.set(ix.x, 0, ix.z);
    root.add(pad);
    decorations.push({ obj: pad, x: ix.x, z: ix.z, yOffset: 0.2 });
  }

  // === 5b. REALISTIC 3D TRAFFIC LIGHTS AT THE 3 MAIN INTERSECTIONS ===
  const trafficLights = [];
  const tlConfigs = [
    { x: 3.1, z: 29.8, rotY: 0.0, axis: 'ring' },       // Main Front Highway × Ring Road (Ring signal)
    { x: -3.1, z: 31.8, rotY: Math.PI / 2, axis: 'highway' }, // Main Front Highway signal
    { x: -35.8, z: 5.2, rotY: Math.PI / 2, axis: 'ring' },    // West Route × Ring Road
    { x: 35.8, z: 5.2, rotY: -Math.PI / 2, axis: 'ring' },    // East Route × Ring Road
  ];
  for (const cfg of tlConfigs) {
    const tl = createTrafficLight(poleMat);
    tl.group.position.set(cfg.x, 0, cfg.z);
    tl.group.rotation.y = cfg.rotY;
    root.add(tl.group);
    trafficLights.push({
      ...tl,
      x: cfg.x,
      z: cfg.z,
      axis: cfg.axis,
    });
  }

  // Animated Sleek Luxury Cars + Parked Supercar (with persistent position & real braking!)
  const carSpecs = [
    { hex: '#f8fafc', sport: true, label: 'Pearl Sports Sedan' },
    { hex: '#ef4444', sport: true, label: 'Crimson Coupe' },
    { hex: '#38bdf8', sport: false, label: 'Azure Cruiser' },
    { hex: '#f59e0b', sport: true, label: 'Gold GT' },
    { hex: '#a855f7', sport: true, label: 'Violet Roadster' },
  ];
  const cars = carSpecs.map((spec, i) => {
    const mesh = createCountryCar(spec.hex, carMats, spec.sport);
    root.add(mesh);
    const driver = addVehicleDriver(mesh, 'car', i);
    const dir = i % 2 === 0 ? 1 : -1;
    const isHwy = i === 3;
    const baseSpd = !isHwy ? 0.14 + (i % 3) * 0.024 : 0.16;
    return {
      mesh,
      driver,
      label: spec.label,
      icon: spec.sport ? '🏎️' : '🚗',
      mode: isHwy ? 'highway' : 'ring',
      dir,
      maxSpeed: baseSpd,
      curSpeed: baseSpd,
      progress: i * 1.55,
      laneOffset: i % 2 === 0 ? 0.82 : -0.82,
      baseY: 0.18,
      isMounted: false,
    };
  });

  const sportsCarMesh = createCountryCar('#14b8a6', carMats, true);
  sportsCarMesh.position.set(4.6, 0.24, 14.2);
  sportsCarMesh.rotation.y = Math.PI * 0.15;
  root.add(sportsCarMesh);
  cars.push({
    mesh: sportsCarMesh,
    label: 'Sports Car',
    icon: '🏎️',
    mode: 'parked',
    dir: 1,
    maxSpeed: 0,
    curSpeed: 0,
    progress: 0,
    laneOffset: 0,
    baseY: 0.24,
    isMounted: false,
  });

  // Iconic BMW Moto GS 1250 Adventure parked across from the Sports Car!
  const motoGsMesh = createMotoGS(carMats);
  motoGsMesh.position.set(-4.6, 0.2, 13.8);
  motoGsMesh.rotation.y = -Math.PI * 0.16;
  root.add(motoGsMesh);
  cars.push({
    mesh: motoGsMesh,
    label: 'Moto GS 1250',
    icon: '🏍️',
    vehicleKind: 'moto',
    mode: 'parked',
    dir: 1,
    maxSpeed: 0,
    curSpeed: 0,
    progress: 0,
    laneOffset: 0,
    baseY: 0.18,
    isMounted: false,
  });

  // Extra cruising AI cars & BMW Moto GS 1250 motorcycles across EVERY street route!
  const routeCarSpecs = [
    { color: '#ef4444', label: 'West Cruiser', sport: false, mode: 'west', progress: 0.22, speed: 0.14 },
    { color: '#38bdf8', label: 'West GT Sport', sport: true, mode: 'west', progress: 1.25, speed: 0.17 },
    { color: '#f59e0b', label: 'East Sedan', sport: false, mode: 'east', progress: 0.35, speed: 0.15 },
    { color: '#a855f7', label: 'East Turbo', sport: true, mode: 'east', progress: 1.38, speed: 0.18 },
    { color: '#22c55e', label: 'Safari Zoo Car', sport: false, mode: 'zoo', progress: 0.15, speed: 0.22 },
  ];
  routeCarSpecs.forEach((spec, ri) => {
    const mesh = createCountryCar(spec.color, carMats, spec.sport);
    root.add(mesh);
    const driver = addVehicleDriver(mesh, 'car', ri + 4);
    cars.push({
      mesh,
      driver,
      label: spec.label,
      icon: spec.sport ? '🏎️' : '🚗',
      mode: spec.mode,
      dir: 1,
      maxSpeed: spec.speed,
      curSpeed: spec.speed,
      progress: spec.progress,
      laneOffset: 0.85,
      baseY: 0.24,
      isMounted: false,
    });
  });

  // 4 Cruising BMW Moto GS 1250 motorcycles riding live on the Ring Road, Highway, West & East streets!
  const streetMotoSpecs = [
    { label: 'Ring Moto GS 1250', mode: 'ring', dir: 1, progress: 0.82, laneOffset: 0.82, speed: 0.2 },
    { label: 'Highway Moto GS', mode: 'highway', dir: 1, progress: 0.62, laneOffset: 0.85, speed: 0.21 },
    { label: 'West Moto GS', mode: 'west', dir: 1, progress: 0.72, laneOffset: 0.85, speed: 0.2 },
    { label: 'East Moto GS', mode: 'east', dir: 1, progress: 0.85, laneOffset: 0.85, speed: 0.2 },
  ];
  streetMotoSpecs.forEach((spec, mi) => {
    const mesh = createMotoGS(carMats);
    root.add(mesh);
    const driver = addVehicleDriver(mesh, 'moto', mi + 1);
    cars.push({
      mesh,
      driver,
      label: spec.label,
      icon: '🏍️',
      vehicleKind: 'moto',
      mode: spec.mode,
      dir: spec.dir,
      maxSpeed: spec.speed,
      curSpeed: spec.speed,
      progress: spec.progress,
      laneOffset: spec.laneOffset,
      baseY: 0.18,
      isMounted: false,
    });
  });

  return {
    group: root,
    routeDefs,
    roadTopMat,
    curbMat,
    sidewalkMat,
    decorations,
    trafficLights,
    cars,
    ringRx: RING_ROAD_RX,
    ringRz: RING_ROAD_RZ,
    ringCenterZ: RING_ROAD_CENTER_Z,
    groundSampler: null,
  };
}

/**
 * Builds all continuous road ribbons directly onto the baked terrain heightmap
 * (zero stair-steps, zero cracks!) and snaps all streetlights, traffic lights, pillars, and cars.
 */
export function snapCountryRoadsToGround(roads, sampleY) {
  if (!roads || !sampleY) return;
  roads.groundSampler = sampleY;

  for (const def of roads.routeDefs || []) {
    const ribbon = buildContinuousRibbon(
      def.pts,
      def.width,
      def.closed,
      sampleY,
      roads.roadTopMat,
      roads.curbMat,
      roads.sidewalkMat
    );
    roads.group.add(ribbon);
  }

  for (const dec of roads.decorations || []) {
    const baseH = sampleY(dec.x, dec.z);
    if (dec.yOffset && dec.yOffset > 0.05 && dec.yOffset < 0.3) {
      // Crosswalk / intersection pad: hug tightly above terrain so it neither floats nor clips!
      const hMax = Math.max(
        baseH,
        sampleY(dec.x - 1.8, dec.z - 1.8),
        sampleY(dec.x + 1.8, dec.z - 1.8),
        sampleY(dec.x - 1.8, dec.z + 1.8),
        sampleY(dec.x + 1.8, dec.z + 1.8)
      );
      dec.obj.position.y = Math.min(hMax + 0.15, baseH + 0.22);
    } else {
      dec.obj.position.y = baseH + (dec.yOffset || 0);
    }
    dec.obj.updateMatrix();
    dec.obj.matrixAutoUpdate = false;
  }
  for (const tl of roads.trafficLights || []) {
    tl.group.position.y = sampleY(tl.x, tl.z) - 0.05;
    tl.group.updateMatrix();
    tl.group.matrixAutoUpdate = false;
  }
  for (const car of roads.cars || []) {
    if (car.mode === 'parked') {
      car.mesh.position.y =
        sampleY(car.mesh.position.x, car.mesh.position.z) + 0.18;
    }
  }
}

export function updateCountryRoads(roads, t, dt = 0.016, trainCrossings = null) {
  if (!roads) return;
  const sampleY = roads.groundSampler;

  // 14-second realistic traffic light cycle:
  // 0..5.5s: Ring GREEN / Highway RED
  // 5.5..7.0s: Ring YELLOW / Highway RED
  // 7.0..12.5s: Ring RED / Highway GREEN
  // 12.5..14.0s: Ring RED / Highway YELLOW
  const cycle = t % 14.0;
  const ringState = cycle < 5.5 ? 'green' : cycle < 7.0 ? 'yellow' : 'red';
  const hwyState =
    cycle >= 7.0 && cycle < 12.5
      ? 'green'
      : cycle >= 12.5
        ? 'yellow'
        : 'red';

  const OFF = '#1c1f26';
  for (const tl of roads.trafficLights || []) {
    const st = tl.axis === 'highway' ? hwyState : ringState;
    tl.red.mat.color.set(st === 'red' ? '#ff2a2a' : OFF);
    tl.yellow.mat.color.set(st === 'yellow' ? '#fde047' : OFF);
    tl.green.mat.color.set(st === 'green' ? '#22ff66' : OFF);
  }

  // Ring road intersection angles: Front (+PI/2), East (0), West (PI)
  const ringStops = [0, Math.PI * 0.5, Math.PI];

  for (const car of roads.cars) {
    if (car.isMounted || car.mode === 'parked') continue;

    if (car.mode === 'ring') {
      const normA = ((car.progress % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let shouldStop = false;
      if (ringState !== 'green') {
        for (const stopA of ringStops) {
          // Signed angular distance ahead in car's travel direction
          let diff = (stopA - normA) * car.dir;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          if (diff > 0.06 && diff < 0.24) {
            shouldStop = true;
            break;
          }
        }
      }

      // Prevent cars from colliding/overlapping with other cars ahead on the Ring Road!
      if (!shouldStop) {
        for (const other of roads.cars) {
          if (other === car || other.mode !== 'ring' || other.isMounted) continue;
          if (other.dir === car.dir && Math.abs(other.laneOffset - car.laneOffset) < 1.2) {
            const otherA = ((other.progress % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            let ahead = (otherA - normA) * car.dir;
            while (ahead < -Math.PI) ahead += Math.PI * 2;
            while (ahead > Math.PI) ahead -= Math.PI * 2;
            if (ahead > 0.01 && ahead < 0.22) {
              shouldStop = true;
              break;
            }
          }
        }
      }

      const targetSpd = shouldStop ? 0 : car.maxSpeed;
      car.curSpeed += (targetSpd - car.curSpeed) * (1 - Math.exp(-(shouldStop ? 10 : 5) * dt));
      car.progress += car.curSpeed * car.dir * dt;

      const a = car.progress;
      const rx = roads.ringRx + car.laneOffset;
      const rz = roads.ringRz + car.laneOffset;
      const x = Math.cos(a) * rx;
      const z = roads.ringCenterZ + Math.sin(a) * rz;
      const vx = -Math.sin(a) * rx * car.dir;
      const vz = Math.cos(a) * rz * car.dir;
      const gy = sampleY ? sampleY(x, z) : 0;
      car.mesh.position.set(x, gy + 0.34, z);
      car.mesh.rotation.y = Math.atan2(vx, vz);
    } else if (car.mode === 'highway') {
      // Main Front Country Highway car stops smoothly at the Ring Road intersection (z ~ 30) on RED!
      const cyc = ((car.progress % 2) + 2) % 2;
      const goingOut = cyc < 1;
      const p = goingOut ? cyc : 2 - cyc;
      const curZ = THREE.MathUtils.lerp(18, 114, p);

      let shouldStop = false;
      if (hwyState !== 'green') {
        if (goingOut && curZ > 22.5 && curZ < 27.2) shouldStop = true;
        if (!goingOut && curZ > 32.8 && curZ < 37.5) shouldStop = true;
      }
      // Also stop cleanly before the Grand Railroad Crossing Barrier Gate (z ~ 107.9) when the Express Train passes!
      if (trainCrossings?.front) {
        if (goingOut && curZ > 98.5 && curZ < 104.8) shouldStop = true;
        if (!goingOut && curZ > 110.5 && curZ < 113.8) shouldStop = true;
      }

      const targetSpd = shouldStop ? 0 : car.maxSpeed;
      car.curSpeed += (targetSpd - car.curSpeed) * (1 - Math.exp(-(shouldStop ? 10 : 5) * dt));
      car.progress += car.curSpeed * dt;

      const nextCyc = ((car.progress % 2) + 2) % 2;
      const nextGoingOut = nextCyc < 1;
      const nextP = nextGoingOut ? nextCyc : 2 - nextCyc;
      const z = THREE.MathUtils.lerp(18, 114, nextP);
      const centerX = Math.sin((z - 16) * 0.025) * 4.5;
      const x = centerX + (nextGoingOut ? 0.85 : -0.85);
      const gy = sampleY ? sampleY(x, z) : 0;
      car.mesh.position.set(x, gy + 0.24, z);
      const dzSign = nextGoingOut ? 1 : -1;
      const dxdz = Math.cos((z - 16) * 0.025) * 4.5 * 0.025;
      car.mesh.rotation.y = Math.atan2(dxdz * dzSign, dzSign);
    } else if (car.mode === 'west' || car.mode === 'east') {
      // West Country Route (x: -38..-114) & East Country Route (x: 38..122)
      const isWest = car.mode === 'west';
      const cyc = ((car.progress % 2) + 2) % 2;
      const goingOut = cyc < 1;
      const p = goingOut ? cyc : 2 - cyc;
      const dist = THREE.MathUtils.lerp(38, isWest ? 114 : 122, p);
      const curX = isWest ? -dist : dist;

      let shouldStop = false;
      if (isWest && trainCrossings?.west) {
        if (goingOut && curX < -94 && curX > -101) shouldStop = true;
        if (!goingOut && curX > -113 && curX < -107) shouldStop = true;
      }
      if (!isWest && trainCrossings?.east) {
        if (goingOut && curX > 109 && curX < 116) shouldStop = true;
        if (!goingOut && curX < 122 && curX > 120) shouldStop = true;
      }
      if (hwyState !== 'green' && dist < 44 && !goingOut) {
        shouldStop = true;
      }

      const targetSpd = shouldStop ? 0 : car.maxSpeed;
      car.curSpeed += (targetSpd - car.curSpeed) * (1 - Math.exp(-(shouldStop ? 10 : 5) * dt));
      car.progress += car.curSpeed * dt;

      const nCyc = ((car.progress % 2) + 2) % 2;
      const nGoingOut = nCyc < 1;
      const nP = nGoingOut ? nCyc : 2 - nCyc;
      const nDist = THREE.MathUtils.lerp(38, isWest ? 114 : 122, nP);
      const x = isWest ? -nDist : nDist;
      const sway = 2 + Math.sin((nDist - 36) * 0.04) * 7.0;
      const centerZ = isWest ? sway : -sway + 4;
      const dirX = (isWest ? -1 : 1) * (nGoingOut ? 1 : -1);
      const laneZ = dirX > 0 ? 0.85 : -0.85;
      const z = centerZ + laneZ;
      const gy = sampleY ? sampleY(x, z) : 0;
      car.mesh.position.set(x, gy + 0.34, z);

      const dSway = Math.cos((nDist - 36) * 0.04) * 7.0 * 0.04;
      const dzdx = isWest ? -dSway : -dSway;
      car.mesh.rotation.y = Math.atan2(dirX, dzdx * dirX);
    } else if (car.mode === 'zoo') {
      // Safari Zoo Boulevard: cruises smoothly between Ring Road (18.5, 25.5) and Zoo Gate (42.5, 40.5)
      car.progress += car.maxSpeed * dt;
      const nCyc = ((car.progress % 2) + 2) % 2;
      const goingOut = nCyc < 1;
      const p = goingOut ? nCyc : 2 - nCyc;
      const ax = 18.5;
      const az = 25.5;
      const bx = 42.5;
      const bz = 40.5;
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;
      const laneSign = goingOut ? 0.78 : -0.78;
      const x = THREE.MathUtils.lerp(ax, bx, p) + nx * laneSign;
      const z = THREE.MathUtils.lerp(az, bz, p) + nz * laneSign;
      const gy = sampleY ? sampleY(x, z) : 0;
      car.mesh.position.set(x, gy + 0.34, z);
      car.mesh.rotation.y = Math.atan2(goingOut ? dx : -dx, goingOut ? dz : -dz);
    }
  }
}
