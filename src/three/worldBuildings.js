import * as THREE from 'three';
import { isNearRoadOrZoo } from './countryRoads';

function createVillagePerson(shirtHex, accentHex, mats) {
  const root = new THREE.Group();

  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtHex,
    roughness: 0.45,
    metalness: 0.15,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.0,
  });

  // Legs
  const legL = new THREE.Group();
  legL.position.set(-0.1, 0.48, 0);
  const legLMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.44, 0.15),
    mats.pants
  );
  legLMesh.position.y = -0.22;
  legL.add(legLMesh);

  const legR = new THREE.Group();
  legR.position.set(0.1, 0.48, 0);
  legR.add(legLMesh.clone());

  // Torso
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.48, 0.24),
    shirtMat
  );
  torso.position.y = 0.74;

  // Arms
  const armL = new THREE.Group();
  armL.position.set(-0.27, 0.92, 0);
  const armLMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.4, 0.13),
    shirtMat
  );
  armLMesh.position.y = -0.18;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(0.27, 0.92, 0);
  armR.add(armLMesh.clone());

  // Head + Hair + Friendly Eyes (cleaner & cuter than bulky visor bar)
  const head = new THREE.Group();
  head.position.set(0, 1.16, 0);
  const headMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.31, 0.31, 0.31),
    mats.skin
  );
  const hair = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.12, 0.34),
    mats.hair
  );
  hair.position.set(0, 0.13, -0.01);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.03), mats.hair);
  eyeL.position.set(-0.075, 0.01, 0.155);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.075;
  const collar = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.06, 0.25),
    accentMat
  );
  collar.position.set(0, -0.17, 0);
  head.add(headMesh, hair, eyeL, eyeR, collar);

  root.add(legL, legR, torso, armL, armR, head);
  return { root, legL, legR, armL, armR, head };
}

function createShotgunPickupMesh(glowMat, darkMat) {
  const g = new THREE.Group();
  const barrel = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.1, 0.1),
    darkMat
  );
  const stock = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.14, 0.12),
    glowMat
  );
  stock.position.set(-0.38, -0.04, 0);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.025, 8, 24),
    glowMat
  );
  ring.rotation.x = Math.PI / 2;
  g.add(barrel, stock, ring);
  return g;
}

// Procedural realistic illuminated architectural glass window texture (warm interior + curtains + mullions)
function createLuxuryWindowTexture(warm = true) {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm chandelier ceiling-to-floor interior gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (warm) {
    grad.addColorStop(0, '#fff7d6');
    grad.addColorStop(0.28, '#fde68a');
    grad.addColorStop(0.68, '#d99a4a');
    grad.addColorStop(1, '#573b26');
  } else {
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(0.32, '#93c5fd');
    grad.addColorStop(0.7, '#3b6ea5');
    grad.addColorStop(1, '#1e293b');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural ceiling light glow & soft side curtains/drapes
  const lamp = ctx.createRadialGradient(w * 0.5, h * 0.22, 4, w * 0.5, h * 0.22, 92);
  lamp.addColorStop(0, 'rgba(255, 255, 245, 0.72)');
  lamp.addColorStop(1, 'rgba(255, 255, 245, 0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(25, 32, 48, 0.28)';
  ctx.fillRect(0, 0, 28, h);
  ctx.fillRect(w - 28, 0, 28, h);

  // Subtle diagonal glass reflection sheen
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  sheen.addColorStop(0.38, 'rgba(255, 255, 255, 0.04)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.16)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Crisp dark bronze architectural window frame & mullions
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h * 0.52);
  ctx.lineTo(w, h * 0.52);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createHotelSignTexture(title, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');

  // Sleek dark glass sign backing with subtle gradient
  const bg = ctx.createLinearGradient(0, 0, 512, 144);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.5, '#1e293b');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 144);

  // Glowing neon border frame
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 7;
  ctx.strokeRect(8, 8, 496, 128);

  // Crisp 5-star gold emblem
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★  ★  ★  ★  ★', 256, 46);

  // Luxury hotel title
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(title, 256, 104);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Adds a sleek hollow 4-bar neon perimeter trim (never a solid flat plate).
 */
function createNeonPerimeter(w, d, y, thickness, mat) {
  const g = new THREE.Group();
  g.position.y = y;
  const front = new THREE.Mesh(
    new THREE.BoxGeometry(w, thickness, thickness),
    mat
  );
  front.position.z = d / 2;
  const back = front.clone();
  back.position.z = -d / 2;
  const left = new THREE.Mesh(
    new THREE.BoxGeometry(thickness, thickness, d),
    mat
  );
  left.position.x = -w / 2;
  const right = left.clone();
  right.position.x = w / 2;
  g.add(front, back, left, right);
  return g;
}

function createHotel(x, z, rotY, floors, accentHex, title, mats, pickups, animated, idx) {
  const g = new THREE.Group();
  g.position.set(x, 0.45, z);
  g.rotation.y = rotY;

  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.22,
    transparent: true,
    opacity: 0.48,
    roughness: 0.12,
    metalness: 0.35,
  });
  const signMat = new THREE.MeshStandardMaterial({
    map: createHotelSignTexture(title, accentHex),
    emissiveMap: null,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.22,
    roughness: 0.25,
    metalness: 0.15,
  });
  signMat.emissiveMap = signMat.map;

  const w = 5.0;
  const d = 4.1;
  const towerW = 4.35;
  const towerD = 3.55;
  const floorH = 1.48;
  const totalH = floors * floorH;

  // Deep terrain-safe luxury marble/granite foundation plinth + grand welcome steps
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.75, 2.4, d + 0.75),
    mats.hotelBase
  );
  base.position.y = -0.95;
  const welcomeCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.06, 1.65),
    accentMat
  );
  welcomeCarpet.position.set(0, 0.28, d / 2 + 0.48);
  g.add(base, welcomeCarpet);

  // Tier 1: Wide Double-Height Marble & Glass Grand Podium Lobby (hollow walk-in)
  const wallH = 2.05;
  const wallT = 0.24;
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(w, wallH, wallT),
    mats.hotelWall
  );
  backWall.position.set(0, 0.25 + wallH / 2, -d / 2 + wallT / 2);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallT, wallH, d),
    mats.hotelWall
  );
  leftWall.position.set(-w / 2 + wallT / 2, 0.25 + wallH / 2, 0);
  const rightWall = leftWall.clone();
  rightWall.position.x = w / 2 - wallT / 2;

  const frontL = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, wallH, wallT),
    mats.hotelWall
  );
  frontL.position.set(-w / 2 + 0.62, 0.25 + wallH / 2, d / 2 - wallT / 2);
  const frontR = frontL.clone();
  frontR.position.x = w / 2 - 0.62;

  // Podium top terrace cornice (creates rich architectural setback step!)
  const podiumRoof = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.34, 0.18, d + 0.34),
    mats.hotelTrim
  );
  podiumRoof.position.y = 0.25 + wallH + 0.06;
  const podiumTrim = createNeonPerimeter(
    w + 0.36,
    d + 0.36,
    0.25 + wallH + 0.16,
    0.055,
    accentMat
  );

  // Lobby side panoramic windows (textured interior glass)
  const lobbyWinL = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 1.32, 0.08),
    mats.warmWindow
  );
  lobbyWinL.position.set(-w / 2 + 0.62, 1.28, d / 2 + 0.02);
  const lobbyWinR = lobbyWinL.clone();
  lobbyWinR.position.x = w / 2 - 0.62;

  // Animated automatic sliding glass lobby doors (glide smoothly open & closed!)
  const slideDoorL = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 1.78, 0.06),
    glassMat
  );
  slideDoorL.position.set(-0.5, 1.15, d / 2 - 0.06);
  const slideDoorR = slideDoorL.clone();
  slideDoorR.position.x = 0.5;
  animated.push({
    kind: 'slideDoors',
    doorL: slideDoorL,
    doorR: slideDoorR,
    phase: idx * 1.45,
  });

  // Warm gold lobby interior backdrop glow
  const lobbyBackGlow = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 1.25, 0.06),
    mats.warmWindow
  );
  lobbyBackGlow.position.set(0, 1.25, -d / 2 + 0.28);

  g.add(
    backWall,
    leftWall,
    rightWall,
    frontL,
    frontR,
    podiumRoof,
    podiumTrim,
    lobbyWinL,
    lobbyWinR,
    slideDoorL,
    slideDoorR,
    lobbyBackGlow
  );

  // Tier 2: Sleek Stepped-Back Modern Glass & Pearl Resort Tower
  const upperH = totalH - wallH;
  if (upperH > 0.2) {
    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(towerW, upperH, towerD),
      mats.hotelWall
    );
    upper.position.y = 0.25 + wallH + upperH / 2;
    g.add(upper);

    // Sleek vertical architectural facade fins on front & back
    for (const fx of [-towerW * 0.34, 0, towerW * 0.34]) {
      const finF = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, upperH + 0.12, 0.16),
        mats.gold
      );
      finF.position.set(fx, 0.25 + wallH + upperH / 2, towerD / 2 + 0.06);
      g.add(finF);
    }
  }

  // Architectural floor slabs, recessed glass balconies, realistic textured suite windows
  for (let f = 1; f < floors; f += 1) {
    const floorY = 0.25 + f * floorH;
    const wy = floorY + floorH * 0.54;

    // Sleek projecting white-marble floor ledge wrap
    const ledge = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 0.38, 0.13, towerD + 0.38),
      mats.hotelTrim
    );
    ledge.position.y = floorY;
    g.add(ledge);

    // Front & Back panoramic suite windows + real projecting glass balconies
    for (let col = -1; col <= 1; col += 1) {
      const wx = col * 1.28;
      const winMat = (f + col + idx) % 4 === 0 ? mats.coolWindow : mats.warmWindow;
      const winF = new THREE.Mesh(
        new THREE.BoxGeometry(0.98, 0.84, 0.08),
        winMat
      );
      winF.position.set(wx, wy, towerD / 2 + 0.02);

      // Front luxury balcony deck & translucent glass railing + brushed gold rail
      const balDeck = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.09, 0.48),
        mats.hotelWall
      );
      balDeck.position.set(wx, floorY + 0.08, towerD / 2 + 0.25);
      const balGlass = new THREE.Mesh(
        new THREE.BoxGeometry(1.08, 0.34, 0.04),
        glassMat
      );
      balGlass.position.set(wx, floorY + 0.29, towerD / 2 + 0.47);
      const balRail = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.04, 0.05),
        mats.gold
      );
      balRail.position.set(wx, floorY + 0.47, towerD / 2 + 0.47);

      const winB = winF.clone();
      winB.position.z = -towerD / 2 - 0.02;
      const balDeckB = balDeck.clone();
      balDeckB.position.z = -towerD / 2 - 0.25;
      const balGlassB = balGlass.clone();
      balGlassB.position.z = -towerD / 2 - 0.47;

      g.add(winF, balDeck, balGlass, balRail, winB, balDeckB, balGlassB);
    }

    // Left & Right side panoramic windows
    for (let s = -1; s <= 1; s += 2) {
      const winL = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.8, 1.04),
        mats.warmWindow
      );
      winL.position.set(-towerW / 2 - 0.02, wy, s * 0.86);
      const winR = winL.clone();
      winR.position.x = towerW / 2 + 0.02;
      g.add(winL, winR);
    }
  }

  // Brushed gold + glowing vertical corner pilasters on the upper tower
  [
    [-towerW / 2 - 0.04, towerD / 2 + 0.04],
    [towerW / 2 + 0.04, towerD / 2 + 0.04],
    [-towerW / 2 - 0.04, -towerD / 2 - 0.04],
    [towerW / 2 + 0.04, -towerD / 2 - 0.04],
  ].forEach(([cx, cz]) => {
    const colMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, upperH, 0.16),
      mats.hotelTrim
    );
    colMesh.position.set(cx, 0.25 + wallH + upperH / 2, cz);
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, upperH, 0.065),
      accentMat
    );
    strip.position.set(cx * 1.02, 0.25 + wallH + upperH / 2, cz * 1.02);
    g.add(colMesh, strip);
  });

  // Grand VIP entrance canopy with gold pillars + glowing 5-star hotel marquee sign
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.16, 1.25),
    mats.hotelTrim
  );
  canopy.position.set(0, 2.24, d / 2 + 0.58);
  const canopyTrim = new THREE.Mesh(
    new THREE.BoxGeometry(3.26, 0.06, 0.07),
    accentMat
  );
  canopyTrim.position.set(0, 2.24, d / 2 + 1.22);
  for (const sx of [-1.34, 1.34]) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 1.98, 10),
      mats.gold
    );
    pillar.position.set(sx, 1.25, d / 2 + 1.04);
    g.add(pillar);
  }
  const marqueeSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.72, 0.12),
    signMat
  );
  marqueeSign.position.set(0, 2.72, d / 2 + 0.94);

  // Tier 3: Rooftop Sky-Lounge: cantilevered overhang deck, infinity sky-pool, VIP glass penthouse & holo crown!
  const roofY = 0.25 + totalH;
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(towerW + 0.58, 0.22, towerD + 0.58),
    mats.hotelTrim
  );
  roofCap.position.y = roofY + 0.11;
  const roofNeonFrame = createNeonPerimeter(
    towerW + 0.62,
    towerD + 0.62,
    roofY + 0.25,
    0.075,
    accentMat
  );

  // Shimmering rooftop infinity sky-pool on front terrace
  const skyPool = new THREE.Mesh(
    new THREE.BoxGeometry(towerW * 0.78, 0.08, 0.86),
    mats.skyPool
  );
  skyPool.position.set(0, roofY + 0.25, towerD * 0.29);

  // Glass rooftop VIP Penthouse with sleek cantilevered overhang roof
  const penthouse = new THREE.Mesh(
    new THREE.BoxGeometry(towerW * 0.62, 0.96, towerD * 0.48),
    mats.hotelWall
  );
  penthouse.position.set(0, roofY + 0.7, -towerD * 0.12);
  const penthouseGlass = new THREE.Mesh(
    new THREE.BoxGeometry(towerW * 0.65, 0.58, towerD * 0.51),
    mats.warmWindow
  );
  penthouseGlass.position.set(0, roofY + 0.68, -towerD * 0.12);
  const penthouseCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(towerW * 0.76, 0.12, towerD * 0.62),
    mats.hotelTrim
  );
  penthouseCanopy.position.set(0, roofY + 1.22, -towerD * 0.12);
  const penthouseFrame = createNeonPerimeter(
    towerW * 0.78,
    towerD * 0.64,
    roofY + 1.29,
    0.06,
    accentMat
  );
  // Rooftop branded sky-sign
  const roofSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.74, 0.12),
    signMat
  );
  roofSign.position.set(0, roofY + 1.66, -towerD * 0.12 + towerD * 0.28);

  // ANIMATED Rooftop Floating Luxury Crystal Crown + Dual Counter-Rotating Holo Rings!
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, roofY + 2.68, -towerD * 0.12);
  const crownGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    accentMat
  );
  crownGem.scale.set(0.9, 1.35, 0.9);
  const crownRingA = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.04, 10, 32),
    accentMat
  );
  crownRingA.rotation.x = Math.PI * 0.36;
  const crownRingB = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.03, 10, 32),
    mats.gold
  );
  crownRingB.rotation.x = -Math.PI * 0.28;
  crownGroup.add(crownGem, crownRingA, crownRingB);
  animated.push({
    kind: 'hotelCrown',
    group: crownGroup,
    gem: crownGem,
    ringA: crownRingA,
    ringB: crownRingB,
    accentMat,
    baseY: roofY + 2.68,
    phase: idx * 1.15,
  });

  // ANIMATED Hovering Sky-Shuttle / Bellhop Drone orbiting the hotel penthouse
  const drone = new THREE.Group();
  const droneBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    mats.hotelWall
  );
  droneBody.scale.set(1.25, 0.68, 1.25);
  const droneHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.035, 8, 20),
    accentMat
  );
  droneHalo.rotation.x = Math.PI / 2;
  drone.add(droneBody, droneHalo);
  g.add(drone);
  animated.push({
    kind: 'hotelDrone',
    obj: drone,
    radiusX: towerW * 0.72,
    radiusZ: towerD * 0.72,
    baseY: roofY + 1.65,
    speed: 0.55 + (idx % 3) * 0.12,
    phase: idx * 2.1,
  });

  g.add(
    canopy,
    canopyTrim,
    marqueeSign,
    roofCap,
    roofNeonFrame,
    skyPool,
    penthouse,
    penthouseGlass,
    penthouseCanopy,
    penthouseFrame,
    roofSign,
    crownGroup
  );

  // Collectible 3D Shotgun pickup inside lobby (also animated!)
  const pickupMesh = createShotgunPickupMesh(accentMat, mats.slate);
  pickupMesh.position.set(0, 0.95, 0);
  g.add(pickupMesh);
  pickups.push({
    mesh: pickupMesh,
    worldX: x,
    worldZ: z,
    baseY: 0.95,
    type: 'shotgun',
    collected: false,
    respawnTimer: 0,
  });

  return g;
}

function createCozyHome(x, z, rotY, wallHex, roofHex, accentHex, mats, pickups, animated, idx) {
  const g = new THREE.Group();
  g.position.set(x, 0.35, z);
  g.rotation.y = rotY;

  const wallMat = new THREE.MeshStandardMaterial({
    color: wallHex,
    roughness: 0.6,
    metalness: 0.06,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: roofHex,
    roughness: 0.48,
    metalness: 0.18,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });

  // Deep terrain-safe warm stone foundation plinth
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 2.0, 3.65),
    mats.hotelBase
  );
  base.position.y = -0.8;

  // Hollow walk-in bright modern designer villa walls
  const wallH = 2.05;
  const wallT = 0.22;
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, wallH, wallT),
    wallMat
  );
  backWall.position.set(0, 1.22, -1.45);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallT, wallH, 3.1),
    wallMat
  );
  leftWall.position.set(-1.64, 1.22, 0);
  const rightWall = leftWall.clone();
  rightWall.position.x = 1.64;

  const frontL = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, wallH, wallT),
    wallMat
  );
  frontL.position.set(-1.24, 1.22, 1.45);
  const frontR = frontL.clone();
  frontR.position.x = 1.24;

  // Warm cedar wood architectural siding bands along lower facade (keeping doorway cutout open)
  const woodBack = new THREE.Mesh(new THREE.BoxGeometry(3.58, 0.48, 0.26), mats.wood);
  woodBack.position.set(0, 0.44, -1.45);
  const woodLeft = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 3.16), mats.wood);
  woodLeft.position.set(-1.64, 0.44, 0);
  const woodRight = woodLeft.clone();
  woodRight.position.x = 1.64;
  const woodFrontL = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.48, 0.26), mats.wood);
  woodFrontL.position.set(-1.24, 0.44, 1.45);
  const woodFrontR = woodFrontL.clone();
  woodFrontR.position.x = 1.24;

  // Pretty divided-pane glowing windows + flower boxes on front & sides
  const makePrettyWindow = (wx, wy, wz, rotYWin, winW) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = rotYWin;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.14, 0.72, 0.08),
      mats.hotelTrim
    );
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(winW, 0.58, 0.1),
      mats.warmWindow
    );
    const barV = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.62, 0.12),
      mats.hotelTrim
    );
    const barH = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.04, 0.05, 0.12),
      mats.hotelTrim
    );
    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.22, 0.1, 0.22),
      mats.wood
    );
    sill.position.set(0, -0.38, 0.07);
    const flowerStrip = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.06, 0.12, 0.14),
      mats.flowerBox
    );
    flowerStrip.position.set(0, -0.29, 0.1);
    wg.add(frame, glass, barV, barH, sill, flowerStrip);
    return wg;
  };

  const frontWinL = makePrettyWindow(-1.24, 1.32, 1.56, 0, 0.54);
  const frontWinR = makePrettyWindow(1.24, 1.32, 1.56, 0, 0.54);
  const sideWinL = makePrettyWindow(-1.75, 1.32, 0, -Math.PI / 2, 1.05);
  const sideWinR = makePrettyWindow(1.75, 1.32, 0, Math.PI / 2, 1.05);
  const backWin = makePrettyWindow(0, 1.32, -1.56, Math.PI, 1.15);

  // Sleek Modern Two-Story Designer Villa Architecture (cantilevered overhang roofs + upstairs glass balcony!)
  const midSlab = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 0.18, 3.65),
    mats.hotelTrim
  );
  midSlab.position.y = 2.24;
  const roofTrim = createNeonPerimeter(4.14, 3.69, 2.24, 0.055, accentMat);

  // Offset 2nd-story luxury master suite (leaving an open-air glass sky-terrace on the right!)
  const upperSuite = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 1.48, 2.65),
    wallMat
  );
  upperSuite.position.set(-0.56, 3.04, -0.18);
  const upperWinF = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.94, 0.08),
    mats.warmWindow
  );
  upperWinF.position.set(-0.56, 3.08, 1.16);
  const upperWinSide = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.94, 1.6),
    mats.warmWindow
  );
  upperWinSide.position.set(-1.75, 3.08, -0.18);

  // Cantilevered modern architectural flat/sloped roof with warm cedar soffit underside
  const upperRoofSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(3.05, 0.09, 3.35),
    mats.wood
  );
  upperRoofSoffit.position.set(-0.48, 3.82, -0.12);
  const upperRoofCap = new THREE.Mesh(
    new THREE.BoxGeometry(3.15, 0.16, 3.45),
    roofMat
  );
  upperRoofCap.position.set(-0.48, 3.94, -0.12);
  const upperRoofTrim = createNeonPerimeter(3.18, 3.48, 4.03, 0.05, accentMat);
  upperRoofTrim.position.x = -0.48;
  upperRoofTrim.position.z = -0.12;

  // Upstairs open-air glass terrace railing on the right side
  const glassBalMat = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.45,
    roughness: 0.12,
    metalness: 0.35,
  });
  const terraceGlassF = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 0.42, 0.05),
    glassBalMat
  );
  terraceGlassF.position.set(1.22, 2.54, 1.58);
  const terraceGlassR = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.42, 2.95),
    glassBalMat
  );
  terraceGlassR.position.set(1.86, 2.54, 0.12);

  // Cozy stone chimney + ANIMATED rising smoke puffs!
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.92, 0.42),
    mats.hotelBase
  );
  chimney.position.set(-1.15, 4.18, -0.82);
  const chimneyCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.1, 0.52),
    mats.wood
  );
  chimneyCap.position.set(-1.15, 4.66, -0.82);

  const smokePuffs = [];
  for (let p = 0; p < 3; p += 1) {
    const puffMat = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: new THREE.Color('#e2e8f0'),
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.65,
      roughness: 1,
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), puffMat);
    puff.position.set(-1.15, 4.78, -0.82);
    g.add(puff);
    smokePuffs.push({ mesh: puff, mat: puffMat, offset: p / 3 });
  }
  animated.push({
    kind: 'chimneySmoke',
    puffs: smokePuffs,
    baseX: -1.15,
    baseY: 4.76,
    baseZ: -0.82,
    phase: idx * 1.3,
  });

  // Mini glowing private patio plunge pool on the villa's right terrace!
  const plungeRim = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.24, 2.1),
    mats.hotelBase
  );
  plungeRim.position.set(2.38, 0.22, 0.15);
  const plungeWater = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.1, 1.86),
    mats.skyPool
  );
  plungeWater.position.set(2.38, 0.32, 0.15);

  // Covered front timber veranda porch + ANIMATED swaying glowing porch lantern!
  const porchDeck = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 0.18, 0.98),
    mats.wood
  );
  porchDeck.position.set(0, 0.24, 1.92);
  const porchRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.12, 1.08),
    mats.hotelTrim
  );
  porchRoof.position.set(0, 2.08, 1.98);
  for (const sx of [-0.98, 0.98]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.07, 1.8, 8),
      mats.wood
    );
    post.position.set(sx, 1.18, 2.38);
    g.add(post);
  }

  // Gently swaying warm porch lantern
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(0, 2.02, 2.3);
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6),
    mats.hotelTrim
  );
  chain.position.y = -0.11;
  const lanternBulb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.13, 1),
    mats.lanternGlow
  );
  lanternBulb.position.y = -0.26;
  lanternPivot.add(chain, lanternBulb);
  animated.push({
    kind: 'swayLantern',
    pivot: lanternPivot,
    phase: idx * 1.7,
  });

  // Pretty ANIMATED floating welcome star crest above terrace
  const crest = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.2, 0),
    accentMat
  );
  crest.position.set(1.18, 3.12, 0.55);
  animated.push({
    kind: 'homeCrest',
    obj: crest,
    baseY: 3.12,
    phase: idx * 1.4,
  });

  // Charming ANIMATED spinning garden pinwheel/windmill right beside the home!
  const millGroup = new THREE.Group();
  millGroup.position.set(-2.35, 0.25, 1.65);
  const millPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.055, 1.45, 8),
    mats.wood
  );
  millPole.position.y = 0.72;
  const millRotor = new THREE.Group();
  millRotor.position.set(0, 1.42, 0.08);
  for (let b = 0; b < 4; b += 1) {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.48, 0.025),
      b % 2 === 0 ? accentMat : mats.gold
    );
    const a = (b / 4) * Math.PI * 2;
    blade.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0);
    blade.rotation.z = a + Math.PI / 2;
    millRotor.add(blade);
  }
  millGroup.add(millPole, millRotor);
  animated.push({
    kind: 'windmill',
    rotor: millRotor,
    speed: 1.85 + (idx % 3) * 0.35,
    phase: idx * 0.9,
  });

  g.add(
    base,
    backWall,
    leftWall,
    rightWall,
    frontL,
    frontR,
    woodBack,
    woodLeft,
    woodRight,
    woodFrontL,
    woodFrontR,
    frontWinL,
    frontWinR,
    sideWinL,
    sideWinR,
    backWin,
    midSlab,
    roofTrim,
    upperSuite,
    upperWinF,
    upperWinSide,
    upperRoofSoffit,
    upperRoofCap,
    upperRoofTrim,
    terraceGlassF,
    terraceGlassR,
    chimney,
    chimneyCap,
    plungeRim,
    plungeWater,
    porchDeck,
    porchRoof,
    lanternPivot,
    crest,
    millGroup
  );

  // Collectible 3D Shotgun pickup inside home
  const pickupMesh = createShotgunPickupMesh(accentMat, mats.slate);
  pickupMesh.position.set(0, 0.9, 0);
  g.add(pickupMesh);
  pickups.push({
    mesh: pickupMesh,
    worldX: x,
    worldZ: z,
    baseY: 0.9,
    type: 'shotgun',
    collected: false,
    respawnTimer: 0,
  });

  return g;
}

/**
 * Populates the surrounding 3D world with sleek Cyber Hotels, warm Cozy Homes,
 * an infinite seamless ground plane, and far distant horizon hills.
 */
export function createWorldBuildings(terrainTextures) {
  const root = new THREE.Group();
  root.name = 'WorldHotelsAndHomes';
  const pickups = [];
  const people = [];
  const animated = [];
  const snappable = [];
  const ponds = [];

  const warmWinTex = createLuxuryWindowTexture(true);
  const coolWinTex = createLuxuryWindowTexture(false);

  const mats = {
    hotelWall: new THREE.MeshStandardMaterial({
      color: '#eaf1fb',
      emissive: new THREE.Color('#1e3a5f'),
      emissiveIntensity: 0.055,
      roughness: 0.38,
      metalness: 0.12,
    }),
    hotelTrim: new THREE.MeshStandardMaterial({
      color: '#20324f',
      roughness: 0.42,
      metalness: 0.48,
    }),
    hotelBase: new THREE.MeshStandardMaterial({
      color: '#53657d',
      roughness: 0.58,
      metalness: 0.18,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: new THREE.Color('#ca8a04'),
      emissiveIntensity: 0.34,
      roughness: 0.25,
      metalness: 0.72,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: '#a66a3e',
      roughness: 0.72,
      metalness: 0.05,
    }),
    skyPool: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: new THREE.Color('#0ea5e9'),
      emissiveIntensity: 0.85,
      roughness: 0.12,
      metalness: 0.45,
    }),
    flowerBox: new THREE.MeshStandardMaterial({
      color: '#fb7185',
      emissive: new THREE.Color('#f43f5e'),
      emissiveIntensity: 0.22,
      roughness: 0.65,
    }),
    lanternGlow: new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: new THREE.Color('#fbbf24'),
      emissiveIntensity: 1.55,
      roughness: 0.15,
    }),
    slate: new THREE.MeshStandardMaterial({
      color: '#34496b',
      roughness: 0.45,
      metalness: 0.32,
    }),
    warmWindow: new THREE.MeshStandardMaterial({
      map: warmWinTex,
      emissiveMap: warmWinTex,
      emissive: new THREE.Color('#fde68a'),
      emissiveIntensity: 0.82,
      roughness: 0.16,
      metalness: 0.22,
    }),
    coolWindow: new THREE.MeshStandardMaterial({
      map: coolWinTex,
      emissiveMap: coolWinTex,
      emissive: new THREE.Color('#93c5fd'),
      emissiveIntensity: 0.72,
      roughness: 0.16,
      metalness: 0.25,
    }),
    skin: new THREE.MeshStandardMaterial({ color: '#f3cfb6', roughness: 0.6 }),
    hair: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.55 }),
    pants: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 }),
  };

  const shirtPalette = ['#38bdf8', '#a3e635', '#f43f5e', '#a855f7', '#fbbf24', '#2dd4bf'];

  const spawnBuildingPeople = (bx, bz, rotY, frontOffset, count, accentHex) => {
    for (let i = 0; i < count; i += 1) {
      const sideShift = count === 1 ? 0 : (i === 0 ? -1.05 : 1.05);
      const localX = sideShift;
      const localZ = frontOffset;
      const wx = bx + localX * Math.cos(rotY) + localZ * Math.sin(rotY);
      const wz = bz - localX * Math.sin(rotY) + localZ * Math.cos(rotY);
      const shirt = shirtPalette[people.length % shirtPalette.length];
      const person = createVillagePerson(shirt, accentHex, mats);
      person.root.position.set(wx, 0.45, wz);
      person.root.rotation.y = rotY;
      root.add(person.root);
      people.push({
        ...person,
        baseX: wx,
        baseY: 0.45,
        baseZ: wz,
        baseRotY: rotY,
        phase: people.length * 1.35,
        strollAxisX: Math.cos(rotY),
        strollAxisZ: -Math.sin(rotY),
        strollAmp: count === 1 ? 0.65 : 0.45,
      });
    }
  };

  const stoneYardMat = new THREE.MeshStandardMaterial({
    map: terrainTextures?.paverMap || null,
    bumpMap: terrainTextures?.paverBump || null,
    bumpScale: 0.1,
    color: '#cbd5e1',
    roughness: 0.75,
    metalness: 0.1,
  });
  const shrubMat = new THREE.MeshStandardMaterial({
    color: '#346e36',
    roughness: 0.82,
    metalness: 0.02,
  });
  const shrubLightMat = new THREE.MeshStandardMaterial({
    color: '#4c8c42',
    roughness: 0.78,
    metalness: 0.02,
  });
  const flowerMatPalette = [
    new THREE.MeshStandardMaterial({ color: '#fde047', roughness: 0.6 }),
    new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.6 }),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }),
  ];

  // Clean landscaped stone courtyard apron + garden shrubs & flowers at each hotel/home
  const addLandscapedYard = (bx, bz, rotY, yardW, yardFrontZ, idx) => {
    const yg = new THREE.Group();
    yg.position.set(bx, 0, bz);
    yg.rotation.y = rotY;

    // Deep-skirt textured stone patio apron so it sits cleanly on terrain with zero gap
    const patioGeom = new THREE.BoxGeometry(yardW, 0.72, 2.35);
    const patio = new THREE.Mesh(patioGeom, stoneYardMat);
    patio.position.set(0, -0.02, yardFrontZ);
    yg.add(patio);

    // Subtle stepping stones extending out onto the lawn
    for (let s = 0; s < 3; s += 1) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(1.15 - s * 0.12, 0.24, 0.56),
        stoneYardMat
      );
      step.position.set(
        (s % 2 === 0 ? -0.08 : 0.08),
        0.04,
        yardFrontZ + 1.55 + s * 0.85
      );
      yg.add(step);
    }

    // Lush natural garden bushes & blossoms flanking the entrance
    const fMat = flowerMatPalette[idx % flowerMatPalette.length];
    for (const side of [-1, 1]) {
      const bxOff = side * (yardW * 0.5 + 0.35);
      const bushMain = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.48, 1),
        shrubMat
      );
      bushMain.scale.set(1.15, 0.78, 1.05);
      bushMain.position.set(bxOff, 0.34, yardFrontZ + 0.15);

      const bushSide = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.34, 1),
        shrubLightMat
      );
      bushSide.scale.set(1.1, 0.8, 1.0);
      bushSide.position.set(bxOff + side * 0.36, 0.26, yardFrontZ - 0.38);

      const bloom1 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), fMat);
      bloom1.position.set(bxOff + 0.12, 0.64, yardFrontZ + 0.22);
      const bloom2 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), fMat);
      bloom2.position.set(bxOff - 0.18, 0.56, yardFrontZ + 0.02);

      yg.add(bushMain, bushSide, bloom1, bloom2);
    }

    root.add(yg);
    snappable.push({ obj: yg, x: bx, z: bz, yOffset: 0.0 });
  };

  // === 5-STAR LUXURY RESORT HOTELS ===
  const hotels = [
    { x: -18.5, z: 3.5, rotY: 0.45, floors: 4, color: '#38bdf8', title: 'AZURE HOTEL' },
    { x: -21.0, z: -8.5, rotY: 0.32, floors: 5, color: '#a855f7', title: 'ROYAL PALACE' },
    { x: -27.5, z: 10.5, rotY: 0.6, floors: 4, color: '#f43f5e', title: 'ROSE SUITES' },
    { x: 18.5, z: 3.5, rotY: -0.45, floors: 4, color: '#f43f5e', title: 'GRAND RESORT' },
    { x: 21.0, z: -8.5, rotY: -0.32, floors: 5, color: '#a3e635', title: 'EMERALD SKY' },
    { x: 27.5, z: 10.5, rotY: -0.6, floors: 4, color: '#38bdf8', title: 'LUXE TOWER' },
  ];
  hotels.forEach((h, idx) => {
    const hotelObj = createHotel(
      h.x,
      h.z,
      h.rotY,
      h.floors,
      h.color,
      h.title,
      mats,
      pickups,
      animated,
      idx
    );
    root.add(hotelObj);
    snappable.push({ obj: hotelObj, x: h.x, z: h.z, yOffset: 0.04, footprint: 2.3 });
    addLandscapedYard(h.x, h.z, h.rotY, 4.8, 3.05, idx);
    spawnBuildingPeople(h.x, h.z, h.rotY, 3.05, 2, h.color);
  });

  // === BRIGHT DESIGNER COZY VILLAS & HOMES ===
  const homes = [
    { x: -15.5, z: 12.5, rotY: 0.6, wall: '#f5efe6', roof: '#334155', accent: '#38bdf8' },
    { x: -11.5, z: 18.5, rotY: 0.72, wall: '#edf4ee', roof: '#2f5d50', accent: '#a3e635' },
    { x: -15.0, z: -15.0, rotY: 0.25, wall: '#f2edf7', roof: '#43386b', accent: '#a855f7' },
    { x: 15.5, z: 12.5, rotY: -0.6, wall: '#faf0ec', roof: '#5b3744', accent: '#f43f5e' },
    { x: 11.5, z: 18.5, rotY: -0.72, wall: '#eef4fa', roof: '#2d4b6e', accent: '#38bdf8' },
    { x: 15.0, z: -15.0, rotY: -0.25, wall: '#f7f1e5', roof: '#594236', accent: '#fbbf24' },
  ];
  homes.forEach((hm, idx) => {
    const homeObj = createCozyHome(
      hm.x,
      hm.z,
      hm.rotY,
      hm.wall,
      hm.roof,
      hm.accent,
      mats,
      pickups,
      animated,
      idx
    );
    root.add(homeObj);
    snappable.push({ obj: homeObj, x: hm.x, z: hm.z, yOffset: -0.15, footprint: 1.8 });
    addLandscapedYard(hm.x, hm.z, hm.rotY, 3.9, 2.6, idx + 1);
    spawnBuildingPeople(hm.x, hm.z, hm.rotY, 2.65, 2, hm.accent);
  });

  // === SCULPTED SEAMLESS VALLEY & LAYERED MOUNTAIN HORIZON ===
  // Flat (y = 0) inside radius 58 so GLB Terrain merges invisibly, then organic rolling
  // meadows, foothills, and distant mountain silhouettes all the way to the horizon!
  const radialSegs = 80;
  const ringSegs = 34;
  const maxR = 640;
  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];
  const tileSize = terrainTextures?.worldTileSize || 16;

  const cValley = new THREE.Color('#b6d496');
  const cFoothill = new THREE.Color('#97b880');
  const cRidge = new THREE.Color('#749073');
  const cPeak = new THREE.Color('#5a726d');
  const vCol = new THREE.Color();

  const sampleHorizonHeight = (x, z, r) => {
    if (r <= 58) return 0;
    const ang = Math.atan2(z, x);
    // Gentle rolling meadow hills starting outside the town basin
    const meadowBlend = THREE.MathUtils.smoothstep(r, 58, 125);
    const undulation =
      (Math.sin(x * 0.024 + z * 0.019) * 0.5 +
        Math.cos(x * 0.016 - z * 0.028) * 0.5 +
        1.0) *
      3.6 *
      meadowBlend;

    // Scenic layered mountain ring framing the distant 360° horizon
    const mtnBlend = THREE.MathUtils.smoothstep(r, 130, 320);
    const mtnFade = 1 - THREE.MathUtils.smoothstep(r, 420, 620);
    const ridgeNoise =
      0.5 +
      0.32 * Math.sin(ang * 5.0 + 0.7) +
      0.24 * Math.cos(ang * 9.0 - 1.2) +
      0.16 * Math.sin(ang * 15.0 + r * 0.015);
    const mtnH = Math.max(0, ridgeNoise) * 34 * mtnBlend * mtnFade;

    return undulation + mtnH;
  };

  // Center vertex
  positions.push(0, 0, 0);
  uvs.push(0, 0);
  colors.push(cValley.r, cValley.g, cValley.b);

  for (let ri = 1; ri <= ringSegs; ri += 1) {
    // Non-linear ring spacing: denser near the town, wider toward horizon
    const t = ri / ringSegs;
    const r = 18 + Math.pow(t, 2.05) * (maxR - 18);
    for (let si = 0; si < radialSegs; si += 1) {
      const a = (si / radialSegs) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = sampleHorizonHeight(x, z, r);

      positions.push(x, y, z);
      uvs.push(x / tileSize, z / tileSize);

      vCol.copy(cValley);
      if (r > 58) {
        const f1 = THREE.MathUtils.smoothstep(y, 1.5, 11);
        const f2 = THREE.MathUtils.smoothstep(y, 10, 26);
        const f3 = THREE.MathUtils.smoothstep(y, 24, 38);
        vCol.lerp(cFoothill, f1 * 0.85);
        vCol.lerp(cRidge, f2 * 0.8);
        vCol.lerp(cPeak, f3 * 0.75);
      }
      colors.push(vCol.r, vCol.g, vCol.b);
    }
  }

  // Center fan triangles
  for (let si = 0; si < radialSegs; si += 1) {
    const next = (si + 1) % radialSegs;
    indices.push(0, 1 + next, 1 + si);
  }
  // Concentric quad rings
  for (let ri = 1; ri < ringSegs; ri += 1) {
    const rowA = 1 + (ri - 1) * radialSegs;
    const rowB = 1 + ri * radialSegs;
    for (let si = 0; si < radialSegs; si += 1) {
      const next = (si + 1) % radialSegs;
      const a = rowA + si;
      const b = rowA + next;
      const c = rowB + si;
      const d = rowB + next;
      indices.push(a, b, d, a, d, c);
    }
  }

  const infiniteGeom = new THREE.BufferGeometry();
  infiniteGeom.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  infiniteGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  infiniteGeom.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, 3)
  );
  infiniteGeom.setIndex(indices);
  infiniteGeom.computeVertexNormals();

  const infiniteGroundMat = new THREE.MeshStandardMaterial({
    map: terrainTextures?.grassMap || null,
    bumpMap: terrainTextures?.grassBump || null,
    bumpScale: 0.16,
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
  });
  const infiniteGround = new THREE.Mesh(infiniteGeom, infiniteGroundMat);
  infiniteGround.name = 'InfiniteHorizonGround';
  root.add(infiniteGround);

  // === ARCHITECTURAL CURVED TOWN BOULEVARD & WARM MODERN STREETLAMPS ===
  const curbMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    roughness: 0.65,
    metalness: 0.18,
  });
  const lampPoleMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.35,
    metalness: 0.72,
  });
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: new THREE.Color('#fbbf24'),
    emissiveIntensity: 1.45,
    roughness: 0.15,
  });

  // Curved avenue segments connecting left homes/hotels <-> main front path <-> right homes/hotels
  const arcSegs = 22;
  const arcRadius = 15.8;
  for (let i = 0; i < arcSegs; i += 1) {
    const t0 = i / arcSegs;
    const t1 = (i + 1) / arcSegs;
    const a0 = THREE.MathUtils.lerp(-Math.PI * 0.46, Math.PI * 0.46, t0);
    const a1 = THREE.MathUtils.lerp(-Math.PI * 0.46, Math.PI * 0.46, t1);
    const midA = (a0 + a1) * 0.5;
    const cx = Math.sin(midA) * arcRadius;
    const cz = Math.cos(midA) * arcRadius;
    const segLen =
      Math.hypot(
        (Math.sin(a1) - Math.sin(a0)) * arcRadius,
        (Math.cos(a1) - Math.cos(a0)) * arcRadius
      ) + 0.32;

    const seg = new THREE.Group();
    seg.position.set(cx, 0, cz);
    seg.rotation.y = midA + Math.PI / 2;

    const roadSlab = new THREE.Mesh(
      new THREE.BoxGeometry(segLen, 0.56, 2.35),
      stoneYardMat
    );
    roadSlab.position.y = -0.17;
    const curbOuter = new THREE.Mesh(
      new THREE.BoxGeometry(segLen, 0.16, 0.14),
      curbMat
    );
    curbOuter.position.set(0, 0.13, 1.2);
    const curbInner = curbOuter.clone();
    curbInner.position.z = -1.2;
    seg.add(roadSlab, curbOuter, curbInner);

    // Modern warm streetlamp every 3rd segment
    if (i % 3 === 1) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.065, 2.5, 8),
        lampPoleMat
      );
      pole.position.set(0, 1.32, 1.38);
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 0.45),
        lampPoleMat
      );
      arm.position.set(0, 2.52, 1.18);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 10),
        lampBulbMat
      );
      bulb.position.set(0, 2.42, 0.98);
      seg.add(pole, arm, bulb);
    }

    root.add(seg);
  }

  // === TWIN SERENE REFLECTIVE CRYSTAL GARDEN PONDS ===
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#1e5e8a',
    emissive: new THREE.Color('#0c2d48'),
    emissiveIntensity: 0.35,
    roughness: 0.12,
    metalness: 0.65,
  });
  const pondStoneMat = new THREE.MeshStandardMaterial({
    color: '#6b7280',
    roughness: 0.78,
    metalness: 0.1,
  });
  const lilyMat = new THREE.MeshStandardMaterial({
    color: '#3f8f45',
    roughness: 0.55,
  });
  const lotusMat = new THREE.MeshStandardMaterial({
    color: '#fda4af',
    emissive: new THREE.Color('#f472b6'),
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });

  [
    { x: -20.5, z: 34.0, rx: 4.4, rz: 3.1 },
    { x: 16.5, z: 39.5, rx: 4.4, rz: 3.1 },
  ].forEach((pond, pIdx) => {
    const pg = new THREE.Group();
    pg.position.set(pond.x, 0.06, pond.z);

    // Deep terrain-safe stone embankment + shimmering water surface (never buried by slopes!)
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.18, 1.2, 24),
      pondStoneMat
    );
    rim.scale.set(pond.rx, 1, pond.rz);
    rim.position.y = -0.52;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 0.1, 24),
      waterMat
    );
    water.scale.set(pond.rx, 1, pond.rz);
    water.position.y = 0.08;
    pg.add(rim, water);

    // River boulders around pond edge
    for (let k = 0; k < 14; k += 1) {
      const a = (k / 14) * Math.PI * 2 + pIdx * 0.4;
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.32 + (k % 3) * 0.14, 1),
        pondStoneMat
      );
      rock.scale.set(1.2, 0.58, 1.0);
      rock.position.set(
        Math.cos(a) * pond.rx * 1.02,
        0.12,
        Math.sin(a) * pond.rz * 1.02
      );
      pg.add(rock);
    }

    // Floating lily pads & lotus blossoms
    for (let k = 0; k < 5; k += 1) {
      const a = k * 1.25 + pIdx;
      const lr = 0.35 + (k % 3) * 0.18;
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.03, 12),
        lilyMat
      );
      pad.position.set(
        Math.cos(a) * pond.rx * lr,
        0.09,
        Math.sin(a) * pond.rz * lr
      );
      pg.add(pad);
      if (k % 2 === 0) {
        const lotus = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 6),
          lotusMat
        );
        lotus.scale.set(1.1, 0.75, 1.1);
        lotus.position.set(pad.position.x, 0.15, pad.position.z);
        pg.add(lotus);
      }
    }

    root.add(pg);
    ponds.push({ obj: pg, x: pond.x, z: pond.z, rx: pond.rx, rz: pond.rz });
  });

  // === REAL-LIFE MULTI-TIER LAYERED FOREST GROVES (64 lush trees) ===
  const trunkMat = new THREE.MeshStandardMaterial({
    color: '#543a27',
    roughness: 0.88,
  });
  const leafDarkMat = new THREE.MeshStandardMaterial({
    color: '#2e6430',
    roughness: 0.74,
  });
  const leafMidMat = new THREE.MeshStandardMaterial({
    color: '#3f7c3c',
    roughness: 0.72,
  });
  const leafSunMat = new THREE.MeshStandardMaterial({
    color: '#569445',
    roughness: 0.68,
  });

  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2 + (i % 3) * 0.08;
    const r = 39 + (i % 5) * 14 + Math.sin(i * 2.7) * 5;
    const tx = Math.cos(a) * r;
    const tz = Math.sin(a) * r;
    // Keep front corridor, all country roads, and the Safari Zoo Park 100% clear of trees!
    if (tz > 12 && Math.abs(tx) < 16) continue;
    if (isNearRoadOrZoo(tx, tz, 4.5)) continue;
    const ty = sampleHorizonHeight(tx, tz, r);

    const tree = new THREE.Group();
    tree.position.set(tx, ty, tz);
    const scale = 0.85 + (i % 4) * 0.22;
    tree.scale.setScalar(scale);

    if (i % 3 === 0) {
      // Tall layered evergreen pine/cypress
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.3, 2.4, 7),
        trunkMat
      );
      trunk.position.y = 1.2;
      const tier1 = new THREE.Mesh(
        new THREE.ConeGeometry(1.55, 2.6, 8),
        leafDarkMat
      );
      tier1.position.y = 2.7;
      const tier2 = new THREE.Mesh(
        new THREE.ConeGeometry(1.22, 2.2, 8),
        leafMidMat
      );
      tier2.position.y = 4.1;
      const tier3 = new THREE.Mesh(
        new THREE.ConeGeometry(0.82, 1.7, 8),
        leafSunMat
      );
      tier3.position.y = 5.3;
      tree.add(trunk, tier1, tier2, tier3);
    } else {
      // Full multi-crown real-life deciduous tree
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.34, 2.5, 8),
        trunkMat
      );
      trunk.position.y = 1.25;
      const c1 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.35, 1),
        leafDarkMat
      );
      c1.position.set(-0.45, 3.0, 0.2);
      const c2 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.42, 1),
        leafMidMat
      );
      c2.position.set(0.45, 3.35, -0.18);
      const c3 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.15, 1),
        leafSunMat
      );
      c3.position.set(0.05, 4.15, 0.12);
      tree.add(trunk, c1, c2, c3);
    }

    root.add(tree);
    snappable.push({ obj: tree, x: tx, z: tz, yOffset: -0.05 });
    animated.push({
      kind: 'treeWind',
      obj: tree,
      tx,
      tz,
      baseScale: scale,
      phase: i * 0.73,
    });
  }

  // === DRIFTING FOREST LEAVES & BLOSSOM PETALS ===
  const leafCount = 48;
  const leafPos = new Float32Array(leafCount * 3);
  const leafColors = new Float32Array(leafCount * 3);
  const leafPalette = [
    new THREE.Color('#86efac'),
    new THREE.Color('#a3e635'),
    new THREE.Color('#fde047'),
    new THREE.Color('#fda4af'),
  ];
  const leafData = [];
  for (let i = 0; i < leafCount; i += 1) {
    const lx = (Math.random() - 0.5) * 62;
    const ly = 1.5 + Math.random() * 8.5;
    const lz = -24 + Math.random() * 44;
    leafPos[i * 3] = lx;
    leafPos[i * 3 + 1] = ly;
    leafPos[i * 3 + 2] = lz;
    const col = leafPalette[i % leafPalette.length];
    leafColors[i * 3] = col.r;
    leafColors[i * 3 + 1] = col.g;
    leafColors[i * 3 + 2] = col.b;
    leafData.push({
      baseX: lx,
      baseZ: lz,
      fallSpeed: 0.45 + Math.random() * 0.55,
      swirlR: 0.55 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
    });
  }
  const leafGeom = new THREE.BufferGeometry();
  leafGeom.setAttribute('position', new THREE.BufferAttribute(leafPos, 3));
  leafGeom.setAttribute('color', new THREE.BufferAttribute(leafColors, 3));
  const leafPoints = new THREE.Points(
    leafGeom,
    new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  root.add(leafPoints);
  animated.push({
    kind: 'forestLeaves',
    geom: leafGeom,
    data: leafData,
  });

  return { group: root, pickups, people, animated, snappable, ponds, infiniteGround };
}

/**
 * Snaps every hotel, villa, yard, tree, pond, and village person cleanly onto the actual
 * loaded GLB + infinite terrain surface so nothing is ever half-buried on slopes.
 */
export function snapWorldBuildingsToGround(world, sampleY) {
  if (!world || !sampleY) return;

  for (const item of world.snappable || []) {
    const r = item.footprint || 0;
    let gy = sampleY(item.x, item.z);
    if (r > 0) {
      gy = Math.max(
        gy,
        sampleY(item.x + r, item.z + r),
        sampleY(item.x - r, item.z + r),
        sampleY(item.x + r, item.z - r),
        sampleY(item.x - r, item.z - r)
      );
    }
    item.obj.position.y = gy + (item.yOffset || 0);
  }

  for (const pond of world.ponds || []) {
    // Sample center + 8 rim points (cardinals + diagonals) so the entire stone-rimmed pond sits cleanly above any slope
    let maxY = sampleY(pond.x, pond.z);
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      maxY = Math.max(
        maxY,
        sampleY(pond.x + Math.cos(a) * pond.rx * 1.05, pond.z + Math.sin(a) * pond.rz * 1.05)
      );
    }
    pond.obj.position.y = maxY + 0.24;
  }

  for (const p of world.people || []) {
    const gy = Math.max(
      sampleY(p.baseX, p.baseZ),
      sampleY(p.baseX + p.strollAxisX * 0.55, p.baseZ + p.strollAxisZ * 0.55),
      sampleY(p.baseX - p.strollAxisX * 0.55, p.baseZ - p.strollAxisZ * 0.55)
    );
    p.baseY = gy + 0.24;
    p.root.position.y = p.baseY;
  }
}

export function updateWorldBuildings(world, t) {
  if (!world) return;

  // Animate all Hotel & Home living elements
  for (const a of world.animated || []) {
    const ph = a.phase || 0;
    if (a.kind === 'hotelCrown') {
      a.group.position.y = a.baseY + Math.sin(t * 1.9 + ph) * 0.16;
      a.gem.rotation.y = t * 1.35 + ph;
      a.ringA.rotation.z = t * 1.1 + ph;
      a.ringA.rotation.y = t * 0.65;
      a.ringB.rotation.z = -t * 0.85 - ph;
      a.ringB.rotation.y = -t * 0.5;
      if (a.accentMat) {
        a.accentMat.emissiveIntensity = 1.05 + Math.sin(t * 2.4 + ph) * 0.3;
      }
    } else if (a.kind === 'slideDoors') {
      // Smoothly glide glass lobby doors open & closed periodically
      const cycle = 0.5 + 0.5 * Math.sin(t * 0.72 + ph);
      const slide = Math.pow(cycle, 1.8) * 0.68;
      a.doorL.position.x = -0.48 - slide;
      a.doorR.position.x = 0.48 + slide;
    } else if (a.kind === 'hotelDrone') {
      const ang = t * a.speed + ph;
      a.obj.position.set(
        Math.cos(ang) * a.radiusX,
        a.baseY + Math.sin(t * 2.2 + ph) * 0.24,
        Math.sin(ang) * a.radiusZ
      );
      a.obj.rotation.y = -ang;
    } else if (a.kind === 'chimneySmoke') {
      for (const puff of a.puffs) {
        const p = (t * 0.28 + ph * 0.17 + puff.offset) % 1;
        puff.mesh.position.set(
          a.baseX + Math.sin(t * 1.2 + p * 4 + ph) * 0.22 + p * 0.55,
          a.baseY + p * 1.85,
          a.baseZ - p * 0.28
        );
        const sc = 0.65 + p * 1.85;
        puff.mesh.scale.setScalar(sc);
        puff.mat.opacity = Math.sin(p * Math.PI) * 0.58;
      }
    } else if (a.kind === 'swayLantern') {
      a.pivot.rotation.z = Math.sin(t * 1.65 + ph) * 0.14;
      a.pivot.rotation.x = Math.cos(t * 1.25 + ph) * 0.08;
    } else if (a.kind === 'homeCrest') {
      a.obj.position.y = a.baseY + Math.sin(t * 2.1 + ph) * 0.09;
      a.obj.rotation.y = t * 1.4 + ph;
    } else if (a.kind === 'windmill') {
      a.rotor.rotation.z = -t * a.speed + ph;
    } else if (a.kind === 'treeWind') {
      // Travelling multi-frequency wind gust wave across the entire forest
      const wave = Math.sin(t * 1.4 + a.tx * 0.08 + a.tz * 0.06);
      const gust = Math.sin(t * 3.1 + ph) * 0.025;
      a.obj.rotation.z = wave * 0.062 + gust;
      a.obj.rotation.x = Math.cos(t * 1.15 + ph) * 0.036;
      const breath = a.baseScale * (1 + Math.sin(t * 2.2 + ph) * 0.018);
      a.obj.scale.set(a.baseScale, breath, a.baseScale);
    } else if (a.kind === 'forestLeaves') {
      const posAttr = a.geom.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < a.data.length; i += 1) {
        const d = a.data[i];
        const cycle = (t * d.fallSpeed + d.phase) % 9.5;
        arr[i * 3] = d.baseX + Math.sin(t * 1.2 + d.phase) * d.swirlR + cycle * 0.25;
        arr[i * 3 + 1] = 10.2 - cycle;
        arr[i * 3 + 2] = d.baseZ + Math.cos(t * 0.95 + d.phase) * d.swirlR;
      }
      posAttr.needsUpdate = true;
    }
  }

  // Gently spin & hover uncollected shotgun pickups inside hotels and homes
  for (let i = 0; i < (world.pickups?.length || 0); i += 1) {
    const pk = world.pickups[i];
    if (!pk.collected && pk.mesh.visible) {
      pk.mesh.position.y = pk.baseY + Math.sin(t * 2.4 + i) * 0.1;
      pk.mesh.rotation.y = t * 1.5 + i;
    }
  }
}

export function updateVillagePeople(people, t, camPos = null) {
  const cx = camPos ? camPos.x : 0;
  const cz = camPos ? camPos.z : 0;
  for (const p of people) {
    if (camPos) {
      const dx = p.baseX - cx;
      const dz = p.baseZ - cz;
      if (dx * dx + dz * dz > 6400) continue; // Skip far-off tiny limb updates (> 80m)
    }
    const ph = p.phase;
    const wave = Math.sin(t * 0.55 + ph);
    const offset = Math.tanh(wave * 1.4) * p.strollAmp;
    const vel = Math.cos(t * 0.55 + ph);
    const walkMag = Math.min(1, Math.abs(vel) * 1.4);

    p.root.position.x = p.baseX + p.strollAxisX * offset;
    p.root.position.z = p.baseZ + p.strollAxisZ * offset;
    p.root.position.y =
      p.baseY + Math.abs(Math.sin(t * 5.5 + ph)) * 0.035 * walkMag;
    p.root.rotation.y = p.baseRotY + vel * 0.45;

    const swing = Math.sin(t * 5.5 + ph) * 0.45 * walkMag;
    p.legL.rotation.x = swing;
    p.legR.rotation.x = -swing;
    p.armL.rotation.x = -swing * 0.85;

    // Periodic friendly wave when paused
    const waveCycle = (t + ph * 1.2) % 6.0;
    const waving = waveCycle < 1.8 ? Math.sin((waveCycle / 1.8) * Math.PI) : 0;
    p.armR.rotation.x = swing * 0.85 - waving * 1.3;
    p.armR.rotation.z = waving * (0.3 + Math.sin(t * 9 + ph) * 0.25);
    p.head.rotation.y = Math.sin(t * 1.1 + ph) * 0.28;
  }
}
