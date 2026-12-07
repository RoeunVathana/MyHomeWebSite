# HomeWeb Upgrade — Integration Strategy

## 1. Additive integration

The upgrade is additive. The existing lobby remains the source of truth for buildings, portals, movement, vehicles, animals, sky, weather, and website destinations. Battle is a separate experience entered through an explicit portal.

## 2. Portal integration points

1. Add a `battlePortal` group to the existing lobby scene.
2. Register its meshes in the existing raycast/clickable interaction registry.
3. Add proximity detection beside existing store proximity detection.
4. Expose `battlePortalNearby` and `openBattlePortal()` through `playControlsRef` or a dedicated callback.
5. Render the prompt only while the player is nearby and no website overlay is open.
6. When E is pressed, suspend lobby camera/vehicle/weapon input and show the battle chapter screen.

## 3. Website preservation rules

- Store keys and destinations remain unchanged.
- `WebsiteViewer` remains available from the lobby.
- The battle portal must never use a store destination or store key.
- The 2D Hub and 3D World switch remains available after returning from battle.
- Battle exit returns to the lobby camera and restores the previous lobby mode safely.

## 4. Migration of existing shooting

The current top-down shooter and legacy `public/shooter/index.html` are prototypes. They should be used for reference while the new battle system is built. They should not be deleted or silently changed during the first integration phase. A later deprecation decision can remove duplicate implementations after the new Training mission is accepted.

## 5. Route and UI strategy

Use a lazy-loaded battle route or battle experience state. The lobby route must remain fast and stable. Battle screens should not render the lobby hero heading, store dock, weather button, or 360 button while a mission is active.

## 6. Rollback strategy

The portal feature is guarded by a feature flag during development. If battle loading fails, the lobby remains usable and shows a retry message. If battle resources fail to unload, the app returns to a fresh lobby experience after a controlled cleanup/reload boundary.
