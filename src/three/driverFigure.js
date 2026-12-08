import * as THREE from 'three';

const SKINS = ['#f5d0b5', '#e0ac82', '#c68642', '#8d5524', '#f1c27d'];
const HAIRS = ['#0f172a', '#3b2417', '#1c1917', '#7c2d12', '#d97706'];
const shared = new Map();

function mat(hex, rough = 0.55, metal = 0.1, emissiveHex = null, emissiveIntensity = 0) {
  const key = `${hex}:${rough}:${metal}:${emissiveHex || ''}:${emissiveIntensity}`;
  if (!shared.has(key)) {
    const opts = { color: hex, roughness: rough, metalness: metal };
    if (emissiveHex) {
      opts.emissive = new THREE.Color(emissiveHex);
      opts.emissiveIntensity = emissiveIntensity;
    }
    shared.set(key, new THREE.MeshStandardMaterial(opts));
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
 * Builds a stylish low-poly person with optional racing helmet & glowing visor
 * (shared geometry & materials for 60fps performance).
 */
export function createPersonFigure({
  shirt = '#2563eb',
  pants = '#334155',
  skinIdx = 0,
  cap = null,
  helmet = null,
  visorColor = '#38bdf8',
} = {}) {
  const g = new THREE.Group();
  const skin = mat(SKINS[skinIdx % SKINS.length], 0.6);
  const hair = mat(HAIRS[(skinIdx * 2 + 1) % HAIRS.length], 0.55);
  const shirtM = mat(shirt, 0.42, 0.18);
  const pantsM = mat(pants, 0.55);
  const stripeM = mat(visorColor, 0.25, 0.35, visorColor, 0.7);

  const torso = new THREE.Mesh(box(0.46, 0.52, 0.28), shirtM);
  torso.position.y = 0.82;
  const chestTrim = new THREE.Mesh(box(0.08, 0.42, 0.295), stripeM);
  chestTrim.position.y = 0.82;

  const head = new THREE.Group();
  head.position.y = 1.28;

  if (helmet) {
    // Sleek full-face motorcycle racing helmet + glowing tinted visor!
    const shell = new THREE.Mesh(box(0.44, 0.42, 0.46), mat(helmet, 0.24, 0.45));
    const visor = new THREE.Mesh(
      box(0.38, 0.14, 0.06),
      mat(visorColor, 0.15, 0.6, visorColor, 0.9)
    );
    visor.position.set(0, 0.03, 0.22);
    const crest = new THREE.Mesh(box(0.1, 0.07, 0.42), stripeM);
    crest.position.set(0, 0.22, -0.02);
    head.add(shell, visor, crest);
  } else {
    const headBox = new THREE.Mesh(box(0.38, 0.38, 0.38), skin);
    const hairTop = new THREE.Mesh(box(0.41, 0.13, 0.41), hair);
    hairTop.position.set(0, 0.16, -0.01);
    const glasses = new THREE.Mesh(box(0.32, 0.09, 0.04), mat('#0f172a', 0.2, 0.6));
    glasses.position.set(0, 0.03, 0.195);
    head.add(headBox, hairTop, glasses);
    if (cap) {
      const brim = new THREE.Mesh(box(0.42, 0.05, 0.28), mat(cap, 0.45));
      brim.position.set(0, 0.2, 0.2);
      const crown = new THREE.Mesh(box(0.42, 0.14, 0.42), mat(cap, 0.45));
      crown.position.set(0, 0.21, 0);
      head.add(crown, brim);
    }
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

  g.add(torso, chestTrim, head, legL, legR, armL, armR);
  return { group: g, head, legL, legR, armL, armR, torso };
}

/**
 * Seats a stylish AI driver inside a car or a helmeted adventure rider on a Moto GS 1250.
 * Returns the driver group so it hides cleanly when the player mounts the vehicle.
 */
export function addVehicleDriver(vehicleMesh, kind, index = 0) {
  const jackets = ['#1e293b', '#1d4ed8', '#0f766e', '#b91c1c', '#6d28d9', '#0369a1'];
  const visors = ['#38bdf8', '#facc15', '#4ade80', '#fb7185', '#c084fc', '#22d3ee'];
  const shirt = jackets[index % jackets.length];
  const visorColor = visors[index % visors.length];

  if (kind === 'moto') {
    const p = createPersonFigure({
      shirt,
      pants: '#0f172a',
      skinIdx: index,
      helmet: '#f8fafc',
      visorColor,
    });
    p.group.scale.setScalar(0.68);
    p.group.position.set(0, 0.56, -0.26);
    p.legL.rotation.set(-0.95, 0, 0.24);
    p.legR.rotation.set(-0.95, 0, -0.24);
    p.armL.rotation.x = -1.22;
    p.armR.rotation.x = -1.22;
    p.group.rotation.x = 0.2;
    vehicleMesh.add(p.group);
    return p.group;
  }

  // Car driver seated cleanly inside the panoramic glass cabin
  const p = createPersonFigure({ shirt, pants: '#1e293b', skinIdx: index, visorColor });
  p.group.scale.setScalar(0.46);
  p.group.position.set(-0.2, 0.34, -0.06);
  p.legL.rotation.x = -1.35;
  p.legR.rotation.x = -1.35;
  p.armL.rotation.x = -1.15;
  p.armR.rotation.x = -1.15;
  vehicleMesh.add(p.group);
  return p.group;
}

/**
 * Adds a sleek Express Train conductor inside the front cab view + warm silhouetted passengers.
 */
export function addTrainCrew(carMesh, isEngine, len, w, index = 0) {
  const crew = [];
  if (isEngine) {
    const driver = createPersonFigure({
      shirt: '#0f172a',
      pants: '#1e293b',
      skinIdx: 1,
      cap: '#1d4ed8',
      visorColor: '#facc15',
    });
    driver.group.scale.setScalar(0.5);
    driver.group.position.set(0, 0.96, len / 2 - 0.16);
    carMesh.add(driver.group);
    crew.push({ person: driver });
    return crew;
  }

  // Subtle seated passenger silhouettes cleanly inset along the lit coach windows
  const outfits = ['#1e3a8a', '#0f766e', '#7c2d12', '#4c1d95'];
  [-len * 0.3, 0, len * 0.3].forEach((z, i) => {
    for (const side of [-1, 1]) {
      const p = new THREE.Group();
      const head = new THREE.Mesh(
        box(0.18, 0.18, 0.04),
        mat(SKINS[(index + i + (side > 0 ? 1 : 0)) % SKINS.length], 0.6)
      );
      const hair = new THREE.Mesh(box(0.2, 0.06, 0.05), mat(HAIRS[(index + i) % HAIRS.length], 0.55));
      hair.position.y = 0.11;
      const shoulders = new THREE.Mesh(
        box(0.28, 0.16, 0.04),
        mat(outfits[(i + index) % outfits.length], 0.5)
      );
      shoulders.position.y = -0.17;
      p.add(head, hair, shoulders);
      p.position.set(side * (w / 2 + 0.018), 1.24, z);
      p.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      carMesh.add(p);
    }
  });
  return crew;
}
