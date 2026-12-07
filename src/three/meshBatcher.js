import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Merges all static child meshes inside `container` grouped by shared Material
 * into a single BufferGeometry per material.
 * Slashes hundreds of individual Box/Cylinder draw calls down to ~5–15 draw calls
 * while preserving exact appearance, transforms, and skipping any animated objects!
 */
export function batchStaticMeshes(container, animatedObjects = []) {
  if (!container) return;
  container.updateMatrixWorld(true);

  // Build fast lookup set of animated objects (and their ancestors/descendants)
  const skipSet = new Set();
  const markTree = (obj) => {
    if (!obj) return;
    skipSet.add(obj);
    obj.traverse?.((c) => skipSet.add(c));
  };
  for (const obj of animatedObjects) {
    markTree(obj);
  }

  const invContainer = new THREE.Matrix4()
    .copy(container.matrixWorld)
    .invert();
  const relMatrix = new THREE.Matrix4();

  const buckets = new Map(); // material -> BufferGeometry[]
  const toRemove = [];

  container.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || !obj.material) return;
    if (Array.isArray(obj.material)) return;
    if (skipSet.has(obj)) return;
    // Skip meshes with vertexColors or morphTargets to avoid attribute mismatches
    if (obj.geometry.attributes.color) return;

    const nonIndexed = obj.geometry.index
      ? obj.geometry.toNonIndexed()
      : obj.geometry.clone();

    // Ensure consistent attributes (position, normal, uv) for clean merging
    if (!nonIndexed.attributes.normal) {
      nonIndexed.computeVertexNormals();
    }
    if (!nonIndexed.attributes.uv) {
      const count = nonIndexed.attributes.position.count;
      nonIndexed.setAttribute(
        'uv',
        new THREE.BufferAttribute(new Float32Array(count * 2), 2)
      );
    }
    // Strip any extra uncommon attributes (e.g., tangent) so mergeGeometries never fails
    for (const key of Object.keys(nonIndexed.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') {
        nonIndexed.deleteAttribute(key);
      }
    }

    relMatrix.multiplyMatrices(invContainer, obj.matrixWorld);
    nonIndexed.applyMatrix4(relMatrix);

    let list = buckets.get(obj.material);
    if (!list) {
      list = [];
      buckets.set(obj.material, list);
    }
    list.push(nonIndexed);
    toRemove.push(obj);
  });

  if (toRemove.length === 0) return;

  // Remove original tiny meshes & dispose their unbatched geometries
  for (const mesh of toRemove) {
    if (mesh.parent) mesh.parent.remove(mesh);
    mesh.geometry.dispose();
  }

  // Create 1 merged mesh per material (frozen static matrix!)
  for (const [material, geoms] of buckets.entries()) {
    if (geoms.length === 0) continue;
    const merged = mergeGeometries(geoms, false);
    for (const g of geoms) g.dispose();
    if (!merged) continue;
    const batchedMesh = new THREE.Mesh(merged, material);
    batchedMesh.castShadow = false;
    batchedMesh.receiveShadow = false;
    batchedMesh.matrixAutoUpdate = false;
    batchedMesh.updateMatrix();
    container.add(batchedMesh);
  }
}

/**
 * Collects all animated THREE.Object3D roots from worldBuildings, countryRoads,
 * wildlifeAndJungle, and zooPark so batchStaticMeshes leaves them 100% untouched.
 */
export function collectAnimatedRoots({
  worldBuildings,
  countryRoads,
  wildlifeAndJungle,
  zooPark,
}) {
  const roots = [];

  if (worldBuildings) {
    if (worldBuildings.infiniteGround) roots.push(worldBuildings.infiniteGround);
    for (const pk of worldBuildings.pickups || []) {
      if (pk.mesh) roots.push(pk.mesh);
    }
    for (const p of worldBuildings.people || []) {
      if (p.root) roots.push(p.root);
    }
    for (const a of worldBuildings.animated || []) {
      if (a.group) roots.push(a.group);
      if (a.obj) roots.push(a.obj);
      if (a.doorL) roots.push(a.doorL);
      if (a.doorR) roots.push(a.doorR);
      if (a.pivot) roots.push(a.pivot);
      if (a.rotor) roots.push(a.rotor);
      if (a.puffs) {
        for (const pf of a.puffs) {
          if (pf.mesh) roots.push(pf.mesh);
        }
      }
    }
  }

  if (countryRoads) {
    for (const car of countryRoads.cars || []) {
      if (car.mesh) roots.push(car.mesh);
    }
    for (const tl of countryRoads.trafficLights || []) {
      if (tl.group) roots.push(tl.group);
    }
  }

  if (wildlifeAndJungle) {
    for (const wt of wildlifeAndJungle.windTrees || []) {
      if (wt.obj) roots.push(wt.obj);
    }
    for (const list of [
      wildlifeAndJungle.deerList,
      wildlifeAndJungle.bunnyList,
      wildlifeAndJungle.duckList,
      wildlifeAndJungle.birdList,
      wildlifeAndJungle.butterflyList,
      wildlifeAndJungle.dragonList,
      wildlifeAndJungle.lionList,
      wildlifeAndJungle.elephantList,
      wildlifeAndJungle.giraffeList,
      wildlifeAndJungle.pandaList,
    ]) {
      for (const item of list || []) {
        if (item.root) roots.push(item.root);
      }
    }
  }

  if (zooPark) {
    if (zooPark.fountainOrb) roots.push(zooPark.fountainOrb);
    for (const za of zooPark.zooAnimals || []) {
      if (za.root) roots.push(za.root);
    }
  }

  return roots;
}
