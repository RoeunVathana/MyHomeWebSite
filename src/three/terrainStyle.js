import * as THREE from 'three';

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Helper to draw wrapped circles seamlessly across tile borders
function drawWrappedRadial(ctx, size, x, y, r, stops) {
  for (let ox = -1; ox <= 1; ox += 1) {
    for (let oy = -1; oy <= 1; oy += 1) {
      const cx = x + ox * size;
      const cy = y + oy * size;
      if (cx + r < 0 || cx - r > size || cy + r < 0 || cy - r > size) continue;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      for (const [offset, color] of stops) {
        g.addColorStop(offset, color);
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Generates seamless tileable real-life Grass/Earth & Natural Stone Paver textures
 * (albedo + bump maps) shared across GLB Terrain, Infinite Ground, and walkways.
 */
export function createRealTerrainTextures() {
  const size = 512;
  const rand = seededRand(88123);

  // 1. Seamless Real-Life Lush Grass & Earth Albedo + Bump
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = size;
  grassCanvas.height = size;
  const gCtx = grassCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Rich natural meadow green base (no fake cyan/teal tint!)
  gCtx.fillStyle = '#3d6e35';
  gCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Organic large-scale soil, moss, and sunlit meadow variation patches
  const patchPalettes = [
    ['rgba(78, 126, 54, 0.34)', 'rgba(78, 126, 54, 0)'], // sunlit warm grass
    ['rgba(45, 86, 40, 0.36)', 'rgba(45, 86, 40, 0)'], // deep lush emerald
    ['rgba(94, 118, 56, 0.24)', 'rgba(94, 118, 56, 0)'], // natural olive meadow
    ['rgba(74, 68, 44, 0.22)', 'rgba(74, 68, 44, 0)'], // subtle rich earth undertone
  ];
  for (let i = 0; i < 85; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 28 + rand() * 76;
    const pal = patchPalettes[i % patchPalettes.length];
    drawWrappedRadial(gCtx, size, x, y, r, [
      [0, pal[0]],
      [1, pal[1]],
    ]);
    const bVal = i % 2 === 0 ? 'rgba(175,175,175,0.22)' : 'rgba(85,85,85,0.22)';
    drawWrappedRadial(bCtx, size, x, y, r, [
      [0, bVal],
      [1, 'rgba(128,128,128,0)'],
    ]);
  }

  // Fine real-life grass blades & natural clover/soil micro-grain
  const bladeColors = [
    'rgba(96, 148, 62, 0.45)',
    'rgba(66, 118, 50, 0.48)',
    'rgba(40, 78, 34, 0.42)',
    'rgba(122, 158, 72, 0.32)',
    'rgba(82, 74, 48, 0.28)',
  ];
  for (let i = 0; i < 4200; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 3 + rand() * 7;
    const ang = -Math.PI / 2 + (rand() - 0.5) * 1.6;
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    const col = bladeColors[Math.floor(rand() * bladeColors.length)];
    const lw = 0.8 + rand() * 1.1;

    gCtx.strokeStyle = col;
    gCtx.lineWidth = lw;
    gCtx.beginPath();
    gCtx.moveTo(x, y);
    gCtx.lineTo(x + dx, y + dy);
    gCtx.stroke();

    bCtx.strokeStyle = rand() > 0.45 ? 'rgba(215,215,215,0.34)' : 'rgba(65,65,65,0.3)';
    bCtx.lineWidth = lw;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + dx, y + dy);
    bCtx.stroke();
  }

  // Tiny scattered natural wildflowers & sunlit clover highlights
  const flowerColors = [
    'rgba(255, 248, 196, 0.55)',
    'rgba(248, 250, 252, 0.45)',
    'rgba(186, 230, 120, 0.48)',
  ];
  for (let i = 0; i < 120; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.9 + rand() * 1.5;
    gCtx.fillStyle = flowerColors[i % flowerColors.length];
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }

  const grassMap = new THREE.CanvasTexture(grassCanvas);
  grassMap.wrapS = THREE.RepeatWrapping;
  grassMap.wrapT = THREE.RepeatWrapping;
  grassMap.colorSpace = THREE.SRGBColorSpace;
  grassMap.anisotropy = 8;
  grassMap.needsUpdate = true;

  const grassBump = new THREE.CanvasTexture(bumpCanvas);
  grassBump.wrapS = THREE.RepeatWrapping;
  grassBump.wrapT = THREE.RepeatWrapping;
  grassBump.anisotropy = 4;
  grassBump.needsUpdate = true;

  // 2. Seamless Architectural Natural Stone / Flagstone Walkway Texture
  const pSize = 512;
  const paverCanvas = document.createElement('canvas');
  paverCanvas.width = pSize;
  paverCanvas.height = pSize;
  const pCtx = paverCanvas.getContext('2d');

  const paverBumpCanvas = document.createElement('canvas');
  paverBumpCanvas.width = pSize;
  paverBumpCanvas.height = pSize;
  const pbCtx = paverBumpCanvas.getContext('2d');

  // Mortar / soil seam background
  pCtx.fillStyle = '#3a414a';
  pCtx.fillRect(0, 0, pSize, pSize);
  pbCtx.fillStyle = '#303030';
  pbCtx.fillRect(0, 0, pSize, pSize);

  const rows = 8;
  const cols = 4;
  const rowH = pSize / rows;
  const colW = pSize / cols;
  const pRand = seededRand(5519);

  for (let r = 0; r < rows; r += 1) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c += 1) {
      const sx = c * colW + offset + 3;
      const sy = r * rowH + 3;
      const sw = colW - 6;
      const sh = rowH - 6;
      const tone = 118 + Math.floor((pRand() - 0.5) * 26);
      const warm = Math.floor(pRand() * 10);

      pCtx.fillStyle = `rgb(${tone + warm}, ${tone + 4}, ${tone + 8})`;
      pCtx.fillRect(sx, sy, sw, sh);

      // Subtle beveled sunlit top edge
      pCtx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      pCtx.fillRect(sx, sy, sw, 4);

      const bTone = 178 + Math.floor((pRand() - 0.5) * 28);
      pbCtx.fillStyle = `rgb(${bTone}, ${bTone}, ${bTone})`;
      pbCtx.fillRect(sx, sy, sw, sh);
    }
  }

  // Fine stone mineral speckle
  for (let i = 0; i < 1800; i += 1) {
    const x = pRand() * pSize;
    const y = pRand() * pSize;
    const bright = pRand() > 0.5;
    pCtx.fillStyle = bright ? 'rgba(255,255,255,0.06)' : 'rgba(20,25,35,0.08)';
    pCtx.fillRect(x, y, 2, 2);
  }

  const paverMap = new THREE.CanvasTexture(paverCanvas);
  paverMap.wrapS = THREE.RepeatWrapping;
  paverMap.wrapT = THREE.RepeatWrapping;
  paverMap.colorSpace = THREE.SRGBColorSpace;
  paverMap.anisotropy = 8;
  paverMap.needsUpdate = true;

  const paverBump = new THREE.CanvasTexture(paverBumpCanvas);
  paverBump.wrapS = THREE.RepeatWrapping;
  paverBump.wrapT = THREE.RepeatWrapping;
  paverBump.anisotropy = 4;
  paverBump.needsUpdate = true;

  return {
    grassMap,
    grassBump,
    paverMap,
    paverBump,
    worldTileSize: 16,
  };
}

/**
 * Generates planar world-space UVs for any horizontal ground mesh so GLB Terrain
 * and InfiniteHorizonGround tile seamlessly with zero visible boundary.
 */
export function applyWorldPlanarUVs(geometry, tileSize, matrixWorld = null) {
  const pos = geometry.attributes.position;
  if (!pos) return;
  const uvs = new Float32Array(pos.count * 2);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    if (matrixWorld) v.applyMatrix4(matrixWorld);
    uvs[i * 2] = v.x / tileSize;
    uvs[i * 2 + 1] = v.z / tileSize;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Upgrades the loaded GLB Terrain, DirtPath, GrassTufts, and Plaza stone
 * to a seamless, lush real-life ground with zero dark clipping seam or flat plastic look.
 */
export function upgradeGlbTerrain(loadedModel, textures) {
  loadedModel.updateMatrixWorld(true);

  const groundMaterial = new THREE.MeshStandardMaterial({
    map: textures.grassMap,
    bumpMap: textures.grassBump,
    bumpScale: 0.16,
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
  });

  const stonePathMaterial = new THREE.MeshStandardMaterial({
    map: textures.paverMap,
    bumpMap: textures.paverBump,
    bumpScale: 0.12,
    color: '#d4dbe4',
    roughness: 0.78,
    metalness: 0.08,
  });

  loadedModel.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    const name = obj.name || '';

    if (name === 'Terrain') {
      const geom = obj.geometry;
      const pos = geom.attributes.position;
      const scaleY = obj.scale.y || 1;
      const invScaleY = 1 / scaleY;

      // 1. Smoothly level the awkward front-yard dip & tuck outer perimeter cleanly
      //    under InfiniteHorizonGround (y = 0.0) so there is ZERO rectangle edge or Z-fighting!
      for (let i = 0; i < pos.count; i += 1) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        let wy = pos.getY(i) * scaleY;

        // Keep entire village basin smoothly above 0.05 so ground never dips into a hole
        if (z > -2.0 && Math.abs(x) < 38 && z < 26 && wy < 0.05) {
          const liftMask = THREE.MathUtils.smoothstep(z, -2.0, 4.5);
          wy = THREE.MathUtils.lerp(wy, 0.05, liftMask);
        }

        // Smoothly slope outer perimeter down through 0.0 to -0.42 underneath InfiniteHorizonGround
        const edgeX = THREE.MathUtils.smoothstep(Math.abs(x), 34, 53.5);
        const edgeFront = THREE.MathUtils.smoothstep(z, 21, 35.5);
        const edgeBack = THREE.MathUtils.smoothstep(-z, 36, 56.5);
        const edgeBlend = Math.max(edgeX, edgeFront, edgeBack);
        if (edgeBlend > 0) {
          const s = edgeBlend * edgeBlend * (3 - 2 * edgeBlend);
          wy = THREE.MathUtils.lerp(wy, -0.42, s);
        }

        pos.setY(i, wy * invScaleY);
      }
      pos.needsUpdate = true;
      geom.computeVertexNormals();
      geom.computeBoundingBox();
      geom.computeBoundingSphere();

      // 2. Apply world-space planar UVs matching InfiniteHorizonGround
      applyWorldPlanarUVs(geom, textures.worldTileSize, obj.matrixWorld);

      // 3. Natural biome vertex colors (rich meadow lawns + warm sunlit slopes + mossy highland earth)
      const norm = geom.attributes.normal;
      const colors = new Float32Array(pos.count * 3);
      const cMeadow = new THREE.Color('#b6d496'); // lush vibrant grass
      const cSunSlope = new THREE.Color('#c9d896'); // warm sunlit meadow grass
      const cHighland = new THREE.Color('#95ab7c'); // scenic rear hillside moss-grass
      const cRockSlope = new THREE.Color('#8e8b7a'); // natural earthy-rock steep slope
      const tmp = new THREE.Color();

      for (let i = 0; i < pos.count; i += 1) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const wy = pos.getY(i) * scaleY;
        const ny = norm ? norm.getY(i) : 1;

        const hillFactor = THREE.MathUtils.clamp((wy - 1.2) / 7.5, 0, 1);
        const steepFactor = THREE.MathUtils.clamp((0.92 - ny) / 0.28, 0, 1);
        const patchWave = 0.5 + 0.5 * Math.sin(x * 0.14 + z * 0.11) * Math.cos(x * 0.09 - z * 0.16);

        tmp.copy(cMeadow).lerp(cSunSlope, patchWave * 0.45);
        tmp.lerp(cHighland, hillFactor * 0.65);
        tmp.lerp(cRockSlope, steepFactor * 0.52);

        // Blend outer perimeter toward exact neutral meadow multiplier (#b6d496)
        // so Terrain merges invisibly into InfiniteHorizonGround!
        const edgeX = THREE.MathUtils.smoothstep(Math.abs(x), 32, 48);
        const edgeFront = THREE.MathUtils.smoothstep(z, 19, 32);
        const edgeBack = THREE.MathUtils.smoothstep(-z, 34, 52);
        const edgeBlend = Math.max(edgeX, edgeFront, edgeBack);
        if (edgeBlend > 0) {
          tmp.lerp(cMeadow, edgeBlend);
        }

        colors[i * 3] = tmp.r;
        colors[i * 3 + 1] = tmp.g;
        colors[i * 3 + 2] = tmp.b;
      }
      geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      obj.material = groundMaterial;
    } else if (name === 'DirtPath') {
      const pGeom = obj.geometry;
      const pPos = pGeom.attributes.position;
      for (let i = 0; i < pPos.count; i += 1) {
        if (pPos.getY(i) < 0.07) {
          pPos.setY(i, 0.07);
        }
      }
      pPos.needsUpdate = true;
      pGeom.computeVertexNormals();
      applyWorldPlanarUVs(pGeom, 3.2, obj.matrixWorld);
      obj.material = stonePathMaterial;
    } else if (name.startsWith('StepStone_')) {
      if (obj.position.y < 0.09) {
        obj.position.y = 0.09;
      }
      applyWorldPlanarUVs(obj.geometry, 2.5, obj.matrixWorld);
      obj.material = stonePathMaterial;
    } else if (name.startsWith('PathMarker_')) {
      if (obj.position.y < 0.14) {
        obj.position.y += 0.16;
      }
    } else if (name === 'GrassTufts') {
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m.color) m.color.set('#47803c');
          m.roughness = 0.78;
          m.metalness = 0.02;
        }
      }
    } else if (name === 'PlazaTiles' || name === 'PlazaFoundation') {
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          m.roughness = 0.52;
          m.metalness = 0.16;
        }
      }
    }
  });
}
