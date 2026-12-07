# Shadow Warfare — Acceptance Criteria

## 1. Documentation acceptance

- [ ] All required documentation exists under `/docs`.
- [ ] The campaign contains eight chapters and 40 mission definitions in the approved plan.
- [ ] The MVP boundary is explicit.
- [ ] Technology, architecture, folder structure, save schema, asset contract, test strategy, performance budgets, and roadmap are approved.
- [ ] The owner has explicitly approved implementation to begin.

## 2. MVP acceptance

After implementation approval, the MVP is accepted only when:

- [ ] A new player can launch the game and understand the first objective.
- [ ] Training Ground contains five playable missions.
- [ ] The player can move, jump, sprint, crouch, aim, shoot, reload, and switch weapons.
- [ ] Health, shield, collision, enemy AI, damage, death, checkpoint, and respawn work.
- [ ] At least one mini-boss has a readable multi-step encounter.
- [ ] Easy, Normal, and Hard modify balance through data.
- [ ] Campaign mission unlocks, XP, coins, upgrades, and rewards work.
- [ ] Progress survives reload through LocalStorage and corrupt data fails safely.
- [ ] Desktop and touch controls complete the first mission.
- [ ] Pause, victory, defeat, settings, inventory, and mission result flows work.
- [ ] GLB assets can be replaced by procedural placeholders without breaking gameplay.
- [ ] No P0 or P1 defects remain in the release candidate.

## 3. Full campaign acceptance

- [ ] All 40 missions are playable and uniquely configured.
- [ ] All five difficulty levels are balanced and testable.
- [ ] All five game modes are available according to their unlock rules.
- [ ] Major bosses have distinct phases, telegraphs, rewards, and victory states.
- [ ] Performance budgets are met on the supported device matrix.
- [ ] Asset licenses and replacement sources are documented.
