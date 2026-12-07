# HomeWeb Upgrade — Testing Strategy

## 1. Existing lobby regression

Before and after every battle integration change, verify:

- 3D World and 2D Hub switching;
- website building selection and external fallback;
- third-person movement, sprint, jump, crouch, shooting, vehicles, and animal riding;
- day/night, snow/sky, 360 orbit, mute, audio, and reset camera;
- train, wildlife, zoo, roads, portals, loading, context loss, cleanup, and retry.

## 2. Battle unit tests

Test difficulty scaling, health/shield, weapon cadence, reload, damage, AI state transitions, mission objectives, checkpoints, respawn, rewards, unlocks, LocalStorage schema validation, and migration.

## 3. Integration tests

Test lobby-to-portal handoff, E input conflict routing, battle mount/unmount, battle resource disposal, return to the same lobby, website overlay preservation, and feature-flag rollback.

## 4. Browser flows

1. Load HomeWeb → walk to Battle Portal → prompt appears.
2. Press E → chapter/difficulty selection opens.
3. Start Training Mission 1 → complete objective → victory → reward → return to lobby.
4. Die → checkpoint respawn → complete mission.
5. Refresh → progression and settings persist.
6. Open a website portal before and after a battle mission.
7. Run desktop mouse/keyboard and mobile touch smoke tests.

## 5. Performance and compatibility

Measure lobby and battle separately on Chrome, Edge, Firefox, mobile portrait, mobile landscape, and a low-quality device profile. Track FPS, frame time, draw calls, triangles, JS heap, texture memory, load time, and cleanup memory.

## 6. Severity

- P0: existing lobby broken, data loss, crash, or unplayable release.
- P1: battle cannot start/complete, input conflict, wrong reward, or failed cleanup.
- P2: major UX, balance, or mobile problem with a workaround.
- P3: cosmetic or minor content issue.
