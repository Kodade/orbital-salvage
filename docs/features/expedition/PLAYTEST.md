# Expedition · M3 flight check

Run `npm ci`, `scripts/accept.sh` and `npm run preview` with Node 24. Start with a disposable browser profile at the printed localhost URL. Use separate profiles for fresh M1 and M2 checks. Reload now preserves the station, superseding the earlier flight sheets.

## Fly two expeditions

1. Launch tug, tap E and hold W until Docked. Release W. Expect +100 cr. Buy the engine for 100 cr. Check 0 cr, Engine +40% and one paid piece.
2. Read the risk and enter the debris crossing. As soon as flight appears, tap E and hold W. Expect Debris impact. Release W. The tow is gone, the engine and paid count remain.
3. Press R, attach with E and reload before docking. Visit station. Expect the crossing, 0 cr, upgraded engine and one paid piece. Launch, wait about two seconds, tap E and hold W through the opening. Expect +200 cr and two paid pieces.
4. Return to title, visit station and repeat the delayed flight. Expect +0 cr. Cash out and reload. Visit station to confirm Cashed out, 200 cr and the engine. New expedition, E and W should bring the total to 300 cr with one piece in the new ledger.
5. Separately try cashing out after the first delivery, before buying anything. Try the [M2 full haul](../salvage-field/PLAYTEST.md), switching windows and exhausting fuel. Record human feedback on warning visibility, timing, steering and sound.

## Checkpoint rules

The localStorage key `orbital-salvage.station` holds version 1, zero-based run number, hard-sector and closed flags, engine ownership, credits and paid IDs. Each run uses seeds 17 + twice the run number and the following integer. Cargo IDs combine seed and piece. The first field pays 100 cr per new ID and the second pays 200. The one-time engine raises thrust from 90 to 126 without changing fuel use. Only attached IDs settle when the tug enters the dock. The red circle checks the tug center within 2.5 m. Cargo alone can cross safely.

Docking, purchase, changing sector, cash-out and starting another expedition checkpoint the station. Cash-out seals both fields. Starting again retires their ledger and keeps the balance and engine. Failure, restart, title and reload discard unfinished work. No flight positions or loose cargo are saved.

A missing key starts fresh. Empty strings, malformed records, unsupported versions and inconsistent inventories stay untouched. These start a temporary game with a warning. Unavailable storage, failed writes or unavailable Web Locks also warn and limit further progress to this tab. Each write compares the original record under an exclusive origin lock. A stale tab keeps its own temporary progress and prompts for reload. No network is needed for the checkpoint.

## Automated observations · 2026-12-19

Playwright drove steps 1–4 with keyboard and button input against the production build in headless Chrome 159 on Apple M2 at 360 × 800 (reduced motion, muted) and 1280 × 720 (normal). Both reached 300 cr in the new expedition. In a separate two-tab check, the second tab delivered after the first bought the engine. It displayed the conflict warning and restored the first tab's purchase on reload.

Node traces cover both engines, immediate impact versus 240 idle ticks, repeat settlement, purchase, loss, closed and new expeditions, checkpoint round trips, invalid records, failed storage and stale writers. Network-offline page reload awaits build cache integration. Human checks including step 5, phone hardware, audio balance and GPU pacing remain open.
