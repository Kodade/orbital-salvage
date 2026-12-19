# Orbital Salvage · orchestrator handoff

Open this repository as its own project in T3 Code. Select Astra 6.3 in a fresh thread and paste the prompt below.

```text
Orchestrate Orbital Salvage in Kodade/orbital-salvage. Work only in this checkout.
Read AGENTS.md, README.md, DESIGN.md, docs/PLAN.md and the current GitHub issues.
Use the approved artwork and instrument symbols in DESIGN.md. Check that heading, tow direction and the route home read clearly with the HUD hidden.
Verify the branch and run scripts/accept.sh before editing. Install dependencies with npm ci first.
Verify current milestone progress against docs/PLAN.md, source and issues, then start with the first unfinished milestone and meet its acceptance in docs/PLAN.md. M3 is playable locally. Check docs/features/expedition/PLAYTEST.md first. The production build passed offline reload checks in Chrome. See the flight sheet for setup and results. Use fresh browser profiles for legacy checks because station progress persists. Use docs/features/salvage-field/PLAYTEST.md for M2 and docs/features/first-tow/PLAYTEST.md for M1 regressions. Human observations remain open on all three sheets.
Run each game task in a fresh Astra 6.3 Medium T3 thread.

Compare loaded and empty acceleration under identical thrust. Test detach during a turn, docking the same ID twice and replaying the same sector seed.

Own integration and final verification. Keep independent worker changes in separate worktrees if delegating. Extend automated checks and play the result. Document controls, repeatable test steps, evidence and any unverified behavior. Review the full diff and include the test plan in the milestone PR. Follow the owner's merge workflow. Leave releases and deployments for explicit approval.
```

[Open issues](https://github.com/Kodade/orbital-salvage/issues) · [Build plan](PLAN.md) · [Acceptance script](../scripts/accept.sh)
