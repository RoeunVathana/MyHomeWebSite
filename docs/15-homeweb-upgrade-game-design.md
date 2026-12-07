# HomeWeb Upgrade — Game Design Document

## 1. Vision

HomeWeb becomes a peaceful open-world lobby where the player can explore the existing stylized 3D world, visit website buildings, drive, ride animals, interact with the environment, and enter a dedicated Battle Portal. The Battle Portal transitions into a focused third-person combat mission without removing the lobby’s identity.

## 2. Battle Portal

The Battle Portal is a new interactive landmark placed in a clear area of the existing lobby. It has:

- animated emissive rings and beacon lights;
- floating particles and a controlled energy pulse;
- floating label: `BATTLE ARENA`;
- proximity prompt: `Press E to Enter Battle Arena`;
- a distinct interaction key separate from website door actions;
- a short transition/loading state before the chapter screen appears.

The portal must be tagged as a dedicated interaction type so it cannot be mistaken for a store mesh.

## 3. Campaign

Eight chapters contain five missions each. Each chapter has four regular missions and one boss mission.

| Chapter | Environment | Boss mission identity |
|---|---|---|
| 1 | Training Ground | Instructor Mech |
| 2 | Small Village | Village Commander |
| 3 | Wild Forest | Forest Warden |
| 4 | Desert Island | Dune Titan |
| 5 | Abandoned City | City Reclaimer |
| 6 | Robot Laboratory | Prototype Overseer |
| 7 | Enemy Base | High Marshal |
| 8 | Final Boss World | Shadow Core |

Mission data controls map size, spawn groups, objectives, checkpoints, reward values, enemy strength, and unlock rules.

## 4. Player model

Keep the existing third-person character style as the default. A first-person camera is optional and must not be required for the first playable version. The player keeps movement, sprinting, crouching, jumping, interaction, shooting, mounting, and existing lobby traversal.

Battle adds:

- health and shield;
- ammunition, reload, and weapon switching;
- damage feedback and hit reactions;
- battle-only checkpoints and respawn;
- mission rewards and progression.

## 5. Difficulty

Easy, Normal, Hard, Expert, and Extreme modify health, damage, speed, spawn density, resource availability, objective timers, and checkpoint generosity. Values are data-driven and balanced per mission.

## 6. Modes

- Campaign: prioritized mode; chapter and mission progression.
- Training: prioritized mode; safe practice and the first vertical slice.
- Survival: wave-based combat using reusable arena definitions.
- Endless Battle: continuous spawning with extraction or defeat.
- Boss Challenge: replay unlocked bosses.

## 7. Progression

Mission results grant XP, coins, ratings, achievements, and unlocks. The player can purchase weapon upgrades and character skins. Progress is saved in a versioned LocalStorage profile. Website portal behavior and lobby settings remain available when the player returns to the lobby.

## 8. Battle UI

The battle HUD shows health, shield, ammo, crosshair, minimap, objective, remaining enemies, score, XP, and a boss bar when relevant. Lobby-specific hero headings, store dock, and unnecessary weather/360 controls are hidden while a mission is active.
