# HomeWeb Upgrade — Implementation Roadmap

Implementation is blocked until this roadmap is approved.

## Phase 0 — Analysis and approval

Deliverables: existing architecture analysis, game design, technical design, integration strategy, flows, progression, asset requirements, folder structure, testing, performance, and acceptance criteria.

Exit gate: owner approves this roadmap and the additive integration boundary.

## Phase 1 — Portal spike

Add a feature-flagged Battle Portal to the existing lobby. Verify raycast interaction, proximity prompt, E input context, animated portal visuals, and safe return to the lobby. Do not start the full battle system yet.

Exit gate: existing website buildings, movement, mounts, shooting, day/night, sky, audio, and 2D/3D switching still work.

## Phase 2 — Training vertical slice

Implement one Training Ground mission with the new battle scene owner: third-person controller handoff, one weapon, one robot enemy, health/shield, ammo/reload, objective, checkpoint, respawn, victory/defeat, reward, LocalStorage save, and desktop/touch input.

Exit gate: fresh user can enter through the portal, finish the mission, return to the lobby, and reload saved progress.

## Phase 3 — Training chapter

Expand to four regular Training missions plus the Instructor Mech boss mission. Add difficulty data, mission selection, chapter unlock, upgrade screen, results, and the prioritized Training mode.

## Phase 4 — Campaign chapters 2–5

Add Small Village, Wild Forest, Desert Island, and Abandoned City using reusable mission, enemy, objective, checkpoint, and environment systems.

## Phase 5 — Endgame chapters 6–8

Add Robot Laboratory, Enemy Base, Final Boss World, mini-bosses, major boss phases, boss challenge, and final campaign rewards.

## Phase 6 — Additional modes and polish

Add Survival and Endless Battle, strengthen accessibility, tune character skins and achievements, profile performance, and finish audio/visual polish.

## Phase 7 — Release candidate

Run full regression, save migration, asset/license, device, performance, and acceptance checks. Remove or deprecate duplicate shooter prototypes only after the replacement is proven.
