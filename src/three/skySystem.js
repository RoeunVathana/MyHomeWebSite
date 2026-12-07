import * as THREE from 'three';

export const NIGHT_THEME = {
  bg: new THREE.Color('#0a122e'),
  fog: new THREE.Color('#13244a'),
  fogDensity: 0.0046,
  skyTop: new THREE.Color('#070b24'),
  skyMid: new THREE.Color('#142352'),
  skyHorizon: new THREE.Color('#22406e'),
  cloudColor: new THREE.Color('#4d6499'),
  cloudEmissive: new THREE.Color('#1b2a4f'),
  hemiSky: new THREE.Color('#a5c8ff'),
  hemiGround: new THREE.Color('#0f1f33'),
  hemiIntensity: 0.62,
  fillColor: new THREE.Color('#d4e0ff'),
  fillIntensity: 0.88,
  bloomStrength: 0.22,
  bloomRadius: 0.24,
  bloomThreshold: 1.25,
  exposure: 0.98,
};

const SUNSET_GLOW = {
  skyTop: new THREE.Color('#2a1b54'),
  skyMid: new THREE.Color('#d9468f'),
  skyHorizon: new THREE.Color('#ff9e5e'),
  cloudColor: new THREE.Color('#ffe0c2'),
  cloudEmissive: new THREE.Color('#f9a8d4'),
  fog: new THREE.Color('#fdb4b4'),
};

export const DAY_THEME = {
  bg: new THREE.Color('#3b9eff'),
  fog: new THREE.Color('#cceaff'),
  fogDensity: 0.0028,
  skyTop: new THREE.Color('#0d5fd6'),
  skyMid: new THREE.Color('#3b9eff'),
  skyHorizon: new THREE.Color('#c8eaff'),
  cloudColor: new THREE.Color('#ffffff'),
  cloudEmissive: new THREE.Color('#e8f6ff'),
  hemiSky: new THREE.Color('#e8f6ff'),
  hemiGround: new THREE.Color('#4d7c0f'),
  hemiIntensity: 1.35,
  fillColor: new THREE.Color('#fff9e0'),
  fillIntensity: 1.65,
  bloomStrength: 0.1,
  bloomRadius: 0.2,
  bloomThreshold: 1.6,
  exposure: 0.99,
};

const SNOW_NIGHT_TINT = new THREE.Color('#223b66');
const SNOW_DAY_TINT = new THREE.Color('#7db4e8');
const SNOW_CLOUD_NIGHT = new THREE.Color('#b6d0f2');
const SNOW_CLOUD_DAY = new THREE.Color('#f5faff');

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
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

function createMoonGlowTexture() {
  const size = 256;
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
  grad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
  grad.addColorStop(0.28, 'rgba(147, 197, 253, 0.55)');
  grad.addColorStop(0.6, 'rgba(99, 102, 241, 0.18)');
  grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createSunGlowTexture() {
  const size = 256;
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
  grad.addColorStop(0, 'rgba(255, 245, 157, 1)');
  grad.addColorStop(0.24, 'rgba(253, 224, 71, 0.95)');
  grad.addColorStop(0.5, 'rgba(251, 146, 60, 0.5)');
  grad.addColorStop(0.78, 'rgba(249, 115, 22, 0.16)');
  grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createSunRaysTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const rayCount = 14;

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (i / rayCount) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    const grad = ctx.createLinearGradient(0, 0, size * 0.48, 0);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    grad.addColorStop(0.45, 'rgba(250, 204, 21, 0.42)');
    grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -4.5);
    ctx.lineTo(size * 0.48, -14);
    ctx.lineTo(size * 0.48, 14);
    ctx.lineTo(0, 4.5);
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

export function createSkyAndWeatherSystem(scene) {
  // 1. Animated Sky Dome
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(180, 40, 28),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTopColor: { value: NIGHT_THEME.skyTop.clone() },
        uMidColor: { value: NIGHT_THEME.skyMid.clone() },
        uHorizonColor: { value: NIGHT_THEME.skyHorizon.clone() },
        uSunDir: { value: new THREE.Vector3(-0.2, 0.35, -0.9).normalize() },
        uSunGlowStrength: { value: 0.0 },
        uSunsetBand: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform float uSunGlowStrength;
        uniform float uSunsetBand;
        varying vec3 vWorldDir;
        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.26, h));
          col = mix(col, uTopColor, smoothstep(0.22, 0.82, h));

          float ribbon = exp(-pow((h - 0.08) * 7.5, 2.0)) * uSunsetBand;
          col += vec3(1.0, 0.56, 0.28) * ribbon * 0.55;

          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float wideScatter = pow(sunDot, 5.0) * 0.32;
          float coreHalo = pow(sunDot, 28.0) * 0.65;
          vec3 sunTint = mix(vec3(1.0, 0.94, 0.72), vec3(1.0, 0.64, 0.34), uSunsetBand);
          col += sunTint * (wideScatter + coreHalo) * uSunGlowStrength;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  skyDome.name = 'AnimatedSkyDome';
  skyDome.renderOrder = -10;
  scene.add(skyDome);

  // 2. Radiant Golden Sun + Rotating Sunbeams (toneMapped: false for vivid yellow-gold)
  const sunGroup = new THREE.Group();
  sunGroup.name = 'AnimatedSun';
  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(2.85, 28, 28),
    new THREE.MeshBasicMaterial({
      color: '#fde047',
      fog: false,
      toneMapped: false,
    })
  );
  const sunHaloMat = new THREE.SpriteMaterial({
    map: createSunGlowTexture(),
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const sunHalo = new THREE.Sprite(sunHaloMat);
  sunHalo.scale.set(22, 22, 1);

  const sunRaysMat = new THREE.SpriteMaterial({
    map: createSunRaysTexture(),
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const sunRays = new THREE.Sprite(sunRaysMat);
  sunRays.scale.set(32, 32, 1);

  // Counter-rotating secondary soft golden sunbeam layer
  const sunRaysMat2 = new THREE.SpriteMaterial({
    map: createSunRaysTexture(),
    color: '#fbbf24',
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const sunRays2 = new THREE.Sprite(sunRaysMat2);
  sunRays2.scale.set(40, 40, 1);

  // Subtle glowing golden atmospheric ring around sun
  const sunRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.08, 10, 48),
    new THREE.MeshBasicMaterial({
      color: '#fef08a',
      transparent: true,
      opacity: 0.45,
      fog: false,
      toneMapped: false,
    })
  );

  sunGroup.add(sunRays2, sunRays, sunHalo, sunRing, sunCore);
  scene.add(sunGroup);

  // 2b. Dreamy Celestial Moonlit Aura (tracks the GLB Moon at night)
  const moonAuraMat = new THREE.SpriteMaterial({
    map: createMoonGlowTexture(),
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const moonAura = new THREE.Sprite(moonAuraMat);
  moonAura.name = 'MoonlitAura';
  moonAura.scale.set(18, 18, 1);
  moonAura.visible = false;
  scene.add(moonAura);

  // 2c. Warm Floating Golden Sun-Motes (visible in Sunny Day mode)
  const moteCount = 85;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i += 1) {
    motePos[i * 3] = (Math.random() - 0.5) * 34;
    motePos[i * 3 + 1] = 1.2 + Math.random() * 11;
    motePos[i * 3 + 2] = -8 + Math.random() * 24;
  }
  const moteGeom = new THREE.BufferGeometry();
  moteGeom.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const sunMotesMat = new THREE.PointsMaterial({
    size: 0.3,
    map: createSoftParticleTexture(),
    color: '#fef08a',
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

  // 3. Ambient Floating Stardust
  const dustCount = 110;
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
    dustPos[i * 3] = (Math.random() - 0.5) * 32;
    dustPos[i * 3 + 1] = 0.8 + Math.random() * 9.5;
    dustPos[i * 3 + 2] = -6 + Math.random() * 20;
    const c = palette[i % palette.length];
    dustColors[i * 3] = c.r;
    dustColors[i * 3 + 1] = c.g;
    dustColors[i * 3 + 2] = c.b;
  }
  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeom.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
  const softTex = createSoftParticleTexture();
  const stardust = new THREE.Points(
    dustGeom,
    new THREE.PointsMaterial({
      size: 0.24,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  stardust.name = 'AmbientStardust';
  scene.add(stardust);

  // 4. Falling Snowfall System
  const snowCount = 420;
  const snowPos = new Float32Array(snowCount * 3);
  const snowVel = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i += 1) {
    snowPos[i * 3] = (Math.random() - 0.5) * 44;
    snowPos[i * 3 + 1] = Math.random() * 22;
    snowPos[i * 3 + 2] = -14 + Math.random() * 34;
    snowVel[i * 3] = 1.3 + Math.random() * 1.6;
    snowVel[i * 3 + 1] = Math.random() * Math.PI * 2;
    snowVel[i * 3 + 2] = 0.35 + Math.random() * 0.65;
  }
  const snowGeom = new THREE.BufferGeometry();
  snowGeom.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({
    size: 0.28,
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
  const scratchSnowCloud = new THREE.Color();

  return {
    update({
      scene: s,
      hemiLight,
      frontFill,
      bloomPass,
      renderer,
      state,
      glbNodes,
      t,
      dt,
    }) {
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
      const sunsetWeight = Math.pow(Math.sin(d * Math.PI), 0.85);

      scratchTop
        .copy(NIGHT_THEME.skyTop)
        .lerp(DAY_THEME.skyTop, d)
        .lerp(SUNSET_GLOW.skyTop, sunsetWeight * 0.55)
        .lerp(d > 0.5 ? SNOW_DAY_TINT : SNOW_NIGHT_TINT, sw * 0.35);
      scratchMid
        .copy(NIGHT_THEME.skyMid)
        .lerp(DAY_THEME.skyMid, d)
        .lerp(SUNSET_GLOW.skyMid, sunsetWeight * 0.52)
        .lerp(d > 0.5 ? SNOW_DAY_TINT : SNOW_NIGHT_TINT, sw * 0.4);
      scratchHorizon
        .copy(NIGHT_THEME.skyHorizon)
        .lerp(DAY_THEME.skyHorizon, d)
        .lerp(SUNSET_GLOW.skyHorizon, sunsetWeight * 0.88)
        .lerp(d > 0.5 ? SNOW_CLOUD_DAY : SNOW_NIGHT_TINT, sw * 0.45);

      skyDome.material.uniforms.uTopColor.value.copy(scratchTop);
      skyDome.material.uniforms.uMidColor.value.copy(scratchMid);
      skyDome.material.uniforms.uHorizonColor.value.copy(scratchHorizon);
      skyDome.material.uniforms.uSunsetBand.value = sunsetWeight;

      const sunArc = d * Math.PI * 0.54;
      const sunX = THREE.MathUtils.lerp(-22, -7.5, d);
      const sunY = -7 + Math.sin(sunArc) * 28.5;
      const sunZ = -52;
      sunGroup.position.set(sunX, sunY, sunZ);
      sunGroup.visible = d > 0.02;
      const haloScale = 23 + Math.sin(t * 2.0) * 1.8;
      sunHalo.scale.set(haloScale, haloScale, 1);
      sunHaloMat.opacity = THREE.MathUtils.clamp(d * 1.25, 0, 0.96);
      sunRaysMat.rotation = t * 0.16;
      sunRaysMat.opacity = THREE.MathUtils.clamp(d * 0.95, 0, 0.9);
      const rayScale = 32 + Math.sin(t * 1.4) * 2.4;
      sunRays.scale.set(rayScale, rayScale, 1);
      sunRaysMat2.rotation = -t * 0.09;
      sunRaysMat2.opacity = THREE.MathUtils.clamp(d * 0.62, 0, 0.58);
      const rayScale2 = 40 + Math.cos(t * 1.1) * 3.0;
      sunRays2.scale.set(rayScale2, rayScale2, 1);
      const ringPulse = 1 + Math.sin(t * 2.4) * 0.08;
      sunRing.scale.set(ringPulse, ringPulse, 1);
      sunRing.material.opacity = THREE.MathUtils.clamp(d * 0.45, 0, 0.42);

      // Golden floating sun-motes in Sunny Day mode
      sunMotes.visible = d > 0.25;
      if (sunMotes.visible) {
        sunMotesMat.opacity = THREE.MathUtils.clamp((d - 0.25) / 0.75, 0, 0.68);
        sunMotes.rotation.y = -t * 0.012;
        sunMotes.position.y = Math.sin(t * 0.5) * 0.28;
      }

      scratchSunDir.set(sunX, Math.max(sunY, 0.5), sunZ).normalize();
      skyDome.material.uniforms.uSunDir.value.copy(scratchSunDir);
      skyDome.material.uniforms.uSunGlowStrength.value =
        THREE.MathUtils.clamp(d * 0.9 + sunsetWeight * 0.85, 0, 1.25);

      s.background.copy(NIGHT_THEME.bg).lerp(DAY_THEME.bg, d);
      s.fog.color
        .copy(NIGHT_THEME.fog)
        .lerp(DAY_THEME.fog, d)
        .lerp(SUNSET_GLOW.fog, sunsetWeight * 0.42);
      s.fog.density = THREE.MathUtils.lerp(
        NIGHT_THEME.fogDensity,
        DAY_THEME.fogDensity,
        d
      );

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
        .lerp(SUNSET_GLOW.skyHorizon, sunsetWeight * 0.25);
      frontFill.intensity = THREE.MathUtils.lerp(
        NIGHT_THEME.fillIntensity,
        DAY_THEME.fillIntensity,
        d
      );
      frontFill.position.set(
        THREE.MathUtils.lerp(8, -10, d),
        THREE.MathUtils.lerp(14, 20, d),
        THREE.MathUtils.lerp(16, 12, d)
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

      // Animate GLB sky & ambient elements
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
      for (const a of glbNodes.auroras) {
        a.obj.visible = d < 0.68;
        if (a.obj.visible) {
          a.obj.position.y = a.baseY + Math.sin(t * 0.45 + a.phase) * 0.35;
          a.obj.position.x = a.baseX + Math.cos(t * 0.25 + a.phase) * 0.85;
          a.obj.rotation.z = a.baseRotZ + Math.sin(t * 0.32 + a.phase) * 0.035;
          if (a.obj.material) {
            a.obj.material.opacity = THREE.MathUtils.clamp(
              (0.68 - d) / 0.68,
              0,
              0.85
            );
          }
        }
      }

      scratchSnowCloud.copy(SNOW_CLOUD_NIGHT).lerp(SNOW_CLOUD_DAY, d);
      for (const cloud of glbNodes.clouds) {
        cloud.obj.position.x += cloud.speed * (1 + sw * 0.35) * dt;
        if (cloud.obj.position.x > cloud.wrapMax) {
          cloud.obj.position.x = cloud.wrapMin;
        }
        cloud.obj.position.y =
          cloud.baseY - sw * 1.4 + Math.sin(t * 0.55 + cloud.phase) * 0.32;
        for (const mat of cloud.materials) {
          if (mat.color) {
            mat.color
              .copy(NIGHT_THEME.cloudColor)
              .lerp(DAY_THEME.cloudColor, d)
              .lerp(SUNSET_GLOW.cloudColor, sunsetWeight * 0.72)
              .lerp(scratchSnowCloud, sw * 0.82);
          }
          if (mat.emissive) {
            mat.emissive
              .copy(NIGHT_THEME.cloudEmissive)
              .lerp(DAY_THEME.cloudEmissive, d * 0.42)
              .lerp(SUNSET_GLOW.cloudEmissive, sunsetWeight * 0.48);
            mat.emissiveIntensity =
              0.65 + d * 0.42 + sunsetWeight * 0.5 + sw * 0.18;
          }
        }
      }

      if (glbNodes.moon) {
        glbNodes.moon.visible = d < 0.85;
        glbNodes.moon.position.set(
          glbNodes.moonBasePos.x + d * 10,
          glbNodes.moonBasePos.y -
            easeInOutCubic(d) * 30 +
            Math.sin(t * 0.4) * 0.22,
          glbNodes.moonBasePos.z
        );
        moonAura.visible = glbNodes.moon.visible;
        moonAura.position.copy(glbNodes.moon.position);
        const moonPulse = 17.5 + Math.sin(t * 1.5) * 1.4;
        moonAura.scale.set(moonPulse, moonPulse, 1);
        moonAuraMat.opacity = THREE.MathUtils.clamp((0.85 - d) / 0.85, 0, 0.85);
      }

      if (glbNodes.stars) {
        glbNodes.stars.visible = d < 0.6;
        glbNodes.stars.rotation.y = t * 0.008;
        if (
          glbNodes.stars.material &&
          typeof glbNodes.stars.material.emissiveIntensity === 'number'
        ) {
          const nightVis = THREE.MathUtils.clamp((0.6 - d) / 0.6, 0, 1);
          glbNodes.stars.material.emissiveIntensity =
            (1.15 + Math.sin(t * 1.6) * 0.22) * nightVis;
        }
      }

      for (const st of glbNodes.shootingStars) {
        if (d > 0.5) {
          st.obj.visible = false;
          continue;
        }
        const localT = (t + st.offset) % st.cycle;
        const streakDuration = 1.6;
        if (localT < streakDuration) {
          const p = localT / streakDuration;
          const eased = easeOutQuart(p);
          const fade = Math.sin(p * Math.PI);
          st.obj.visible = true;
          st.obj.position.set(
            st.basePos.x - eased * 18,
            st.basePos.y - eased * 6.5,
            st.basePos.z
          );
          st.obj.scale.copy(st.baseScale).multiplyScalar(0.4 + fade * 0.9);
        } else {
          st.obj.visible = false;
        }
      }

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
            arr[i3 + 1] = 18 + Math.random() * 5;
            arr[i3] = (Math.random() - 0.5) * 44;
            arr[i3 + 2] = -14 + Math.random() * 34;
          }
        }
        posAttr.needsUpdate = true;
      }

      stardust.rotation.y = t * 0.014;
      stardust.position.y = Math.sin(t * 0.38) * 0.18;
      stardust.material.opacity = THREE.MathUtils.lerp(0.72, 0.22, d);
    },
  };
}
