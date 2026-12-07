# HomeWeb Upgrade — Acceptance Criteria

## 1. Documentation gate

- [ ] Existing HomeWeb architecture has been analyzed.
- [ ] Reusable systems and missing functionality are documented.
- [ ] Integration strategy preserves existing functionality.
- [ ] Portal, campaign, battle, progression, asset, testing, and performance plans are approved.
- [ ] Owner explicitly approves the roadmap before implementation begins.

## 2. Portal and lobby acceptance

- [ ] Existing buildings and website portals still work.
- [ ] 3D World and 2D Hub still switch correctly.
- [ ] Character movement, vehicles, animal riding, shooting, day/night, sky, audio, and 360 controls remain functional.
- [ ] Battle Portal has animated visuals, particles, floating label, proximity detection, and the exact prompt `Press E to Enter Battle Arena`.
- [ ] E input does not conflict with existing shooting or lobby interaction.
- [ ] Battle loading failure returns safely to the lobby.

## 3. Training vertical slice acceptance

- [ ] Training Mission 1 can be started from the Battle Portal.
- [ ] Third-person battle movement, aiming, shooting, reload, weapon switch, health, shield, enemy AI, collision, objective, checkpoint, respawn, victory, and defeat work.
- [ ] Desktop and mobile controls work.
- [ ] Mission rewards and LocalStorage progression persist after reload.
- [ ] Returning from battle disposes battle resources and restores the lobby.

## 4. Full campaign acceptance

- [ ] Eight chapters and 40 missions are data-driven.
- [ ] Each chapter has four regular missions and one boss mission.
- [ ] Easy, Normal, Hard, Expert, and Extreme are functional.
- [ ] Campaign, Survival, Endless Battle, Training, and Boss Challenge follow their unlock rules.
- [ ] XP, levels, coins, achievements, weapon upgrades, skins, ratings, and saved progress work.
- [ ] Mini-bosses and major bosses have readable phases and boss health UI.

## 5. Quality acceptance

- [ ] No P0 or P1 defects remain.
- [ ] Lobby and battle performance targets are met on the supported device matrix.
- [ ] All route, asset, audio, physics, save, and cleanup tests pass.
- [ ] Existing code is not unnecessarily rebuilt or removed.
