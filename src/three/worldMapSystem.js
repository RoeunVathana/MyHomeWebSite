import * as THREE from 'three';
import { getWorldMap, WORLD_MAPS } from '../game/worldMaps';
import { buildPineOutpostEnvironment } from './pineOutpostBuilder';

function makeBox(group, geometry, material, x, y, z, scale = 1) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(scale);
  group.add(mesh);
  return mesh;
}

function makeTree(group, x, z, trunkMaterial, leafMaterial, scale = 1) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 1.2, 6), trunkMaterial);
  trunk.position.set(x, 0.72 * scale, z);
  trunk.scale.setScalar(scale);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), leafMaterial);
  leaves.position.set(x, 1.55 * scale, z);
  leaves.scale.setScalar(scale);
  group.add(trunk, leaves);
}

function makeMapBase(map, group, materials) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), materials.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.08;
  floor.receiveShadow = false;
  group.add(floor);

  const grid = new THREE.GridHelper(64, 16, materials.grid.color, materials.grid.color);
  grid.position.y = 0.12;
  grid.material = materials.grid;
  group.add(grid);

  const beacon = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.05, 8, 40),
    materials.accent
  );
  beacon.rotation.x = Math.PI / 2;
  beacon.position.y = 0.2;
  group.add(beacon);

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 1.15),
    new THREE.MeshBasicMaterial({ color: materials.labelColor, transparent: true, opacity: 0.17, side: THREE.DoubleSide })
  );
  label.position.set(0, 0.03, -27);
  label.rotation.x = -Math.PI / 2;
  group.add(label);

  const edge = new THREE.Mesh(
    new THREE.RingGeometry(30.5, 31.2, 48),
    materials.accent
  );
  edge.rotation.x = -Math.PI / 2;
  edge.position.y = 0.16;
  group.add(edge);

  group.position.set(map.spawn.x, 0, map.spawn.z);
}

function createNeonMap(map) {
  const group = new THREE.Group();
  const materials = {
    floor: new THREE.MeshStandardMaterial({ color: '#071a2a', roughness: 0.82, metalness: 0.2 }),
    grid: new THREE.LineBasicMaterial({ color: '#164e63', transparent: true, opacity: 0.7 }),
    accent: new THREE.MeshBasicMaterial({ color: '#38bdf8', toneMapped: false }),
    labelColor: '#38bdf8',
    building: new THREE.MeshStandardMaterial({ color: '#0f2940', roughness: 0.4, metalness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: '#67e8f9', emissive: '#0891b2', emissiveIntensity: 0.65, roughness: 0.2, metalness: 0.5 }),
  };
  makeMapBase(map, group, materials);
  const towerGeometry = new THREE.BoxGeometry(2.8, 5.5, 2.8);
  const lightGeometry = new THREE.BoxGeometry(0.15, 4.5, 0.15);
  for (const [x, z, s] of [[-14, -11, 1], [14, -12, 1.3], [-18, 14, 0.82], [18, 12, 1.1], [0, -20, 0.72]]) {
    makeBox(group, towerGeometry, materials.building, x, 2.75 * s, z, s);
    for (const side of [-1, 1]) makeBox(group, lightGeometry, materials.glass, x + side * 1.48 * s, 2.7 * s, z + 1.44 * s, s);
  }
  const roadMaterial = new THREE.MeshBasicMaterial({ color: '#1d4ed8', transparent: true, opacity: 0.48, toneMapped: false });
  for (const [x, z, rx, rz] of [[0, 0, 30, 1.8], [0, 0, 1.8, 30], [0, 18, 22, 1.2]]) {
    const road = new THREE.Mesh(new THREE.BoxGeometry(rx * 2, 0.04, rz * 2), roadMaterial);
    road.position.set(x, 0.15, z);
    group.add(road);
  }
  return { group, materials };
}

function createForestMap(map) {
  const group = new THREE.Group();
  const materials = {
    floor: new THREE.MeshStandardMaterial({ color: '#173d2b', roughness: 1 }),
    grid: new THREE.LineBasicMaterial({ color: '#246044', transparent: true, opacity: 0.45 }),
    accent: new THREE.MeshBasicMaterial({ color: '#4ade80', toneMapped: false }),
    labelColor: '#4ade80',
    trunk: new THREE.MeshStandardMaterial({ color: '#5b3a24', roughness: 1 }),
    leaves: new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.9 }),
    stone: new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 }),
  };
  makeMapBase(map, group, materials);
  for (const [x, z, s] of [[-23, -19, 1.5], [-13, 19, 1.1], [19, -17, 1.3], [24, 17, 1.7], [-25, 4, 0.9], [25, -2, 1.1], [5, 24, 1.25]]) {
    makeTree(group, x, z, materials.trunk, materials.leaves, s);
  }
  const ruinMaterial = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.96 });
  for (const [x, z, rot] of [[-8, -7, 0.18], [8, 8, -0.22], [0, 14, 0.32]]) {
    const ruin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 1.2), ruinMaterial);
    ruin.position.set(x, 0.7, z);
    ruin.rotation.y = rot;
    group.add(ruin);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.6, 1.2), ruinMaterial);
    cap.position.set(x - 1.7, 1.3, z);
    cap.rotation.z = -0.12;
    group.add(cap);
  }
  return { group, materials };
}

function createDesertMap(map) {
  const group = new THREE.Group();
  const materials = {
    floor: new THREE.MeshStandardMaterial({ color: '#b77935', roughness: 1 }),
    grid: new THREE.LineBasicMaterial({ color: '#d9a441', transparent: true, opacity: 0.4 }),
    accent: new THREE.MeshBasicMaterial({ color: '#f59e0b', toneMapped: false }),
    labelColor: '#f59e0b',
    metal: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.48, metalness: 0.72 }),
    sand: new THREE.MeshStandardMaterial({ color: '#e8b86b', roughness: 1 }),
    red: new THREE.MeshStandardMaterial({ color: '#9a3412', roughness: 0.8 }),
  };
  makeMapBase(map, group, materials);
  for (const [x, z, s] of [[-18, -16, 1.1], [18, -13, 0.8], [-20, 17, 0.75], [20, 16, 1.2]]) {
    const dune = new THREE.Mesh(new THREE.SphereGeometry(4.8 * s, 10, 5), materials.sand);
    dune.scale.y = 0.28;
    dune.position.set(x, 0.55 * s, z);
    group.add(dune);
  }
  const buildingGeometry = new THREE.BoxGeometry(5.5, 3.4, 4.4);
  for (const [x, z] of [[-10, -8], [11, 7], [0, 21]]) {
    makeBox(group, buildingGeometry, materials.red, x, 1.7, z);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.6, 6), materials.metal);
    antenna.position.set(x, 5.2, z);
    group.add(antenna);
  }
  for (const [x, z] of [[-4, 7], [5, -18], [22, 0], [-24, 0]]) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), materials.metal);
    crate.position.set(x, 0.75, z);
    crate.rotation.y = 0.3;
    group.add(crate);
  }
  return { group, materials };
}

function createBlockMap(map) {
  const group = new THREE.Group();
  const breakables = [];
  const materials = {
    floor: new THREE.MeshStandardMaterial({ color: '#29451f', roughness: 1 }),
    grid: new THREE.LineBasicMaterial({ color: '#5b7c34', transparent: true, opacity: 0.42 }),
    accent: new THREE.MeshBasicMaterial({ color: '#84cc16', toneMapped: false }),
    labelColor: '#84cc16',
    grass: new THREE.MeshStandardMaterial({ color: '#65a30d', roughness: 1 }),
    dirt: new THREE.MeshStandardMaterial({ color: '#854d0e', roughness: 1 }),
    stone: new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.95 }),
    wood: new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 1 }),
    leaves: new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.95 }),
    ore: new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#0891b2', emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.35 }),
    water: new THREE.MeshStandardMaterial({ color: '#0ea5e9', transparent: true, opacity: 0.72, roughness: 0.18, metalness: 0.15 }),
  };
  makeMapBase(map, group, materials);
  const blockGeometry = new THREE.BoxGeometry(1.4, 1.4, 1.4);
  const smallBlock = new THREE.BoxGeometry(0.7, 0.7, 0.7);
  for (const [x, z, height] of [[-18, -15, 3], [-14, -15, 2], [-10, -15, 4], [17, -16, 3], [21, -16, 2], [-22, 12, 2], [23, 12, 4], [18, 17, 3]]) {
    for (let y = 0; y < height; y += 1) {
      makeBox(group, blockGeometry, y === height - 1 ? materials.grass : materials.dirt, x, 0.82 + y * 1.35, z);
    }
  }
  for (const [x, z] of [[-4, -8], [-3, -6], [-2, -7], [2, 10], [3, 10], [4, 9], [12, 2], [13, 2], [14, 2]]) {
    makeBox(group, smallBlock, materials.stone, x, 0.5, z);
  }
  for (const [x, z] of [[-19, 7], [-8, 18], [10, -6], [20, 5]]) {
    makeBox(group, blockGeometry, materials.wood, x, 1.0, z);
    makeBox(group, blockGeometry, materials.wood, x, 2.4, z);
    makeBox(group, blockGeometry, materials.leaves, x, 3.8, z);
    makeBox(group, blockGeometry, materials.leaves, x + 1.4, 3.8, z);
    makeBox(group, blockGeometry, materials.leaves, x, 3.8, z + 1.4);
  }
  for (const [x, z] of [[3, 2], [4, 2], [5, 2], [-6, 4], [-5, 4], [-4, 4], [-6, 5], [-4, 5], [7, -12], [8, -12], [9, -12]]) {
    breakables.push(makeBox(group, smallBlock, materials.ore, x, 0.7, z));
  }
  const water = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 7), materials.water);
  water.position.set(10, 0.2, 15);
  group.add(water);
  const mineArchMaterial = materials.stone;
  for (const [x, y, z] of [[-1, 1, -19], [1, 1, -19], [-1, 2.4, -19], [1, 2.4, -19], [0, 3.8, -19]]) {
    makeBox(group, blockGeometry, mineArchMaterial, x, y, z);
  }
  return { group, materials, breakables };
}

function createObbyMap(map) {
  const group = new THREE.Group();
  const coins = [];
  const checkpoints = [];
  const materials = {
    floor: new THREE.MeshStandardMaterial({ color: '#241443', roughness: 0.88 }),
    grid: new THREE.LineBasicMaterial({ color: '#6b21a8', transparent: true, opacity: 0.48 }),
    accent: new THREE.MeshBasicMaterial({ color: '#f472b6', toneMapped: false }),
    labelColor: '#f472b6',
    platform: new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.44, metalness: 0.28 }),
    platformAlt: new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.4, metalness: 0.22 }),
    checkpoint: new THREE.MeshBasicMaterial({ color: '#22d3ee', toneMapped: false }),
    coin: new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 0.85, metalness: 0.65, roughness: 0.2 }),
    hazard: new THREE.MeshBasicMaterial({ color: '#ef4444', toneMapped: false }),
    finish: new THREE.MeshStandardMaterial({ color: '#a3e635', emissive: '#65a30d', emissiveIntensity: 0.65, roughness: 0.28, metalness: 0.35 }),
  };
  makeMapBase(map, group, materials);
  const platformGeometry = new THREE.BoxGeometry(6, 0.35, 4);
  const platforms = [
    { x: 0, z: 0, y: 0.18, width: 12, depth: 10 },
    { x: 0, z: -8, y: 1.6, width: 5.5, depth: 4 },
    { x: 7, z: -15, y: 2.9, width: 4.5, depth: 3.5 },
    { x: -4, z: -21, y: 4.2, width: 4.5, depth: 3.5 },
    { x: 5, z: -27, y: 5.6, width: 6, depth: 4 },
  ];
  platforms.forEach((platform, index) => {
    const mesh = new THREE.Mesh(platformGeometry, index % 2 ? materials.platformAlt : materials.platform);
    mesh.position.set(platform.x, platform.y, platform.z);
    mesh.scale.set(platform.width / 6, 1, platform.depth / 4);
    group.add(mesh);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.07, 8, 28), materials.checkpoint);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(platform.x, platform.y + 0.27, platform.z);
    group.add(ring);
    checkpoints.push({ mesh: ring, x: platform.x, z: platform.z, y: platform.y + 0.27, index });
    if (index > 0) {
      const coin = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 1), materials.coin);
      coin.position.set(platform.x, platform.y + 1.0, platform.z);
      group.add(coin);
      coins.push({ mesh: coin, x: platform.x, z: platform.z, y: platform.y + 1.0, collected: false });
    }
  });
  const hazard = new THREE.Mesh(new THREE.BoxGeometry(38, 0.06, 9), materials.hazard);
  hazard.position.set(0, 0.18, -14);
  group.add(hazard);
  for (const x of [-16, -11, -6, 11, 16]) {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.4, 8), materials.accent);
    beam.position.set(x, 2.2, -14);
    group.add(beam);
  }
  const finishBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.5, 12), materials.finish);
  finishBase.position.set(5, 6.0, -27);
  group.add(finishBase);
  const finishBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 7, 8), materials.finish);
  finishBeam.position.set(5, 9.2, -27);
  group.add(finishBeam);
  const finishRing = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.1, 8, 32), materials.accent);
  finishRing.position.set(5, 10.8, -27);
  finishRing.rotation.x = Math.PI / 2;
  group.add(finishRing);
  return {
    group,
    materials,
    platforms,
    coins,
    checkpoints,
    finish: { x: 5, z: -27, y: 6.0 },
  };
}

function disposeMaterial(material) {
  if (material?.map) material.map.dispose();
  material?.dispose?.();
}

function disposeGroup(root) {
  root.traverse((object) => {
    object.geometry?.dispose?.();
    if (Array.isArray(object.material)) object.material.forEach(disposeMaterial);
    else disposeMaterial(object.material);
  });
}

export function createWorldMapSystem(scene, playerController) {
  const root = new THREE.Group();
  root.name = 'ProceduralWorldMaps';
  scene.add(root);
  const mapGroups = new Map();
  const mapGroundData = new Map();
  const mapStats = new Map();
  const callbacks = { onMapChange: null, onMapStatsChange: null };
  let currentMapId = 'home';
  const playerPosition = new THREE.Vector3();
  const objectPosition = new THREE.Vector3();

  for (const map of WORLD_MAPS.filter((item) => item.kind !== 'existing')) {
    const created = map.kind === 'neon'
      ? createNeonMap(map)
      : map.kind === 'forest'
        ? createForestMap(map)
        : map.kind === 'desert'
          ? createDesertMap(map)
          : map.kind === 'block'
            ? createBlockMap(map)
            : map.kind === 'pine-outpost'
              ? buildPineOutpostEnvironment(new THREE.Group(), {
                  originX: map.spawn.x,
                  originZ: map.spawn.z,
                  radius: 30,
                })
              : createObbyMap(map);
    created.group.visible = false;
    root.add(created.group);
    mapGroups.set(map.id, created.group);
    mapGroundData.set(map.id, created);
    mapStats.set(map.id, {
      coins: 0,
      blocksMined: 0,
      blocksPlaced: 0,
      craftedItems: 0,
      checkpoint: 0,
      finished: false,
    });
  }

  const setMapVisibility = (mapId) => {
    for (const [id, group] of mapGroups) group.visible = id === mapId;
  };

  const getCurrentStats = () => ({ ...(mapStats.get(currentMapId) || {}) });

  const emitMapStats = () => {
    callbacks.onMapStatsChange?.(getCurrentStats());
  };

  const teleportToMap = (mapId = 'home') => {
    const map = getWorldMap(mapId);
    currentMapId = map.id;
    setMapVisibility(currentMapId);
    playerController.teleportTo?.({ x: map.spawn.x, z: map.spawn.z });
    callbacks.onMapChange?.(map, getCurrentStats());
    emitMapStats();
    return map;
  };

  const mineNearbyBlock = () => {
    if (currentMapId !== 'block-valley') return false;
    const current = mapGroundData.get(currentMapId);
    const stats = mapStats.get(currentMapId);
    if (!current?.breakables || !stats) return false;
    playerController.getAvatarPosition?.(playerPosition);
    let closest = null;
    let closestDistance = 3.8;
    for (const block of current.breakables) {
      if (!block.visible) continue;
      block.getWorldPosition(objectPosition);
      const distance = Math.hypot(objectPosition.x - playerPosition.x, objectPosition.z - playerPosition.z);
      if (distance < closestDistance && Math.abs(objectPosition.y - playerPosition.y) < 2.4) {
        closest = block;
        closestDistance = distance;
      }
    }
    if (!closest) return false;
    closest.visible = false;
    stats.blocksMined += 1;
    emitMapStats();
    return true;
  };

  const placeNearbyBlock = () => {
    if (currentMapId !== 'block-valley') return false;
    const current = mapGroundData.get(currentMapId);
    const stats = mapStats.get(currentMapId);
    if (!current?.group || !current?.materials?.dirt || !stats || stats.blocksPlaced >= 40) return false;
    playerController.getAvatarPosition?.(playerPosition);
    const yaw = playerController.getFacingYaw?.() ?? Math.PI;
    const worldX = playerPosition.x + Math.sin(yaw) * 1.5;
    const worldZ = playerPosition.z + Math.cos(yaw) * 1.5;
    const map = getWorldMap(currentMapId);
    const localX = Math.round((worldX - map.spawn.x) / 1.4) * 1.4;
    const localZ = Math.round((worldZ - map.spawn.z) / 1.4) * 1.4;
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), current.materials.dirt);
    block.position.set(localX, 0.82, localZ);
    current.group.add(block);
    stats.blocksPlaced += 1;
    emitMapStats();
    return true;
  };

  const craftBlockItem = () => {
    if (currentMapId !== 'block-valley') return false;
    const stats = mapStats.get(currentMapId);
    if (!stats || stats.blocksMined < 3) return false;
    stats.blocksMined -= 3;
    stats.craftedItems += 1;
    emitMapStats();
    return true;
  };

  const update = ({ t }) => {
    const current = mapGroundData.get(currentMapId);
    const stats = mapStats.get(currentMapId);
    if (!current || !stats) return;
    playerController.getAvatarPosition?.(playerPosition);
    const map = getWorldMap(currentMapId);
    let changed = false;
    if (currentMapId === 'pine-outpost') {
      current.update?.(t);
    }
    if (currentMapId === 'obby-island') {
      for (const coin of current.coins || []) {
        if (coin.collected) continue;
        coin.mesh.rotation.y = t * 2.6;
        coin.mesh.position.y = coin.y + Math.sin(t * 3 + coin.x) * 0.12;
        const distance = Math.hypot(playerPosition.x - (map.spawn.x + coin.x), playerPosition.z - (map.spawn.z + coin.z));
        if (distance < 1.35 && Math.abs(playerPosition.y - coin.mesh.position.y) < 2.2) {
          coin.collected = true;
          coin.mesh.visible = false;
          stats.coins += 1;
          changed = true;
        }
      }
      for (const checkpoint of current.checkpoints || []) {
        const distance = Math.hypot(playerPosition.x - (map.spawn.x + checkpoint.x), playerPosition.z - (map.spawn.z + checkpoint.z));
        if (distance < 2.2 && checkpoint.index > stats.checkpoint) {
          stats.checkpoint = checkpoint.index;
          changed = true;
        }
      }
      if (!stats.finished && stats.checkpoint >= (current.platforms?.length || 1) - 1) {
        const distance = Math.hypot(playerPosition.x - (map.spawn.x + current.finish.x), playerPosition.z - (map.spawn.z + current.finish.z));
        if (distance < 2.6) {
          stats.finished = true;
          changed = true;
        }
      }
    }
    if (changed) emitMapStats();
  };

  return {
    root,
    maps: WORLD_MAPS,
    getCurrentMap() {
      return getWorldMap(currentMapId);
    },
    setCallbacks(next) {
      callbacks.onMapChange = next?.onMapChange || null;
      callbacks.onMapStatsChange = next?.onMapStatsChange || null;
    },
    teleportToMap,
    mineNearbyBlock,
    placeNearbyBlock,
    craftBlockItem,
    update,
    getMapStats: getCurrentStats,
    getGroundY(x, z, fallback = 0.14) {
      const map = getWorldMap(currentMapId);
      const localX = x - map.spawn.x;
      const localZ = z - map.spawn.z;
      const current = mapGroundData.get(currentMapId);
      if (currentMapId === 'obby-island' && current?.platforms) {
        let highest = fallback;
        for (const platform of current.platforms) {
          if (Math.abs(localX - platform.x) <= platform.width / 2 && Math.abs(localZ - platform.z) <= platform.depth / 2) {
            highest = Math.max(highest, platform.y + 0.18);
          }
        }
        return highest;
      }
      return fallback;
    },
    dispose() {
      for (const group of mapGroups.values()) disposeGroup(group);
      scene.remove(root);
    },
  };
}
