# Shadow Warfare / HomeWeb Upgrade Documentation

Status: documentation proposal only. The HomeWeb upgrade is intentionally blocked until the owner approves the roadmap.

This documentation set now covers the requested upgrade of the existing HomeWeb 3D storefront into an open-world adventure lobby with an integrated battle arena. The existing lobby, portals, character movement, vehicles, animals, shooting, weather, audio, and navigation are protected design constraints.

The earlier standalone Shadow Warfare concept documents remain useful for the combat vision, but the current upgrade plan takes precedence because it is explicitly designed around the existing HomeWeb architecture.

## Current upgrade documents

1. [Existing Architecture Analysis](./14-homeweb-existing-architecture-analysis.md)
2. [HomeWeb Upgrade Game Design](./15-homeweb-upgrade-game-design.md)
3. [Technical Design](./16-homeweb-technical-design.md)
4. [Integration Strategy](./17-homeweb-integration-strategy.md)
5. [Gameplay Flow](./18-homeweb-gameplay-flow.md)
6. [Mission Progression](./19-homeweb-mission-progression.md)
7. [Asset Requirements](./20-homeweb-asset-requirements.md)
8. [Upgrade Folder Structure](./21-homeweb-upgrade-folder-structure.md)
9. [Implementation Roadmap](./22-homeweb-implementation-roadmap.md)
10. [Testing Strategy](./23-homeweb-testing-strategy.md)
11. [Performance Optimization](./24-homeweb-performance-optimization.md)
12. [Acceptance Criteria](./25-homeweb-acceptance-criteria.md)

## Approval gate

Implementation may begin only after approval of [the HomeWeb Upgrade Roadmap](./22-homeweb-implementation-roadmap.md). Until then, only documentation changes are in scope.

## Technology decisions

- React.js + Vite
- JavaScript and JSX only
- Three.js through `@react-three/fiber`
- `@react-three/drei` for reusable scene helpers
- `@react-three/rapier` for physics and collision queries
- Zustand for modular client state
- Tailwind CSS for game UI primitives and design tokens
- Howler.js for music and sound effects
- Blender GLB/GLTF assets with procedural fallbacks
- LocalStorage for profile, progress, settings, and migration-safe saves
- No Next.js and no TypeScript

## Documents

1. [Game Design Document](./01-game-design-document.md)
2. [Software Requirements Specification](./02-software-requirements-specification.md)
3. [Technical Architecture](./03-technical-architecture.md)
4. [Professional Folder Structure](./04-folder-structure.md)
5. [SDLC and Agile Methodology](./05-sdlc-and-agile-methodology.md)
6. [Gameplay Flow](./06-gameplay-flow.md)
7. [Level Progression Flow](./07-level-progression-flow.md)
8. [Game State and Save Management](./08-game-state-and-save-management.md)
9. [Asset Management](./09-asset-management.md)
10. [Implementation Roadmap](./10-implementation-roadmap.md)
11. [Testing Strategy](./11-testing-strategy.md)
12. [Performance Optimization](./12-performance-optimization.md)
13. [Acceptance Criteria](./13-acceptance-criteria.md)

## Approval gate

Implementation may begin only after approval of the documentation set. Approval should confirm:

- the campaign structure and mission names;
- the difficulty and reward economy;
- the proposed folder/module boundaries;
- the MVP scope and delivery order;
- the save-data and asset conventions;
- the performance and acceptance budgets.

Until approval, only documentation changes are in scope.
