import * as THREE from 'three';

function createPedestal(darkMat, accentMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.56, 20),
    darkMat
  );
  base.position.y = 0.28;
  g.add(base);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.29, 0.018, 10, 28),
    accentMat
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.56;
  g.add(ring);

  return g;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Generates a high-resolution (1024x576) realistic browser UI texture
 * depicting each store's actual website for its 3D interior computer monitor.
 */
function createWebsiteScreenTexture(store) {
  const w = 1024;
  const h = 576;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#091121');
  bg.addColorStop(1, '#111c34');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Browser chrome bar
  ctx.fillStyle = '#0d1629';
  ctx.fillRect(0, 0, w, 54);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 53, w, 2);

  // Traffic lights
  const dots = ['#fb7185', '#fbbf24', '#4ade80'];
  dots.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(28 + idx * 24, 27, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // URL Address bar
  roundRect(ctx, 118, 11, 780, 32, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fill();
  ctx.fillStyle = store.color;
  ctx.beginPath();
  ctx.arc(140, 27, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 17px Inter, system-ui, sans-serif';
  ctx.fillText(store.destination || store.domain, 158, 33);

  // Website Nav Bar
  ctx.fillStyle = store.color;
  roundRect(ctx, 36, 76, 34, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#081222';
  ctx.font = '800 18px Inter, system-ui, sans-serif';
  ctx.fillText(store.title.slice(0, 2).toUpperCase(), 41, 99);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px Inter, system-ui, sans-serif';
  ctx.fillText(store.title, 84, 101);

  // Nav pills on right
  ['Home', 'Features', 'Explore'].forEach((label, i) => {
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '600 16px Inter, system-ui, sans-serif';
    ctx.fillText(label, 710 + i * 95, 99);
  });

  // Store-specific live website layout
  if (store.key === 'game') {
    // TYUSHOP — Tech & Gaming E-Commerce Hero + Product Cards
    const heroGrad = ctx.createLinearGradient(36, 130, 988, 290);
    heroGrad.addColorStop(0, 'rgba(163, 230, 53, 0.25)');
    heroGrad.addColorStop(1, 'rgba(34, 197, 94, 0.08)');
    roundRect(ctx, 36, 132, 952, 162, 20);
    ctx.fillStyle = heroGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(163, 230, 53, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#a3e635';
    ctx.font = '700 15px Inter, system-ui, sans-serif';
    ctx.fillText('NEXT-GEN TECH & GAMING STORE', 68, 174);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px Inter, system-ui, sans-serif';
    ctx.fillText('Build Your Dream Gaming Rig', 68, 224);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 18px Inter, system-ui, sans-serif';
    ctx.fillText('Custom PCs • GPUs • Mechanical Keyboards • Fast Delivery', 68, 260);

    const items = [
      { name: 'RTX 4090 Gaming PC', price: '$2,499', tag: 'HOT' },
      { name: 'Pro RGB Keyboard', price: '$149', tag: 'NEW' },
      { name: '240Hz OLED Monitor', price: '$699', tag: 'SALE' },
    ];
    items.forEach((item, idx) => {
      const x = 36 + idx * 326;
      roundRect(ctx, x, 318, 300, 220, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.stroke();

      roundRect(ctx, x + 20, 338, 66, 26, 13);
      ctx.fillStyle = '#a3e635';
      ctx.fill();
      ctx.fillStyle = '#081222';
      ctx.font = '800 13px Inter, system-ui, sans-serif';
      ctx.fillText(item.tag, x + 36, 356);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.fillText(item.name, x + 20, 412);
      ctx.fillStyle = '#a3e635';
      ctx.font = '800 28px Inter, system-ui, sans-serif';
      ctx.fillText(item.price, x + 20, 456);

      roundRect(ctx, x + 20, 478, 260, 40, 10);
      ctx.fillStyle = '#a3e635';
      ctx.fill();
      ctx.fillStyle = '#081222';
      ctx.font = '800 16px Inter, system-ui, sans-serif';
      ctx.fillText('Shop Now →', x + 98, 504);
    });
  } else if (store.key === 'digital') {
    // CAMPUSFLOWLMS — Learning Dashboard + Course Progress Cards
    roundRect(ctx, 36, 132, 220, 406, 18);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.stroke();

    ['Dashboard', 'My Courses', 'AI Tutor', 'Assignments', 'Grades'].forEach(
      (nav, i) => {
        if (i === 0) {
          roundRect(ctx, 52, 152, 188, 42, 10);
          ctx.fillStyle = '#38bdf8';
          ctx.fill();
          ctx.fillStyle = '#081222';
        } else {
          ctx.fillStyle = '#cbd5e1';
        }
        ctx.font = '700 17px Inter, system-ui, sans-serif';
        ctx.fillText(nav, 72, 179 + i * 56);
      }
    );

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px Inter, system-ui, sans-serif';
    ctx.fillText('CampusFlow Learning Hub', 284, 174);

    const courses = [
      { title: 'AI & Machine Learning', pct: 0.88, label: '88%' },
      { title: 'Full-Stack Web Engineering', pct: 0.74, label: '74%' },
      { title: '3D Graphics & Creative Tech', pct: 0.94, label: '94%' },
    ];
    courses.forEach((c, idx) => {
      const y = 204 + idx * 112;
      roundRect(ctx, 284, y, 704, 94, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.fillText(c.title, 310, y + 38);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '800 20px Inter, system-ui, sans-serif';
      ctx.fillText(c.label, 922, y + 38);

      roundRect(ctx, 310, y + 58, 650, 14, 7);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
      roundRect(ctx, 310, y + 58, 650 * c.pct, 14, 7);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
    });
  } else if (store.key === 'reseller') {
    // ROSECHATAI — Sleek AI Chat Interface
    roundRect(ctx, 36, 132, 230, 406, 18);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.28)';
    ctx.stroke();

    roundRect(ctx, 54, 152, 194, 42, 12);
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 16px Inter, system-ui, sans-serif';
    ctx.fillText('+ New AI Chat', 92, 179);

    ['Smart Assistant', 'Code Helper', 'Workflow Bot', 'Content Writer'].forEach(
      (chat, i) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 16px Inter, system-ui, sans-serif';
        ctx.fillText(`• ${chat}`, 60, 232 + i * 44);
      }
    );

    // Chat bubbles
    roundRect(ctx, 430, 148, 558, 72, 18);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 20px Inter, system-ui, sans-serif';
    ctx.fillText('Build an automated AI customer workflow for me', 460, 191);

    roundRect(ctx, 294, 242, 620, 176, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.font = '800 18px Inter, system-ui, sans-serif';
    ctx.fillText('RoseChatAI Assistant', 322, 278);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 19px Inter, system-ui, sans-serif';
    ctx.fillText('Ready! Your intelligent chat pipeline is active:', 322, 318);
    ctx.fillText('✓ Instant 24/7 Smart Replies', 322, 352);
    ctx.fillText('✓ Multi-Language AI Automation', 322, 386);

    // Input bar
    roundRect(ctx, 294, 466, 694, 66, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 19px Inter, system-ui, sans-serif';
    ctx.fillText('Ask RoseChatAI anything...', 322, 506);
  } else {
    // TOOLYOUTUBEAI — Creator Studio & Analytics Dashboard
    const stats = [
      { label: 'TOTAL VIEWS', val: '1.48M', delta: '+24%' },
      { label: 'AI SCRIPTS', val: '312', delta: 'LIVE' },
      { label: 'AUTO POSTS', val: '98.4%', delta: 'ACTIVE' },
    ];
    stats.forEach((s, i) => {
      const x = 36 + i * 326;
      roundRect(ctx, x, 132, 300, 126, 18);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.42)';
      ctx.stroke();

      ctx.fillStyle = '#c084fc';
      ctx.font = '700 14px Inter, system-ui, sans-serif';
      ctx.fillText(s.label, x + 24, 166);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 38px Inter, system-ui, sans-serif';
      ctx.fillText(s.val, x + 24, 218);
      ctx.fillStyle = '#4ade80';
      ctx.font = '800 16px Inter, system-ui, sans-serif';
      ctx.fillText(s.delta, x + 216, 218);
    });

    // Analytics Chart Area
    roundRect(ctx, 36, 282, 952, 256, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px Inter, system-ui, sans-serif';
    ctx.fillText('YouTube & Facebook AI Growth Studio', 68, 326);

    // Glowing bar chart
    const bars = [90, 125, 110, 155, 140, 175, 160, 195, 182, 215];
    bars.forEach((bh, i) => {
      const bx = 74 + i * 88;
      const grad = ctx.createLinearGradient(0, 510 - bh, 0, 510);
      grad.addColorStop(0, '#c084fc');
      grad.addColorStop(1, '#6d28d9');
      roundRect(ctx, bx, 512 - bh * 0.72, 54, bh * 0.72, 10);
      ctx.fillStyle = grad;
      ctx.fill();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds a complete 3D Desktop Computer Workstation (Widescreen Monitor showing
 * the store's real website UI, Aluminum Stand, RGB Keyboard, Mouse, & Mini PC Tower).
 */
function createComputerWorkstation(store, darkMetal, silverMetal, accentGlow) {
  const desk = new THREE.Group();
  desk.name = `ComputerWorkstation_${store.key}`;

  // Monitor Stand
  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.02, 0.22),
    silverMetal
  );
  basePlate.position.set(0, 0.01, -0.02);
  const neck = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.24, 0.045),
    silverMetal
  );
  neck.position.set(0, 0.13, -0.06);

  // Widescreen Bezel (16:9 aspect ratio)
  const monitorW = 1.02;
  const monitorH = 0.58;
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(monitorW, monitorH, 0.042),
    darkMetal
  );
  bezel.position.set(0, 0.44, -0.02);

  // Subtle neon back-glow strip behind monitor
  const backGlow = new THREE.Mesh(
    new THREE.BoxGeometry(monitorW - 0.08, monitorH - 0.08, 0.015),
    accentGlow
  );
  backGlow.position.set(0, 0.44, -0.045);

  // High-res Website Screen Display
  const screenTex = createWebsiteScreenTexture(store);
  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTex,
    toneMapped: false,
  });
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(monitorW - 0.06, monitorH - 0.06),
    screenMat
  );
  screenMesh.position.set(0, 0.44, 0.004);

  // Sleek RGB Backlit Keyboard
  const kbBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.022, 0.17),
    darkMetal
  );
  kbBase.position.set(-0.06, 0.012, 0.22);
  const kbGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.008, 0.13),
    accentGlow
  );
  kbGlow.position.set(-0.06, 0.024, 0.22);

  // Wireless Mouse
  const mouse = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.032, 0.045, 6, 10),
    darkMetal
  );
  mouse.rotation.x = Math.PI / 2;
  mouse.position.set(0.32, 0.02, 0.22);
  const mouseWheel = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.014, 0.025),
    accentGlow
  );
  mouseWheel.position.set(0.32, 0.038, 0.2);

  // Compact Desk PC Tower on the right of the monitor
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.42, 0.34),
    darkMetal
  );
  tower.position.set(0.7, 0.21, -0.04);
  const towerStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.34, 0.02),
    accentGlow
  );
  towerStrip.position.set(0.7, 0.21, 0.132);

  desk.add(
    basePlate,
    neck,
    bezel,
    backGlow,
    screenMesh,
    kbBase,
    kbGlow,
    mouse,
    mouseWheel,
    tower,
    towerStrip
  );
  return desk;
}

function tagClickable(root, storeKey, clickableStores) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.userData.storeKey = storeKey;
      clickableStores.push(obj);
    }
  });
}

/**
 * Builds themed 3D interior furniture, showcase items, and a live-website
 * Computer Workstation inside every one of the 4 homes.
 */
export function createStoreInteriors(stores, clickableStores) {
  const root = new THREE.Group();
  root.name = 'StoreInteriorItems';
  const animatedItems = [];

  const darkMetal = new THREE.MeshStandardMaterial({
    color: '#162033',
    roughness: 0.35,
    metalness: 0.72,
  });
  const silverMetal = new THREE.MeshStandardMaterial({
    color: '#94a3b8',
    roughness: 0.28,
    metalness: 0.8,
  });

  const floorY = 0.48;
  const counterTopY = 1.02;

  for (const store of stores) {
    const cx = store.centerX;
    const storeGroup = new THREE.Group();
    storeGroup.name = `Interior_${store.key}`;

    const accentGlow = new THREE.MeshStandardMaterial({
      color: store.color,
      emissive: new THREE.Color(store.color),
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.15,
    });
    const softGlow = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: new THREE.Color(store.color),
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.1,
    });

    // === COMPUTER WORKSTATION SHOWING THE REAL WEBSITE UI IN EVERY HOME ===
    const computer = createComputerWorkstation(
      store,
      darkMetal,
      silverMetal,
      accentGlow
    );
    computer.position.set(cx - 0.08, counterTopY, -0.14);
    storeGroup.add(computer);

    // === STORE-THEMED SIDE DISPLAYS ===
    if (store.key === 'game') {
      const leftPed = createPedestal(darkMetal, accentGlow);
      leftPed.position.set(cx - 1.32, floorY, 0.24);
      storeGroup.add(leftPed);

      const pc = new THREE.Group();
      pc.position.set(cx - 1.32, floorY + 0.88, 0.24);
      const pcCase = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.58, 0.4),
        darkMetal
      );
      pc.add(pcCase);
      for (let i = 0; i < 3; i += 1) {
        const fan = new THREE.Mesh(
          new THREE.TorusGeometry(0.06, 0.013, 10, 20),
          accentGlow
        );
        fan.position.set(0, -0.16 + i * 0.16, 0.205);
        pc.add(fan);
      }
      storeGroup.add(pc);

      const rightPed = createPedestal(darkMetal, accentGlow);
      rightPed.position.set(cx + 1.32, floorY, 0.24);
      storeGroup.add(rightPed);

      const pad = new THREE.Group();
      pad.position.set(cx + 1.32, floorY + 0.92, 0.24);
      const padBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.19, 0.1),
        darkMetal
      );
      const gripL = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.05, 0.22, 12),
        darkMetal
      );
      gripL.position.set(-0.19, -0.09, 0);
      gripL.rotation.z = 0.28;
      const gripR = gripL.clone();
      gripR.position.x = 0.19;
      gripR.rotation.z = -0.28;
      const padStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.032, 0.11),
        accentGlow
      );
      padStrip.position.y = 0.05;
      pad.add(padBody, gripL, gripR, padStrip);
      storeGroup.add(pad);
      animatedItems.push({ obj: pad, baseY: pad.position.y, spin: 0.9, phase: 0.4 });
    } else if (store.key === 'digital') {
      const leftPed = createPedestal(darkMetal, accentGlow);
      leftPed.position.set(cx - 1.32, floorY, 0.24);
      storeGroup.add(leftPed);

      ['#38bdf8', '#818cf8', '#22d3ee'].forEach((hex, idx) => {
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.4 - idx * 0.03, 0.07, 0.28),
          new THREE.MeshStandardMaterial({
            color: hex,
            roughness: 0.4,
            metalness: 0.15,
          })
        );
        book.position.set(cx - 1.32, floorY + 0.6 + idx * 0.074, 0.24);
        book.rotation.y = (idx - 1) * 0.18;
        storeGroup.add(book);
      });

      const cap = new THREE.Group();
      cap.position.set(cx - 1.32, floorY + 1.0, 0.24);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.028, 0.38),
        darkMetal
      );
      board.rotation.y = Math.PI / 4;
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 0.11, 16),
        darkMetal
      );
      crown.position.y = -0.065;
      const tassel = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 10),
        accentGlow
      );
      tassel.position.set(0.2, -0.05, 0);
      cap.add(board, crown, tassel);
      storeGroup.add(cap);
      animatedItems.push({ obj: cap, baseY: cap.position.y, spin: 0.7, phase: 1.2 });

      const rightPed = createPedestal(darkMetal, accentGlow);
      rightPed.position.set(cx + 1.32, floorY, 0.24);
      storeGroup.add(rightPed);

      const globe = new THREE.Group();
      globe.position.set(cx + 1.32, floorY + 0.94, 0.24);
      const sphere = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.19, 1),
        softGlow
      );
      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.015, 10, 28),
        accentGlow
      );
      orbit.rotation.x = 1.1;
      globe.add(sphere, orbit);
      storeGroup.add(globe);
      animatedItems.push({
        obj: globe,
        baseY: globe.position.y,
        spin: 1.0,
        phase: 2.1,
      });
    } else if (store.key === 'reseller') {
      const leftPed = createPedestal(darkMetal, accentGlow);
      leftPed.position.set(cx - 1.32, floorY, 0.24);
      storeGroup.add(leftPed);

      const bubbles = new THREE.Group();
      bubbles.position.set(cx - 1.32, floorY + 0.94, 0.24);
      const b1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.2, 0.09),
        accentGlow
      );
      b1.position.set(-0.04, 0.08, 0);
      const b2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.17, 0.085),
        softGlow
      );
      b2.position.set(0.08, -0.13, 0.05);
      bubbles.add(b1, b2);
      storeGroup.add(bubbles);
      animatedItems.push({
        obj: bubbles,
        baseY: bubbles.position.y,
        spin: 0.65,
        phase: 2.8,
      });

      const rightPed = createPedestal(darkMetal, accentGlow);
      rightPed.position.set(cx + 1.32, floorY, 0.24);
      storeGroup.add(rightPed);

      const core = new THREE.Group();
      core.position.set(cx + 1.32, floorY + 0.96, 0.24);
      const octa = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.17, 0),
        accentGlow
      );
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.014, 10, 28),
        softGlow
      );
      ringA.rotation.x = Math.PI / 3;
      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.013, 10, 28),
        accentGlow
      );
      ringB.rotation.y = Math.PI / 3;
      core.add(octa, ringA, ringB);
      storeGroup.add(core);
      animatedItems.push({ obj: core, baseY: core.position.y, spin: 1.2, phase: 0.9 });
    } else if (store.key === 'youtube') {
      const tripod = new THREE.Group();
      tripod.position.set(cx - 1.32, floorY, 0.24);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.028, 1.0, 12),
        darkMetal
      );
      pole.position.y = 0.5;
      const baseFoot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.24, 0.05, 16),
        darkMetal
      );
      baseFoot.position.y = 0.025;
      const ringLight = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.028, 12, 28),
        softGlow
      );
      ringLight.position.y = 1.18;
      tripod.add(pole, baseFoot, ringLight);
      storeGroup.add(tripod);

      const rightPed = createPedestal(darkMetal, accentGlow);
      rightPed.position.set(cx + 1.32, floorY, 0.24);
      storeGroup.add(rightPed);

      const cam = new THREE.Group();
      cam.position.set(cx + 1.32, floorY + 0.92, 0.24);
      const camBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.22, 0.26),
        darkMetal
      );
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.09, 0.15, 16),
        silverMetal
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.z = 0.18;
      const recDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 10),
        accentGlow
      );
      recDot.position.set(0.13, 0.07, 0.14);
      cam.add(camBody, lens, recDot);
      storeGroup.add(cam);
      animatedItems.push({ obj: cam, baseY: cam.position.y, spin: 0.75, phase: 3.1 });
    }

    tagClickable(storeGroup, store.key, clickableStores);
    root.add(storeGroup);
  }

  return { group: root, animatedItems };
}
