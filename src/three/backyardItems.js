import * as THREE from 'three';

/**
 * Builds an elevated, terrain-safe two-tier neon platform with a deep skirt
 * so it sits cleanly on sloped grass without ever clipping or floating.
 */
function createElevatedDeck(radius, topY, baseMat, trimMat, glowMat) {
  const g = new THREE.Group();
  const skirtHeight = topY + 0.5;

  const foundation = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius + 0.22, skirtHeight, 36),
    baseMat
  );
  foundation.position.y = topY - skirtHeight / 2;

  const upperLip = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.12, radius, 0.1, 36),
    trimMat
  );
  upperLip.position.y = topY + 0.05;

  const neonRim = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.04, 0.042, 12, 48),
    glowMat
  );
  neonRim.rotation.x = Math.PI / 2;
  neonRim.position.y = topY + 0.1;

  g.add(foundation, upperLip, neonRim);
  return g;
}

/**
 * Builds rich, elevated 3D backyard architecture & animated props behind all
 * four homes so the 360° orbit looks sleek, pretty, and alive from every angle.
 */
export function createBackyardItems(stores) {
  const root = new THREE.Group();
  root.name = 'BackyardItems';
  const animated = [];

  const darkMetal = new THREE.MeshStandardMaterial({
    color: '#162033',
    roughness: 0.32,
    metalness: 0.76,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    color: '#23324a',
    roughness: 0.5,
    metalness: 0.35,
  });
  const lightTrimMat = new THREE.MeshStandardMaterial({
    color: '#334869',
    roughness: 0.38,
    metalness: 0.55,
  });
  const glassCanopyMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    roughness: 0.1,
    metalness: 0.5,
    transparent: true,
    opacity: 0.58,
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
  const warmGlow = new THREE.MeshStandardMaterial({
    color: '#fde047',
    emissive: new THREE.Color('#fbbf24'),
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });

  // 1. Stylish Rear Architecture on All 4 Homes (Neon Window, Trim, Spinning AC Fan)
  for (let sIdx = 0; sIdx < stores.length; sIdx += 1) {
    const store = stores[sIdx];
    const cx = store.centerX;
    const storeGlow = new THREE.MeshStandardMaterial({
      color: store.color,
      emissive: new THREE.Color(store.color),
      emissiveIntensity: 1.15,
      roughness: 0.22,
    });
    const softWindowMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      emissive: new THREE.Color(store.color),
      emissiveIntensity: 0.48,
      roughness: 0.18,
      metalness: 0.4,
    });

    // Top & bottom rear neon light trim bars (placed cleanly outside BackWall at z = -1.58)
    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(3.55, 0.065, 0.08),
      storeGlow
    );
    topBar.position.set(cx, 3.22, -1.58);
    const sideBarL = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 2.5, 0.08),
      storeGlow
    );
    sideBarL.position.set(cx - 1.75, 1.95, -1.58);
    const sideBarR = sideBarL.clone();
    sideBarR.position.x = cx + 1.75;
    root.add(topBar, sideBarL, sideBarR);

    // Stylish backlit rear studio window
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.72, 0.08),
      darkMetal
    );
    winFrame.position.set(cx - 0.52, 2.28, -1.58);
    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.58, 0.095),
      softWindowMat
    );
    winGlass.position.set(cx - 0.52, 2.28, -1.595);
    root.add(winFrame, winGlass);

    // AC / Server Cooling Unit with animated spinning fan blades
    const unit = new THREE.Group();
    unit.position.set(cx - 1.05, 0.62, -1.8);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.42), darkMetal);
    const fanRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.21, 0.024, 10, 24),
      storeGlow
    );
    fanRing.position.set(-0.14, 0, -0.22);

    const fanBlades = new THREE.Group();
    fanBlades.position.set(-0.14, 0, -0.215);
    const blade1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.055, 0.02),
      lightTrimMat
    );
    const blade2 = blade1.clone();
    blade2.rotation.z = Math.PI / 2;
    fanBlades.add(blade1, blade2);
    animated.push({
      obj: fanBlades,
      baseY: fanBlades.position.y,
      spinZ: 4.5 + sIdx * 0.4,
      phase: sIdx,
    });

    const statusLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.04, 0.03),
      storeGlow
    );
    statusLed.position.set(0.26, 0.16, -0.22);
    unit.add(box, fanRing, fanBlades, statusLed);
    root.add(unit);

    // Rear glowing service door
    const backDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 1.72, 0.08),
      slateMat
    );
    backDoor.position.set(cx + 0.86, 1.08, -1.58);
    const backDoorTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.055, 0.1),
      storeGlow
    );
    backDoorTrim.position.set(cx + 0.86, 1.96, -1.59);
    root.add(backDoor, backDoorTrim);
  }

  // 2. Elevated Center Cyber-Garden Energy Fountain Plaza (cleanly above sloped grass)
  const plaza = new THREE.Group();
  plaza.position.set(0, 0, -4.55);
  const deckTopY = 0.92;
  plaza.add(createElevatedDeck(2.25, deckTopY, slateMat, lightTrimMat, cyanGlow));

  // Fountain Basin + Glowing Water Pool
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 1.14, 0.42, 28),
    darkMetal
  );
  basin.position.y = deckTopY + 0.28;
  const waterDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.88, 0.06, 28),
    cyanGlow
  );
  waterDisc.position.y = deckTopY + 0.48;

  // Spinning Holographic Energy Crystal + Counter-Rotating Gyro Rings
  const crystalCore = new THREE.Group();
  crystalCore.position.y = deckTopY + 1.48;
  const prism = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    cyanGlow
  );
  const ringOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.028, 12, 36),
    limeGlow
  );
  ringOuter.rotation.x = Math.PI / 3;
  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.022, 12, 36),
    purpleGlow
  );
  ringInner.rotation.y = Math.PI / 3;
  crystalCore.add(prism, ringOuter, ringInner);
  animated.push({
    obj: crystalCore,
    baseY: crystalCore.position.y,
    bobAmp: 0.15,
    bobSpeed: 1.6,
    spinY: 0.85,
    phase: 0.2,
  });
  animated.push({
    obj: ringOuter,
    baseY: ringOuter.position.y,
    spinX: 0.9,
    spinZ: 0.5,
    phase: 0.6,
  });
  animated.push({
    obj: ringInner,
    baseY: ringInner.position.y,
    spinY: -1.3,
    spinX: -0.6,
    phase: 1.2,
  });

  // Orbiting Glowing Energy Water Droplets rising around the fountain
  const dropletsGroup = new THREE.Group();
  dropletsGroup.position.y = deckTopY + 0.95;
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 10),
      i % 2 === 0 ? cyanGlow : limeGlow
    );
    drop.position.set(
      Math.cos(angle) * 0.72,
      Math.sin(i * 1.4) * 0.28,
      Math.sin(angle) * 0.72
    );
    dropletsGroup.add(drop);
  }
  animated.push({
    obj: dropletsGroup,
    baseY: dropletsGroup.position.y,
    bobAmp: 0.16,
    bobSpeed: 2.2,
    spinY: 1.4,
    phase: 0.5,
  });

  // Two sleek glowing benches flanking the fountain
  [-1.58, 1.58].forEach((bx) => {
    const bench = new THREE.Group();
    bench.position.set(bx, deckTopY + 0.1, 0.12);
    bench.rotation.y = bx < 0 ? Math.PI / 2 : -Math.PI / 2;
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.1, 0.44),
      darkMetal
    );
    seat.position.y = 0.34;
    const underGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.036, 0.36),
      cyanGlow
    );
    underGlow.position.y = 0.28;
    const legL = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.34, 0.38),
      lightTrimMat
    );
    legL.position.set(-0.48, 0.17, 0);
    const legR = legL.clone();
    legR.position.x = 0.48;
    bench.add(seat, underGlow, legL, legR);
    plaza.add(bench);
  });

  // Pulsing holographic energy wave ring rising from the fountain
  const pulseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.025, 10, 36),
    cyanGlow
  );
  pulseRing.rotation.x = Math.PI / 2;
  pulseRing.position.y = deckTopY + 0.52;
  animated.push({
    obj: pulseRing,
    baseY: deckTopY + 0.52,
    pulseRise: 1.55,
    pulseSpeed: 0.75,
    phase: 0,
  });

  // 4 Lush Glowing Cyber-Planters framing the fountain deck
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.75 });
  for (let i = 0; i < 4; i += 1) {
    const pa = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.cos(pa) * 1.82;
    const pz = Math.sin(pa) * 1.82;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.28, 10), darkMetal);
    pot.position.set(px, deckTopY + 0.22, pz);
    const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), foliageMat);
    shrub.position.set(px, deckTopY + 0.46, pz);
    const glowBud = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), i % 2 === 0 ? cyanGlow : limeGlow);
    glowBud.position.set(px, deckTopY + 0.72, pz);
    plaza.add(pot, shrub, glowBud);
  }

  plaza.add(basin, waterDisc, crystalCore, dropletsGroup, pulseRing);
  root.add(plaza);

  // 3. Sleek Levitating Cyber Hover-Car (behind Tyushop, elevated cleanly above grass)
  const carPad = new THREE.Group();
  carPad.position.set(-7.1, 0, -4.35);
  carPad.add(createElevatedDeck(1.68, 0.82, slateMat, lightTrimMat, limeGlow));
  root.add(carPad);

  const hoverCar = new THREE.Group();
  hoverCar.position.set(-7.1, 1.4, -4.35);
  hoverCar.rotation.y = 0.38;

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.38, 1.16),
    darkMetal
  );
  const nose = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.26, 1.06),
    lightTrimMat
  );
  nose.position.set(1.12, -0.05, 0);
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.36, 0.94),
    glassCanopyMat
  );
  cabin.position.set(-0.08, 0.34, 0);
  const spoiler = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.06, 1.18),
    limeGlow
  );
  spoiler.position.set(-1.12, 0.34, 0);
  const sideNeonL = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 0.05, 0.05),
    limeGlow
  );
  sideNeonL.position.set(0, -0.13, 0.59);
  const sideNeonR = sideNeonL.clone();
  sideNeonR.position.z = -0.59;
  const headlight = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.1, 0.9),
    cyanGlow
  );
  headlight.position.set(1.4, -0.02, 0);
  const taillight = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.1, 0.94),
    roseGlow
  );
  taillight.position.set(-1.19, 0.02, 0);

  [
    [-0.78, -0.23, 0.44],
    [-0.78, -0.23, -0.44],
    [0.82, -0.23, 0.44],
    [0.82, -0.23, -0.44],
  ].forEach(([tx, ty, tz]) => {
    const thruster = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.032, 10, 22),
      limeGlow
    );
    thruster.rotation.x = Math.PI / 2;
    thruster.position.set(tx, ty, tz);
    hoverCar.add(thruster);
  });

  hoverCar.add(
    chassis,
    nose,
    cabin,
    spoiler,
    sideNeonL,
    sideNeonR,
    headlight,
    taillight
  );
  root.add(hoverCar);
  animated.push({
    obj: hoverCar,
    baseY: hoverCar.position.y,
    bobAmp: 0.12,
    bobSpeed: 2.0,
    tiltX: 0.04,
    tiltZ: 0.05,
    phase: 1.1,
  });

  // 4. Elevated Holo-Prism Lounge Stage with 3 Orbiting Crystal Satellites (behind ToolYoutubeAI)
  const lounge = new THREE.Group();
  lounge.position.set(7.1, 0, -4.1);
  const loungeTopY = 1.12;
  lounge.add(
    createElevatedDeck(1.65, loungeTopY, slateMat, lightTrimMat, purpleGlow)
  );

  const holoStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.46, 0.82, 18),
    darkMetal
  );
  holoStand.position.y = loungeTopY + 0.48;

  const holoGem = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.46, 0),
    roseGlow
  );
  holoGem.position.y = loungeTopY + 1.56;
  animated.push({
    obj: holoGem,
    baseY: holoGem.position.y,
    bobAmp: 0.15,
    bobSpeed: 1.8,
    spinY: 0.95,
    spinX: 0.35,
    phase: 2.3,
  });

  // 3 Orbiting mini crystal satellites swirling around the prism
  const satellites = new THREE.Group();
  satellites.position.y = loungeTopY + 1.56;
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    const sat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      i === 0 ? purpleGlow : i === 1 ? cyanGlow : roseGlow
    );
    sat.position.set(Math.cos(a) * 0.95, (i - 1) * 0.16, Math.sin(a) * 0.95);
    satellites.add(sat);
  }
  animated.push({
    obj: satellites,
    baseY: satellites.position.y,
    bobAmp: 0.1,
    bobSpeed: 1.5,
    spinY: -1.35,
    phase: 0.7,
  });

  // Pulsing purple holographic ring rising around the prism
  const loungePulse = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.024, 10, 32),
    purpleGlow
  );
  loungePulse.rotation.x = Math.PI / 2;
  loungePulse.position.y = loungeTopY + 0.45;
  animated.push({
    obj: loungePulse,
    baseY: loungeTopY + 0.45,
    pulseRise: 1.5,
    pulseSpeed: 0.8,
    phase: 0.45,
  });

  lounge.add(holoStand, holoGem, satellites, loungePulse);
  root.add(lounge);

  // 5. Twin Gyroscopic Energy Pylons (elevated cleanly on bases)
  [
    { x: -4.2, z: -3.5, glow: cyanGlow, alt: limeGlow },
    { x: 4.2, z: -3.5, glow: roseGlow, alt: purpleGlow },
  ].forEach((p, idx) => {
    const pylon = new THREE.Group();
    pylon.position.set(p.x, 0.25, p.z);
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.65, 16),
      slateMat
    );
    plinth.position.y = 0.05;
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.18, 2.55, 14),
      darkMetal
    );
    mast.position.y = 1.45;
    const capOrb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), p.glow);
    capOrb.position.y = 2.86;

    const gyroA = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.025, 10, 30),
      p.glow
    );
    gyroA.position.y = 2.86;
    const gyroB = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.02, 10, 26),
      p.alt
    );
    gyroB.position.y = 2.86;

    animated.push({
      obj: gyroA,
      baseY: gyroA.position.y,
      spinX: 1.2,
      spinY: 1.4,
      phase: idx * 1.9,
    });
    animated.push({
      obj: gyroB,
      baseY: gyroB.position.y,
      spinY: -1.8,
      spinZ: 1.1,
      phase: idx * 2.5,
    });

    pylon.add(plinth, mast, capOrb, gyroA, gyroB);
    root.add(pylon);
  });

  // 6. Stylish Cyber-Pagoda Garden Lantern Posts along the rear walkway
  [-8.5, -5.5, -2.5, 2.5, 5.5, 8.5].forEach((lx) => {
    const lantern = new THREE.Group();
    lantern.position.set(lx, 0.14, -2.7);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), slateMat);
    plinth.position.y = 0.08;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.075, 0.84, 10),
      darkMetal
    );
    post.position.y = 0.5;
    const bulb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      warmGlow
    );
    bulb.position.y = 0.98;
    const capRoof = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.14, 4),
      darkMetal
    );
    capRoof.rotation.y = Math.PI / 4;
    capRoof.position.y = 1.16;
    lantern.add(plinth, post, bulb, capRoof);
    root.add(lantern);
  });

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return { group: root, animated };
}
