# Orbital Salvage

![Orbital Salvage. A yellow tug tows an engine pod above a violet planet.](assets/brand/repo-header.png)

The visual direction pairs the worn paint of a working tug with the quiet scale of a gas giant. Use this guide for the game and landing page. Review the current build against the [M3 expedition sheet](docs/features/expedition/PLAYTEST.md). A dashed alarm track marks the debris crossing. Keep the solid impact circle moving even under reduced motion so pilots can time a gap. Retain the [M2 flight sheet](docs/features/salvage-field/PLAYTEST.md). Keep the [M1 flight sheet](docs/features/first-tow/PLAYTEST.md) for regression checks. Human observations remain open on all three.

## The first tow

The pilot needs to know which way the tug faces, where the cargo is swinging and how to get home. Test all three at a glance with the HUD hidden. The tug has a short yellow nose and twin violet exhausts. A pale blue cable leads from the stern to the load. The recovery station has two parallel rows of warm approach lamps.

Use the painted perspective view on the landing page. During play, look down on a flat flight plane with an orthographic Three.js camera. Keep the planet far below the player, with muted contrast and slow parallax. Station hardware, cargo and hazards cast short shadows in the same direction. Keep decorative rocks dim enough that players can distinguish them from collisions.

## Identity and artwork

- [Hook and orbit](assets/brand/mark.svg) — A gold lifting hook sits inside a lilac orbit. The line passes behind the eyelet and in front of the hook. Preserve that overlap. Keep clear space equal to the outer radius of the eyelet.
- [Wordmark](assets/brand/wordmark.svg) — The upright stencil lettering echoes a cargo container. Stack cream ORBITAL above yellow SALVAGE. Keep both lines the same width. Below 150 CSS px use the symbol with a plain text label.
- [First tow](assets/brand/first-tow.png) — Keep the tug, tow point and salvaged engine together. Put type over the quiet left side. When the frame is too narrow, place the title above the artwork and crop the empty space from the left.
- Keep the Ködade Arcade imprint small and widely spaced. Use a short run of yellow diagonal stripes at a loading bay, a warning edge or the bottom of a title. Keep stripes away from the flight path.

| Surface | Files | Use |
| --- | --- | --- |
| Repository | [Header](assets/brand/repo-header.png) | 1600 × 500, full README width |
| Sharing | [Feature image](public/orbital-salvage-social.png) | 1200 × 630, large social preview |
| Tab | [SVG](public/icons/favicon.svg) · [16](public/icons/icon-16.png) · [32](public/icons/icon-32.png) | Simplified hook with a heavier orbit and no star |
| Home screen | [180](public/icons/icon-180.png) · [192](public/icons/icon-192.png) · [512](public/icons/icon-512.png) · [1024](public/icons/icon-1024.png) | Opaque square icons for platform masking |
| Flight instruments | [Symbols](public/icons/instruments.svg) | tug, cargo, fuel, dock, tether, strain, cut |
| Common controls | [Symbols](public/icons/controls.svg) | play, pause, restart, sound, muted, expand, close |

## Color

| Token | sRGB | Intended use | Contrast on space |
| --- | --- | --- | --- |
| Space | `#110C1D` | Page ground and icon tile | — |
| Hull | `#241D34` | Instrument and dialog backing | — |
| Seam | `#817797` | Borders and empty gauge ticks | 4.6∶1 |
| Dust | `#B9B4CA` | Secondary text and units | 9.5∶1 |
| Enamel | `#FFF1D5` | Labels, totals and landing lights | 17.2∶1 |
| Lift yellow | `#FFB523` | Tug, active action and dock guides | 10.9∶1 |
| Ion violet | `#BCA5FF` | Exhaust, orbit and heading cues | 9.1∶1 |
| Beam | `#A0E7FF` | Attached cable and keyboard focus | 14.0∶1 |
| Alarm | `#FF756B` | Critical fuel, danger and excess strain | 7.3∶1 |

Use opaque instrument backing behind numbers so passing stars cannot alter contrast. Use space-colored text on yellow actions. Seam is for shapes. Pair color changes with a distinct silhouette, icon or label.

## Typography and spacing

| Role | Family and fallback | Size / line height |
| --- | --- | --- |
| Section titles and buttons | Archivo Narrow 700, system-ui, sans-serif | 30 / 34 and 18 / 22 px |
| Instructions and descriptions | Inter 400 or 600, system-ui, sans-serif | 16 / 24 px |
| Gauges, prices and mass | Roboto Mono 600, ui-monospace, monospace | 20 / 24 px, compact 16 / 20 px |
| Ködade Arcade imprint | Barlow 700, system-ui, sans-serif | 12 / 16 px, uppercase with 0.2em tracking |

Use tabular numbers. Keep units close to values. Reserve fixed widths so fuel burn and payouts never shift nearby labels. The title paths are self-contained. The UI families are proposed. Use system fallbacks until local font files and their notices are included. Keep the installed game free of font requests.

Use a 4 px grid, 8 px between symbol and value, 16 px panel padding and 24 px between instrument groups. Favor squared shapes, a 1 px seam and small clipped corners like a metal instrument case.

## Flight instruments

| Situation | What to draw |
| --- | --- |
| Free flight | The cockpit points forward. Thrust length follows engine output. Leave heading visible while coasting sideways. |
| Cargo in range | Show two open brackets around the eligible fragment and the actual binding for Attach. Remove the brackets on leaving range. |
| Attached | Close the brackets, draw one continuous cable with a dark separation stroke and show Drop. End the cable at the physical attachment points. |
| Under load | As tension rises, straighten the cable and fill a segmented strain gauge using simulation data. At high strain show the opposing arrows and a text warning. Keep the line visible through glare. |
| Dock approach | Two rows of amber markers lead to a lit threshold. Use an edge chevron for an off-screen dock. Show a receipt only when the simulation banks the load. |
| Low fuel | Use a segmented tank, numeric remaining fuel and the words “Low fuel”. Give one short sound cue on entry. |

Keep the flight plane fixed in orientation. Frame the tug and its load together where possible. Cap camera pullback before the tug becomes unreadable. Aim for a 36–56 CSS px tug and a cable at least 2 CSS px wide. Keep collision geometry and docking rules in the simulation. Use the display layer for interpolation, highlights and exhaust.

Put fuel and the dock bearing at upper left, carried mass and banked credits at upper right, and contextual controls along the bottom. On a small display, move units below values and collapse the key reference into help. Never cover the tug with a status banner.

**Motion and audio** — Use a brief glint and a metal latch sound on attachment. Let engine pitch follow thrust. A distinct two-note signal confirms docking. Keep camera shake off by default. Reduced motion removes parallax, streaks and glints and retains the cable, heading and warning labels. Pause on focus loss and wait for an explicit resume.

## Landing page

1. Use one wide hero up to 1200 px with 32 px outer gutters. Reserve the left 40% for the imprint, wordmark, a one-line premise and primary action. Keep the tug and cargo in the remaining space.
2. During development show the current milestone and source link. Once the first playable build ships, make “Launch tug” the main action. Transition to the live canvas without the painted background.
3. Below 720 px, stack the title, art and action with 16 px gutters. Keep both ends of the tow visible. Show supported inputs before launch. Avoid advertising touch controls before they exist.
4. Follow the hero with a short guide to thrust, turning, attachment and docking. Show W, A/D, E and Space using the current key bindings. Distinguish the cargo on board from the credits already saved.
5. Use real buttons with accessible names, 24 px symbols and at least 48 × 48 px targets. Show a 2 px beam-colored focus outline with 3 px spacing. Keep hover and pressed transitions under 150 ms. Provide a path to mute, pause, keyboard help and return to the title.

## Review checks

Check the hook at 16 and 32 px, both crops at feed size and all controls on the panel background. For M1, test an empty tug, a loaded turn, release at speed and a second docking attempt. Compare the same view at 360 × 800 and 1280 × 720. Confirm that muted audio and reduced motion leave the tow and warnings readable.
