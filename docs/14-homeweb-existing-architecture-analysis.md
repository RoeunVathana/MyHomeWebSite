# Existing HomeWeb Architecture Analysis

## 1. Repository baseline

The repository is a Vite React application using JavaScript/JSX and Three.js. The current package contains React, React DOM, and Three.js only. It does not currently install `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`, Zustand, Tailwind CSS, or Howler.js.

Current entry behavior is defined in `src/main.jsx`:

- `/` loads the HomeWeb storefront.
- `/game` and game-prefixed paths load the existing `TopDownShooterPage`.
- Both routes are lazy-loaded after the recent performance work.

## 2. Existing reusable systems

| Existing file/system | Reusable capability | Upgrade treatment |
|---|---|---|
| `src/App.jsx` | Lobby state, view switching, portals, website opening, weather/theme controls | Preserve; add an explicit lobby/battle mode boundary |
| `src/components/StorefrontScene.jsx` | Imperative Three.js scene, model loading, render loop, cleanup, world orchestration | Preserve as lobby scene owner |
| `src/three/playerController.js` | Third-person movement, jump, sprint/boost, vehicles, animal/dragon mounting, shooting callbacks | Preserve; add input context and battle handoff hooks |
| `src/three/cameraController.js` | Orbit, store approach, scroll-to-enter, reset camera | Preserve for lobby; add battle camera owner separately |
| `src/three/worldBuildings.js` | Hotels, homes, windows, people, yards, animated architecture | Preserve and reuse for lobby identity |
| `src/three/countryRoads.js` | Roads, curbs, sidewalks, traffic, crossings, cars | Preserve for lobby navigation and visual continuity |
| `src/three/wildlifeAndJungle.js` | Jungle, animals, vegetation, animation | Reuse as battle environment source where appropriate |
| `src/three/skySystem.js` | Day/night, sky, weather, snow, lighting | Share configuration, but give battle scenes their own lifecycle |
| `src/three/worldAudio.js` | Ambient audio, train, vehicle, spatial sound | Preserve for lobby; route battle audio through a shared audio service |
| `src/components/WebsiteViewer.jsx` | Website portal overlay and external fallback | Preserve exactly; battle must not intercept website destinations |
| `src/components/MobilePlayControls.jsx` | Touch movement and action controls | Reuse patterns; add battle-specific action bindings |
| `src/game/TopDownShooterPage.jsx` | Existing top-down shooter prototype, HUD, bots, weapons, loot, grenades | Treat as prototype reference; do not silently replace lobby or claim it is the new 3D battle scene |
| `src/game/soundEngine.js` | Procedural Web Audio shooter effects | Replace or adapt behind a Howler-compatible audio interface |
| `src/utils/sessionState.js` | Safe session settings parsing | Extend with versioned LocalStorage profile persistence |

## 3. Existing assets

- `homeweb.glb` and `public/models/homeweb.glb` are the primary 3D storefront assets.
- `homeweb.blend` is the editable Blender source.
- `public/logo.jpg` is the current brand asset.
- `public/shooter/index.html` is a separate legacy shooter prototype and should not become a second source of truth.

## 4. Existing strengths

- The lobby already has a broad world with buildings, roads, train, wildlife, zoo, sky, weather, sound, and character interactions.
- Scene setup and teardown are centralized in `StorefrontScene`.
- Static mesh batching, terrain height sampling, adaptive pixel ratio, and hidden-tab render throttling already exist.
- Website portal behavior and external fallback are already implemented.
- Desktop and touch movement patterns already exist.

## 5. Missing or incompatible functionality

- No dedicated battle portal or battle-scene owner.
- No 3D campaign mission data model connected to the lobby.
- No Rapier physics layer for battle collision.
- No Zustand game store; gameplay state is currently local to the top-down page or imperative scene state.
- No versioned LocalStorage progression profile; current settings use session-oriented persistence.
- No modular robot enemy AI, boss phases, checkpoints, mission director, or campaign unlock service.
- No Howler-based shared audio manager.
- No separate battle HUD/mission screens connected to the 3D lobby.
- No formal input context preventing lobby interactions and battle shooting from competing.
- No asset manifest or battle-scene resource ownership contract.

## 6. Constraints and decisions

1. Do not rebuild `StorefrontScene` from scratch.
2. Do not remove working website buildings or portals.
3. Do not route all shooting through the existing top-down prototype.
4. Add battle as an isolated, lazy-loaded scene/module.
5. Keep lobby and battle scene resources owned by separate lifecycle boundaries.
6. Implement the Training mission first after roadmap approval.
