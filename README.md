![Orbital Salvage — a yellow tug hauling a salvaged engine above a violet planet](assets/brand/repo-header.png)

# Orbital Salvage

Pilot a salvage tug, swing wreckage through drones and bring the haul home in one piece.

**Single-player** · TypeScript · Vite · Three.js · [MIT](LICENSE)

> **Development status — M0**
> The starter scene and automated checks are ready. Gameplay below is the design for upcoming milestones. There is no published build yet.

One more piece of wreckage could pay for a new engine. It could also swing wide on the final turn and smash the cargo you already saved. Your tow line doubles as a weapon.

## How a session plays

1. Leave the recovery station with a laser, a tractor beam and a limited fuel supply.
2. Cut open rocks and derelicts, attach valuable fragments and decide how much mass you can handle.
3. Swing scrap into security drones or release it to dodge a debris storm. Gravity wells change your approach to the station.
4. Dock to bank salvage. Spend it on engines, shields, cargo capacity or weapons, then cash out or tackle a harder sector.

## Feel and controls

See the [design guide](DESIGN.md) for the flight instruments, landing page, identity and [social card](public/orbital-salvage-social.png).

Look down on a 3D mining field. Use warm running lights for the safe dock, a bright tether for tension and a muted planet far behind the play plane. The silhouette of a tumbling rock should communicate its size.

**Proposed controls** — W to thrust, A/D to turn, Space to fire and E to attach or drop cargo. Show a docking guide and a clear fuel warning.

## Run the scaffold

Use Node.js 24 LTS and npm. Open the local URL printed by Vite. From the repository root run

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

## First playable build

Thrust, turn, latch one fragment, feel its inertia, release it and dock for credit. Reset the sector and repeat without duplicate credit.

## Roadmap

- **M1** · First tow
- **M2** · Working salvage field
- **M3** · Expedition loop

See the [build plan](docs/PLAN.md) for dependencies, the [issue tracker](https://github.com/Kodade/orbital-salvage/issues) for active work and the [orchestrator handoff](docs/HANDOFF.md) to start development.

## Technical direction

Keep a seeded sector, planar positions, velocities, mass and a bounded tether constraint in TypeScript. Three.js draws interpolated poses. Separate unbanked cargo IDs from station inventory and settle each ID once.

Planned browser home — `salvage.kodade.com`. Serve a static build and cache local assets for offline play. Keep saves and records on the player's device. No sign-in, multiplayer, telemetry or game server. Bundle runtime resources locally.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for the project layout and checks. Include a repeatable test and describe the playtest in each gameplay PR.

Original project code and assets use the [MIT license](LICENSE). Use original designs, sounds and names. Document imported material, sources and redistribution terms in [credits](CREDITS.md).
