# Shadow Warfare — Gameplay Flow

## 1. Application flow

```text
Boot
 ├─ capability check
 ├─ load profile and settings
 ├─ load audio and asset manifest
 └─ Main Menu
      ├─ Campaign
      │    └─ Chapter Select → Mission Select → Briefing
      ├─ Survival
      ├─ Endless Battle
      ├─ Training
      ├─ Boss Challenge
      ├─ Weapon Shop / Inventory
      └─ Settings
```

## 2. Mission flow

```text
Mission Briefing
 → Load environment and spawn plan
 → Deployment countdown
 → Active gameplay
      ├─ objective update
      ├─ checkpoint reached
      ├─ player death → respawn or defeat
      ├─ boss phase → phase transition
      └─ pause → resume/settings/quit
 → Extraction or boss defeat
 → Results
 → Rewards and autosave
 → Unlock evaluation
 → Mission Select
```

## 3. Player death flow

1. Freeze input and simulation.
2. Show damage/death feedback.
3. If a checkpoint exists and respawn tokens/rules permit, show respawn countdown.
4. Restore checkpoint snapshot and deduct configured resources.
5. Otherwise show defeat screen with retry, loadout, and exit actions.

## 4. Pause flow

Pause freezes gameplay and physics, stops or ducks non-UI audio, preserves the current mission state in memory, and returns to the same state on resume. Changing settings applies immediately where safe.

## 5. Victory flow

Victory requires the mission completion rule and any mandatory objective. Optional objectives affect rewards but cannot accidentally block completion unless explicitly marked mandatory. Results show accuracy, time, damage, objectives, XP, coins, and newly unlocked content.
