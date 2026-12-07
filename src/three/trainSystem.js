import * as THREE from 'three';
import { addTrainCrew } from './driverFigure';

function createStationSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 128);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1e3a5f');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#fde047';
  ctx.font = '800 38px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🚂  EXPRESS STATION', 256, 78);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRailCrossingGate(mats) {
  const g = new THREE.Group();

  // Base pedestal & vertical signal pole
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.5, 0.45),
    mats.darkMetal
  );
  base.position.y = 0.25;
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.095, 3.6, 8),
    mats.darkMetal
  );
  pole.position.y = 2.0;

  // Classic white X-Crossbuck railroad crossing sign
  const xBar1 = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.14, 0.06),
    mats.coachBody
  );
  xBar1.position.set(0, 3.25, 0.12);
  xBar1.rotation.z = Math.PI / 4;
  const xBar2 = xBar1.clone();
  xBar2.rotation.z = -Math.PI / 4;

  // Twin alternating flashing red warning lights
  const lightBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.12, 0.12),
    mats.darkMetal
  );
  lightBar.position.set(0, 2.55, 0.08);

  const lampLMat = new THREE.MeshBasicMaterial({
    color: '#221114',
    toneMapped: false,
  });
  const lampRMat = new THREE.MeshBasicMaterial({
    color: '#221114',
    toneMapped: false,
  });
  const lampL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), lampLMat);
  lampL.position.set(-0.36, 2.55, 0.18);
  const lampR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), lampRMat);
  lampR.position.set(0.36, 2.55, 0.18);

  // Articulated Red-and-White striped barrier gate arm (rotates from raised 80° down to 0°!)
  const armPivot = new THREE.Group();
  armPivot.position.set(0, 1.25, 0);
  const segCount = 5;
  const segLen = 0.72;
  for (let i = 0; i < segCount; i += 1) {
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(segLen, 0.11, 0.08),
      i % 2 === 0 ? mats.gateRed : mats.coachBody
    );
    seg.position.set(0.38 + i * segLen, 0, 0);
    armPivot.add(seg);
  }
  armPivot.rotation.z = 1.38; // Start raised (open)

  g.add(base, pole, xBar1, xBar2, lightBar, lampL, lampR, armPivot);
  return { group: g, armPivot, lampLMat, lampRMat, curAngle: 1.38 };
}

function createTrainCar(isEngine, mats) {
  const car = new THREE.Group();
  const len = isEngine ? 4.4 : 4.0;
  const w = 1.48;
  const h = 1.45;

  // Lower dark bogie chassis + wheels
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.94, 0.34, len * 0.94),
    mats.darkMetal
  );
  chassis.position.y = 0.32;
  car.add(chassis);

  const wheelGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10);
  wheelGeom.rotateZ(Math.PI / 2);
  for (const wz of [-len * 0.34, len * 0.34]) {
    for (const wx of [-w * 0.44, w * 0.44]) {
      const wh = new THREE.Mesh(wheelGeom, mats.steel);
      wh.position.set(wx, 0.22, wz);
      car.add(wh);
    }
  }

  // Sleek pearl-white & royal-blue aerodynamic body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, len),
    isEngine ? mats.engineBody : mats.coachBody
  );
  body.position.y = 0.48 + h / 2;
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.92, 0.2, len * 0.96),
    mats.roofTrim
  );
  roof.position.y = 0.48 + h + 0.08;
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.04, 0.16, len + 0.02),
    mats.accentStripe
  );
  stripe.position.y = 0.88;
  car.add(body, roof, stripe);

  if (isEngine) {
    // Aerodynamic sloped bullet nose + glowing front headlight + cab windshield
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(w * 0.66, 1.45, 4),
      mats.engineBody
    );
    nose.rotation.x = Math.PI / 2;
    nose.rotation.y = Math.PI / 4;
    nose.scale.set(1.06, 1, 0.82);
    nose.position.set(0, 1.02, len / 2 + 0.65);

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.78, 0.46, 0.12),
      mats.warmWindow
    );
    windshield.position.set(0, 1.46, len / 2 + 0.02);

    const headlight = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      mats.headlight
    );
    headlight.position.set(0, 0.95, len / 2 + 1.28);

    const stack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 0.42, 8),
      mats.darkMetal
    );
    stack.position.set(0, 2.22, len * 0.2);

    car.add(nose, windshield, headlight, stack);
  } else {
    // Glowing warm passenger windows along both sides of each coach
    for (let i = -1; i <= 1; i += 1) {
      const winL = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.56, 0.92),
        mats.warmWindow
      );
      winL.position.set(-w / 2 - 0.01, 1.35, i * 1.18);
      const winR = winL.clone();
      winR.position.x = w / 2 + 0.01;
      car.add(winL, winR);
    }
  }

  return car;
}

/**
 * Builds a continuous terrain-hugging gravel ballast bed + dual metallic steel rails
 * + wooden railway sleepers around the scenic valley loop.
 */
function buildContinuousRailway(pts, sampleY, mats) {
  const trackGroup = new THREE.Group();
  const n = pts.length;
  const bedHalfW = 1.45;
  const railOffset = 0.62;
  const railHalfW = 0.065;

  const bedL = [];
  const bedR = [];
  const railLL = [];
  const railLR = [];
  const railRL = [];
  const railRR = [];

  for (let i = 0; i < n; i += 1) {
    const prev = pts[i === 0 ? n - 2 : i - 1];
    const curr = pts[i];
    const next = pts[i === n - 1 ? 1 : i + 1];

    let tx = next[0] - prev[0];
    let tz = next[1] - prev[1];
    const tLen = Math.hypot(tx, tz) || 1;
    tx /= tLen;
    tz /= tLen;
    const rx = -tz;
    const rz = tx;

    const yc = sampleY(curr[0], curr[1]);
    const yl = sampleY(curr[0] - rx * bedHalfW, curr[1] - rz * bedHalfW);
    const yr = sampleY(curr[0] + rx * bedHalfW, curr[1] + rz * bedHalfW);
    const yMax = Math.max(yl, yc, yr);
    const yL = Math.max(yl + 0.14, yMax + 0.08);
    const yR = Math.max(yr + 0.14, yMax + 0.08);
    const yMid = (yL + yR) * 0.5;

    bedL.push([curr[0] - rx * bedHalfW, yL, curr[1] - rz * bedHalfW]);
    bedR.push([curr[0] + rx * bedHalfW, yR, curr[1] + rz * bedHalfW]);

    const yRailL = THREE.MathUtils.lerp(yMid, yL, 0.45) + 0.08;
    const yRailR = THREE.MathUtils.lerp(yMid, yR, 0.45) + 0.08;
    railLL.push([
      curr[0] - rx * (railOffset + railHalfW),
      yRailL,
      curr[1] - rz * (railOffset + railHalfW),
    ]);
    railLR.push([
      curr[0] - rx * (railOffset - railHalfW),
      yRailL,
      curr[1] - rz * (railOffset - railHalfW),
    ]);
    railRL.push([
      curr[0] + rx * (railOffset - railHalfW),
      yRailR,
      curr[1] + rz * (railOffset - railHalfW),
    ]);
    railRR.push([
      curr[0] + rx * (railOffset + railHalfW),
      yRailR,
      curr[1] + rz * (railOffset + railHalfW),
    ]);

    // Wooden railway sleeper tie every 2nd dense segment (crisp spacing & fast rendering)
    if (i < n - 1 && i % 2 === 0) {
      const yaw = Math.atan2(tx, tz);
      const sleeper = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.08, 0.26),
        mats.woodTie
      );
      sleeper.position.set(curr[0], yMid + 0.04, curr[1]);
      sleeper.rotation.y = yaw;
      trackGroup.add(sleeper);
    }
  }

  const makeRibbonMesh = (stripA, stripB, mat, dropSkirt = 0) => {
    const pos = [];
    const idx = [];
    const pushQuadStrip = (aArr, bArr, dropB = 0) => {
      const base = pos.length / 3;
      for (let i = 0; i < n; i += 1) {
        pos.push(
          aArr[i][0],
          aArr[i][1],
          aArr[i][2],
          bArr[i][0],
          bArr[i][1] - dropB,
          bArr[i][2]
        );
        if (i < n - 1) {
          const a = base + i * 2;
          const b = a + 1;
          const c = a + 2;
          const d = a + 3;
          idx.push(a, b, c, b, d, c);
        }
      }
    };
    pushQuadStrip(stripA, stripB, 0);
    if (dropSkirt > 0) {
      pushQuadStrip(stripA, stripA, dropSkirt);
      pushQuadStrip(stripB, stripB, dropSkirt);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geom.setIndex(idx);
    geom.computeVertexNormals();
    return new THREE.Mesh(geom, mat);
  };

  trackGroup.add(
    makeRibbonMesh(bedL, bedR, mats.ballast, 0.52),
    makeRibbonMesh(railLL, railLR, mats.steel, 0),
    makeRibbonMesh(railRL, railRR, mats.steel, 0)
  );

  return trackGroup;
}

/**
 * Creates a complete Scenic Valley Railway Loop, Express Train Station,
 * and a 4-car Animated Express Train gliding smoothly around the world!
 */
export function createTrainSystem() {
  const root = new THREE.Group();
  root.name = 'ScenicTrainSystem';

  // Grand outer valley railway loop (~660m circumference!)
  const TRACK_RX = 112.0;
  const TRACK_RZ = 98.0;
  const TRACK_CENTER_X = 8.0;
  const TRACK_CENTER_Z = 10.0;

  const mats = {
    ballast: new THREE.MeshStandardMaterial({
      color: '#57534e',
      roughness: 0.92,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    woodTie: new THREE.MeshStandardMaterial({
      color: '#5c3a21',
      roughness: 0.88,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.25,
      metalness: 0.85,
      side: THREE.DoubleSide,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.45,
      metalness: 0.65,
    }),
    engineBody: new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      roughness: 0.28,
      metalness: 0.45,
    }),
    coachBody: new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      roughness: 0.32,
      metalness: 0.22,
    }),
    roofTrim: new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.38,
      metalness: 0.4,
    }),
    accentStripe: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: new THREE.Color('#0ea5e9'),
      emissiveIntensity: 0.85,
      roughness: 0.2,
    }),
    warmWindow: new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: new THREE.Color('#fbbf24'),
      emissiveIntensity: 1.05,
      roughness: 0.2,
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: '#fef9c3',
      emissive: new THREE.Color('#fef08a'),
      emissiveIntensity: 2.0,
      toneMapped: false,
    }),
    platformStone: new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      roughness: 0.72,
    }),
    gateRed: new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: new THREE.Color('#dc2626'),
      emissiveIntensity: 0.35,
      roughness: 0.35,
    }),
  };

  // Precompute dense 320-point closed oval track polyline so the grand loop hugs every valley & hill seamlessly!
  const trackSteps = 320;
  const trackPts = [];
  for (let i = 0; i <= trackSteps; i += 1) {
    const a = (i / trackSteps) * Math.PI * 2;
    trackPts.push([
      TRACK_CENTER_X + Math.cos(a) * TRACK_RX,
      TRACK_CENTER_Z + Math.sin(a) * TRACK_RZ,
    ]);
  }

  // === EXPRESS TRAIN STATION (placed alongside the front-left track curve) ===
  const stAngle = Math.PI * 0.72;
  const stX = TRACK_CENTER_X + Math.cos(stAngle) * (TRACK_RX + 3.4);
  const stZ = TRACK_CENTER_Z + Math.sin(stAngle) * (TRACK_RZ + 3.4);
  const station = new THREE.Group();
  station.position.set(stX, 0, stZ);
  station.rotation.y = -stAngle;

  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.4, 11.5),
    mats.platformStone
  );
  platform.position.y = -0.35;
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.22, 10.5),
    mats.roofTrim
  );
  canopy.position.y = 3.25;
  for (const pz of [-4.2, 0, 4.2]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 2.9, 8),
      mats.darkMetal
    );
    post.position.set(0.6, 1.75, pz);
    station.add(post);
  }
  const signTex = createStationSignTexture();
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.28,
    roughness: 0.3,
  });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 4.4), signMat);
  signBoard.position.set(-1.6, 3.85, 0);
  station.add(platform, canopy, signBoard);
  root.add(station);

  // === 4-CAR ANIMATED EXPRESS TRAIN (1 Locomotive + 3 Passenger Coaches) ===
  const trainGroup = new THREE.Group();
  const cars = [];
  for (let i = 0; i < 6; i += 1) {
    const car = createTrainCar(i === 0, mats);
    addTrainCrew(car, i === 0, i === 0 ? 4.4 : 4.0, 1.48, i);
    trainGroup.add(car);
    cars.push(car);
  }
  root.add(trainGroup);

  // Animated rising white steam/vapor puffs from the locomotive
  const steamPuffs = [];
  for (let i = 0; i < 4; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: '#f8fafc',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mat);
    trainGroup.add(puff);
    steamPuffs.push({ mesh: puff, mat, offset: i / 4 });
  }

  // === RAILROAD CROSSING TRAFFIC LIGHTS & BARRIER GATES (at all 3 Highway × Train Crossings!) ===
  const crossingsGroup = new THREE.Group();
  const crossingConfigs = [
    { id: 'front', x: 3.8, z: 107.9, roadYaw: 0 },            // Main Front Highway × Grand Railway
    { id: 'west', x: -104.0, z: 8.2, roadYaw: Math.PI / 2 },  // West Country Route × Grand Railway
    { id: 'east', x: 119.2, z: -1.5, roadYaw: Math.PI / 2 },  // East Country Route × Grand Railway
  ];
  const crossings = crossingConfigs.map((cfg) => {
    const cosY = Math.cos(cfg.roadYaw);
    const sinY = Math.sin(cfg.roadYaw);
    // Place one crossing signal + barrier gate on each side of the tracks
    const gates = [-1, 1].map((side) => {
      const gate = createRailCrossingGate(mats);
      const localX = -side * 2.35;
      const localZ = side * 2.55;
      const gx = cfg.x + localX * cosY + localZ * sinY;
      const gz = cfg.z - localX * sinY + localZ * cosY;
      gate.group.position.set(gx, 0, gz);
      gate.group.rotation.y = cfg.roadYaw + (side === 1 ? 0 : Math.PI);
      crossingsGroup.add(gate.group);
      return { ...gate, x: gx, z: gz };
    });
    return {
      ...cfg,
      gates,
      active: false,
    };
  });
  root.add(crossingsGroup);

  const crossingStates = { front: false, west: false, east: false };

  return {
    group: root,
    trainGroup,
    crossingsGroup,
    crossings,
    crossingStates,
    trackPts,
    mats,
    station,
    stX,
    stZ,
    cars,
    steamPuffs,
    rx: TRACK_RX,
    rz: TRACK_RZ,
    cx: TRACK_CENTER_X,
    cz: TRACK_CENTER_Z,
    groundSampler: null,
  };
}

export function snapTrainSystemToGround(trainSys, sampleY) {
  if (!trainSys || !sampleY) return;
  trainSys.groundSampler = sampleY;

  const trackMeshGroup = buildContinuousRailway(
    trainSys.trackPts,
    sampleY,
    trainSys.mats
  );
  trainSys.group.add(trackMeshGroup);

  const stY = sampleY(trainSys.stX, trainSys.stZ);
  trainSys.station.position.y = stY + 0.15;
  trainSys.station.updateMatrix();
  trainSys.station.matrixAutoUpdate = false;

  for (const cr of trainSys.crossings || []) {
    for (const g of cr.gates) {
      g.group.position.y = sampleY(g.x, g.z) - 0.02;
    }
  }
}

export function updateTrainSystem(trainSys, t, dt = 0.016) {
  if (!trainSys) return;
  const sampleY = trainSys.groundSampler;
  const speed = 0.105; // smooth scenic express speed around the grand ~660m valley loop
  const carAngularGap = 0.052; // keeps all 6 cars neatly coupled along every curve!

  for (let i = 0; i < trainSys.cars.length; i += 1) {
    const car = trainSys.cars[i];
    const a = t * speed - i * carAngularGap;
    const x = trainSys.cx + Math.cos(a) * trainSys.rx;
    const z = trainSys.cz + Math.sin(a) * trainSys.rz;
    const vx = -Math.sin(a) * trainSys.rx;
    const vz = Math.cos(a) * trainSys.rz;
    const gy = sampleY ? sampleY(x, z) : 0;

    // Sample slightly ahead/behind for smooth hill pitch
    const aAhead = a + 0.025;
    const xA = trainSys.cx + Math.cos(aAhead) * trainSys.rx;
    const zA = trainSys.cz + Math.sin(aAhead) * trainSys.rz;
    const gyA = sampleY ? sampleY(xA, zA) : gy;
    const segLen = Math.hypot(xA - x, zA - z) || 1;
    const pitch = -Math.atan2(gyA - gy, segLen);

    car.position.set(x, gy + 0.34, z);
    car.rotation.order = 'YXZ';
    car.rotation.y = Math.atan2(vx, vz);
    car.rotation.x = THREE.MathUtils.clamp(pitch, -0.25, 0.25);
  }

  // Animate rising steam puffs above the locomotive
  const engine = trainSys.cars[0];
  if (engine) {
    for (const sp of trainSys.steamPuffs) {
      const p = (t * 0.65 + sp.offset) % 1;
      const backDist = p * 2.2;
      const yaw = engine.rotation.y;
      sp.mesh.position.set(
        engine.position.x - Math.sin(yaw) * backDist,
        engine.position.y + 2.35 + p * 2.1,
        engine.position.z - Math.cos(yaw) * backDist
      );
      sp.mesh.scale.setScalar(0.6 + p * 2.1);
      sp.mat.opacity = Math.sin(p * Math.PI) * 0.52;
    }
  }

  // Update Railroad Crossing Flashing Red Lights & Lowering Barrier Gates!
  const flashA = Math.sin(t * 9.5) > 0;
  const lerpRate = 1 - Math.exp(-5.5 * dt);

  for (const cr of trainSys.crossings || []) {
    let trainNear = false;
    for (const c of trainSys.cars) {
      if (Math.hypot(c.position.x - cr.x, c.position.z - cr.z) < 28) {
        trainNear = true;
        break;
      }
    }
    cr.active = trainNear;
    trainSys.crossingStates[cr.id] = trainNear;

    const targetAngle = trainNear ? 0.04 : 1.38; // 0.04 = lowered horizontal, 1.38 = raised open
    for (const gate of cr.gates) {
      gate.curAngle += (targetAngle - gate.curAngle) * lerpRate;
      gate.armPivot.rotation.z = gate.curAngle;
      if (trainNear) {
        gate.lampLMat.color.set(flashA ? '#ff2020' : '#2b1216');
        gate.lampRMat.color.set(flashA ? '#2b1216' : '#ff2020');
      } else {
        gate.lampLMat.color.set('#221114');
        gate.lampRMat.color.set('#221114');
      }
    }
  }
}
