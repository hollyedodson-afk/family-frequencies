# Family Frequencies — handoff

## Colleague go-live (3 Dec 2026, Claude Code) — read this first

Holly wants a colleague to run FF: all admin (events, tickets) plus making and scheduling posts.

**Live now**
- **Database moved to the NUC.** FF's own Supabase stack: NUC `~/projects/ff-supabase` (Compose project `ff-supabase`, containers `ff-supabase-*`, gateway loopback 8100, only db/auth/rest/meta/studio running; tally's `supabase-*` stack untouched). Public at `https://ff-db.waveform.co.nz` through the `nuc-office` Cloudflare tunnel; only `/auth/v1/` and `/rest/v1/` are routed, everything else 404 (dashboard not exposed). Schema: `supabase/schema-2026-12-03.sql` (the repo never had the base ff_events migration). Data copied: 2 events, 2 admins (ff_admins + their auth logins with existing password hashes), 0 tickets. Fresh JWT/anon/service keys live only in the NUC `.env` and Vercel.
- **Vercel production** `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` now point at the NUC; redeployed; `/api/admin-config` returns ff-db; /events shows Daylight Disco with no console errors. Preview env no longer has the service key.
- **Hosted project "knitwise"** (old FF DB) paused again on 3 Dec after Holly signed in on the NUC DB; its hosted slot is free for Hag & Co. Paused data is kept (restorable ~90 days) as a fallback. `read-family-budget` was paused on 3 Dec (Holly's OK).
- **FF Studio** on the NUC: container `ff-studio` (image hag-studio:3, engine worktree `~/projects/ff-studio-engine` on hag-studio branch `codex/ff-studio-workspace`, workspace `~/projects/ff-studio-workspace`, port 8753). `https://ff-studio.waveform.co.nz` behind Cloudflare Access (email code; policy "FF team"), also tailnet `:8753`. Hag Studio untouched.
- **Templates:** all Claude Design posts rebuilt as 19 editable templates (commit b38a36b). Known gaps: stamp ring text (Fabric can't do text on a path), no arrow glyph, static decorations. To refresh the NUC copy: `node scripts/prepare-ff-studio.mjs --output <tmp>` then rsync into `nuc:projects/ff-studio-workspace/` (no --delete) and `docker restart ff-studio`.
- **Postiz** moved to `https://social.waveform.co.nz` (Access app "Social (Postiz)"; `/uploads` bypass so Meta can fetch images). Backup 20261202T210848Z first. Hag queue (24 posts) and channels intact; Homebase still uses the tailnet :8443 API with its key (checked 200). Detail in the Postiz OPERATIONS.md.

- **Admin Social tab** (main ae8fc8c, live): the old n8n scheduler iframe is replaced by two buttons, Open FF Studio and Open Postiz; `/social-scheduler/` is no longer deployed (404).

**Waiting on Holly**
1. Done 3 Dec: Holly set a new password with `ssh -t nuc /home/user/projects/ff-supabase/set-ff-password.sh <email>` (typed by her, never seen by agents) and signed in. Use the same script for the colleague's first password.
2. Colleague's email: add to `ff_admins` (NUC), Vercel `FF_ADMIN_EMAILS`, both Access policies (FF team, Social team), then they set a password (admin has no sign-up; create the auth user with Holly present or send a reset — NOTE: FF's NUC auth has no SMTP yet, so reset emails won't send).
3. Done 3 Dec: FF's Postiz org "Family Frequencies" (account hello@familyfrequencies.com, Holly's password); sign-up closed again. Invite the colleague to that org only.
4. Done 3 Dec: Meta app redirect URIs for social.waveform.co.nz added; FF Facebook (Family Frequencies NZ) and Instagram connected in FF's Postiz org; Hag's channels unaffected. FF page had to be ticked in Facebook → Business integrations first.
5. Colleague how-to (not written yet).

**Not checked:** a ticket reservation → paid run on the new DB; buyer emails (Resend).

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
