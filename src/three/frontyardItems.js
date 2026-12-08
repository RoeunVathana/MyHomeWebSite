import * as THREE from 'three';

function createKioskScreenTexture(kicker, title, subtitle, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 512, 320);
  bg.addColorStop(0, '#0b132b');
  bg.addColorStop(1, '#162447');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 296);

  ctx.fillStyle = accentHex;
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(kicker, 256, 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(title, 256, 168);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText(subtitle, 256, 236);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createElevatedDeck(radius, topY, skirtMat, topMat, glowMat) {
  const g = new THREE.Group();
  const skirtHeight = topY + 0.7;

  const foundation = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius + 0.2, skirtHeight, 36),
    skirtMat
  );
  foundation.position.y = topY - skirtHeight / 2;

  const topSlab = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.08, radius, 0.1, 36),
    topMat
  );
  topSlab.position.y = topY + 0.05;

  const neonRim = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.03, 0.04, 12, 48),
    glowMat
  );
  neonRim.rotation.x = Math.PI / 2;
  neonRim.position.y = topY + 0.1;

  g.add(foundation, topSlab, neonRim);
  return g;
}

/**
 * Builds stylish, bright, elevated 3D front-yard architecture & animated props
 * flanking the entrance walkway (z = +4.4 to +8.2).
 */
export function createFrontyardItems() {
  const root = new THREE.Group();
  root.name = 'FrontyardItems';
  const animated = [];

  const whiteArch = new THREE.MeshStandardMaterial({
    color: '#e2ecf8',
    roughness: 0.32,
    metalness: 0.18,
  });
  const softNavy = new THREE.MeshStandardMaterial({
    color: '#1e2f4d',
    roughness: 0.38,
    metalness: 0.55,
  });
  const silverMetal = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.25,
    metalness: 0.75,
  });
  const warmWood = new THREE.MeshStandardMaterial({
    color: '#d6a472',
    roughness: 0.55,
    metalness: 0.05,
  });
  const cyanGlow = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: new THREE.Color('#38bdf8'),
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const limeGlow = new THREE.MeshStandardMaterial({
    color: '#a3e635',
    emissive: new THREE.Color('#a3e635'),
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const roseGlow = new THREE.MeshStandardMaterial({
    color: '#f43f5e',
    emissive: new THREE.Color('#f43f5e'),
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const purpleGlow = new THREE.MeshStandardMaterial({
    color: '#a855f7',
    emissive: new THREE.Color('#a855f7'),
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#a855f7',
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // 1. Sleek Curved Neon Welcome Archway over the Entrance Walkway (z = 8.0)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, 8.0);

  [-2.6, 2.6].forEach((px, idx) => {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.5, 0.7, 20),
      softNavy
    );
    base.position.set(px, 0.15, 0);
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 2.5, 16),
      whiteArch
    );
    col.position.set(px, 1.65, 0);
    const colRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.032, 10, 24),
      idx === 0 ? limeGlow : cyanGlow
    );
    colRing.rotation.x = Math.PI / 2;
    colRing.position.set(px, 0.65, 0);
    archGroup.add(base, col, colRing);
  });

  // Graceful overhead arch span (high enough to frame the 4 homes cleanly!)
  const archBeam = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.12, 14, 40, Math.PI),
    whiteArch
  );
  archBeam.position.set(0, 2.85, 0);
  const archNeon = new THREE.Mesh(
    new THREE.TorusGeometry(2.44, 0.042, 10, 40, Math.PI),
    cyanGlow
  );
  archNeon.position.set(0, 2.85, 0);

  // Floating spinning crown gem at the top of the archway
  const crownGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    limeGlow
  );
  crownGem.position.set(0, 5.85, 0);
  animated.push({
    obj: crownGem,
    baseY: crownGem.position.y,
    bobAmp: 0.12,
    bobSpeed: 2.0,
    spinY: 1.2,
    phase: 0.4,
  });

  archGroup.add(archBeam, archNeon, crownGem);
  root.add(archGroup);

  // 2. Left Front Lawn: Bright Designer Cyber Café Lounge (x = -6.0, z = 5.4)
  const cafe = new THREE.Group();
  cafe.position.set(-6.0, 0, 5.4);
  const cafeTopY = 0.72;
  cafe.add(
    createElevatedDeck(1.65, cafeTopY, softNavy, whiteArch, limeGlow)
  );

  // Designer White & Wood Café Table with Glowing Rim + Coffee Cup
  const tableLeg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.14, 0.76, 16),
    silverMetal
  );
  tableLeg.position.y = cafeTopY + 0.44;
  const tableTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.6, 0.07, 28),
    whiteArch
  );
  tableTop.position.y = cafeTopY + 0.84;
  const tableGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.022, 10, 32),
    limeGlow
  );
  tableGlow.rotation.x = Math.PI / 2;
  tableGlow.position.y = cafeTopY + 0.84;

  // Cute glowing cup on the table
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.045, 0.12, 12),
    cyanGlow
  );
  cup.position.set(0.24, cafeTopY + 0.94, 0.12);

  // Bright Designer Umbrella (crisp white canopy + glowing cyan trim & finial)
  const umbrellaPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.036, 1.5, 12),
    silverMetal
  );
  umbrellaPole.position.y = cafeTopY + 1.56;
  const umbrellaCanopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.24, 0.44, 10),
    whiteArch
  );
  umbrellaCanopy.position.y = cafeTopY + 2.34;
  const umbrellaTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.2, 0.03, 10, 10),
    cyanGlow
  );
  umbrellaTrim.rotation.x = Math.PI / 2;
  umbrellaTrim.position.y = cafeTopY + 2.13;
  const umbrellaTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    limeGlow
  );
  umbrellaTip.position.y = cafeTopY + 2.6;

  // 3 Stylish Cushioned Stools
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const stool = new THREE.Group();
    stool.position.set(Math.cos(a) * 0.96, cafeTopY + 0.1, Math.sin(a) * 0.96);
    const sLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.09, 0.48, 12),
      silverMetal
    );
    sLeg.position.y = 0.24;
    const sSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.21, 0.08, 18),
      warmWood
    );
    sSeat.position.y = 0.5;
    const sRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.018, 8, 20),
      limeGlow
    );
    sRing.rotation.x = Math.PI / 2;
    sRing.position.y = 0.5;
    stool.add(sLeg, sSeat, sRing);
    cafe.add(stool);
  }

  cafe.add(
    tableLeg,
    tableTop,
    tableGlow,
    cup,
    umbrellaPole,
    umbrellaCanopy,
    umbrellaTrim,
    umbrellaTip
  );
  root.add(cafe);

  // 3. Right Front Lawn: Elevated Futuristic Drone Pad & Hovering Quad-Drone (x = +6.0, z = 5.4)
  const droneStation = new THREE.Group();
  droneStation.position.set(6.0, 0, 5.4);
  const droneTopY = 0.92; // Elevated cleanly above the right-side lawn hill!
  droneStation.add(
    createElevatedDeck(1.55, droneTopY, softNavy, whiteArch, purpleGlow)
  );

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.03, 10, 36),
    roseGlow
  );
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = droneTopY + 0.11;

  // Soft purple holographic landing beam cone
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.85, 1.15, 24, 1, true),
    beamMat
  );
  beam.position.y = droneTopY + 0.68;

  // Sleek White & Purple Hovering Quad-Drone
  const drone = new THREE.Group();
  drone.position.set(0, droneTopY + 1.38, 0);

  const droneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.2, 0.6),
    whiteArch
  );
  const droneTopCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.08, 16),
    softNavy
  );
  droneTopCap.position.y = 0.13;
  const droneEye = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 14, 14),
    cyanGlow
  );
  droneEye.position.set(0, -0.01, 0.31);

  const pkg = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.22, 0.28),
    roseGlow
  );
  pkg.position.y = -0.24;

  const armOffsets = [
    [-0.48, 0.06, -0.48],
    [0.48, 0.06, -0.48],
    [-0.48, 0.06, 0.48],
    [0.48, 0.06, 0.48],
  ];
  armOffsets.forEach(([ax, ay, az], idx) => {
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.04, 0.055),
      silverMetal
    );
    strut.position.set(ax * 0.5, ay - 0.03, az * 0.5);
    strut.rotation.y = Math.atan2(ax, az);

    const rotorRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.23, 0.024, 10, 24),
      purpleGlow
    );
    rotorRing.rotation.x = Math.PI / 2;
    rotorRing.position.set(ax, ay, az);

    const prop = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.016, 0.045),
      cyanGlow
    );
    prop.position.set(ax, ay + 0.01, az);
    animated.push({
      obj: prop,
      baseY: prop.position.y,
      spinY: idx % 2 === 0 ? 15 : -15,
      phase: idx,
    });

    drone.add(strut, rotorRing, prop);
  });

  drone.add(droneBody, droneTopCap, droneEye, pkg);
  animated.push({
    obj: drone,
    baseY: drone.position.y,
    bobAmp: 0.18,
    bobSpeed: 2.2,
    tiltX: 0.08,
    tiltZ: 0.08,
    spinY: 0.35,
    phase: 0.8,
  });

  droneStation.add(innerRing, beam, drone);
  root.add(droneStation);

  // 4. Double-Sided Smart HD Info Kiosks flanking the pathway (x = ±3.25, z = 4.9)
  [
    {
      x: -3.25,
      z: 4.9,
      glow: cyanGlow,
      rotY: 0.35,
      accent: '#38bdf8',
      kicker: 'ROEUNVATHANA · 3D HUB',
      title: '4 LIVE WEBSITES',
      sub: 'Walk or Click Any Door →',
    },
    {
      x: 3.25,
      z: 4.9,
      glow: roseGlow,
      rotY: -0.35,
      accent: '#fb7185',
      kicker: 'SHADOW WARFARE',
      title: '⚔ BATTLE ARENA',
      sub: 'Press E at Portal • 8 Chapters',
    },
  ].forEach((k, idx) => {
    const kiosk = new THREE.Group();
    kiosk.position.set(k.x, 0.16, k.z);
    kiosk.rotation.y = k.rotY;

    const kBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.5, 18),
      softNavy
    );
    kBase.position.y = 0.05;
    const kStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 1.05, 14),
      whiteArch
    );
    kStand.position.y = 0.74;
    const kScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.62, 0.08),
      softNavy
    );
    kScreen.position.y = 1.44;
    const screenTex = createKioskScreenTexture(k.kicker, k.title, k.sub, k.accent);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.55,
      roughness: 0.2,
    });
    // Crisp glowing HD UI screen on BOTH front and back so it looks great in 360°!
    const kFaceFront = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.52),
      screenMat
    );
    kFaceFront.position.set(0, 1.44, 0.045);
    const kFaceBack = kFaceFront.clone();
    kFaceBack.rotation.y = Math.PI;
    kFaceBack.position.z = -0.045;

    const kHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.022, 10, 24),
      k.glow
    );
    kHalo.rotation.x = Math.PI / 2;
    kHalo.position.y = 1.96;
    animated.push({
      obj: kHalo,
      baseY: kHalo.position.y,
      bobAmp: 0.08,
      bobSpeed: 2.3,
      spinY: 1.5,
      phase: idx * 2.1,
    });

    kiosk.add(kBase, kStand, kScreen, kFaceFront, kFaceBack, kHalo);
    root.add(kiosk);
  });

  // 5. Glowing Walkway Guide Chevrons pulsing softly toward the 4 homes
  [4.4, 6.2, 8.0].forEach((cz, idx) => {
    const chevron = new THREE.Group();
    chevron.position.set(0, 0.2, cz);
    const barL = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.035, 0.09),
      cyanGlow
    );
    barL.position.set(-0.21, 0, 0);
    barL.rotation.y = 0.45;
    const barR = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.035, 0.09),
      cyanGlow
    );
    barR.position.set(0.21, 0, 0);
    barR.rotation.y = -0.45;
    chevron.add(barL, barR);
    animated.push({
      obj: chevron,
      baseY: chevron.position.y,
      bobAmp: 0.035,
      bobSpeed: 2.6,
      phase: idx * 0.85,
    });
    root.add(chevron);
  });

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return { group: root, animated };
}
