# Shadow Warfare — Testing Strategy

## 1. Test principles

Test the simulation independently from rendering, test content through data fixtures, and test critical player flows in a real browser. A build that compiles but cannot complete a mission is not acceptable.

## 2. Unit tests

Cover:

- difficulty multipliers;
- damage, shield, armor, and health calculations;
- weapon fire cadence and reload rules;
- objective evaluation;
- checkpoint and respawn transitions;
- unlock rules;
- reward idempotency;
- save validation and migrations;
- mission data schema validation.

## 3. Integration tests

Cover:

- Zustand actions and selectors;
- mission director plus enemy spawn director;
- Rapier collision groups and checkpoint volumes;
- weapon hit events flowing to health and reward systems;
- GLB load success and procedural fallback;
- Howler mute, volume groups, and cleanup;
- route mount/unmount and resource disposal.

## 4. Browser end-to-end tests

Minimum flows:

1. Fresh launch → Training mission → complete objective → victory → reward → reload and verify save.
2. Take damage → shield break → death → checkpoint respawn.
3. Change difficulty → verify configured values are applied.
4. Unlock next mission → close and reopen browser → verify unlock persists.
5. Pause/resume → verify enemies and physics do not advance while paused.
6. Touch control smoke test on a mobile viewport.
7. Boss phase transition and victory result.

## 5. Device matrix

- Chrome and Edge desktop at 1080p.
- Firefox desktop for WebGL compatibility.
- Chromium mobile viewport in portrait and landscape.
- Safari-class mobile browser where available.
- Low-quality profile with reduced device pixel ratio.

## 6. Performance tests

Record FPS, frame time, draw calls, triangles, JS heap, texture memory, load time, and input latency for Training Mission 1 and the heaviest boss mission.

## 7. Accessibility tests

Verify keyboard navigation, visible focus, readable contrast, reduced-motion behavior, labels for interactive controls, pause availability, and non-color-only damage/objective feedback.

## 8. Defect severity

- P0: data loss, crash, unplayable release, or exploit that blocks progression.
- P1: core mission cannot complete, controls fail, or reward/save is wrong.
- P2: major UX or balance problem with a workaround.
- P3: cosmetic or minor content issue.
