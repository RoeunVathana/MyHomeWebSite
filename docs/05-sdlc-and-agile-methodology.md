# Shadow Warfare — SDLC and Agile Methodology

## 1. Delivery model

Use iterative Agile delivery with a playable increment at the end of every sprint. Documentation is the current phase. Implementation is gated by explicit approval.

## 2. Product phases

1. Discovery and documentation.
2. Technical spike and vertical slice.
3. MVP production.
4. Content expansion.
5. Stabilization and optimization.
6. Release candidate and acceptance.

## 3. Sprint model

Recommended sprint length: two weeks.

Sprint cycle:

- Planning: select approved, testable stories.
- Design: update data contracts and UX flow before coding.
- Build: implement one vertical slice or reusable system.
- Verify: run automated tests and manual browser/device checks.
- Review: demonstrate a playable result.
- Retrospective: record risks, performance data, and process changes.

## 4. Definition of Ready

A story is ready when it has a requirement ID, acceptance criteria, affected modules, input/output behavior, asset needs, performance impact, and a test approach.

## 5. Definition of Done

A story is done when it is implemented in JavaScript/JSX, reviewed, tested at the supported device profile, accessible through the intended UI flow, documented, and free of console errors in the release build.

## 6. Change control

Changes that affect save schema, mission unlock rules, controls, technology choices, or performance budgets require a documentation update and review. Content-only changes should be data edits with regression tests.

## 7. Risk management

Track risks for WebGL compatibility, mobile performance, physics determinism, GLB size, audio browser policies, save corruption, and scope growth. Every high risk needs a mitigation owner and a validation task.

## 8. Approval gate

No Shadow Warfare implementation ticket is started until the owner approves the documentation set and the MVP definition. Approval can be recorded in the repository README or project issue tracker.
