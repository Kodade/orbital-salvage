# Salvage field · M2 flight check

> Historical route. Since [M3](../expedition/PLAYTEST.md), reload preserves station inventory. Use a fresh browser profile for each independent route.

Use Node 24, run `npm ci` and `scripts/accept.sh`, then `npm run preview`. Start with a fresh tab and a keyboard. Keep the tab open across retries.

## Cut, swing and dock

1. Launch and tap Space facing straight up. The beam misses. Hold D about 0.31 seconds until the dotted sight crosses the gold seam and “On target” appears. Release D and press Space. Look for copper and violet pieces.
2. Hold A for the same duration. Align the short sight straight up between the approach lamps before thrusting. Tap E three times. Each press takes the nearest open bracket within six metres of the stern. Expect 8, 11 and 16 t, with three closed frames and separate blue lines. X releases all cargo even with another piece in reach.
3. Hold W for roughly five seconds. Watch the right-hand piece swing across the red scanner about three seconds in. A hit stops the patrol, extinguishes the red lights and shows “Drone disabled”. A moving attached load must come within 1.8 m at 3 m/s or faster. The laser and tug cannot disable the drone. Heading and patrol timing matter. If you miss, retry with R. Docking works independently.
4. Enter the amber ring. Expect +300 cr on the first full delivery. Press R, E and hold W for the [original tow](../first-tow/PLAYTEST.md). Expect +0 cr and 300 cr retained. Return to title and launch again.
5. To check partial payment in a fresh profile, deliver the engine first for +100 cr. Repeat steps 1–3 with all three pieces for +200 cr. Only IDs still on lines at docking settle.

## Drop and recover

Repeat steps 1–3. After cutting, check for “Follow blue to cargo” until you attach. Press X near the active drone and check that the swing prompt disappears. Relatch with E. After “Drone disabled”, release W and press X. Expect “✓ Drone disabled · Follow blue” and 0 t. Press E while a piece is in reach to restore “Dock amber”. Drop again and hold W until “Find cargo” appears. The mission should still point to blue, with no docking instruction.

## Failure and controls

- R, then hold W without cargo through the dock. Expect one short cue and “Low fuel” after 12 seconds of thrust. Release W to coast and check that fuel holds. Three more seconds of thrust should show “Out of fuel”. R restores 100% and the same field. Check banked credits remain unchanged.
- To fail with cargo, attach the engine, turn away from the dock with D for about 1.25 seconds and hold W until empty. Retry and recover the engine.
- Try H mid-tow. Check the yellow nose, violet exhausts, lines and amber route. Try M, reduced motion, ? and switching windows under thrust. Release W outside the window. Check that flight waits for Resume or Esc and thrust stays off.

## Automated observations · 2026-12-19

On Apple M2, Playwright drove the built game with keyboard input in headless Chrome 159 at 360 × 800 (muted, reduced motion) and 1280 × 720 (normal). Both sizes showed three loads, a disabled drone, 300 cr banked, +0 on engine replay, low fuel, failure and a full tank after retry with 300 cr retained. A synthetic blur paused the game. Esc resumed. Screenshots showed the lines and station with H active. An earlier narrow view hid the dock arrow under the tank. The revised layout leaves both return pointers clear. A desktop attempt banked the load without hitting the patrol.

An independent Chrome 159 keyboard run on an M2 MacBook Air at 360 × 800 and 1280 × 720 confirmed that switching tabs paused flight and cleared thrust. Mixed deliveries paid +100 then +200 cr. A full delivery and replay paid +300 then +0 cr. Loaded failure and retry passed, as did hiding the HUD. This run also exposed a stale “Dock amber” instruction after dropping the load following a strike.

After the fix, Playwright keyboard checks in headless Chrome 159 at both sizes confirmed the aim prompts, cargo guidance after cutting, strike feedback, docking guidance after relatching and “Follow blue” alongside “Find cargo” after dropping and flying away. The mission stayed within both viewports.

Node traces hold D for 38 ticks, fire, hold A for 38 ticks, latch three times and thrust at 120 Hz. They check line bounds, impact and misses, replay, loose cargo, duplicate and mixed banking, exhaustion with cargo and immediate retry. Original M1 tests remain in the gate.

Human steering feel, audio balance, physical window switching, phone hardware and GPU frame pacing remain unverified. The drone patrols and tracks the tug without firing.
