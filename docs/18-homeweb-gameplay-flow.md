# HomeWeb Upgrade — Gameplay Flow

## 1. Lobby-to-battle flow

```text
Explore HomeWeb lobby
 → walk near Battle Portal
 → show “Press E to Enter Battle Arena”
 → press E
 → pause lobby input and open chapter/difficulty UI
 → choose chapter and mission
 → choose difficulty
 → show battle loading screen
 → mount BattleScene
 → deploy into mission
```

## 2. Mission flow

```text
Briefing → Deploy → Active combat
  ├─ objective updates
  ├─ checkpoint reached
  ├─ collectibles and rewards
  ├─ player death → respawn or defeat
  ├─ boss phase transitions
  └─ pause/resume
→ extraction or boss defeat
→ victory results → rewards → autosave
→ return to chapter/mission select or lobby
```

## 3. Input conflict rules

- Website door and battle portal interactions are different interaction types.
- E enters a portal only while the player is inside the portal proximity volume.
- E cannot fire a weapon during a portal prompt.
- Click shooting is disabled while a menu, website overlay, or pause screen owns focus.
- Mount, drive, and ride actions remain lobby-only unless a future mission explicitly enables them.

## 4. Failure and recovery

Battle asset failure returns to a recoverable loading error with retry and return-to-lobby actions. Mission defeat offers retry from the last checkpoint, restart mission, change loadout, or exit. Permanent progression is saved only through validated result/reward events.
