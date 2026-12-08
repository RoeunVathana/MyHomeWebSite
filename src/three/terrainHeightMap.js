import * as THREE from 'three';

/**
 * Bakes a fast O(1) bilinear-interpolated heightfield grid ONCE after the GLB Terrain loads.
 * Supports surgical `.patchMeshes(meshes, filterFn)` so asphalt roads only raycast cells near
 * roads instead of re-baking the entire 12,500+ cell grid!
 */
export function bakeTerrainHeightMap(groundMeshes, opts = {}) {
  const halfExtent = opts.halfExtent ?? 130;
  const gridSize = opts.gridSize ?? 112; // 112x112 = 12,544 samples (~2.32m spacing, ~36% faster boot!)
  const heights = new Float32Array(gridSize * gridSize);
  const span = halfExtent * 2;
  const step = span / (gridSize - 1);

  const raycastIntoGrid = (meshes, filterFn = null, takeMax = false) => {
    if (!meshes || meshes.length === 0) return;
    const raycaster = new THREE.Raycaster();
    const origin = new THREE.Vector3();
    const down = new THREE.Vector3(0, -1, 0);

    for (let gz = 0; gz < gridSize; gz += 1) {
      const z = -halfExtent + gz * step;
      const rowOffset = gz * gridSize;
      for (let gx = 0; gx < gridSize; gx += 1) {
        const x = -halfExtent + gx * step;
        if (filterFn && !filterFn(x, z)) continue;
        origin.set(x, 60, z);
        raycaster.set(origin, down);
        const hits = raycaster.intersectObjects(meshes, false);
        if (hits.length > 0) {
          const y = hits[0].point.y;
          heights[rowOffset + gx] = takeMax ? Math.max(heights[rowOffset + gx], y) : y;
        }
      }
    }
  };

  raycastIntoGrid(groundMeshes, null, false);

  const invSpan = (gridSize - 1) / span;
  const maxIdx = gridSize - 1;

  const sampleHeightFast = (x, z) => {
    const fx = (x + halfExtent) * invSpan;
    const fz = (z + halfExtent) * invSpan;
    if (fx <= 0 || fx >= maxIdx || fz <= 0 || fz >= maxIdx) {
      return 0;
    }
    const x0 = fx | 0;
    const z0 = fz | 0;
    const tx = fx - x0;
    const tz = fz - z0;
    const row0 = z0 * gridSize;
    const row1 = row0 + gridSize;

    const h00 = heights[row0 + x0];
    const h10 = heights[row0 + x0 + 1];
    const h01 = heights[row1 + x0];
    const h11 = heights[row1 + x0 + 1];

    const h0 = h00 + (h10 - h00) * tx;
    const h1 = h01 + (h11 - h01) * tx;
    return h0 + (h1 - h0) * tz;
  };

  sampleHeightFast.patchMeshes = (meshes, filterFn = null) => {
    raycastIntoGrid(meshes, filterFn, true);
  };

  return sampleHeightFast;
}
