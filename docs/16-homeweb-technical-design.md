# HomeWeb Upgrade — Technical Design

## 1. Scene ownership

Use two explicit scene owners:

```text
HomeWebApp
 ├─ LobbyExperience
 │    └─ StorefrontScene (existing imperative Three.js owner)
 └─ BattleExperience
      └─ BattleScene (new R3F/Three.js battle owner)
```

Only one experience owns active gameplay input and per-frame simulation at a time. Returning to the lobby unmounts or fully suspends the battle experience and disposes battle-only resources.

## 2. Proposed state boundaries

- `lobbyState`: view mode, selected store, weather, sky, audio, camera command, play mode.
- `battleState`: chapter, mission, difficulty, mission phase, objective state, checkpoint, runtime result.
- `playerState`: health, shield, weapon, ammo, transform, upgrades, current mount.
- `progressionState`: XP, coins, level, unlocks, ratings, achievements, skins.
- `uiState`: portal proximity, chapter screen, loading screen, pause, victory, defeat.
- `settingsState`: audio, graphics, controls, camera, accessibility.

Zustand should be introduced for cross-route progression and battle UI. Existing lobby callbacks can remain local until a specific integration point is migrated.

## 3. Simulation and rendering

Battle simulation should use a fixed-step loop with mutable runtime refs for high-frequency values. React renders menus and throttled HUD snapshots; it must not re-render for every projectile or enemy transform. Rapier owns collision bodies and queries. R3F owns presentation and scene composition.

## 4. Input router

Create one input router with contexts:

- `LOBBY`: existing movement, mount, website interaction, and lobby shooting.
- `PORTAL_PROMPT`: E is reserved for portal entry.
- `BATTLE`: movement, aim, shoot, reload, weapon switch, crouch, pause.
- `MENU`: UI navigation only.
- `PAUSED`: only pause menu actions.

The router must prevent E from simultaneously opening the Battle Portal and firing a weapon. Existing controls remain unchanged outside the new context.

## 5. Battle modules

- `missionDirector`: starts mission data, spawns waves, evaluates objectives.
- `enemyDirector`: owns robot spawn groups and difficulty-scaled budgets.
- `combatSystem`: damage, shields, hit detection, projectiles, death events.
- `checkpointSystem`: capture/restore mission-safe snapshots.
- `rewardSystem`: XP, coins, ratings, unlocks, idempotent claims.
- `battleAudio`: Howler groups and mission layers.
- `battleScene`: environment, lights, particles, collision, actors.

## 6. Resource lifecycle

Each battle experience owns its GLB assets, textures, geometry, materials, physics world, audio handles, event listeners, animation frame, and object pools. The cleanup contract must run on victory, defeat, route exit, and React unmount.

## 7. Compatibility decision

The existing lobby may continue using direct Three.js because it is already working. R3F/Drei/Rapier/Zustand/Howler should be introduced at the battle boundary rather than forcing a risky rewrite of the lobby renderer.
