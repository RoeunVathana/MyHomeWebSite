import * as THREE from 'three';

const SKINS = ['#f5d0b5', '#e0ac82', '#c68642', '#8d5524', '#f1c27d'];
const HAIRS = ['#0f172a', '#3b2417', '#1c1917', '#7c2d12', '#facc15'];
const shared = new Map();

function mat(hex, rough = 0.6) {
  const key = `${hex}:${rough}`;
  if (!shared.has(key)) {
    shared.set(key, new THREE.MeshStandardMaterial({ color: hex, roughness: rough }));
  }
  return shared.get(key);
}

const boxGeos = new Map();
function box(w, h, d) {
  const key = `${w}:${h}:${d}`;
  if (!boxGeos.has(key)) boxGeos.set(key, new THREE.BoxGeometry(w, h, d));
  return boxGeos.get(key);
}

/**
 * Builds a lightweight low-poly person (shared geometry & materials, zero extra GPU cost).
 */
export function createPersonFigure({ shirt = '#2563eb', pants = '#334155', skinIdx = 0, cap = null } = {}) {
  const g = new THREE.Group();
  const skin = mat(SKINS[skinIdx % SKINS.length], 0.6);
  const hair = mat(HAIRS[(skinIdx * 2 + 1) % HAIRS.length], 0.55);
  const shirtM = mat(shirt, 0.5);
  const pantsM = mat(pants, 0.55);

  const torso = new THREE.Mesh(box(0.46, 0.52, 0.28), shirtM);
  torso.position.y = 0.82;
  const head = new THREE.Group();
  head.position.y = 1.28;
  const headBox = new THREE.Mesh(box(0.38, 0.38, 0.38), skin);
  const hairTop = new THREE.Mesh(box(0.41, 0.13, 0.41), hair);
  hairTop.position.set(0, 0.16, -0.01);
  const eyes = new THREE.Mesh(box(0.28, 0.05, 0.03), mat('#0f172a', 0.4));
  eyes.position.set(0, 0.03, 0.2);
  head.add(headBox, hairTop, eyes);
  if (cap) {
    const brim = new THREE.Mesh(box(0.42, 0.05, 0.3), mat(cap, 0.5));
    brim.position.set(0, 0.2, 0.2);
    const crown = new THREE.Mesh(box(0.42, 0.14, 0.42), mat(cap, 0.5));
    crown.position.set(0, 0.2, 0);
    head.add(crown, brim);
  }

  const makeLimb = (x, y, w, h, m) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(box(w, h, w), m);
    mesh.position.y = -h / 2;
    pivot.add(mesh);
    return pivot;
  };
  const legL = makeLimb(-0.12, 0.54, 0.17, 0.5, pantsM);
  const legR = makeLimb(0.12, 0.54, 0.17, 0.5, pantsM);
  const armL = makeLimb(-0.31, 1.02, 0.14, 0.44, shirtM);
  const armR = makeLimb(0.31, 1.02, 0.14, 0.44, shirtM);

  g.add(torso, head, legL, legR, armL, armR);
  return { group: g, head, legL, legR, armL, armR, torso };
}

/**
 * Seats an AI person inside a car, on a motorcycle, or in the train cab.
 * Returns the driver group so it can be hidden when the player takes over.
 */
export function addVehicleDriver(vehicleMesh, kind, index = 0) {
  const shirts = ['#ef4444', '#2563eb', '#16a34a', '#f59e0b', '#a855f7', '#0ea5e9'];
  const shirt = shirts[index % shirts.length];

  if (kind === 'moto') {
    const p = createPersonFigure({ shirt, pants: '#1e293b', skinIdx: index, cap: '#111827' });
    p.group.scale.setScalar(0.64);
    p.group.position.set(0, 0.54, -0.26);
    p.group.rotation.x = 0;
    p.torso.rotation.x = 0.0;
    p.group.children.forEach((c) => {
      if (c === p.legL || c === p.legR) c.rotation.x = -1.0;
      if (c === p.armL || c === p.armR) c.rotation.x = -1.2;
    });
    p.group.rotation.x = 0.22;
    vehicleMesh.add(p.group);
    return p.group;
  }

  // car driver, seated behind the steering wheel (hidden from the road, visible through the glass)
  const p = createPersonFigure({ shirt, pants: '#334155', skinIdx: index });
  p.group.scale.setScalar(0.44);
  p.group.position.set(-0.22, 0.28, 0.12);
  p.legL.rotation.x = -1.35;
  p.legR.rotation.x = -1.35;
  p.armL.rotation.x = -1.15;
  p.armR.rotation.x = -1.15;
  vehicleMesh.add(p.group);
  return p.group;
}

/**
 * Adds a train driver standing on the locomotive's roof deck + passengers in coach windows.
 */
export function addTrainCrew(carMesh, isEngine, len, w, index = 0) {
  const crew = [];
  if (isEngine) {
    const driver = createPersonFigure({ shirt: '#1d4ed8', pants: '#0f172a', skinIdx: 1, cap: '#0f172a' });
    driver.group.scale.setScalar(0.62);
    driver.group.position.set(0, 2.12, len * 0.18);
    driver.armR.rotation.z = -2.6; // waving to passengers
    carMesh.add(driver.group);
    crew.push({ person: driver, wave: true });
    return crew;
  }

  // Passengers peeking from the lit windows on both sides
  const skin = [mat(SKINS[(index) % 5], 0.6), mat(SKINS[(index + 2) % 5], 0.6), mat(SKINS[(index + 4) % 5], 0.6)];
  const hair = mat(HAIRS[index % 5], 0.55);
  [-len * 0.3, 0, len * 0.3].forEach((z, i) => {
    for (const side of [-1, 1]) {
      const p = new THREE.Group();
      const head = new THREE.Mesh(box(0.2, 0.2, 0.06), skin[(i + (side > 0 ? 1 : 0)) % 3]);
      const top = new THREE.Mesh(box(0.22, 0.07, 0.07), hair);
      top.position.y = 0.12;
      const body = new THREE.Mesh(box(0.3, 0.2, 0.05), mat(['#ef4444', '#0ea5e9', '#22c55e', '#f59e0b'][(i + index) % 4], 0.5));
      body.position.y = -0.2;
      p.add(head, top, body);
      p.position.set(side * (w / 2 + 0.035), 1.28, z);
      p.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      carMesh.add(p);
    }
  });
  return crew;
}
