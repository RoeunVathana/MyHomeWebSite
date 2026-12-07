# Shadow Warfare — Software Requirements Specification

## 1. Scope

This document defines the functional, technical, quality, and compatibility requirements for Shadow Warfare. It is a planning artifact; it does not authorize implementation until the documentation approval gate is passed.

## 2. Constraints

- React.js and Vite are required.
- JavaScript and JSX only; no TypeScript.
- Three.js is required, with `@react-three/fiber` as the React renderer.
- Use `@react-three/drei`, `@react-three/rapier`, Zustand, Tailwind CSS, Howler.js, Blender GLB/GLTF assets, and LocalStorage.
- Do not use Next.js.
- Gameplay logic, UI, state, and rendering must remain separable.

## 3. Functional requirements

### Campaign and mission requirements

- FR-CAM-001: The system shall expose eight ordered campaign chapters.
- FR-CAM-002: Each chapter shall contain five missions, for 40 missions total.
- FR-CAM-003: Missions shall define objectives, spawn groups, checkpoints, rewards, environment, and completion conditions as data.
- FR-CAM-004: New missions shall remain locked until their unlock rule is satisfied.
- FR-CAM-005: Mission completion shall grant XP, coins, and configured rewards exactly once.

### Difficulty requirements

- FR-DIF-001: The player shall choose Easy, Normal, Hard, Expert, or Extreme.
- FR-DIF-002: Difficulty shall adjust health, damage, speed, spawn count, resources, and checkpoint behavior.
- FR-DIF-003: Difficulty values shall be configurable without changing gameplay code.

### Player and combat requirements

- FR-PLY-001: The player shall move, sprint, crouch, jump, aim, shoot, reload, switch weapons, and interact.
- FR-PLY-002: The player shall have health and shield systems with readable feedback.
- FR-PLY-003: The player shall respawn at the latest valid checkpoint.
- FR-PLY-004: Collision and gravity shall be handled by Rapier or a clearly documented replacement.
- FR-CBT-001: Weapons shall support magazine, reserve ammo, reload, fire cadence, spread, recoil, damage, and hit feedback.
- FR-CBT-002: Enemies shall use perception, navigation intent, attack, damage, and death states.
- FR-CBT-003: Mini-bosses and major bosses shall expose health, phase, telegraph, and reward data.

### Modes and UI requirements

- FR-MOD-001: Campaign, Survival, Endless Battle, Training, and Boss Challenge shall be represented as selectable modes.
- FR-UI-001: The UI shall include all screens listed in the Game Design Document.
- FR-UI-002: The HUD shall show health, shield, ammo, crosshair, objective, minimap, and boss health when applicable.
- FR-UI-003: Desktop keyboard/mouse and mobile touch input shall be supported.
- FR-UI-004: Pause shall suspend gameplay simulation and expose resume, settings, restart, and exit actions.

### Save requirements

- FR-SAV-001: Progress, difficulty, settings, inventory, unlocks, and rewards shall persist in LocalStorage.
- FR-SAV-002: Saves shall include a schema version and migration path.
- FR-SAV-003: Autosave shall occur at safe checkpoints, mission completion, reward claim, and settings changes.
- FR-SAV-004: Corrupt saves shall fall back to a safe default without crashing the game.

## 4. Non-functional requirements

- NFR-PERF-001: Target 60 FPS on a modern desktop at the configured quality preset.
- NFR-PERF-002: Target 30 FPS minimum on supported mobile hardware at the mobile preset.
- NFR-PERF-003: Initial shell interaction should be available before all optional assets finish loading.
- NFR-ACC-001: Keyboard focus, visible focus, readable contrast, and descriptive labels shall be provided for menus.
- NFR-REL-001: A player death or failed asset load shall not corrupt permanent progress.
- NFR-SEC-001: External data and asset paths shall be validated; no unsafe HTML injection is permitted.
- NFR-MAINT-001: New missions, weapons, enemies, and assets shall be addable through data/config modules.

## 5. Compatibility

Desktop support: current Chrome, Edge, and Firefox versions with WebGL2. Mobile support: current Chrome/Safari-class browsers with touch and WebGL2 where available. Unsupported browsers receive a clear compatibility message.

## 6. Requirement traceability

Every implementation ticket must reference one or more requirement IDs and one acceptance criterion. Untraced behavior is not included in the release candidate.
