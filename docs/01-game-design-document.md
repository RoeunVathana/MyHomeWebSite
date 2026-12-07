# Shadow Warfare — Game Design Document

## 1. Product summary

Shadow Warfare is a cinematic, browser-based first-person shooter focused on readable combat, short replayable missions, and progressive campaign mastery. The player is a field operative resisting an organized enemy force across eight escalating environments.

Design priorities:

1. A responsive and understandable FPS core.
2. A complete playable vertical slice before content expansion.
3. Mission variety without duplicating systems.
4. Strong visual feedback for damage, objectives, rewards, and boss phases.
5. Replaceable assets and data-driven content.

## 2. Core gameplay loop

```text
Choose mode → select chapter/mission → choose difficulty/loadout
→ deploy → move, aim, fight, complete objectives
→ checkpoint or respawn → extract/defeat boss
→ earn XP, coins, rewards → upgrade → unlock next mission
```

The loop must remain playable with keyboard/mouse and touch controls. Every mission must provide a clear objective, readable enemy telegraphing, and a recoverable failure state.

## 3. Game modes

| Mode | Purpose | Completion | Progression |
|---|---|---|---|
| Campaign | Main 40-mission narrative | Mission objectives and extraction/boss | Unlocks chapters, XP, coins |
| Survival | Escalating enemy waves | Highest wave or timed survival | Score, XP, leaderboard-ready result |
| Endless Battle | Infinite combat sandbox | Player chooses when to leave or is defeated | Coins and score multipliers |
| Training | Low-pressure control and weapon tutorial | Drill objectives | No permanent penalty |
| Boss Challenge | Replay unlocked bosses | Defeat selected boss | Boss score, challenge rewards |

## 4. Campaign structure

The campaign has eight chapters with five missions each, for 40 missions total.

| Chapter | Environment | Narrative role | Primary escalation |
|---|---|---|---|
| 1. Training Ground | Military training compound | Establish controls and equipment | Basic movement, shooting, cover |
| 2. Village Battle | Damaged rural village | First live operation | Civilian-safe zones, mixed squads |
| 3. Jungle Battle | Dense tropical jungle | Track enemy supply routes | Visibility, ambushes, vertical terrain |
| 4. Desert Warfare | Outpost and sand basin | Break a fortified convoy | Long sightlines, heat, vehicles |
| 5. Abandoned City | Ruined urban district | Recover intelligence | Multi-floor combat, destruction |
| 6. Underground Laboratory | Research facility | Stop the weapons program | Security systems, tight corridors |
| 7. Enemy Headquarters | Fortress command center | Disable enemy command | Elite units, multi-objective assault |
| 8. Final Boss Battle | War machine arena | End the campaign | Multi-phase major boss |

## 5. Difficulty design

Difficulty changes authored values, not only enemy health. The final values must be tuned through playtests.

| Difficulty | Enemy health | Damage | Speed | Spawn count | Resources | Checkpoint generosity |
|---|---:|---:|---:|---:|---|---|
| Easy | 0.80x | 0.70x | 0.90x | 0.80x | High | Frequent |
| Normal | 1.00x | 1.00x | 1.00x | 1.00x | Standard | Standard |
| Hard | 1.25x | 1.20x | 1.10x | 1.15x | Reduced | Standard |
| Expert | 1.55x | 1.45x | 1.20x | 1.35x | Low | Limited |
| Extreme | 1.90x | 1.75x | 1.30x | 1.55x | Very low | Mission start only |

All multipliers are fictional balancing values and must be data-driven.

## 6. Player systems

- First-person camera with pointer lock on desktop and touch-look on mobile.
- Walk, sprint, crouch, jump, interact, reload, switch weapon, and melee fallback.
- Health and shield are separate resources. Shield regenerates only when the player avoids damage for a short delay.
- Checkpoints preserve mission progress, inventory state, and objective state.
- Respawn returns the player to the latest checkpoint with a controlled resource penalty.
- Damage feedback includes hit direction, shield break, low-health pulse, and controller/mobile feedback where supported.

## 7. Weapons and upgrades

Initial MVP weapons:

- Sidearm: reliable, low damage, fast draw.
- Assault rifle: balanced automatic weapon.
- Shotgun: close-range burst and strong stagger.
- Marksman rifle: precision damage and slow cadence.

Future weapons can be added through data files. Upgrade categories are damage, magazine, reload speed, recoil, accuracy, and special effect. Upgrades must have visible cost and measurable gameplay impact.

## 8. Enemy design

Base enemy roles:

- Rifleman: basic ranged pressure.
- Rusher: fast close-range threat.
- Heavy: slow armored unit with suppression weapon.
- Scout: low health, flanking and detection role.
- Engineer: deploys shield, turret, or alarm device.
- Mini-boss: encounter leader with a readable ability pattern.
- Major boss: multi-phase encounter with arena hazards and objective changes.

Enemy AI uses perception, navigation intent, combat state, cooldowns, and damage reactions. AI must be deterministic enough for debugging but may use seeded variation for replayability.

## 9. Rewards and economy

- XP unlocks player levels and mission/chapter gates.
- Coins purchase weapons, upgrades, cosmetic items, and resource bundles.
- Mission completion rewards are based on objective completion, difficulty, time, accuracy, and damage taken.
- No paid economy is required for the MVP.
- Rewards are granted exactly once per mission result and protected against duplicate claim events.

## 10. UI/UX direction

The visual direction is premium, cinematic, and tactical: dark military surfaces, restrained red/amber alert colors, cyan information accents, strong typography, and readable contrast.

Required screens:

- Animated main menu with 3D character preview.
- Mode selection.
- Chapter selection.
- Mission selection and mission briefing.
- Difficulty selection.
- Weapon shop and upgrade screen.
- Inventory/loadout.
- Settings and controls.
- In-game HUD with health, shield, ammo, crosshair, minimap, objective, and boss bar.
- Pause, victory, defeat, checkpoint, and reward screens.

## 11. Environments

Each environment combines procedural placeholder geometry with replaceable GLB assets. Lighting, shadows, terrain, vegetation, particles, weather, and day/night settings are authored per chapter. Environment data must not contain gameplay logic.

## 12. MVP definition

The first playable MVP contains:

- Training Ground chapter.
- Five Training Ground missions.
- Normal difficulty plus Easy and Hard tuning.
- One player controller, four weapons, three enemy roles, one mini-boss.
- Checkpoint, respawn, save, rewards, mission unlock, victory, and defeat.
- Desktop and touch controls.
- One replaceable GLB environment with procedural fallback.

The remaining chapters, difficulties, bosses, and modes expand after the vertical slice is approved and stable.
