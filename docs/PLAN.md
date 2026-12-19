# Orbital Salvage build plan

[Game design](../README.md) · [Milestones](https://github.com/Kodade/orbital-salvage/milestones) · [Contributor guide](../AGENTS.md)

## First decision to test

One more piece of wreckage could pay for a new engine. It could also swing wide on the final turn and smash the cargo you already saved. Your tow line doubles as a weapon.

**First tow** is playable locally. See [M1 checks and remaining playtest work](features/first-tow/PLAYTEST.md). Thrust, turn, latch one fragment, feel its inertia, release it and dock for credit. Reset the sector and repeat without duplicate credit. Use simple geometry until the central interaction is convincing. Collect a reproducible playtest before adding content.

**Working salvage field** is playable locally. The [M2 flight check](features/salvage-field/PLAYTEST.md) covers cutting, multi-piece towing, drone impact, banking and fuel recovery. Human flight observations are still open.

**Expedition loop** is playable locally. The [M3 flight check](features/expedition/PLAYTEST.md) covers the engine, debris crossing, cash-out and versioned station restore. Chrome restored the station offline at both tested viewport sizes. Human flight observations remain open.

## Delivery order

| ID | Deliverable | Depends on | Done when |
| --- | --- | --- | --- |
| M0 | Scaffold and acceptance checks | — | Launch the project and run scripts/accept.sh from a clean checkout. |
| M1 | First tow | M0 | Thrust, turn, latch one fragment, feel its inertia, release it and dock for credit. Reset the sector and repeat without duplicate credit. |
| M2 | Working salvage field | M1 | Cut an asteroid, haul multiple pieces and disable a drone with swinging cargo. Reproduce a sector from its seed and handle fuel exhaustion. |
| M3 | Expedition loop | M2 | Bank a haul, buy an upgrade and enter a harder sector with hazards. Verify cash-out, loss and offline restore preserve the correct inventory. |

Use one issue and PR per gameplay milestone. Parallelize independent work inside a milestone after agreeing on shared data and ownership. Update the checklist and README as features become playable.

## Implementation

TypeScript · Vite · Three.js

`index.html` hosts the page. `src/main.ts` owns rendering. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Keep a seeded sector, planar positions, velocities, mass and a bounded tether constraint in TypeScript. Three.js draws interpolated poses. Separate unbanked cargo IDs from station inventory and settle each ID once.

Save versioned records locally. Verify empty, corrupt and older saves without overwriting recoverable data. Pause safely on lost focus. Use original assets and maintain [credits](../CREDITS.md).

## Acceptance

Run `scripts/accept.sh` in CI and locally. M0 checks project integrity. Expand coverage alongside each feature.

**M1 regression cases** — Compare loaded and empty acceleration under identical thrust. Test detach during a turn, docking the same ID twice and replaying the same sector seed.

**Expedition playtest target (including future milestones)** — W to thrust, A/D to turn, Space to fire and E to attach or drop cargo. Show a docking guide and a clear fuel warning. Try a fresh start, pause and resume, failure and immediate retry. Record what felt controllable, what failed and the precise steps to reproduce it. Check frame pacing on real hardware before expanding visual effects.

Planned browser home — `salvage.kodade.com`. The production build caches local assets for offline play. Release packaging, public deployment and DNS are separate decisions.
