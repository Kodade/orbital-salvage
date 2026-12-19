# First tow · M1 flight check

> Historical route. Since [M3](../expedition/PLAYTEST.md), reload preserves station inventory. Use a fresh browser profile for each independent route.

Run `npm ci` and `npm run dev` with Node 24. Open Vite’s URL in a fresh tab with WebGL 2 and a keyboard. Use the same tab for both runs.

1. Launch tug. The yellow nose faces the amber dock. Press E to attach the bracketed engine. Check for 8 t carried and 0 cr banked. Tap E twice to drop and relatch while stationary.
2. Hold W. The cable straightens as the tug picks up the load. Release W at the receipt. Expect +100 cr and 0 t carried.
3. Press R, E and hold W again. Expect “Already banked” and +0 cr. The station total stays at 100 cr. Returning to title also preserves this session total.
4. Reset and attach. Hold W for about a second, then add D briefly. Press H to hide the instruments. Check that the nose rotates away from the trailing pod, the cable stays visible and the amber pointer or lamps guide the return. Drop with E during the turn. The engine coasts away. Follow blue back to open brackets or press R for a fresh attempt.
5. While thrusting, switch windows and release W. Return and verify the game waits for Resume or Esc without restoring thrust. Try ? for help and M to mute. Repeat with reduced motion enabled.

## Automated observations · 2026-12-19

On an Apple M2 Mac, headless Google Chrome driven by Playwright keyboard events at 360 × 800 (reduced motion and muted) and 1280 × 720 (normal motion) completed two deliveries per viewport. Both showed +100 then +0 with 100 cr retained. A synthetic window blur opened the pause dialog. Esc resumed. Screenshots showed the turned nose, twin jets, blue cable, trailing engine and amber route with instruments hidden. The stationary drop and relatch worked at both sizes. A fixed camera centered on the tug eliminated a visible jump on attachment.

`scripts/accept.sh` checks types, Node traces, production build and local assets. Traces cover equal thrust, cable bounds, detach during a turn, loose momentum, an empty dock pass, seeded replay, reset and duplicate settlement.

## Headed Chrome review · 2026-12-19

Automated keyboard runs in Chrome 159 on Apple M2 at 360 × 800 and 1280 × 720 confirmed +100, +0 after reset and +0 after returning to title. Switching browser tabs paused flight. Resume required explicit input and cleared thrust stayed off.

- Launch without attaching, press H and hold W for 12 seconds. The blue engine pointer previously covered the amber dock pointer. Both now point back along their respective bearings, with their centers 32 CSS px apart vertically at both sizes.
- Reset, attach and hold W. Before the fix, the warning lasted about 49 ms at both sizes. Timing the warning class in Chrome after the fix gave 1.03 s at both sizes. Screenshots showed “↔ High strain” with five of six live segments filled. The warning holds for one simulation second after the last high tick. Node traces check decay, expiry, drop, reset and settlement.

## Still needs a human

Check steering feel, physical window switching, audio balance, strain warning readability and real GPU frame pacing. Headless timing is unsuitable for a device performance claim. No human playtest or physical phone test was run. The original M1 build had no weapons, fuel loss, upgrades or persistent save.
