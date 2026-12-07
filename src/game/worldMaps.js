export const WORLD_MAPS = [
  {
    id: 'home',
    name: 'Home World',
    subtitle: 'Main storefront lobby',
    accent: '#a3e635',
    spawn: { x: 0, z: 6.2 },
    kind: 'existing',
  },
  {
    id: 'neon-district',
    name: 'Neon District',
    subtitle: 'A glowing cyber market',
    accent: '#38bdf8',
    spawn: { x: 92, z: 6.2 },
    kind: 'neon',
  },
  {
    id: 'forest-ruins',
    name: 'Forest Ruins',
    subtitle: 'Overgrown paths and ancient stones',
    accent: '#4ade80',
    spawn: { x: -92, z: 6.2 },
    kind: 'forest',
  },
  {
    id: 'desert-outpost',
    name: 'Desert Outpost',
    subtitle: 'A sun-baked frontier camp',
    accent: '#f59e0b',
    spawn: { x: 0, z: -94 },
    kind: 'desert',
  },
  {
    id: 'block-valley',
    name: 'Block Valley',
    subtitle: 'Voxel forests, mines, and build plots',
    accent: '#84cc16',
    spawn: { x: 94, z: -94 },
    kind: 'block',
  },
  {
    id: 'pine-outpost',
    name: 'Pine Ridge Outpost',
    subtitle: 'Alpine pines, cobble trail & Tesla pylons',
    accent: '#38bdf8',
    spawn: { x: 0, z: 112 },
    kind: 'pine-outpost',
  },
  {
    id: 'obby-island',
    name: 'Obby Island',
    subtitle: 'Jump, collect coins, and reach the finish',
    accent: '#f472b6',
    spawn: { x: -94, z: -94 },
    kind: 'obby',
  },
];

export function getWorldMap(id = 'home') {
  return WORLD_MAPS.find((map) => map.id === id) || WORLD_MAPS[0];
}
