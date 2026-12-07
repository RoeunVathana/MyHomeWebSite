# Shadow Warfare — Asset Management

## 1. Asset policy

All external assets must have a documented source, license, author/owner, import date, and replacement path. Prototype assets may be procedural or original Blender assets. Do not ship unlicensed third-party content.

## 2. GLB/GLTF contract

Required conventions:

- Up axis: Y.
- Units: meters.
- Forward direction: +Z unless an importer rule documents another direction.
- Root node includes a stable asset ID.
- Colliders are separate simplified meshes or generated from level data.
- Animation clips use stable names such as `idle`, `walk`, `run`, `fire`, `hit`, and `death`.
- Optional sockets use names such as `socket_muzzle`, `socket_head`, and `socket_weapon`.

## 3. Asset manifest

Each environment, character, weapon, and boss should have a manifest record containing ID, URL, fallback builder, estimated memory, LOD availability, collider policy, animation list, and loading priority.

## 4. Loading policy

- Load the shell and critical player assets first.
- Stream optional environment props and distant decoration after deployment.
- Use procedural placeholders while optional GLB files load.
- Show progress by meaningful stages, not raw request count.
- Dispose unused scene resources on mission exit.

## 5. Procedural fallback policy

Fallbacks must preserve gameplay dimensions, sockets, collider footprint, and interaction points. A placeholder can look simple, but it cannot alter aim, cover, navigation, or mission logic.

## 6. LOD and texture rules

- Every large environment asset should have at least two useful detail levels or a distance-based simplification path.
- Use compressed textures where the browser pipeline supports them.
- Avoid unique high-resolution textures for repeated props.
- Atlas repeated materials where it reduces draw calls without harming readability.
