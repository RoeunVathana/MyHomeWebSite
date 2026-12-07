# HomeWeb Upgrade — Performance Optimization

## 1. Preserve current optimizations

The lobby already uses lazy route loading, static mesh batching, terrain sampling, adaptive pixel ratio, hidden-tab throttling, disposal helpers, and selective lighting. New battle work must not remove those protections.

## 2. Scene budgets

| Metric | Lobby target | Battle desktop | Battle mobile |
|---|---:|---:|---:|
| Gameplay frame rate | 60 FPS target | 60 FPS target | 30 FPS minimum |
| Active dynamic enemies | N/A | ≤ 40 | ≤ 20 |
| Battle draw calls | N/A | ≤ 120 | ≤ 70 |
| Initial route entry | Existing shell stays responsive | Lazy battle chunk | Lazy battle chunk |
| Optional asset memory | Stream/cull | Mission scoped | Strict mission scoped |

## 3. Battle optimization

- Lazy-load battle route and mission assets.
- Use instancing for repeated robots, vegetation, props, projectiles, and pickups.
- Pool bullets, particles, decals, damage numbers, and enemy actors.
- Use simplified Rapier colliders and distance-based AI perception.
- Use quality profiles for shadows, foliage, pixel ratio, particles, and post effects.
- Publish HUD snapshots at a controlled rate instead of React state per frame.

## 4. Cleanup requirements

Battle exit must dispose all battle-only GLB resources, textures, materials, mixers, Rapier bodies, Howler sounds, pools, listeners, and animation frames before the lobby resumes. A development diagnostic should detect retained battle objects.
