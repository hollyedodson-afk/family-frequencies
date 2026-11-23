# Family Frequencies in Waveform Office

Date: 23 November 2026

## Agreed outcome

Holly approved FF as one of the early real Office pilot businesses, including an FF Studio version, Social, and website/event management. Keep FF's existing event and ticketing backend. The pilot is a complete working journey, not three disconnected demonstrations. Decisions 401–402 in AI Context record the brief; they do not change Lemonayd's existing pilot arrangements.

Holly and co-organisers operate primarily on a laptop, with phone access for reviewing content and checking event information. Website visitors and ticket buyers use the existing mobile FF site.

## Product shape

Office is the operating surface. Website manages designed blocks and events; Social plans and approves campaign items; Make opens the same reusable Studio engine with FF's own designs, templates, fonts and artwork. The written product name remains Waveform Office. FF Studio describes the FF creative workspace, not a separately maintained editor.

The simplest first integration would link the old FF admin and Office. Holly chose the stronger product test: operating FF through Office. Rebuilding FF's payment/backend service would add risk without improving that test; retain it.

## Sources checked

Confirmed in source:

- FF main `8bfa407` has public event endpoints, bank-transfer checkout, capacity reservations, authenticated attendee/payment administration and email hooks. Its 12 current admin/ticketing contracts passed on this branch before work.
- FF campaign branch `codex/ff-campaign-cms-v1` contains additional campaign generation/reflow work. It is default-off and still lacks SQL runtime and signed-in browser acceptance. Reuse useful rules selectively; do not install a second Social system.
- Office main `cec5b63` has reusable Social and per-business settings, but intentionally excludes Studio for another business. Website is currently a mock-up. Removing those guards alone would expose the wrong workspace.
- Current Studio source on the NUC is `e36042f`; its data, templates and brand root are global. The old Mac Studio folder must not be edited or started. Work from a fresh isolated checkout of the NUC source.
- The shared Office/foundation work is already owned and underway. FF must consume it, not create another hosted shell or shared engine distribution mechanism.

Documented, not freshly verified: the live FF site and ticketing deployment. Live checkout, email delivery and admin acceptance have not been re-tested. The network route available in this session could not reach the public FF site.

## Boundaries and data ownership

| Component | Owns | Interface |
| --- | --- | --- |
| FF backend | Event facts, capacity, reservations, attendees, payment state | Existing authenticated/public FF APIs and Supabase rules |
| FF Studio workspace | FF brand, editable designs, assets and exports | Existing Studio design/template/export contracts, scoped to an explicit workspace |
| Office Social | Content calendar, approvals, publishing handoff and result state | Shared Social engine and FF's own Sheet/Drive/channel settings |
| Office Website | Fixed-block website editing and event administration surface | FF event adapter and the shared Website implementation |
| Waveform foundation | Shared sign-in, business identity, encrypted Google keys and pointers | Existing foundation roadmap; no FF attendee/content records added there |

Event marketing facts should flow from the saved FF event into content. Attendee identities and bank/payment details do not belong in campaign prompts or design files. Changes to date, time, venue or entry conditions must make affected content visibly require review; they must not silently edit approved/published posts.

Ticketing is bank transfer: checkout reserves capacity, returns payment instructions and a reference, and an administrator confirms receipt. A refunded status records an administrator's action; it does not send money. Card checkout and automatic refunds are not activated by this pilot. Buyer email delivery depends on Resend configuration and requires a live acceptance check.

## First milestone: a usable FF Make workspace

Use the current Studio engine once, with a selectable workspace root. Supply an FF-owned pack in this repository. Preserve the default Hag workspace for existing callers and isolate all FF reads, saves, uploads and exports from it. Immutable editor/vendor code may be shared; business assets may not fall back to the engine's Hag files.

Use approved source material from `brand/tokens.css`, `brand/logo/`, `assets/daylight-disco-reference.png`, and the approved brand spec of 20 June. Do not redraw logos or recolour the locked event illustration. Existing materials contain historic dates; starter files must be clearly draft/example content and never masquerade as an upcoming event.

The first templates cover announcement in 4:5 and 9:16 with editable title, date, time, venue and explicit entry/ticket text. Never append “walk-in” to a paid/reservation event automatically. New designs use FF colours and Barlow Condensed rather than hidden Hag defaults. Missing assets/fonts fail visibly.

Completion evidence:

1. FF opens using the current shared editor with the FF pack selected.
2. Create an announcement, change event facts, save and reload with the changes intact.
3. Export a 1080×1350 feed image and 1080×1920 Story; inspect typography, artwork, crops and overflow.
4. FF cannot list/read/write Hag data, including traversal, symlink and encoded-path attempts; default Hag behaviour passes regression checks.
5. No production deployment, account connection, post publication or payment change occurs.

## Subsequent milestones

1. Connect the isolated FF Make workspace through Office's configured per-business Studio integration after the shared routing exists; keep the current non-business guards until replacement scoping is proven.
2. Add the FF event source adapter, then drive one draft campaign through the existing Social engine. Store FF content in its own Sheet/Drive and use explicit FF publishing channels.
3. Implement FF website/event editing in Office using the fixed-block Website decision, retaining the current FF backend. Verify the public preview against saved event data.
4. Exercise a safe full journey: website edit → saved event → FF artwork/content → approval → controlled publishing → results; change a date and verify re-review. Separately test reservation → attendee → manual paid confirmation with an agreed test event.

Only the first milestone is detailed for immediate implementation. Hosted sign-in, foundation rollout, shared engine distribution, per-business Google/Sheet wiring and hosted publishing remain dependencies of the complete product. Do not bypass them with an FF-only Office fork.
