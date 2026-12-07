import * as THREE from 'three';

export const NIGHT_THEME = {
  bg: new THREE.Color('#060d1f'),
  fog: new THREE.Color('#0f1d38'),
  fogDensity: 0.0032,
  skyTop: new THREE.Color('#030714'),
  skyMid: new THREE.Color('#0b1834'),
  skyHorizon: new THREE.Color('#193054'),
  cloudColor: new THREE.Color('#5a7199'),
  hemiSky: new THREE.Color('#a8c9fa'),
  hemiGround: new THREE.Color('#132436'),
  hemiIntensity: 0.78,
  fillColor: new THREE.Color('#d4e2ff'),
  fillIntensity: 0.98,
  bloomStrength: 0.25,
  bloomRadius: 0.28,
  bloomThreshold: 1.15,
  exposure: 1.04,
};

const SUNSET_GLOW = {
  skyTop: new THREE.Color('#1a2854'),
  skyMid: new THREE.Color('#7f5578'),
  skyHorizon: new THREE.Color('#ff9854'),
  cloudColor: new THREE.Color('#ffd0aa'),
  fog: new THREE.Color('#e8a388'),
};

export const DAY_THEME = {
  bg: new THREE.Color('#5aa9f5'),
  fog: new THREE.Color('#cfe6fa'),
  fogDensity: 0.0022,
  skyTop: new THREE.Color('#1462bd'),
  skyMid: new THREE.Color('#52a3f5'),
  skyHorizon: new THREE.Color('#dceeff'),
  cloudColor: new THREE.Color('#ffffff'),
  hemiSky: new THREE.Color('#eef6ff'),
  hemiGround: new THREE.Color('#4a6b35'),
  hemiIntensity: 1.42,
  fillColor: new THREE.Color('#fff7e6'),
  fillIntensity: 1.72,
  bloomStrength: 0.11,
  bloomRadius: 0.22,
  bloomThreshold: 1.58,
  exposure: 1.03,
};

const SNOW_NIGHT_TINT = new THREE.Color('#1f3454');
const SNOW_DAY_TINT = new THREE.Color('#8eb4d6');
const SNOW_CLOUD_NIGHT = new THREE.Color('#8ba5c9');
const SNOW_CLOUD_DAY = new THREE.Color('#edf4fc');

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createSoftParticleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Photorealistic Moon surface map (lunar highlands, dark Maria plains, craters, Tycho rays)
function createRealMoonTexture() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seededRand(4207);

  // Base pale warm lunar regolith
  ctx.fillStyle = '#dddcd4';
  ctx.fillRect(0, 0, w, h);

  // Subtle large-scale albedo mottling
  for (let i = 0; i < 160; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 14 + rand() * 44;
    const bright = rand() > 0.48;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(
      0,
      bright ? 'rgba(246, 244, 236, 0.22)' : 'rgba(130, 136, 148, 0.18)'
    );
    g.addColorStop(1, 'rgba(180, 182, 186, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Realistic lunar Maria (dark basaltic plains arranged naturally across the near side)
  const maria = [
    { x: 0.34, y: 0.42, rx: 0.12, ry: 0.15, a: 0.52 }, // Oceanus Procellarum
    { x: 0.44, y: 0.34, rx: 0.085, ry: 0.095, a: 0.55 }, // Mare Imbrium
    { x: 0.55, y: 0.36, rx: 0.06, ry: 0.075, a: 0.52 }, // Mare Serenitatis
    { x: 0.6, y: 0.48, rx: 0.068, ry: 0.072, a: 0.56 }, // Mare Tranquillitatis
    { x: 0.66, y: 0.56, rx: 0.048, ry: 0.06, a: 0.48 }, // Mare Fecunditatis
    { x: 0.71, y: 0.41, rx: 0.036, ry: 0.042, a: 0.58 }, // Mare Crisium
    { x: 0.47, y: 0.57, rx: 0.055, ry: 0.05, a: 0.42 }, // Mare Nubium
    { x: 0.39, y: 0.58, rx: 0.04, ry: 0.042, a: 0.44 }, // Mare Humorum
  ];

  for (const m of maria) {
    for (let k = 0; k < 5; k += 1) {
      const cx = (m.x + (rand() - 0.5) * m.rx * 0.7) * w;
      const cy = (m.y + (rand() - 0.5) * m.ry * 0.7) * h;
      const rad = (m.rx * 0.65 + rand() * m.rx * 0.55) * w;
      const g = ctx.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad);
      g.addColorStop(0, `rgba(98, 104, 118, ${m.a * 0.55})`);
      g.addColorStop(0.65, `rgba(118, 124, 136, ${m.a * 0.35})`);
      g.addColorStop(1, 'rgba(140, 145, 155, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Impact craters with bright rims & subtle shadowed bowls
  for (let i = 0; i < 220; i += 1) {
    const cx = rand() * w;
    const cy = 12 + rand() * (h - 24);
    const r = 1.4 + Math.pow(rand(), 2.8) * 11;
    // Shadowed bowl
    ctx.fillStyle = `rgba(92, 96, 108, ${0.18 + rand() * 0.24})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // Sunlit rim crescent
    ctx.strokeStyle = `rgba(248, 246, 238, ${0.22 + rand() * 0.25})`;
    ctx.lineWidth = Math.max(0.7, r * 0.16);
    ctx.beginPath();
    ctx.arc(cx - r * 0.12, cy - r * 0.12, r * 0.92, -Math.PI * 0.85, Math.PI * 0.2);
    ctx.stroke();
  }

  // Bright Tycho crater & subtle radiating ejecta streaks
  const tx = w * 0.49;
  const ty = h * 0.74;
  ctx.save();
  ctx.translate(tx, ty);
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    const len = 18 + rand() * 44;
    ctx.save();
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, 'rgba(252, 250, 242, 0.42)');
    g.addColorStop(1, 'rgba(252, 250, 242, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, -1.1, len, 2.2);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(255, 253, 248, 0.75)';
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createRealMoonHaloTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, 'rgba(235, 244, 255, 0.75)');
  grad.addColorStop(0.16, 'rgba(205, 224, 255, 0.42)');
  grad.addColorStop(0.4, 'rgba(148, 184, 240, 0.16)');
  grad.addColorStop(0.7, 'rgba(92, 130, 200, 0.05)');
  grad.addColorStop(1, 'rgba(60, 96, 170, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Vivid radiant golden-yellow Sun disc (pops unmistakably against bright blue sky & white clouds!)
function createRealSunDiscTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, 'rgba(255, 253, 214, 1)');
  grad.addColorStop(0.32, 'rgba(254, 240, 100, 1)');
  grad.addColorStop(0.46, 'rgba(250, 204, 21, 0.98)');
  grad.addColorStop(0.58, 'rgba(245, 158, 11, 0.72)');
  grad.addColorStop(0.76, 'rgba(251, 146, 60, 0.26)');
  grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Vivid animated golden sunbeams + glowing sunlit corona
function createRealSunCoronaTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;

  // Rich warm golden glow halo
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, 'rgba(254, 240, 138, 0.96)');
  grad.addColorStop(0.2, 'rgba(250, 204, 21, 0.65)');
  grad.addColorStop(0.45, 'rgba(245, 158, 11, 0.26)');
  grad.addColorStop(0.75, 'rgba(251, 146, 60, 0.08)');
  grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Crisp, pretty golden sunbeams radiating outward
  ctx.save();
  ctx.translate(cx, cx);
  const rayCount = 12;
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (i / rayCount) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    const lg = ctx.createLinearGradient(0, 0, cx * 0.96, 0);
    lg.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
    lg.addColorStop(0.42, 'rgba(250, 204, 21, 0.48)');
    lg.addColorStop(0.8, 'rgba(245, 158, 11, 0.14)');
    lg.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(cx * 0.96, -20);
    ctx.lineTo(cx * 0.96, 20);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Photorealistic fluffy cumulus cloud sprite with sunlit billowing tops & soft shadowed base
function createRealCloudTexture(variant = 0) {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seededRand(901 + variant * 137);

  ctx.clearRect(0, 0, w, h);

  // Build volumetric puffs: flat misty base + billowing sunlit domes on top
  const puffs = [];
  const mainCount = 22 + (variant % 3) * 5;
  for (let i = 0; i < mainCount; i += 1) {
    const t = i / (mainCount - 1);
    const arch = Math.sin(t * Math.PI); // taller in center, tapered at ends
    const x = w * (0.14 + t * 0.72) + (rand() - 0.5) * 34;
    const baseLine = h * 0.66;
    const lift = arch * (52 + rand() * 38);
    const y = baseLine - lift * (0.3 + rand() * 0.7);
    const r = (28 + arch * 36) * (0.72 + rand() * 0.55);
    puffs.push({ x, y, r, heightRatio: (baseLine - y) / (h * 0.48) });
  }

  // Wispy feathered edge tendrils
  for (let i = 0; i < 18; i += 1) {
    const side = rand() > 0.5 ? 1 : -1;
    const x = w * 0.5 + side * (75 + rand() * 145);
    const y = h * (0.52 + (rand() - 0.4) * 0.26);
    const r = 24 + rand() * 38;
    puffs.push({ x, y, r, heightRatio: 0.25 + rand() * 0.35, wisp: true });
  }

  // Sort back-to-front so sunlit tops layer cleanly over soft shadowed bases
  puffs.sort((a, b) => b.y - a.y);

  // Pass 1: Soft volumetric cloud base shadow (cool pale blue-gray underside)
  for (const p of puffs) {
    const sx = p.x;
    const sy = p.y + p.r * 0.26;
    const sr = p.r * 1.15;
    const g = ctx.createRadialGradient(sx, sy, sr * 0.08, sx, sy, sr);
    const alpha = p.wisp ? 0.14 : 0.26;
    g.addColorStop(0, `rgba(176, 192, 214, ${alpha})`);
    g.addColorStop(0.55, `rgba(192, 206, 224, ${alpha * 0.55})`);
    g.addColorStop(1, 'rgba(196, 210, 228, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pass 2: Main fluffy white vapor body
  for (const p of puffs) {
    const g = ctx.createRadialGradient(
      p.x - p.r * 0.12,
      p.y - p.r * 0.18,
      p.r * 0.05,
      p.x,
      p.y,
      p.r
    );
    const a = p.wisp ? 0.22 : 0.44 + Math.min(0.22, p.heightRatio * 0.2);
    g.addColorStop(0, `rgba(255, 255, 255, ${a})`);
    g.addColorStop(0.45, `rgba(246, 250, 255, ${a * 0.72})`);
    g.addColorStop(0.78, `rgba(228, 236, 246, ${a * 0.25})`);
    g.addColorStop(1, 'rgba(220, 230, 242, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pass 3: Bright sunlit crown highlights on upper domes
  for (const p of puffs) {
    if (p.wisp || p.heightRatio < 0.35) continue;
    const hx = p.x - p.r * 0.14;
    const hy = p.y - p.r * 0.26;
    const hr = p.r * 0.68;
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    g.addColorStop(0.55, 'rgba(255, 253, 248, 0.22)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gently soften the bottom edge so cumulus clouds sit on a natural atmospheric flat base
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createLinearGradient(0, h * 0.06, 0, h * 0.92);
  mask.addColorStop(0, 'rgba(255,255,255,1)');
  mask.addColorStop(0.68, 'rgba(255,255,255,0.96)');
  mask.addColorStop(0.86, 'rgba(255,255,255,0.38)');
  mask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createSkyAndWeatherSystem(scene) {
  // 1. Photorealistic 360° Real-Life Atmospheric Sky Dome
  //    Includes Rayleigh gradient, sunrise/sunset directional glow, twinkling night stars,
  //    subtle Milky Way band, Moonlight scatter, and high-altitude perspective cirrus wisps.
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(900, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTime: { value: 0 },
        uDayBlend: { value: 0 },
        uSunsetBand: { value: 0 },
        uSnowBlend: { value: 0 },
        uTopColor: { value: NIGHT_THEME.skyTop.clone() },
        uMidColor: { value: NIGHT_THEME.skyMid.clone() },
        uHorizonColor: { value: NIGHT_THEME.skyHorizon.clone() },
        uSunDir: { value: new THREE.Vector3(-0.32, 0.42, -0.85).normalize() },
        uMoonDir: { value: new THREE.Vector3(0.28, 0.44, -0.85).normalize() },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uDayBlend;
        uniform float uSunsetBand;
        uniform float uSnowBlend;
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uMoonDir;
        varying vec3 vDir;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float noise2D(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float amp = 0.5;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 3; i++) {
            v += amp * noise2D(p);
            p = rot * p * 2.04 + vec2(13.7, 7.3);
            amp *= 0.5;
          }
          return v;
        }

        float starField(vec3 dir, float scale, float density, float t) {
          // Conformal stereographic projection of upper hemisphere: zero seams & perfectly round stars
          vec2 uv = dir.xz / (1.0 + max(dir.y, 0.0));
          vec2 gv = fract(uv * scale) - 0.5;
          vec2 id = floor(uv * scale);
          float rnd = hash21(id);
          if (rnd < density) return 0.0;
          vec2 jitter = vec2(hash21(id + 17.1), hash21(id + 53.7)) - 0.5;
          float d = length(gv - jitter * 0.58);
          float twinkle = 0.68 + 0.32 * sin(t * (1.8 + rnd * 3.5) + rnd * 62.83);
          float brightness = smoothstep(0.095, 0.0, d) * ((rnd - density) / (1.0 - density));
          return brightness * twinkle;
        }

        void main() {
          vec3 dir = normalize(vDir);
          float h = clamp(dir.y, 0.0, 1.0);

          // 1. Natural Rayleigh atmospheric sky gradient
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
          col = mix(col, uTopColor, smoothstep(0.18, 0.78, h));

          // Soft atmospheric blend below horizon so there's never a hard ring
          if (dir.y < 0.0) {
            float below = clamp(-dir.y * 4.5, 0.0, 1.0);
            col = mix(uHorizonColor, uHorizonColor * 0.42, below);
          }

          // 2. Real-life directional sunrise / sunset golden-coral horizon band
          vec3 sunDir = normalize(uSunDir);
          float sunAzimuth = max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z))), 0.0);
          float horizonBand = exp(-pow((h - 0.05) * 6.5, 2.0)) * uSunsetBand;
          float sunSideBoost = 0.45 + 0.85 * pow(sunAzimuth, 2.0);
          col += vec3(1.0, 0.52, 0.24) * horizonBand * sunSideBoost * 0.62;
          col += vec3(0.95, 0.38, 0.48) * exp(-pow((h - 0.16) * 5.0, 2.0)) * uSunsetBand * 0.22;

          // 3. Real-life solar Mie atmospheric forward scattering
          float sunDot = max(dot(dir, sunDir), 0.0);
          float sunVis = smoothstep(-0.08, 0.14, sunDir.y) * clamp(uDayBlend * 1.15 + uSunsetBand * 0.7, 0.0, 1.0);
          float clearFactor = 1.0 - uSnowBlend * 0.55;
          float wideScatter = pow(sunDot, 4.5) * 0.28;
          float innerGlow = pow(sunDot, 28.0) * 0.48;
          vec3 sunTint = mix(vec3(1.0, 0.96, 0.86), vec3(1.0, 0.68, 0.36), uSunsetBand);
          col += sunTint * (wideScatter + innerGlow) * sunVis * clearFactor;

          // 4. Real-life night sky: subtle Milky Way & crisp twinkling starfield
          float nightVis = smoothstep(0.68, 0.06, uDayBlend) * (1.0 - uSnowBlend * 0.65);
          if (nightVis > 0.005 && dir.y > 0.02) {
            float horizonFade = smoothstep(0.03, 0.24, dir.y);

            // Subtle Milky Way diagonal dust glow
            vec2 mwUv = vec2(dir.x * 1.4 + dir.z * 0.9, dir.y * 2.1 - dir.x * 0.85);
            float band = exp(-pow(mwUv.y - 0.72, 2.0) * 4.5);
            float mwDust = fbm(mwUv * 3.8 + vec2(1.2, 4.5));
            col += vec3(0.18, 0.25, 0.42) * band * smoothstep(0.36, 0.78, mwDust) * nightVis * horizonFade * 0.38;

            // Multi-scale crisp natural stars
            float s1 = starField(dir, 58.0, 0.955, uTime);
            float s2 = starField(dir + vec3(0.17, 0.09, -0.11), 98.0, 0.972, uTime * 1.3);
            vec3 starCol = mix(vec3(0.78, 0.88, 1.0), vec3(1.0, 0.95, 0.84), hash21(floor(dir.xz * 200.0)));
            col += starCol * (s1 * 1.15 + s2 * 0.72) * nightVis * horizonFade;

            // Real-life Moonlight atmospheric scatter
            vec3 moonDir = normalize(uMoonDir);
            float moonDot = max(dot(dir, moonDir), 0.0);
            float moonVis = smoothstep(-0.05, 0.15, moonDir.y) * nightVis;
            col += vec3(0.55, 0.72, 1.0) * (pow(moonDot, 8.0) * 0.14 + pow(moonDot, 48.0) * 0.26) * moonVis;
          }

          // 5. High-altitude real-life wispy cirrus clouds (perspective-projected to horizon)
          if (dir.y > 0.015) {
            vec2 cloudUv = dir.xz / (dir.y + 0.24);
            vec2 drift1 = cloudUv * 0.42 + vec2(uTime * 0.0065, uTime * 0.0022);
            vec2 drift2 = cloudUv * 0.88 + vec2(uTime * 0.011, -uTime * 0.003);
            float n1 = fbm(drift1);
            float n2 = fbm(drift2 + n1 * 0.75);
            float cirrus = smoothstep(0.54 - uSnowBlend * 0.16, 0.86, n1 * 0.65 + n2 * 0.35);
            float fadeEdge = smoothstep(0.02, 0.22, dir.y) * smoothstep(0.98, 0.55, dir.y);

            vec3 dayCloudCol = mix(vec3(0.96, 0.98, 1.0), vec3(1.0, 0.82, 0.66), uSunsetBand * 0.85);
            vec3 nightCloudCol = vec3(0.24, 0.33, 0.52);
            vec3 cirrusCol = mix(nightCloudCol, dayCloudCol, uDayBlend);
            // Warm silver-lining near sun
            cirrusCol += vec3(1.0, 0.92, 0.78) * pow(sunDot, 10.0) * sunVis * 0.35;

            float cirrusAlpha = cirrus * fadeEdge * mix(0.26, 0.52, uDayBlend) * (1.0 + uSnowBlend * 0.4);
            col = mix(col, cirrusCol, clamp(cirrusAlpha, 0.0, 0.78));
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  skyDome.name = 'RealLifeSkyDome';
  skyDome.renderOrder = -20;
  scene.add(skyDome);

  // 2. Photorealistic Real-Life Sun (anchored at astronomical distance on the sky sphere)
  const sunGroup = new THREE.Group();
  sunGroup.name = 'RealLifeSun';

  const sunDiscMat = new THREE.SpriteMaterial({
    map: createRealSunDiscTexture(),
    transparent: true,
    opacity: 1,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const sunDisc = new THREE.Sprite(sunDiscMat);
  sunDisc.scale.set(66, 66, 1);
  sunDisc.renderOrder = 6;

  const sunCoronaTex = createRealSunCoronaTexture();
  const sunCoronaMat = new THREE.SpriteMaterial({
    map: sunCoronaTex,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const sunCorona = new THREE.Sprite(sunCoronaMat);
  sunCorona.scale.set(225, 225, 1);
  sunCorona.renderOrder = 5;

  // Counter-rotating second layer of golden sunbeams for lively shimmering sun animation!
  const sunCoronaMat2 = new THREE.SpriteMaterial({
    map: sunCoronaTex,
    color: '#fde047',
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const sunCorona2 = new THREE.Sprite(sunCoronaMat2);
  sunCorona2.scale.set(275, 275, 1);
  sunCorona2.renderOrder = 4;

  sunGroup.add(sunCorona2, sunCorona, sunDisc);
  scene.add(sunGroup);

  // 3. Photorealistic Real-Life Full Moon (cratered lunar surface + soft silver atmospheric halo)
  const moonGroup = new THREE.Group();
  moonGroup.name = 'RealLifeMoon';

  const moonSphereMat = new THREE.MeshBasicMaterial({
    map: createRealMoonTexture(),
    color: new THREE.Color('#f4f6ff'),
    transparent: true,
    opacity: 1,
    fog: false,
    toneMapped: false,
  });
  const moonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(13.5, 36, 36),
    moonSphereMat
  );
  // Orient near-side Maria toward the viewer
  moonSphere.rotation.y = -Math.PI * 0.52;
  moonSphere.rotation.z = 0.16;

  const moonHaloMat = new THREE.SpriteMaterial({
    map: createRealMoonHaloTexture(),
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.scale.set(112, 112, 1);

  moonGroup.add(moonHalo, moonSphere);
  scene.add(moonGroup);

  // 4. Two-Layer High-Altitude Photorealistic 3D Cumulus Clouds
  //    Layer A (horizon scenic band: 8°..18° elevation) is immediately visible above the mountains!
  //    Layer B (overhead sky band: 22°..48° elevation) fills the sky when you tilt up!
  const cloudRingGroup = new THREE.Group();
  cloudRingGroup.name = 'RealLifeCumulusClouds';
  const cloudTextures = [
    createRealCloudTexture(0),
    createRealCloudTexture(1),
    createRealCloudTexture(2),
  ];

  const rand = seededRand(2026);
  const cumulusClouds = [];
  const cloudCount = 18;

  for (let i = 0; i < cloudCount; i += 1) {
    const isHorizonBand = i < 11;
    const bandIdx = isHorizonBand ? i : i - 11;
    const bandTotal = isHorizonBand ? 11 : 7;
    const angle = (bandIdx / bandTotal) * Math.PI * 2 + (rand() - 0.5) * 0.24;
    const radius = isHorizonBand
      ? 180 + rand() * 80
      : 135 + rand() * 105;
    const altitude = isHorizonBand
      ? 26 + rand() * 28
      : 72 + rand() * 62;
    const baseW = isHorizonBand ? 68 + rand() * 54 : 84 + rand() * 66;
    const baseH = baseW * (0.44 + rand() * 0.12);

    const cluster = new THREE.Group();
    const layers = [];
    const tex = cloudTextures[i % cloudTextures.length];
    const mat = new THREE.SpriteMaterial({
      map: tex,
      color: NIGHT_THEME.cloudColor.clone(),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      fog: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(baseW, baseH, 1);
    cluster.add(sp);
    layers.push(mat);

    cloudRingGroup.add(cluster);
    cumulusClouds.push({
      cluster,
      layers,
      angle,
      radius,
      altitude,
      angularSpeed: 0.003 + rand() * 0.0034,
      bobPhase: rand() * Math.PI * 2,
      baseOpacityDay: 0.82 + rand() * 0.14,
      baseOpacityNight: 0.38 + rand() * 0.18,
    });
  }
  scene.add(cloudRingGroup);

  // 5. Realistic High-Altitude Night Shooting Stars (streaking high across the upper sky dome)
  const meteorGroup = new THREE.Group();
  meteorGroup.name = 'RealLifeMeteors';
  const meteors = [];
  const meteorGeom = new THREE.CylinderGeometry(0.14, 0.75, 22, 6);
  meteorGeom.rotateZ(Math.PI / 2);

  for (let i = 0; i < 3; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(meteorGeom, mat);
    meteorGroup.add(mesh);
    const startAngle = -0.9 + i * 2.1;
    meteors.push({
      mesh,
      mat,
      startDir: new THREE.Vector3(
        Math.cos(startAngle) * 0.72,
        0.58 + i * 0.06,
        Math.sin(startAngle) * 0.72
      ).normalize(),
      travelDir: new THREE.Vector3(
        -Math.sin(startAngle) * 0.85,
        -0.38,
        Math.cos(startAngle) * 0.85
      ).normalize(),
      cycle: 8.5 + i * 4.7,
      offset: 2.0 + i * 3.9,
    });
  }
  scene.add(meteorGroup);

  // 6. Subtle Warm Sun-Motes (Sunny Day atmospheric shimmer near ground)
  const moteCount = 65;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i += 1) {
    motePos[i * 3] = (Math.random() - 0.5) * 34;
    motePos[i * 3 + 1] = 1.2 + Math.random() * 10;
    motePos[i * 3 + 2] = -8 + Math.random() * 24;
  }
  const moteGeom = new THREE.BufferGeometry();
  moteGeom.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const sunMotesMat = new THREE.PointsMaterial({
    size: 0.22,
    map: createSoftParticleTexture(),
    color: '#fff6d6',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const sunMotes = new THREE.Points(moteGeom, sunMotesMat);
  sunMotes.name = 'GoldenSunMotes';
  sunMotes.visible = false;
  scene.add(sunMotes);

  // 7. Delicate Village Plaza Stardust (kept subtle near storefronts)
  const dustCount = 70;
  const dustPos = new Float32Array(dustCount * 3);
  const dustColors = new Float32Array(dustCount * 3);
  const palette = [
    new THREE.Color('#a3e635'),
    new THREE.Color('#38bdf8'),
    new THREE.Color('#f43f5e'),
    new THREE.Color('#a855f7'),
    new THREE.Color('#fde047'),
  ];
  for (let i = 0; i < dustCount; i += 1) {
    dustPos[i * 3] = (Math.random() - 0.5) * 26;
    dustPos[i * 3 + 1] = 0.8 + Math.random() * 6.5;
    dustPos[i * 3 + 2] = -5 + Math.random() * 16;
    const c = palette[i % palette.length];
    dustColors[i * 3] = c.r;
    dustColors[i * 3 + 1] = c.g;
    dustColors[i * 3 + 2] = c.b;
  }
  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeom.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
  const stardust = new THREE.Points(
    dustGeom,
    new THREE.PointsMaterial({
      size: 0.19,
      map: createSoftParticleTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  stardust.name = 'AmbientStardust';
  scene.add(stardust);

  // 8. Falling Snowfall System (tracks camera XZ so snow falls across unlimited map)
  const snowCount = 420;
  const snowPos = new Float32Array(snowCount * 3);
  const snowVel = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i += 1) {
    snowPos[i * 3] = (Math.random() - 0.5) * 48;
    snowPos[i * 3 + 1] = Math.random() * 22;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 48;
    snowVel[i * 3] = 1.3 + Math.random() * 1.6;
    snowVel[i * 3 + 1] = Math.random() * Math.PI * 2;
    snowVel[i * 3 + 2] = 0.35 + Math.random() * 0.65;
  }
  const snowGeom = new THREE.BufferGeometry();
  snowGeom.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({
    size: 0.26,
    map: createSoftParticleTexture(),
    color: '#f0f9ff',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const snowPoints = new THREE.Points(snowGeom, snowMat);
  snowPoints.name = 'SnowfallParticles';
  snowPoints.visible = false;
  scene.add(snowPoints);

  // Reusable scratch objects (zero per-frame GC allocation)
  const scratchTop = new THREE.Color();
  const scratchMid = new THREE.Color();
  const scratchHorizon = new THREE.Color();
  const scratchSunDir = new THREE.Vector3();
  const scratchMoonDir = new THREE.Vector3();
  const scratchCloudCol = new THREE.Color();
  const scratchSnowCloud = new THREE.Color();
  const scratchMeteorPos = new THREE.Vector3();
  const scratchMeteorTarget = new THREE.Vector3();

  return {
    update({
      scene: s,
      camera,
      hemiLight,
      frontFill,
      bloomPass,
      renderer,
      state,
      glbNodes,
      t,
      dt,
    }) {
      const camX = camera ? camera.position.x : 0;
      const camY = camera ? camera.position.y : 0;
      const camZ = camera ? camera.position.z : 0;

      // Keep sky dome & astronomical celestial layers centered on camera (true real-life infinity!)
      if (camera) {
        skyDome.position.set(camX, camY, camZ);
        cloudRingGroup.position.set(camX, 0, camZ);
        meteorGroup.position.set(camX, camY, camZ);
        snowPoints.position.set(camX, 0, camZ);
      }

      const targetDay = state.targetIsNight ? 0 : 1;
      const daySpeed = 0.48;
      if (state.dayBlend < targetDay) {
        state.dayBlend = Math.min(targetDay, state.dayBlend + daySpeed * dt);
      } else if (state.dayBlend > targetDay) {
        state.dayBlend = Math.max(targetDay, state.dayBlend - daySpeed * dt);
      }

      const d = easeInOutCubic(state.dayBlend);
      const targetSnow = state.targetIsSnowing ? 1 : 0;
      const snowRate = 1 - Math.exp(-2.8 * dt);
      state.snowBlend += (targetSnow - state.snowBlend) * snowRate;
      if (Math.abs(targetSnow - state.snowBlend) < 0.001) {
        state.snowBlend = targetSnow;
      }
      const sw = state.snowBlend;
      const sunsetWeight = Math.pow(Math.sin(d * Math.PI), 0.9);

      // Update real-life sky dome colors
      scratchTop
        .copy(NIGHT_THEME.skyTop)
        .lerp(DAY_THEME.skyTop, d)
        .lerp(SUNSET_GLOW.skyTop, sunsetWeight * 0.55)
        .lerp(d > 0.5 ? SNOW_DAY_TINT : SNOW_NIGHT_TINT, sw * 0.42);
      scratchMid
        .copy(NIGHT_THEME.skyMid)
        .lerp(DAY_THEME.skyMid, d)
        .lerp(SUNSET_GLOW.skyMid, sunsetWeight * 0.52)
        .lerp(d > 0.5 ? SNOW_DAY_TINT : SNOW_NIGHT_TINT, sw * 0.46);
      scratchHorizon
        .copy(NIGHT_THEME.skyHorizon)
        .lerp(DAY_THEME.skyHorizon, d)
        .lerp(SUNSET_GLOW.skyHorizon, sunsetWeight * 0.88)
        .lerp(d > 0.5 ? SNOW_CLOUD_DAY : SNOW_NIGHT_TINT, sw * 0.5);

      // Sun & Moon realistic celestial arcs framed visibly in the clear sky above the mountains
      const sunElev = THREE.MathUtils.lerp(-0.14, 0.24, d);
      const sunAz = THREE.MathUtils.lerp(-1.68, -1.32, d);
      scratchSunDir
        .set(
          Math.cos(sunAz) * Math.cos(sunElev),
          Math.sin(sunElev),
          Math.sin(sunAz) * Math.cos(sunElev)
        )
        .normalize();

      const moonElev = THREE.MathUtils.lerp(0.22, -0.16, d);
      const moonAz = THREE.MathUtils.lerp(-1.38, -1.02, d);
      scratchMoonDir
        .set(
          Math.cos(moonAz) * Math.cos(moonElev),
          Math.sin(moonElev),
          Math.sin(moonAz) * Math.cos(moonElev)
        )
        .normalize();

      const skyU = skyDome.material.uniforms;
      skyU.uTime.value = t;
      skyU.uDayBlend.value = d;
      skyU.uSunsetBand.value = sunsetWeight;
      skyU.uSnowBlend.value = sw;
      skyU.uTopColor.value.copy(scratchTop);
      skyU.uMidColor.value.copy(scratchMid);
      skyU.uHorizonColor.value.copy(scratchHorizon);
      skyU.uSunDir.value.copy(scratchSunDir);
      skyU.uMoonDir.value.copy(scratchMoonDir);

      // Position Photorealistic Golden Sun at clear sky distance (360 units)
      const sunDist = 360;
      sunGroup.position.set(
        camX + scratchSunDir.x * sunDist,
        camY + scratchSunDir.y * sunDist,
        camZ + scratchSunDir.z * sunDist
      );
      const sunFade =
        THREE.MathUtils.smoothstep(scratchSunDir.y, -0.04, 0.14) *
        (1 - sw * 0.45);
      sunGroup.visible = sunFade > 0.01;
      if (sunGroup.visible) {
        sunDiscMat.opacity = sunFade;
        const discPulse = 66 + Math.sin(t * 2.2) * 3.5;
        sunDisc.scale.set(discPulse, discPulse, 1);
        sunCoronaMat.opacity = sunFade * (0.94 + Math.sin(t * 1.4) * 0.05);
        sunCoronaMat.rotation = t * 0.14;
        const cScale = 225 + Math.sin(t * 1.1) * 12;
        sunCorona.scale.set(cScale, cScale, 1);
        sunCoronaMat2.opacity = sunFade * (0.62 + Math.cos(t * 1.3) * 0.08);
        sunCoronaMat2.rotation = -t * 0.09;
        const cScale2 = 278 + Math.cos(t * 0.9) * 16;
        sunCorona2.scale.set(cScale2, cScale2, 1);
      }

      // Position Photorealistic Cratered Full Moon at astronomical distance (410 units)
      const moonDist = 410;
      moonGroup.position.set(
        camX + scratchMoonDir.x * moonDist,
        camY + scratchMoonDir.y * moonDist,
        camZ + scratchMoonDir.z * moonDist
      );
      const moonFade =
        THREE.MathUtils.smoothstep(scratchMoonDir.y, -0.04, 0.14) *
        THREE.MathUtils.clamp((0.82 - d) / 0.65, 0, 1) *
        (1 - sw * 0.5);
      moonGroup.visible = moonFade > 0.01;
      if (moonGroup.visible) {
        moonSphereMat.opacity = moonFade;
        moonHaloMat.opacity = moonFade * (0.76 + Math.sin(t * 0.8) * 0.04);
        moonGroup.lookAt(camX, camY, camZ);
      }

      // Animate High-Altitude Photorealistic Cumulus Cloud Ring
      scratchSnowCloud.copy(SNOW_CLOUD_NIGHT).lerp(SNOW_CLOUD_DAY, d);
      scratchCloudCol
        .copy(NIGHT_THEME.cloudColor)
        .lerp(DAY_THEME.cloudColor, d)
        .lerp(SUNSET_GLOW.cloudColor, sunsetWeight * 0.78)
        .lerp(scratchSnowCloud, sw * 0.72);

      for (const c of cumulusClouds) {
        c.angle += c.angularSpeed * (1 + sw * 0.35) * dt;
        const cx = Math.cos(c.angle) * c.radius;
        const cz = Math.sin(c.angle) * c.radius;
        const cy = c.altitude - sw * 8 + Math.sin(t * 0.25 + c.bobPhase) * 1.4;
        c.cluster.position.set(cx, cy, cz);

        const targetOp =
          THREE.MathUtils.lerp(c.baseOpacityNight, c.baseOpacityDay, d) +
          sw * 0.16;
        for (let j = 0; j < c.layers.length; j += 1) {
          c.layers[j].color.copy(scratchCloudCol);
          c.layers[j].opacity = Math.min(0.95, targetOp * (j === 0 ? 1 : 0.78));
        }
      }

      // Animate Real-Life Night Shooting Stars high across the sky dome
      const meteorNight = d < 0.45 && sw < 0.65;
      meteorGroup.visible = meteorNight;
      if (meteorNight) {
        const mDist = 440;
        for (const m of meteors) {
          const localT = (t + m.offset) % m.cycle;
          const dur = 1.15;
          if (localT < dur) {
            const p = localT / dur;
            const eased = easeOutQuart(p);
            const fade = Math.sin(p * Math.PI) * (1 - d / 0.45);
            m.mesh.visible = true;
            scratchMeteorPos
              .copy(m.startDir)
              .multiplyScalar(mDist)
              .addScaledVector(m.travelDir, eased * 155);
            m.mesh.position.copy(scratchMeteorPos);
            scratchMeteorTarget
              .copy(scratchMeteorPos)
              .addScaledVector(m.travelDir, 10);
            m.mesh.lookAt(
              camX + scratchMeteorTarget.x,
              camY + scratchMeteorTarget.y,
              camZ + scratchMeteorTarget.z
            );
            m.mesh.rotateY(Math.PI / 2);
            m.mat.opacity = fade * 0.85;
          } else {
            m.mesh.visible = false;
          }
        }
      }

      // Subtle warm golden sun-motes in Sunny Day mode
      sunMotes.visible = d > 0.3 && sw < 0.5;
      if (sunMotes.visible) {
        sunMotesMat.opacity =
          THREE.MathUtils.clamp((d - 0.3) / 0.7, 0, 0.42) * (1 - sw);
        sunMotes.rotation.y = -t * 0.012;
        sunMotes.position.y = Math.sin(t * 0.5) * 0.24;
      }

      // Scene lighting, fog & post-processing matched to real-life daylight/moonlight
      s.background.copy(NIGHT_THEME.bg).lerp(DAY_THEME.bg, d);
      s.fog.color
        .copy(NIGHT_THEME.fog)
        .lerp(DAY_THEME.fog, d)
        .lerp(SUNSET_GLOW.fog, sunsetWeight * 0.45)
        .lerp(d > 0.5 ? SNOW_CLOUD_DAY : SNOW_NIGHT_TINT, sw * 0.35);
      s.fog.density =
        THREE.MathUtils.lerp(NIGHT_THEME.fogDensity, DAY_THEME.fogDensity, d) +
        sw * 0.0018;

      hemiLight.color.copy(NIGHT_THEME.hemiSky).lerp(DAY_THEME.hemiSky, d);
      hemiLight.groundColor
        .copy(NIGHT_THEME.hemiGround)
        .lerp(DAY_THEME.hemiGround, d);
      hemiLight.intensity = THREE.MathUtils.lerp(
        NIGHT_THEME.hemiIntensity,
        DAY_THEME.hemiIntensity,
        d
      );

      frontFill.color
        .copy(NIGHT_THEME.fillColor)
        .lerp(DAY_THEME.fillColor, d)
        .lerp(SUNSET_GLOW.skyHorizon, sunsetWeight * 0.32);
      frontFill.intensity = THREE.MathUtils.lerp(
        NIGHT_THEME.fillIntensity,
        DAY_THEME.fillIntensity,
        d
      );
      frontFill.position.set(
        THREE.MathUtils.lerp(12, -16, d),
        THREE.MathUtils.lerp(18, 28, d),
        THREE.MathUtils.lerp(14, 10, d)
      );

      bloomPass.strength = THREE.MathUtils.lerp(
        NIGHT_THEME.bloomStrength,
        DAY_THEME.bloomStrength,
        d
      );
      bloomPass.radius = THREE.MathUtils.lerp(
        NIGHT_THEME.bloomRadius,
        DAY_THEME.bloomRadius,
        d
      );
      bloomPass.threshold = THREE.MathUtils.lerp(
        NIGHT_THEME.bloomThreshold,
        DAY_THEME.bloomThreshold,
        d
      );
      renderer.toneMappingExposure = THREE.MathUtils.lerp(
        NIGHT_THEME.exposure,
        DAY_THEME.exposure,
        d
      );

      // Animate remaining ground-level GLB ambient elements (store halos, fireflies, crystals)
      for (const h of glbNodes.halos) {
        h.obj.position.y = h.baseY + Math.sin(t * 1.45 + h.phase) * 0.08;
      }
      for (const f of glbNodes.fireflies) {
        f.obj.position.y = f.baseY + Math.sin(t * 0.85 + f.phase) * 0.14;
        f.obj.visible = d < 0.72;
      }
      for (const c of glbNodes.crystals) {
        c.obj.position.y = c.baseY + Math.sin(t * 1.85 + c.phase) * 0.12;
        c.obj.rotation.y = t * 1.05 + c.phase;
      }

      // Snowfall particles
      snowPoints.visible = sw > 0.01;
      if (snowPoints.visible) {
        snowMat.opacity = sw * 0.88;
        const posAttr = snowGeom.attributes.position;
        const arr = posAttr.array;
        for (let i = 0; i < snowCount; i += 1) {
          const i3 = i * 3;
          arr[i3 + 1] -= snowVel[i3] * dt;
          arr[i3] += Math.sin(t * 1.1 + snowVel[i3 + 1]) * snowVel[i3 + 2] * dt;
          arr[i3 + 2] +=
            Math.cos(t * 0.8 + snowVel[i3 + 1]) * snowVel[i3 + 2] * 0.4 * dt;

          if (arr[i3 + 1] < 0.1) {
            arr[i3 + 1] = 19 + Math.random() * 5;
            arr[i3] = (Math.random() - 0.5) * 48;
            arr[i3 + 2] = (Math.random() - 0.5) * 48;
          }
        }
        posAttr.needsUpdate = true;
      }

      stardust.rotation.y = t * 0.012;
      stardust.position.y = Math.sin(t * 0.38) * 0.16;
      stardust.material.opacity = THREE.MathUtils.lerp(0.45, 0.12, d);
    },
  };
}
