import * as THREE from 'three';
import { ENVIRONMENT_THEMES } from '../game/openWorldCampaign';
import { buildPineOutpostEnvironment } from './pineOutpostBuilder';

// Dedicated isolated Battle Arena coordinates far away from the peaceful Lobby
export const ARENA_ORIGIN = new THREE.Vector3(340, 0, 340);

/**
 * Builds and cleanly disposes distinct stylized low-poly 3D Battle Arenas
 * for all 8 campaign chapters + survival/endless/boss modes.
 */
export function createBattleArenaBuilder(scene) {
  const arenaRoot = new THREE.Group();
  arenaRoot.name = 'DedicatedBattleArena';
  arenaRoot.visible = false;
  scene.add(arenaRoot);

  let weatherPoints = null;
  let weatherVelocities = [];
  let animatedProps = [];
  let coverBoxes = [];
  let customUpdater = null;
  let activeRadius = 26;

  const disposeNode = (obj) => {
    obj.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        } else {
          if (child.material.map) child.material.map.dispose();
          child.material.dispose();
        }
      }
    });
  };

  const clearArena = () => {
    while (arenaRoot.children.length > 0) {
      const child = arenaRoot.children[0];
      arenaRoot.remove(child);
      disposeNode(child);
    }
    weatherPoints = null;
    weatherVelocities = [];
    animatedProps = [];
    coverBoxes = [];
    customUpdater = null;
    arenaRoot.visible = false;
  };

  const makeFloorTexture = (groundHex, gridHex) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = groundHex;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic grain
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let i = 0; i < 140; i += 1) {
      ctx.fillRect((i * 53) % 256, (i * 97) % 256, 4, 4);
    }

    // Tactical grid lines
    ctx.strokeStyle = gridHex;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 254, 254);
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.moveTo(0, 128);
    ctx.lineTo(256, 128);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const addCoverProp = (x, z, w, h, d, mat, accentMat = null) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(ARENA_ORIGIN.x + x, h * 0.5, ARENA_ORIGIN.z + z);
    arenaRoot.add(mesh);
    if (accentMat) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.12, d + 0.08), accentMat);
      cap.position.set(ARENA_ORIGIN.x + x, h + 0.06, ARENA_ORIGIN.z + z);
      arenaRoot.add(cap);
    }
    coverBoxes.push({
      x: ARENA_ORIGIN.x + x,
      z: ARENA_ORIGIN.z + z,
      hw: w * 0.5 + 0.45,
      hd: d * 0.5 + 0.45,
    });
  };

  const addTree = (x, z, trunkMat, leafMat, scale = 1) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, 2.2 * scale, 6), trunkMat);
    trunk.position.y = 1.1 * scale;
    const crown1 = new THREE.Mesh(new THREE.ConeGeometry(1.5 * scale, 2.6 * scale, 7), leafMat);
    crown1.position.y = 3.0 * scale;
    const crown2 = new THREE.Mesh(new THREE.ConeGeometry(1.1 * scale, 2.1 * scale, 7), leafMat);
    crown2.position.y = 4.3 * scale;
    g.add(trunk, crown1, crown2);
    g.position.set(ARENA_ORIGIN.x + x, 0, ARENA_ORIGIN.z + z);
    arenaRoot.add(g);
    coverBoxes.push({ x: ARENA_ORIGIN.x + x, z: ARENA_ORIGIN.z + z, hw: 0.75, hd: 0.75 });
  };

  const buildArena = (envKey = 'training', radius = 24) => {
    clearArena();
    const theme = ENVIRONMENT_THEMES[envKey] || ENVIRONMENT_THEMES.training;
    activeRadius = Math.max(20, Math.min(38, radius));

    // 1. Arena ground slab + glowing tactical perimeter ring
    const floorTex = makeFloorTexture(theme.groundColor, theme.gridColor);
    const groundMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.85,
      metalness: 0.12,
    });
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(activeRadius + 5, activeRadius + 6, 0.6, 36), groundMat);
    ground.position.set(ARENA_ORIGIN.x, -0.3, ARENA_ORIGIN.z);
    arenaRoot.add(ground);

    const accentMat = new THREE.MeshStandardMaterial({
      color: theme.accentColor,
      emissive: new THREE.Color(theme.accentColor),
      emissiveIntensity: 1.3,
      roughness: 0.25,
    });
    const propMat = new THREE.MeshStandardMaterial({
      color: theme.propColor,
      roughness: 0.6,
      metalness: 0.35,
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.45,
      metalness: 0.65,
    });

    // Perimeter glowing boundary ring + 12 energy pylons
    const boundaryRing = new THREE.Mesh(
      new THREE.TorusGeometry(activeRadius, 0.14, 10, 48),
      accentMat
    );
    boundaryRing.rotation.x = Math.PI / 2;
    boundaryRing.position.set(ARENA_ORIGIN.x, 0.16, ARENA_ORIGIN.z);
    arenaRoot.add(boundaryRing);

    const pylonCount = 12;
    for (let i = 0; i < pylonCount; i += 1) {
      const a = (i / pylonCount) * Math.PI * 2;
      const px = ARENA_ORIGIN.x + Math.cos(a) * (activeRadius + 0.6);
      const pz = ARENA_ORIGIN.z + Math.sin(a) * (activeRadius + 0.6);
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.2, 0.75), darkSteelMat);
      pylon.position.set(px, 2.1, pz);
      pylon.rotation.y = -a;
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), accentMat);
      beacon.position.set(px, 4.75, pz);
      arenaRoot.add(pylon, beacon);
      animatedProps.push({ obj: beacon, baseY: 4.75, phase: i * 0.7, spin: 1.6 });
    }

    // Center checkpoint / spawn pad
    const spawnPad = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.1, 24), accentMat);
    spawnPad.rotation.x = -Math.PI / 2;
    spawnPad.position.set(ARENA_ORIGIN.x, 0.04, ARENA_ORIGIN.z + activeRadius * 0.45);
    arenaRoot.add(spawnPad);

    // 2. Environment-specific tactical cover & landmarks
    const ringR = activeRadius * 0.46;
    if (envKey === 'training') {
      // Symmetrical tactical cover walls + holographic range targets
      const spots = [
        [-6, 0, 3.6, 1.5, 0.7],
        [6, 0, 3.6, 1.5, 0.7],
        [0, -7, 4.4, 1.8, 0.8],
        [-9, -8, 2.4, 2.4, 2.4],
        [9, -8, 2.4, 2.4, 2.4],
        [-8, 7, 2.8, 1.4, 0.8],
        [8, 7, 2.8, 1.4, 0.8],
      ];
      spots.forEach(([x, z, w, h, d]) => addCoverProp(x, z, w, h, d, propMat, accentMat));
    } else if (envKey === 'village') {
      const roofMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.7 });
      const wallMat = new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.8 });
      [
        [-9, -6],
        [9, -6],
        [-10, 6],
        [10, 6],
      ].forEach(([x, z]) => {
        addCoverProp(x, z, 4.2, 2.8, 3.6, wallMat);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.8, 4), roofMat);
        roof.position.set(ARENA_ORIGIN.x + x, 3.7, ARENA_ORIGIN.z + z);
        roof.rotation.y = Math.PI / 4;
        arenaRoot.add(roof);
      });
      addCoverProp(0, -2, 2.4, 1.1, 2.4, propMat, accentMat);
    } else if (envKey === 'forest') {
      // Stylized Pine Ridge Outpost Battle Arena (tiered alpine pines, cobblestone trail, Tesla pylons, containers!)
      const pineOutpost = buildPineOutpostEnvironment(arenaRoot, {
        originX: ARENA_ORIGIN.x,
        originZ: ARENA_ORIGIN.z,
        radius: activeRadius,
      });
      customUpdater = (t) => pineOutpost.update(t);
    } else if (envKey === 'desert') {
      const sandMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.85 });
      [
        [-8, -5, 3.5, 3.2, 2.2],
        [8, -5, 3.5, 3.2, 2.2],
        [0, -9, 5.2, 2.4, 1.6],
        [-7, 6, 2.8, 1.8, 2.8],
        [7, 6, 2.8, 1.8, 2.8],
      ].forEach(([x, z, w, h, d]) => addCoverProp(x, z, w, h, d, sandMat, accentMat));
    } else if (envKey === 'city') {
      [
        [-9, -7, 4.2, 7.5, 4.2],
        [9, -7, 4.2, 8.8, 4.2],
        [-10, 5, 3.8, 6.2, 3.8],
        [10, 5, 3.8, 6.8, 3.8],
        [-3.5, -1, 3.2, 1.3, 0.8],
        [3.5, -1, 3.2, 1.3, 0.8],
      ].forEach(([x, z, w, h, d]) => addCoverProp(x, z, w, h, d, propMat, accentMat));
    } else if (envKey === 'laboratory') {
      // Glowing stasis tubes & central reactor
      const tubeMat = new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: new THREE.Color('#06b6d4'),
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.72,
      });
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const x = Math.cos(a) * ringR;
        const z = Math.sin(a) * ringR;
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.2, 12), tubeMat);
        pod.position.set(ARENA_ORIGIN.x + x, 2.1, ARENA_ORIGIN.z + z);
        arenaRoot.add(pod);
        coverBoxes.push({ x: ARENA_ORIGIN.x + x, z: ARENA_ORIGIN.z + z, hw: 1.4, hd: 1.4 });
      }
      addCoverProp(0, -3, 2.6, 5.2, 2.6, darkSteelMat, accentMat);
    } else if (envKey === 'base') {
      [
        [-8, -8, 5.0, 3.2, 1.4],
        [8, -8, 5.0, 3.2, 1.4],
        [-10, 2, 1.6, 3.0, 5.2],
        [10, 2, 1.6, 3.0, 5.2],
        [0, -4, 4.4, 1.6, 1.4],
      ].forEach(([x, z, w, h, d]) => addCoverProp(x, z, w, h, d, darkSteelMat, accentMat));
    } else {
      // Final Boss World: obsidian pillars + floating crimson crystals
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        const x = Math.cos(a) * (activeRadius * 0.56);
        const z = Math.sin(a) * (activeRadius * 0.56);
        addCoverProp(x, z, 1.9, 5.4, 1.9, propMat, accentMat);
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), accentMat);
        crystal.position.set(ARENA_ORIGIN.x + x, 7.2, ARENA_ORIGIN.z + z);
        arenaRoot.add(crystal);
        animatedProps.push({ obj: crystal, baseY: 7.2, phase: i * 0.9, spin: 2.2 });
      }
    }

    // 3. Atmospheric Weather Particles (pooled Points)
    const pCount = 90;
    const positions = new Float32Array(pCount * 3);
    weatherVelocities = [];
    const isRain = theme.weather === 'rain' || theme.weather === 'storm';
    const isRising = theme.weather === 'embers' || theme.weather === 'sparks';
    for (let i = 0; i < pCount; i += 1) {
      positions[i * 3] = ARENA_ORIGIN.x + (Math.random() - 0.5) * activeRadius * 2.1;
      positions[i * 3 + 1] = Math.random() * 14 + 0.5;
      positions[i * 3 + 2] = ARENA_ORIGIN.z + (Math.random() - 0.5) * activeRadius * 2.1;
      weatherVelocities.push({
        vx: theme.weather === 'dust' ? 3.5 : (Math.random() - 0.5) * 0.8,
        vy: isRain ? -11 : isRising ? 1.8 : -0.6,
        vz: (Math.random() - 0.5) * 0.8,
      });
    }
    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const wMat = new THREE.PointsMaterial({
      color: theme.accentColor,
      size: isRain ? 0.14 : 0.22,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    weatherPoints = new THREE.Points(wGeo, wMat);
    arenaRoot.add(weatherPoints);

    arenaRoot.visible = true;
    return {
      origin: ARENA_ORIGIN.clone(),
      spawnPoint: new THREE.Vector3(ARENA_ORIGIN.x, 0.14, ARENA_ORIGIN.z + activeRadius * 0.45),
      radius: activeRadius,
      theme,
    };
  };

  return {
    arenaRoot,
    buildArena,
    clearArena,
    getOrigin: () => ARENA_ORIGIN,
    getRadius: () => activeRadius,
    getCoverBoxes: () => coverBoxes,

    update({ t, dt }) {
      if (!arenaRoot.visible) return;
      customUpdater?.(t);
      for (const item of animatedProps) {
        item.obj.position.y = item.baseY + Math.sin(t * 2.4 + item.phase) * 0.35;
        item.obj.rotation.y = t * item.spin + item.phase;
      }
      if (weatherPoints) {
        const pos = weatherPoints.geometry.attributes.position;
        for (let i = 0; i < weatherVelocities.length; i += 1) {
          const v = weatherVelocities[i];
          let x = pos.getX(i) + v.vx * dt;
          let y = pos.getY(i) + v.vy * dt;
          let z = pos.getZ(i) + v.vz * dt;
          if (y < 0.2) y = 14;
          if (y > 14.5) y = 0.4;
          if (Math.abs(x - ARENA_ORIGIN.x) > activeRadius * 1.1) {
            x = ARENA_ORIGIN.x - Math.sign(x - ARENA_ORIGIN.x) * activeRadius;
          }
          pos.setXYZ(i, x, y, z);
        }
        pos.needsUpdate = true;
      }
    },

    dispose() {
      clearArena();
      scene.remove(arenaRoot);
    },
  };
}
