# Shadow Warfare — Performance Optimization

## 1. Budgets

Initial targets for the MVP:

| Metric | Desktop target | Mobile target |
|---|---:|---:|
| Gameplay frame rate | 60 FPS | 30 FPS minimum |
| Simulation step | 60 Hz capped | 30–60 Hz adaptive |
| Draw calls in a normal scene | ≤ 120 | ≤ 70 |
| Active dynamic enemies | ≤ 40 | ≤ 20 |
| Initial JS entry | ≤ 300 KB gzip | ≤ 220 KB gzip |
| Optional environment chunk | ≤ 2 MB gzip | ≤ 1 MB gzip |
| Texture memory | ≤ 512 MB | ≤ 256 MB |

Budgets are measurement targets, not permission to reduce readability. Profile representative scenes before final tuning.

## 2. Loading optimization

- Lazy-load game routes and optional screens.
- Stream environment assets by mission and distance.
- Use compressed textures and GLB geometry compression where supported.
- Preload only the player, current environment, current weapons, and critical UI/audio.
- Keep loading overlays responsive and avoid synchronous asset transforms on the main thread.

## 3. Rendering optimization

- Use instancing for repeated vegetation, props, projectiles, and shell casings.
- Pool projectiles, particles, decals, and damage indicators.
- Use frustum and distance culling.
- Reduce shadow map size and cascade count on mobile.
- Use a device quality profile for pixel ratio, post-processing, foliage, and shadow quality.
- Avoid React state updates every frame; publish throttled HUD snapshots.

## 4. Simulation optimization

- Use fixed-step simulation with capped catch-up.
- Limit AI perception checks by distance and stagger expensive queries across frames.
- Use simplified navigation and collision proxies.
- Pause or reduce simulation when the tab is hidden or the game is paused.
- Use seeded spawn plans for reproducible performance tests.

## 5. Memory and cleanup

- Dispose GLB geometries, materials, textures, render targets, Rapier worlds, and Howler sounds on mission exit.
- Clear event listeners and animation frames when routes unmount.
- Do not retain defeated enemies or old mission references in global stores.
- Track memory regressions during chapter and boss additions.
