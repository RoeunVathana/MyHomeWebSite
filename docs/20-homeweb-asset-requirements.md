# HomeWeb Upgrade — Asset Requirements

## 1. Reuse first

Reuse the existing `homeweb.glb`, Blender source, roads, buildings, jungle, zoo, train, wildlife, sky, and character assets for the peaceful lobby. Battle environments may reuse materials, vegetation, props, and lighting conventions, but should use separate scene ownership and collision definitions.

## 2. New asset groups

- Battle Portal: frame, rings, beacon, particle emitters, floating label anchor.
- Training Ground: cover blocks, target drones, barrier gates, firing lanes.
- Robot enemies: rifleman, rusher, heavy, scout, engineer, mini-boss, major boss.
- Battle props: crates, ammo, health pickups, shield pickups, objective terminals, checkpoint beacons.
- Environment variants: village, forest, desert island, city, laboratory, base, boss arena.
- UI: chapter cards, mission cards, objective icons, boss indicators, reward icons.

## 3. Asset contract

- GLB/GLTF Y-up, meter scale, stable root ID.
- Separate simplified colliders from decorative meshes.
- Stable animation names: `idle`, `walk`, `run`, `attack`, `hit`, `death`, `phase`.
- Stable sockets: `socket_muzzle`, `socket_head`, `socket_weapon`, `socket_spawn`.
- Every asset has a procedural fallback and a manifest record.

## 4. Loading and disposal

Battle assets are lazy-loaded after mission selection. Optional props stream after deployment. On battle exit, dispose geometries, materials, textures, animation mixers, physics bodies, audio handles, particles, and event listeners. The lobby must not retain battle-only object references.
