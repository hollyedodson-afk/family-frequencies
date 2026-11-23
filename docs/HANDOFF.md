# Family Frequencies — handoff

Updated 23 Nov 2026 (Claude Code, taking over from Codex).

## Office pilot, milestone 1: FF Make workspace — done locally

Spec: `docs/superpowers/specs/2026-11-23-ff-office-pilot-design.md`. Plan: `docs/superpowers/plans/2026-11-23-ff-office-pilot.md`.

- FF pack: branch `codex/ff-office-pilot` (base `8bfa407`), worktree `.worktrees/ff-office-pilot`. `studio/` holds FF brand, fonts (Barlow Condensed, OFL, local), templates (4:5 + 9:16 announcement), logos and the unmodified Daylight Disco artwork.
- Studio engine: branch `codex/ff-studio-workspace` (base `e36042f`, origin `nuc:projects/hag-studio`), worktree `holly-workspace/.worktrees/ff-studio-pilot`. Adds `STUDIO_WORKSPACE`; unset = Hag as before.
- Run: `npm run studio:ff:prepare`, then `PYTHON=<venv python> npm run studio:ff -- --engine <engine worktree> --port 8753`. Browser check: `node scripts/verify-ff-studio.cjs` (needs Playwright via `NODE_PATH=brand/node_modules`).
- Checks (23 Nov): engine `pytest qa` 16 passed; `npm run test:studio` 6/6; `npm run test:admin` 12/12; browser save/reload + 1080×1350 / 1080×1920 export passed, evidence in `.local/ff-studio/review/`.
- Independent review (Opus): isolation clean (traversal, encoded paths, symlinks, prefix collision all refused); bad workspace fails closed; Hag defaults unchanged. Template entry text changed to a neutral placeholder `ENTRY: ADD TICKET OR ENTRY DETAILS`.

## Before deploying the engine change to the NUC

1. Default Hag mode now serves only editor files, so `/reference/…`, `/review/…`, `/docs/…` and root `.md` URLs return 404. Accept, or allowlist them for default mode.
2. Check `ls -la` of `designs`, `library` and `exports` on the NUC: a symlink pointing outside the app now stops Studio starting.
3. Video frames now go to `exports/.frames/` instead of the system temp folder. Restart Studio after deploy (render.py rejects the old server).

## Not checked

- Live FF site, buyer emails (Resend), and a full reservation → attendee → paid run. Do these with an agreed test event before real ticket sales.

## Next

Milestone 2: connect the FF workspace through Office's per-business Studio routing, which waits on the shared Office/foundation work. Not pushed, not merged, nothing deployed.

## FF as the test business for Office setup (23 Nov, Holly)

Holly wants FF run through the whole new-business journey (sign-up → intake → brand → Google → Office builds it → first day), with her as the client, so it becomes the repeatable process for later clients. Use the Homebase setup-script groundwork (`homebase/docs/plans/2026-11-23-setup-script-groundwork.md`: `office:new-business` plus Sheets built from code, D6/D7). Don't use a separate FF copy or copied blank Sheets. An intake step goes inside Office (from the Business map questions), with the public version in set-up screen C. The handoff went to the "Waveform plan page and conductor" session, because the groundwork session was closed. Proposal mock-up: `docs/superpowers/specs/2026-11-23-office-onboarding-journey.html` (drawn before rows 404–411; where they differ, the decisions win).

## Next session: FF client trial (handover, 23 Nov)

**Who does what:** Holly is the CLIENT (Family Frequencies). The session plays Waveform setting her business up in Waveform Office.

**Goal:** walk the new-business journey (sign-up → intake → brand → Google → Office builds it → first day) as far as it exists today, and record every snag. The snag list shapes the repeatable setup process and skill for later clients.

**Read first:** this file; the setup-script groundwork plan (homebase `git show 0075eef:docs/plans/2026-11-23-setup-script-groundwork.md`); Decisions rows 400–411 in the AI Context Sheet.

**Decided (don't reopen):**
- FF goes through `office:new-business` with Sheets built from code. No per-client copy, no hand-typed settings, no copied blank Sheets (rows 404–411).
- FF runs on Holly's own Google keys (row 410). Gmail for outside clients stays on their own keys plus a free call (row 404).
- Intake comes from Office's Business map questions (homebase `src/lib/businessMap.ts`). The public version goes in set-up screen C.
- FF parts: Social, Make (FF Studio, done locally: this branch 40a3591 and hag-studio `codex/ff-studio-workspace` f3162c7) and Money. Website/events later, keeping FF's ticketing backend.
- Clients/pipeline/forecast are built once in `waveform-foundation` and shared by Office and Trades (rows 405, 407–411).

**Steps:**
1. Run the intake with Holly one question at a time, as the client answers it.
2. Show her the FF Studio brand pack as the client sees it (`npm run studio:ff:prepare`, then `npm run studio:ff -- --engine <hag-studio worktree> --port 8753`).
3. For each later step, say whether it exists, is being built by another session, or is missing. Don't build groundwork pieces; the conductor ("run the Waveform plan") runs those.
4. Write the snag list here, and send the gaps to the "Waveform plan page and conductor" session.

**Don't:** push, deploy, change the live database, or publish real posts.
