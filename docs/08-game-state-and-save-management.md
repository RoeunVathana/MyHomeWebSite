# Shadow Warfare — Game State and Save Management

## 1. State ownership

Persistent state belongs to the profile store. Mission runtime state belongs to the active mission store. UI state belongs to the UI store. Three.js objects and Rapier handles are runtime references and are never serialized directly.

## 2. Persistent save schema

Conceptual LocalStorage key: `shadow-warfare.save.v1`.

```json
{
  "schemaVersion": 1,
  "profile": {
    "level": 1,
    "xp": 0,
    "coins": 0,
    "unlockedChapters": [1],
    "unlockedMissions": [1],
    "completedMissions": {},
    "bestResults": {},
    "ownedWeapons": ["sidearm"],
    "upgrades": {}
  },
  "settings": {
    "difficulty": "normal",
    "masterVolume": 1,
    "musicVolume": 0.8,
    "effectsVolume": 1,
    "quality": "auto",
    "controlScheme": "keyboard-mouse"
  },
  "lastSession": {
    "mode": "campaign",
    "chapterId": 1,
    "missionId": 1,
    "checkpointId": null
  }
}
```

## 3. Save rules

- Debounce settings saves to avoid writing on every render.
- Save at mission start, checkpoint, mission result, reward grant, and explicit settings change.
- Write a temporary serialized value first when practical, then commit the final key.
- Validate parsed data before applying it.
- Preserve unknown fields for forward compatibility where safe.
- Never grant rewards solely because a client-side UI says a reward is available; use an idempotent result record.

## 4. Migration strategy

Each schema version has a pure migration function. Migrations run in order, validate the result, and fall back to a fresh profile if validation fails. A backup key may retain the previous save for recovery during development.

## 5. Runtime transitions

Mission runtime should have explicit states: `loading`, `briefing`, `deploying`, `active`, `paused`, `checkpoint`, `victory`, `defeat`, and `exiting`. Invalid transitions are logged in development and ignored safely in production.
