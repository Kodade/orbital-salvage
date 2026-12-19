# Orbital Salvage

Pilot a salvage tug, swing wreckage through drones and bring the haul home in one piece. M3 Expedition is playable locally. See the [M3 flight sheet](docs/features/expedition/PLAYTEST.md) for checkpoint rules and open human checks. Start with [the handoff](docs/HANDOFF.md) and verify the [milestone plan](docs/PLAN.md) against current issues and source. Human observations on the [M2 flight sheet](docs/features/salvage-field/PLAYTEST.md) and [M1 flight sheet](docs/features/first-tow/PLAYTEST.md) remain open.

## Local workflow

Use Node.js 24 LTS and npm. Open the local URL printed by Vite.

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

## Architecture

Use [DESIGN.md](DESIGN.md) for the approved art direction, flight instruments, icons and landing page.

`index.html` hosts the page. `src/main.ts` owns rendering. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Keep a seeded sector, planar positions, velocities, mass and a bounded tether constraint in TypeScript. Three.js draws interpolated poses. Separate unbanked cargo IDs from station inventory and settle each ID once.

## Review

- Compare loaded and empty acceleration under identical thrust. Test detach during a turn, docking the same ID twice and replaying the same sector seed.
- Extend `scripts/accept.sh` as behavior lands. Keep checks reproducible on a clean clone.
- Record actual devices, resolution, performance and playtest observations separately from automated results.
- Preserve single-player offline operation, local saves and MIT distribution. Keep runtime assets local and record their provenance.
- Work in this repository alone. Keep credentials, signing, hosting and releases out of gameplay changes.
