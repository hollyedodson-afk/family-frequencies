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

Holly wants FF run through the whole new-business journey (sign-up → intake → brand → Google → Office builds it → first day), with her as the client, so it becomes the repeatable process for later clients. Use the Homebase setup-script groundwork (`homebase/docs/plans/2026-11-23-setup-script-groundwork.md`: `office:new-business` plus Sheets built from code, D6/D7). Don't use a separate FF copy or copied blank Sheets. An intake step goes inside Office (from the Business map questions), with the public version in set-up screen C. The handoff went to the "Waveform plan page and conductor" session, because the groundwork session was closed. Proposal mock-up: `/tmp/office-onboarding-journey.html` (not in git; it won't survive a restart).
