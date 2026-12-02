# Family Frequencies Studio pack

FF's brand, artwork and editable event templates for the shared Studio editor. This folder contains no copy of the editor. It is the Make workspace being prepared for FF's Waveform Office pilot; the Office connection, Social campaign link and Website screens are separate milestones.

There are 19 starting designs: the two navy announcement posters (1080×1350 feed, 1080×1920 Story), plus the Claude Design set rebuilt as editable layers. That set covers feed posts (illustrated announcement, what to expect, reminder, good to know, meet the DJs, that's a wrap, tag a parent, sponsors), Stories (announcement, countdown with an editable number, countdown tomorrow, event day, reminder, tag a parent, sponsors) and a two-slide what-to-expect carousel. Art lives in `studio/art/` (event art, stars and notes, Daylight Disco sponsor logos) and is copied into `assets/` by `scripts/prepare-ff-studio.mjs`. Sponsor logos belong to Daylight Disco only: replace them for any other event. The sky blue and orange event colours are in `brand.json` only, not in the core FF tokens. The navy posters use the original Daylight Disco artwork and historical **4 July 2026** sample facts, visibly marked **DRAFT · ARCHIVE EXAMPLE**. Change the artwork and all event details before using them for a new event. Entry text is a normal editable layer: do not retain “Free entry” for a ticketed event.

From the FF repository root:

```sh
npm run studio:ff:prepare
npm run studio:ff -- --engine /path/to/current/shared-studio
```

The launcher prepares `.local/ff-studio`, starts the shared engine on a separate loopback port and selects that directory with `STUDIO_WORKSPACE`. The current shared engine must support that variable. Do not use the old Mac `projects/hag-studio` snapshot, and do not point the pack at the live Hag workspace. The engine remains a separate checkout; no production service is changed by these commands.

To prepare another empty directory without launching:

```sh
node scripts/prepare-ff-studio.mjs --output /path/to/empty/ff-workspace
```

Preparing again updates the pack's brand, templates and source artwork while preserving saved designs, uploads and exports. It refuses source directories, unrelated non-empty directories and symlinked pack destinations. Keep your working designs and uploads in the generated workspace rather than in this source folder.

Brand sources are `brand/tokens.css`, `brand/logo/` and the approved 20 June 2026 brand identity spec. `assets/daylight-disco-reference.png` is copied without recolouring or retouching. All typography is Barlow Condensed, with local weights 400–900. The font files and SIL Open Font License come from the official [Google Fonts Barlow Condensed directory](https://github.com/google/fonts/tree/main/ofl/barlowcondensed); exact file URLs, download date and SHA-256 hashes are in `fonts/SOURCES.json`. `glyphs.json` lists the common Unicode cmap code points of those six weights, in the numeric format the existing editor expects.

Run the pack contracts with `node --test tests/ff-studio-pack.test.mjs`. They verify preparation and data preservation, source asset integrity, unsafe destination refusal, editable template facts, font provenance and character coverage. Browser acceptance must additionally exercise save/reload and actual image exports in the shared engine.
