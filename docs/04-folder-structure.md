# Shadow Warfare — Professional Folder Structure

The game should be isolated from the existing storefront and added only after documentation approval.

```text
src/
  shadow-warfare/
    ShadowWarfareApp.jsx
    routes/
      ShadowWarfareRoute.jsx
    ui/
      shell/
      menus/
      campaign/
      mission/
      hud/
      pause/
      results/
      settings/
      shared/
    scene/
      ShadowScene.jsx
      camera/
      lighting/
      environments/
      effects/
      assets/
    gameplay/
      loop/
      player/
      weapons/
      enemies/
      bosses/
      objectives/
      checkpoints/
      rewards/
      modes/
    state/
      createGameStore.js
      selectors.js
      slices/
    data/
      chapters.js
      missions.js
      difficulties.js
      weapons.js
      enemies.js
      rewards.js
    input/
      keyboardMouse.js
      touch.js
      inputManager.js
    physics/
      world.js
      collisionGroups.js
    audio/
      audioManager.js
      audioManifest.js
    persistence/
      saveManager.js
      migrations.js
      schema.js
    performance/
      deviceProfile.js
      qualityManager.js
      objectPool.js
    styles/
      shadow-warfare.css
      tailwind.css
    tests/
      unit/
      integration/
      e2e/

public/
  shadow-warfare/
    assets/
      environments/
      characters/
      weapons/
      props/
      effects/
    audio/
    icons/

docs/
  shadow-warfare documentation set
```

## Naming conventions

- React components: PascalCase.
- Hooks: `useSomething.js`.
- Systems/services: noun plus `System` or `Service`.
- Data keys: stable lowercase IDs, never display labels.
- Asset files: `category_name_variant_lod.glb`.
- Tests: `*.test.js` or `*.spec.js`.

The existing `src/game` shooter is not silently converted into Shadow Warfare. A migration or replacement plan must be approved separately.
