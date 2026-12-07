# Shadow Warfare — Technical Architecture

## 1. Architecture goals

- Keep simulation independent from React rendering.
- Keep mission content data-driven.
- Keep UI state independent from Three.js object references.
- Make GLB assets replaceable by procedural fallback builders.
- Make every important gameplay transition observable and testable.

## 2. System layers

```text
React shell and route
  ├─ Screens and HUD components
  ├─ Tailwind design system
  └─ Input adapters

Zustand application state
  ├─ profile/progression slice
  ├─ mission/runtime slice
  ├─ player/loadout slice
  ├─ settings slice
  └─ UI/pause slice

Gameplay services
  ├─ mission director
  ├─ player controller
  ├─ weapon and damage systems
  ├─ enemy AI and spawn director
  ├─ checkpoint/respawn service
  └─ reward/save service

Three.js / R3F presentation
  ├─ scene and environment
  ├─ camera and weapon view model
  ├─ enemies and effects
  ├─ lighting/weather
  └─ GLB and procedural asset adapters

Platform services
  ├─ Howler audio
  ├─ Rapier physics
  ├─ LocalStorage persistence
  └─ performance/device capability detection
```

## 3. React and R3F boundary

React owns screens, menus, HUD, accessibility, and declarative scene composition. Per-frame movement, weapon fire, AI, physics queries, and pooled effects are updated through refs/services rather than causing React state updates every frame.

R3F components should consume stable IDs and selectors. They must not become the source of truth for mission progress or rewards.

## 4. State architecture

Zustand slices:

- `profile`: XP, coins, level, unlocked chapters/missions, owned weapons, upgrades.
- `mission`: mode, chapter, mission, objective state, checkpoint, timer, result.
- `player`: transform, health, shield, weapon, ammo, movement flags.
- `combat`: enemies, projectiles, damage events, boss phase.
- `settings`: difficulty, audio, graphics, controls, accessibility.
- `ui`: current screen, modal, pause state, notifications.

Selectors must return small stable values. High-frequency simulation state should be held in a runtime service or mutable refs and published to UI at a controlled rate.

## 5. Runtime update loop

```text
Input sampling → fixed-step physics → player update → AI update
→ weapons/projectiles → damage/events → objective evaluation
→ checkpoint/reward events → presentation interpolation → HUD snapshot
```

Use a fixed simulation step with an accumulator for deterministic gameplay. Rendering may interpolate between simulation states. When the tab is hidden, pause or reduce simulation according to the current mode.

## 6. Event contracts

Gameplay services communicate through typed-by-convention JavaScript event objects, for example:

- `MISSION_STARTED`
- `OBJECTIVE_UPDATED`
- `CHECKPOINT_REACHED`
- `PLAYER_DAMAGED`
- `ENEMY_DEFEATED`
- `BOSS_PHASE_CHANGED`
- `MISSION_COMPLETED`
- `MISSION_FAILED`
- `REWARD_GRANTED`

Events are immutable records. Reward and save services must be idempotent.

## 7. Physics and collision

Rapier owns dynamic bodies and collision groups. Static environment colliders are generated from level definitions or simplified GLB collider meshes. Decorative meshes never participate in collision. Raycasts are used for hitscan weapons; projectiles are used for weapons that need travel time or area impact.

## 8. Audio architecture

Howler manages music, ambience, weapon effects, UI feedback, and boss layers. Audio is addressed by data keys, supports volume groups, respects mute settings, and stops cleanly on unmount or pause.

## 9. Failure isolation

The game must show a recoverable screen for WebGL, asset, audio, or save failures. A failed optional asset uses a procedural placeholder. A failed LocalStorage read uses a new profile and records a diagnostic flag without exposing sensitive browser data.
