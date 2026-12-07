# HomeWeb Upgrade — Folder Structure

Add the battle feature without reorganizing unrelated storefront modules.

```text
src/
  battle/
    BattleExperience.jsx
    BattleScene.jsx
    routes/
      BattleRoute.jsx
    ui/
      ChapterSelect.jsx
      MissionSelect.jsx
      DifficultySelect.jsx
      BattleHud.jsx
      PauseMenu.jsx
      MissionResults.jsx
    gameplay/
      missionDirector.js
      enemyDirector.js
      combatSystem.js
      checkpointSystem.js
      rewardSystem.js
    player/
      battlePlayerController.js
      weapons.js
    enemies/
      enemyDefinitions.js
      enemyStateMachine.js
      bossController.js
    environments/
      environmentManifest.js
      proceduralEnvironment.js
    physics/
      battlePhysics.js
    assets/
      battleAssetManifest.js
      glbLoaders.js
    audio/
      battleAudio.js
    state/
      battleStore.js
      progressionStore.js
    input/
      inputRouter.js
    persistence/
      saveManager.js
      migrations.js
  three/
    battlePortal.js        # lobby integration point
    ...existing lobby systems...
  components/
    ...existing website and lobby components...

docs/
  ...existing standalone concept docs...
  ...HomeWeb upgrade docs...
```

The existing `src/game` directory remains a prototype boundary until the new Training mission is accepted. It is not silently renamed or removed.
