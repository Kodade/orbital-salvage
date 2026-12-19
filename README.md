![Orbital Salvage — a yellow tug hauling a salvaged engine above a violet planet](assets/brand/repo-header.png)

# Orbital Salvage

Pilot a salvage tug, swing wreckage through drones and bring the haul home in one piece.

**Single-player** · TypeScript · Vite · Three.js · [MIT](LICENSE)

> **Development status — M3**
> The salvage field is playable locally with a keyboard. See the [expedition check](docs/features/expedition/PLAYTEST.md), [M2 flight check](docs/features/salvage-field/PLAYTEST.md) and [original tow](docs/features/first-tow/PLAYTEST.md). There is no published build yet.

One more piece of wreckage could pay for a new engine. It could also swing wide on the final turn and cost you the whole tow. Your tow line doubles as a weapon.

## Expedition loop

1. Leave the recovery station with a laser, a tractor beam and a limited fuel supply.
2. Cut open the rock, attach valuable fragments and decide how much mass you can handle.
3. Swing scrap through the patrol drone and time your passage through moving debris.
4. Dock to bank salvage. Buy a stronger engine, cash out or tackle the debris crossing.

## Feel and controls

See the [design guide](DESIGN.md) for the flight instruments, landing page, identity and [social card](public/orbital-salvage-social.png).

Look down on a 3D mining field. Use warm running lights for the safe dock, a bright tether for tension and a muted planet far behind the play plane. The silhouette of a tumbling rock should communicate its size.

On a fresh profile choose **Launch tug**, press **E** to attach the nearby engine and hold **W** toward the amber ring. Steer with **A/D**. Press **E** again to drop the engine. Blue brackets show when you can reattach. Enter the ring with the engine attached to bank 100 credits.

For a larger haul, turn right with **D** until the sight turns gold. Press **Space** to split the rock. Turn back toward the dock with **A** and tap **E** once per bracketed piece. With no target in reach, **E** drops the load. **X** always drops all lines. Swing a moving load through the red patrol drone. Each attached piece pays 100 credits on its first delivery in the starting field.

**W** burns a full tank in 15 seconds. Coast to conserve fuel. At 20% the tank warns you. At zero you lose the tow and can retry immediately.

**R** resets the sector. **Esc** pauses or resumes, **?** opens help, **H** toggles instruments and **M** toggles sound.

## At the station

After a delivery, retry for missed pieces or buy the permanent engine for 100 cr (+40% thrust at the same fuel burn). Entering **Debris crossing** leaves the first field behind. New pieces pay 200 cr each. Keep the tug center outside the moving red circle or lose the tow. Try waiting two seconds before thrusting straight ahead.

**Cash out** closes the expedition. Keep unspent credits and the engine. **New expedition** starts a fresh pair of seeds with new cargo IDs. You can cash out even after a failed crossing.

The station saves locally in this browser and origin. Reload or return to title to visit the station. Only deliveries, purchases, sector choices and expedition changes persist. Loose pieces and unfinished flights never pay. Storage problems or an incompatible save trigger a tab-only warning and leave the old record alone. If another tab saved first, reload to use its progress. See [checkpoint rules](docs/features/expedition/PLAYTEST.md).

## Run locally

Use Node.js 24 LTS and npm. Open the local URL printed by Vite. From the repository root run

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Run `npm run preview` after the build to try offline play.

## Play offline

Open the printed localhost URL online and let the service worker finish installing. Reload online until the worker controls the page, then disconnect and reload normally. Use the same browser profile and origin (protocol, host and port). The development server does not install the worker.

For an update, visit online, let the new worker install, then close all old game tabs and reopen the URL. Without service worker support, you can still play online. Station saves live in local storage, separate from the game cache. See the [offline check](docs/features/expedition/PLAYTEST.md#offline-reload).

## Roadmap

- **M1** · First tow
- **M2** · Working salvage field
- **M3** · Expedition loop

See the [build plan](docs/PLAN.md) for dependencies, the [issue tracker](https://github.com/Kodade/orbital-salvage/issues) for active work and the [orchestrator handoff](docs/HANDOFF.md) to start development.

## Technical direction

Keep a seeded sector, planar positions, velocities, mass and a bounded tether constraint in TypeScript. Three.js draws interpolated poses. Separate unbanked cargo IDs from station inventory and settle each ID once.

Planned browser home — `salvage.kodade.com`. The production build caches local assets for offline play. Saves stay on the player’s device. No sign-in, multiplayer, telemetry or game server. Bundle runtime resources locally.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for the project layout and checks. Include a repeatable test and describe the playtest in each gameplay PR.

Original project code and assets use the [MIT license](LICENSE). Use original designs, sounds and names. Document imported material, sources and redistribution terms in [credits](CREDITS.md).
