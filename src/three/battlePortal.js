import * as THREE from 'three';

function createPortalBannerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Sleek dark-glass rounded badge
  const r = 24;
  ctx.fillStyle = 'rgba(10, 16, 34, 0.88)';
  ctx.beginPath();
  ctx.roundRect(12, 12, canvas.width - 24, canvas.height - 24, r);
  ctx.fill();

  const grad = ctx.createLinearGradient(12, 12, canvas.width - 12, canvas.height - 12);
  grad.addColorStop(0, '#38bdf8');
  grad.addColorStop(0.5, '#a855f7');
  grad.addColorStop(1, '#f43f5e');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('SHADOW WARFARE · 8 CHAPTERS', canvas.width / 2, 54);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px system-ui, -apple-system, sans-serif';
  ctx.fillText('⚔ BATTLE ARENA', canvas.width / 2, 106);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dedicated 3D Battle Portal placed in the peaceful Main Lobby plaza.
 * Features animated energy rings, swirling vortex, rising particles, floating sign,
 * click raycasting, and proximity detection for "Press E to Enter Battle Arena".
 */
export function createBattlePortal(clickableTargets) {
  const group = new THREE.Group();
  group.name = 'LobbyBattlePortal';

  // Positioned cleanly in the front-left plaza without blocking the 4 store doors or roads
  const PORTAL_X = -10.8;
  const PORTAL_Z = 7.4;
  group.position.set(PORTAL_X, 0.14, PORTAL_Z);
  group.rotation.y = Math.PI * 0.18;

  const frameMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.32,
    metalness: 0.78,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: new THREE.Color('#38bdf8'),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const violetMat = new THREE.MeshStandardMaterial({
    color: '#a855f7',
    emissive: new THREE.Color('#a855f7'),
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });
  const vortexMat = new THREE.MeshBasicMaterial({
    color: '#6366f1',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Stepped stone/metal plinth
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.75, 0.24, 16), frameMat);
  base1.position.y = 0.12;
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.06, 10, 32), cyanMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.26;
  group.add(base1, baseRing);

  // Twin side pillars + overhead gateway arch
  const pillarGeo = new THREE.BoxGeometry(0.46, 3.6, 0.56);
  const pillarL = new THREE.Mesh(pillarGeo, frameMat);
  pillarL.position.set(-1.75, 2.0, 0);
  const pillarR = new THREE.Mesh(pillarGeo, frameMat);
  pillarR.position.set(1.75, 2.0, 0);

  const stripGeo = new THREE.BoxGeometry(0.1, 3.2, 0.6);
  const stripL = new THREE.Mesh(stripGeo, cyanMat);
  stripL.position.set(-1.75, 2.0, 0);
  const stripR = new THREE.Mesh(stripGeo, violetMat);
  stripR.position.set(1.75, 2.0, 0);

  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.18, 12, 32, Math.PI), frameMat);
  arch.position.set(0, 3.55, 0);

  group.add(pillarL, pillarR, stripL, stripR, arch);

  // Animated counter-rotating energy rings & inner portal vortex
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.065, 10, 36), cyanMat);
  outerRing.position.set(0, 2.25, 0);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.05, 10, 30), violetMat);
  innerRing.position.set(0, 2.25, 0);
  const vortex = new THREE.Mesh(new THREE.CircleGeometry(1.42, 28), vortexMat);
  vortex.position.set(0, 2.25, 0);
  group.add(outerRing, innerRing, vortex);

  // Invisible generous click hitbox so clicking the portal in 3D view opens the Battle Arena menu
  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 4.6, 1.4),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitbox.position.set(0, 2.3, 0);
  hitbox.userData.portalAction = 'battle-arena';
  group.add(hitbox);
  if (Array.isArray(clickableTargets)) {
    clickableTargets.push(hitbox);
  }

  // Floating 3D billboard banner above the arch
  const bannerTex = createPortalBannerTexture();
  const bannerMat = new THREE.MeshBasicMaterial({
    map: bannerTex,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.05), bannerMat);
  banner.position.set(0, 5.45, 0);
  group.add(banner);

  // 28 rising glowing energy particles (reused every frame, zero allocations)
  const particleCount = 28;
  const pPositions = new Float32Array(particleCount * 3);
  const pMeta = [];
  for (let i = 0; i < particleCount; i += 1) {
    const angle = (i / particleCount) * Math.PI * 2;
    const radius = 0.4 + Math.random() * 1.45;
    const y = 0.3 + Math.random() * 4.0;
    pPositions[i * 3] = Math.cos(angle) * radius;
    pPositions[i * 3 + 1] = y;
    pPositions[i * 3 + 2] = Math.sin(angle) * radius * 0.45;
    pMeta.push({
      angle,
      radius,
      speed: 0.75 + Math.random() * 1.0,
      orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.6 + Math.random() * 0.7),
    });
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: '#7dd3fc',
    size: 0.16,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  group.add(particles);

  let wasPlayerNear = false;

  return {
    group,
    hitbox,
    position: group.position,

    snapToGround(heightSampler) {
      if (!heightSampler) return;
      const gy = heightSampler(PORTAL_X, PORTAL_Z);
      if (Number.isFinite(gy)) {
        group.position.y = Math.max(0.14, gy);
      }
    },

    update({ t, dt, camera, playerPos, isPlayMode, isBattleActive }) {
      outerRing.rotation.z = t * 1.1;
      innerRing.rotation.z = -t * 1.65;
      innerRing.rotation.y = Math.sin(t * 1.2) * 0.28;

      const pulse = 0.34 + Math.sin(t * 3.4) * 0.14;
      vortexMat.opacity = pulse;
      vortex.scale.setScalar(0.96 + Math.sin(t * 2.5) * 0.04);

      banner.position.y = 5.45 + Math.sin(t * 2.0) * 0.14;
      if (camera) {
        banner.quaternion.copy(camera.quaternion);
      }

      const posAttr = particleGeo.attributes.position;
      for (let i = 0; i < particleCount; i += 1) {
        const m = pMeta[i];
        let y = posAttr.getY(i) + m.speed * dt;
        if (y > 4.5) y = 0.3;
        m.angle += m.orbitSpeed * dt;
        posAttr.setXYZ(
          i,
          Math.cos(m.angle) * m.radius,
          y,
          Math.sin(m.angle) * m.radius * 0.45
        );
      }
      posAttr.needsUpdate = true;

      let near = false;
      if (isPlayMode && !isBattleActive && playerPos) {
        const dist = Math.hypot(
          playerPos.x - group.position.x,
          playerPos.z - group.position.z
        );
        near = dist < 4.0;
        baseRing.scale.setScalar(near ? 1.08 + Math.sin(t * 8) * 0.04 : 1.0);
      } else {
        baseRing.scale.setScalar(1.0);
      }

      const changed = near !== wasPlayerNear;
      wasPlayerNear = near;
      return { isPlayerNear: near, changed };
    },

    dispose() {
      bannerTex.dispose();
      bannerMat.dispose();
      frameMat.dispose();
      cyanMat.dispose();
      violetMat.dispose();
      vortexMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    },
  };
}
