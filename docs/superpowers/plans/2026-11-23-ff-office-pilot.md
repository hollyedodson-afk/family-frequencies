# FF Office Pilot Implementation Plan

> For agentic workers: implement one milestone at a time in isolated checkouts, with a separate checker. Do not start later Office milestones while shared groundwork is incomplete.

**Goal:** Make FF usable as a real Office pilot spanning Make, Social, Website and existing ticketing.

**Architecture:** Preserve FF's backend and reuse Studio and Social. The first milestone introduces an explicit business workspace in the current Studio engine and supplies FF's brand/templates as data. Office integration follows the existing hosted/foundation roadmap.

**Tech stack:** Existing Python Studio server/browser renderer, Fabric design JSON, vanilla JS, FF HTML/CSS/JS and Node contract tests. No new framework or paid service.

## Milestone 1 — FF Make workspace

### Baseline and checkout

- [x] Read FF/Office records and approved brand source.
- [x] Verify current NUC Studio commit and leave its dirty designs untouched.
- [x] Create FF `codex/ff-office-pilot` from `8bfa407`.
- [x] Run `npm run test:admin`: 12 passed.
- [ ] Fetch current Studio `e36042f` into a fresh isolated checkout, not the stale Mac Studio folder. Branch `codex/ff-studio-workspace`. Record its exact base and run existing relevant tests before edits.

### Engine adapter (separate Studio repository)

Files: `server.py`, `studio.js`, `templates.js` only if loader changes require it, `index.html`, `studio.css`, `render.py`, and focused workspace/server tests.

- [ ] Write failing tests for an explicit external workspace, valid default workspace, missing/invalid workspace, cross-workspace asset/design/export attempts and symlink/traversal escapes.
- [ ] Separate code root from workspace root. Share only an enumerated set of immutable editor/vendor files. Scope brand, templates, fonts, assets, designs, uploads, exports, rename/background/reveal operations to the selected workspace. Fail closed for an invalid explicit workspace.
- [ ] Parameterise default fonts, ink, paper and preset styling from the brand config. Preserve the current Hag config when no external workspace is selected.
- [ ] Pass the selected workspace consistently through server and export subprocesses; use the engine source location to launch the server. Keep the existing design/template schemas.
- [ ] Run focused and existing regression checks and inspect the diff for hardcoded Hag business-file fallbacks.

### FF pack (this repository)

Files: `studio/brand.json`, `studio/brand.css`, `studio/templates.js`, `studio/README.md`, `scripts/prepare-ff-studio.mjs`, tests under `tests/ff-studio-*.test.mjs`, scoped script additions in `package.json`, and `.gitignore` for generated workspace data.

- [ ] Define the pack against the current engine's observed brand and `window.HAG_TEMPLATES` contracts.
- [ ] Build the runtime workspace from FF-owned source assets. Keep editable designs/exports outside tracked source files. Do not copy engine code into FF.
- [ ] Use Barlow Condensed font files with explicit provenance; include local files so previews/exports do not require a font-network request.
- [ ] Add native 4:5 and 9:16 announcement templates with editable event facts and explicit entry text. Use approved FF logos/artwork and label historic sample facts.
- [ ] Add a launch command that takes the separate engine path, resolves paths portably and starts only the isolated FF workspace on a loopback port. Explain the two-repo dependency clearly.
- [ ] Test preparation twice, source asset integrity, required pack files, template format/field shape and absence of misleading walk-in assumptions.

### Acceptance and independent review

- [ ] Open the actual FF editor and exercise create, edit, save, reload and export.
- [ ] Check feed/Story dimensions, local font loading, artwork/colour consistency and visible text bounds; retain preview evidence under generated/ignored local outputs.
- [ ] Re-run FF admin tests and Studio workspace regression tests after final changes.
- [ ] Fresh checker reviews implementation against the design, including cross-workspace access, default Hag regression, renderer routing and actual browser evidence. Fix blocking findings and recheck.
- [ ] Update each changed repository's existing `docs/HANDOFF.md` (create it only if absent). Report exact paths, branches, checks, what remains and the single next step. No automatic merge, push or live deployment.
- [ ] Record the session once in Agent Log. Capture any adopted technical/design rule append-only; do not edit Projects/Tasks/Open Loops.

Recovery: stop the local FF process and remove the explicit workspace selection to return to existing Studio behaviour. No migrations, live files or production credentials are changed in this milestone.

## Next milestones and stop conditions

Office Studio connection → FF event-to-Social draft → Website/events editing → full safe pilot and ticketing acceptance. Stop before any milestone whose shared business routing or data source does not exist; report the exact owning prerequisite. Do not create another hosted Office, Social engine, ticket service or per-brand editor fork to get around it.
