# Claude Code Project Instructions

## Local estimators retired (owner, 29 November 2026)

Owner: "Absolutely nothing can use the old original estimators." The only
prices this site can produce come from the framed instant estimator
(`/instant-estimate`, priced on p5homeco.com) and the shared document
estimator in `lib/p5` (the released cost book). This section overrides any
older note below that describes a planning range, the `/estimate` wizard or a
structured `estimate` sent with a request.

* The site's own planning engine stays in the repository, unreachable:
  `shared/estimateEngine.ts`, `estimateValidation.ts`, `estimateRecord.ts`,
  `estimateInputSchema.ts`, `lib/design/designToEstimate.ts`, and the screens
  that ran it (`components/estimate/EstimateCalculatorWizard.tsx`, its lazy
  wrapper, `EstimateResultPanel.tsx`, `components/approved/KitchenPlanningRange.tsx`).
  Do not import a value from them or mount them again. A type-only import is
  allowed. The engine's own tests (`tests/pricing`) are not part of prebuild
  or CI and were already failing their sweep before this change.
* `/estimate` is the request form and nothing else. The block under the form
  (`estimate-d2-details`, which held the wizard) now links the instant
  estimate. It keeps its test id, its `data-quote-dock-yield` and its
  `data-estimate-wizard` marker on purpose: the form's docked send bar yields
  to it, and the shared `scripts/lib/shortBrandEntry.mjs` opens it.
* Room pages show no computed "typical range": a room the estimator prices
  leads with the instant estimate, every room keeps "Request a quote".
* `/api/consultation` drops any posted `estimate` or `estimateRecord` before
  anything is stored, emailed or forwarded (only the address it carried is
  kept). The p5 bridge receives no `estimate` and no planning range line in
  `team_notes`, so nothing from this form reaches QuickBooks. The request, the
  customer and team emails, the bridge and uploads are unchanged.
  `ConsultationForm` clears a range an older page saved in the browser.
* The chat assistant has no pricing tool (`get_business_info`, `save_lead`,
  `request_human_handoff` only), states no dollar figure and points to
  `/instant-estimate`. A lead from chat carries no estimate.
* The client portal no longer shows a saved planning range
  (`mapEstimate()` in `server/services/portalService.ts`). Saved data is left
  as it is; the admin lead view still lists what an old request was shown.
* Left alone because they compute no price: the design studio (it shows
  selections only), the design pricing request, the progress beacon
  (`/api/estimator-session`), the `$` to `$$$$$` finish tier markers, and the
  lead marketplace bulk discount. `/api/estimate/calculate` already answered 410.
* Guard: `tests/p5-local-estimators-retired.test.ts`
  (`npm run verify:local-estimators-retired`, first in prebuild, and part of
  the `tests/p5-*.test.ts` run in CI).

## Published prices come from the instant estimator (owner rule applied 8 December 2026)

Every cabinet, vanity, built-in, refacing, painting or refinishing price on a
public page (articles, guides, FAQs and their FAQPage data, room and city
pages, titles and descriptions, the budget worksheet PDF, project pages) is the
P5 instant estimator's own preliminary customer range for stated inputs, so a
visitor who taps "Get an instant estimate" is never told a different story.

* The figures are `shared/content/p5PublishedFigures.json`, written by
  `scripts/pricing/p5-published-figures.mts` (`npm run pricing:p5-figures`,
  needs p5-home-co beside this repository). 58 cases, each with its `label`
  (the exact inputs), four finish tiers (Essential, Signature, Premium,
  Luxury) with `low`, `high` and sometimes `perFoot`, and `spans`; `said`
  holds what the estimator says is excluded and not yet determined. Never edit
  the JSON by hand. The site never imports p5-home-co; the JSON is committed.
* The cabinet lines come from the published pricing release through
  `scripts/pricing/p5-live-cost-rows.json`. That file holds internal costs: it
  is read by the script only and is never imported by the site.
* Copy states the inputs in plain words ("a medium kitchen with about 20 feet
  of base cabinets, standard uppers and no island"), the finish level or
  levels, "preliminary", "instant estimate" and "December 2026", and where the
  passage discusses scope, what is left out in the estimator's own words (from
  `said`). Use a tier's full range or a span the JSON provides. Never narrow a
  band, average, round, add two cases together or work out a per foot figure
  the JSON does not hold. A per foot kitchen figure is per foot of BASE
  cabinets and says so.
* No figure for what the estimator does not price: single hardware pieces, a
  single door, countertops alone, appliances, outdoor kitchens, whole-home and
  multi-room programs, additions, whole remodels, stock or semi-custom lines.
  Keep the topic and point to `/instant-estimate` or "Request a quote"
  (`/estimate`). A whole-home program is "priced room by room".
* A third-party figure stays only when it is attributed and on the test's
  allowlist with a reason (today: the City of Kuna permit fees in
  `cityCabinetGuides.ts`, and the request form's budget bands, which are the
  visitor's own answer). A cabinet price is never allowlisted.
* Never call the instant estimate a quote, bid, final or firm price, never
  state a number of minutes, and never name a supplier, SKU or dealer cost.
* Guard: `tests/published-figures.test.ts` (`npm run verify:published-prices`,
  in prebuild). Every dollar amount in published copy must be a number in the
  JSON, and an amount written "$X to $Y" must be one of its ranges. When the
  cost book changes, run the script again and fix the copy until the test
  passes. After changing `shared/resourcePdfContent.ts` run
  `npm run resources:generate`; after `data/projects.json`,
  `npm run projects:build`.
* Not covered: `shared/portalPlaceholder.ts` (the signed-in portal's demo
  record) still holds a sample range label and is outside the scan.

## Instant estimate (`/instant-estimate`): framed, never copied

Owner decision, 13 November 2026: the P5 family's central estimator is the
primary pricing call to action on this site.

* There is ONE estimator. It runs on p5homeco.com and this site only frames it:
  `components/estimator/EstimatorFrame.tsx` loads
  `https://p5homeco.com/estimator/embed?brand=cabinet&project=<id>`. Questions,
  pricing, property lookup, QuickBooks, lead delivery and attribution all happen
  there. NEVER copy estimator logic, pricing, questions or QuickBooks code into
  this repository.
* `EstimatorFrame.tsx` is byte-identical across the family sites. Do not edit
  it here; site differences are props. `EstimatorAnalytics.tsx` is this site's
  own: it sends the estimator's events to `track()` and fires the accepted-lead
  conversion on `estimator_completed` only, once per page view.
* CTAs (`shared/ctaCopy.ts`, `shared/instantEstimate.ts`): the header, mobile
  menu and bottom bar say "Instant estimate" and go to `/instant-estimate`
  (`lib/familyBrand.ts` `cta`); buttons inside a page say "Get an instant
  estimate". A room page leads with it only when the estimator can price that
  room (`ROOM_ESTIMATOR_PROJECT`), and links `/instant-estimate?project=<id>`.
  Every other page keeps "Request a quote" to `/estimate`: never send a visitor
  to an estimator that cannot price their project. Wherever the instant
  estimate leads, keep "Request a quote" or the phone beside it.
* Wording. Allowed: "instant estimate", "instant preliminary estimate",
  "preliminary price range", "in minutes", "free", "any time, day or night",
  "no appointment", "no waiting for a callback", "on your own schedule",
  "before you talk to a contractor", "no obligation". Not allowed: calling it a
  quote, bid, final price, firm price or guaranteed price; any promise about
  how fast a person replies; "no contact information required" (the estimator
  asks for name, email and phone before it shows the range); a specific number
  of minutes or seconds; em dashes; "near me"; invented numbers.
  `scripts/lib/prohibitedResponseLanguage.ts` enforces the quote and
  stated-minutes parts; the reply-time patterns there are unchanged.
* Existing tools stay until the owner retires them. `/estimate` (the quote
  request form and its planning wizard), `/estimate/scope`, the chat
  assistant, every form and API route remain mounted and working. Only primary
  CTAs were re-pointed. Do not delete or unmount any of them until the owner
  says the replacement is verified live.
* **The homepage price slider is retired** (owner, 21 November 2026: one
  source of prices). `KitchenPlanningRange` ran this site's own engine and
  showed figures that differed from the instant estimator, so the homepage
  shows `HomeInstantEstimateProjects` in its place (the dark band after the
  builders band): a heading, one sentence, one button per project the
  estimator prices for this brand (`ESTIMATOR_PROJECT_IDS` and
  `ESTIMATOR_PROJECT_LABELS` in `shared/instantEstimate.ts`) to
  `/instant-estimate?project=<id>`, and "Request a quote" and the phone beside
  them. No figure. The slider component stays in the repository, unmounted; do
  not mount it again. The block keeps a `#ranges` anchor for links from
  outside the site; content links that went to `/#calculator` (which had no
  target here) go to `/instant-estimate`.
* Guards: `tests/p5-instant-estimate.test.ts` and
  `tests/p5-home-instant-estimate-block.test.ts` (renders the homepage block;
  both run with `tests/p5-*.test.ts`).

## Scope and one total for customers (owner decision, 16 November 2026)

Every customer-facing estimate shows the full scope of work and ONE price (the
range, or a firm total) for the whole project: no line item, unit, category,
division, room, building or allowance price. This covers the framed instant
estimator (enforced on p5homeco.com) and this site's copy of the shared
document estimator (`lib/p5`: `/estimate/scope`, staff-published estimates,
the customer email, PDF and saved links). `customerPresentation()` in
`lib/p5/customerProjection.ts` is the one customer boundary; edit it in
p5-home-co and apply the same change here, then update
`lib/p5/shared-manifest.json`. Internal records, team emails, the
administrative PDF, the admin page, the CRM payload and QuickBooks keep every
price.

Cabinet's planning wizard (`components/estimate/EstimateResultPanel.tsx`)
lists each room as scope with no per-room price; the per-room amounts stay in
the team email. Guard: `tests/p5-instant-estimate.test.ts`.

## One team email per request (owner decision, 17 November 2026)

A request-form submission produces ONE team email, not two. p5homeco.com sends
it: the "New lead" (or "Details added") email in the approved layout. This
site's own team email is the fallback.

* The bridge (`server/services/p5IntakeBridge.ts`) sends `team_alert:
  "confirm"` and `team_notes`, waits up to 30 seconds, and returns
  `{ forwarded, alert }`. `alert` is `sent`, `failed` or `none` exactly as p5
  answered; anything else (an older p5, an HTTP error, a timeout, a thrown
  fetch, bad JSON) is `unknown`. It never throws.
* The decision is `sendTeamEmailAfterBridge()` in
  `server/services/teamEmail.ts`, called inside `after()` by
  `app/api/consultation/route.ts` (request, callback, request with a planning
  range) and `app/api/consultation/details/route.ts` (details or files added).
  `sent`: the shared family inbox gets nothing more from this site; any other
  admin recipient still gets this site's email. Everything else: this site's
  email goes to every recipient, exactly as before. A lead must never end with
  zero team emails, so every doubt sends.
* The shared inbox test is `isSharedFamilyInbox()`: `hello@` at p5homeco.com,
  boisecabinet.co, boiseconstruction.co, boiseremodeling.co, boisehandyman.co
  or boiseadu.co, in any letter case. Today that is this site's only admin
  recipient (`getAdminRecipientEmails`).
* The visitor's response and the customer's confirmation are never gated on
  the bridge. Only the team email waits for it, and only inside `after()`.
  Never `await` the bridge or the team email on the visitor's path.
* `team_notes` (`consultationTeamNotes()`, `detailsTeamNotes()`) carry what
  this site's team email has and the bridge fields do not: the planning
  wizard's range with its per-room amounts, budget and timeline, the property
  lookup (parcel, home size, lot, permitting authority) and the lead dashboard
  link. Plain `Label: value` lines, at most 40 of at most 300 characters. p5
  prints them in its team email and does not store them on the lead. Never
  repeat a field the bridge already sends.
* `team_notes` carry customer-facing figures only. p5's inbox sync copies its
  "New lead" email into HubSpot with the full body, and costs and margins stay
  out of HubSpot (owner rule). Never put a cost, margin, markup, gross profit,
  contingency or overhead number in a note, nor pricing-alert text that names
  a margin (a count of alerts at most). The builders read no such field, and
  `cleanTeamNotes()` leaves out any line that names one (`namesInternalFigure`);
  p5 drops such lines too. Do not reword a figure to get it through.
* The planning range also travels as a structured `estimate` (owner decision,
  13 and 17 November 2026: every estimate a visitor is given becomes a
  customer and an UNSENT estimate in QuickBooks, which p5 creates).
  `consultationSiteEstimate()` in `server/services/teamEmail.ts` builds it and
  the bridge sends it with a Step 1 request only: never a callback, never
  Step 2, never a request without a range.
  * Customer amounts only. `low` and `high` are the range the visitor was
    shown. Several rooms: one line per room, `amount` the middle of that
    room's range, the range said in its `description`; p5 totals the lines.
    One room or no split: no lines, and p5 uses the middle of the range.
    Never a cost, margin, markup, profit, contingency or overhead in any
    field; this site holds none for a planning range, and visitor text that
    names one is left out of titles, descriptions and the label.
  * Never send `verified`. The range comes from the visitor's browser and is
    not recomputed on this server, and p5 reads `verified: true` as "the site
    recomputed it". The type has no such field.
  * The numbers are checked instead: finite, above zero, every low at or
    under its high, the rooms adding up to the total, at most 60 lines, a
    total p5 accepts unverified (at most $500,000). Anything off sends no
    `estimate` at all, and the request itself goes through unchanged. The
    builder never throws.
  * The contract belongs to p5homeco.com (`docs/lead-intake-contract.md`
    there). Guard: `tests/p5-site-estimate.test.ts` (every project, finish
    and size from the real wizard) and the route checks in
    `tests/p5-one-team-email.test.ts`.
* Not covered, because they do not post to the p5 intake: the design pricing
  request, saved estimator sessions and the admin lead manager.
* The document estimator (`lib/p5`, `/estimate/scope`) does post to the p5
  intake, by its own rule: it emails the team itself and says
  `team_alert: "site"`, so p5 sends no second email. See "Document estimator
  leads go to P5" below. It never uses the bridge or `team_alert: "confirm"`.
* Guards: `tests/p5-one-team-email.test.ts` (runs both routes with fakes) and
  `tests/p5-intake-bridge.test.ts`. Never submit a test through the live
  request form: it fires a server-side Meta Lead conversion.

## Document estimator leads go to P5 (owner decisions, 13, 17 and 18 November 2026)

Every project request and every estimate the document estimator
(`/estimate/scope`, shared code in `lib/p5`) takes on this site becomes a P5
lead and a HubSpot deal; a priced estimate also becomes a QuickBooks customer
with an UNSENT estimate. ONE lead per project and ONE team email. Both are a
post to `https://p5homeco.com/api/leads/intake`, built by the shared
`lib/p5/p5LeadIntake.ts` (figures in `lib/p5/documentEstimateFigures.ts`).

* The visitor's unpriced PROJECT REQUEST: the `crm` channel in
  `lib/p5/intakeDeliveryRuntime.ts` (brand-owned) is
  `p5LeadIntakeTransport()`. Form `p5-project-request`, `team_alert: "site"`,
  brand the PRIMARY TEAM the request was routed to (cabinet work is "Boise
  Cabinet Co"; a whole kitchen taken here is "Boise Remodeling Co"), id the
  request's lead key. No price, so nothing goes to QuickBooks.
* The ESTIMATE the team prices and publishes: `syncCrm()` in
  `lib/p5/deliveryAdapter.ts` (brand-owned) calls `forwardEstimateToP5()` with
  brand "Boise Cabinet Co". Form `p5-estimator`, `team_alert: "site"`, an
  `estimate` of kind `document`, and `request_external_id` so it joins the
  request's lead. CUSTOMER AMOUNTS ONLY: never a cost, margin, markup, profit,
  contingency or overhead figure. It throws when P5 does not accept the post,
  so the outbox marks the CRM job for review. The old lead dashboard
  (`LEAD_DASHBOARD_API_URL`) is no longer called from `syncCrm()`.
* The forwarder is loaded inside `syncCrm()` with `await import(...)`, never a
  static import: the shared `tests/p5-intake-reply-to.test.ts` runs the adapter
  in a VM with a fixed dependency list.
* The switch is the existing `P5_CRM_DELIVERY=on`, already set in production
  (owner, 18 November 2026): both paths are live as soon as this code is.
  Without it the `crm` channel is `crm-disabled` and the outbox queues no CRM
  job. Only requests saved since 18 November 2026 are sent
  (`PROJECT_REQUEST_LEADS_SINCE`); `P5_REQUEST_LEADS_SINCE` (an ISO moment)
  brings older ones in on purpose.
* One team email: this site has already emailed the team (the request's own
  `team` channel, the estimate's internal record), which is why both posts say
  `team_alert: "site"`. When an estimate's figures cannot be sent, the lead
  goes without `estimate` and without `team_alert`, and P5 sends its usual
  "New lead" email.
* A synthetic QA record is never posted on either path.
* The canonical review receiver (`lib/p5/canonicalReviewTransport.ts`,
  project_review_v1) is NOT used and stays gated (`INTAKE_RUNTIME_PROOF.crm`).
  Do not wire it back into the runtime.
* Shared files, never edited here: `lib/p5/p5LeadIntake.ts`,
  `lib/p5/documentEstimateFigures.ts`, `lib/p5/manualReview.ts`,
  `lib/p5/submitEndpoint.ts`, `tests/p5-lead-intake.test.ts`. They were copied
  byte for byte from p5-home-co `7e0338c` (five files, not a full sync) and
  their hashes are in `lib/p5/shared-manifest.json`.
* The shared `tests/p5-crm-delivery.test.ts` (copied from p5-home-co
  `36c2602`) tests the keyed lead dashboard code directly and no longer goes
  through this site's `syncCrm()`. Never patch that file here. The lead
  dashboard transport itself stays held by `tests/p5-keyed-crm.test.ts`.
* The contract belongs to p5homeco.com (`docs/lead-intake-contract.md` there:
  `team_alert: "site"`, `p5-project-request`, `request_external_id`).
* Guards: `tests/p5-intake-local-crm.test.ts` (this site's wiring: the runtime
  channel, both bodies, a refused post) and `tests/p5-lead-intake.test.ts`
  (the shared code). Fake fetch only; never post a test to the live intake.

## Publishing to Replit: never approve a DROP

Replit's Republish compares the development database with production and
proposes a migration for the difference. A development database that is behind
makes Replit offer to `DROP TABLE` live tables. On 13 November 2026 this nearly
deleted a real customer estimate on p5homeco.com: the code was pulled and
published without the step below.

Every time, in this order, in the Replit workspace:

1. Pull the latest `main` into the workspace. Redeploy ships the workspace, not GitHub.
2. Run `npm run db:push` against the DEVELOPMENT database, so it matches the drizzle schema in shared/schema.ts.
3. Republish, and read the database step before approving. Approve only "no
   changes" or `CREATE` and `ADD COLUMN` lines you expect.
4. If it shows `DROP` or anything destructive, cancel and stop. Do not publish.

This applies whoever does the pull: a person, Replit's assistant or Claude.
Never run a schema command against the live database. The same checklist is in
`replit.md`, which Replit's assistant reads.

## Interior page refinement (owner approval, 19 November 2026)

Room, location, article and guide pages were refined to the homepage standard,
adapted from boise-remodeling-co. Styles live in `app/interior-refinement.css`
(imported last in `app/layout.tsx`); the homepage layout is untouched.

* **Image alt text is local.** Every content image's alt is "<work> in <city>,
  Idaho: <what the picture shows>", built by `localAlt()` in
  `shared/localAlt.ts`. The work is taken from the description (kitchen
  cabinets, bathroom vanities, built-in cabinets, cabinet finishes, cabinet door
  styles and so on), the city is Boise unless the page passes its own
  (`/locations/[city]` does). Owner direction: no qualifier ("idea",
  "concept", "inspiration", "representative") in or beside an image
  description. New images go through `localAlt()`, never a bare string. Brand
  lockups keep their own alt. Guard: `tests/local-alt.test.ts`.
* **City photographs are distinct.** `/images/areas/<city>.webp` (and its
  `-640` and `-1080` sizes) are eight different photographs from the owner's
  Photo Dump, described in `AREA_HERO_PICTURE` (`shared/cityServiceImages.ts`)
  and in `scripts/generate-blog-image-registry.mjs`. Change a file and change
  both descriptions. The `.png` originals in that folder are the older set and
  are not served.
* **One closing links block.** Room and location pages end with "Keep
  exploring" (`components/marketing/KeepExploring.tsx`): cities and rooms as
  photo cards (a swipe row on phones, balanced rows from tablet up) that keep
  their full anchor text for search, guides and related pages as one list with
  thumbnails, no link shown twice. Do not stack separate "Related cabinet
  pages", "Guides for ..." or "Where we work" lists under it again.
  `.lx-cell` stays `position: relative`: without it the hidden anchor text
  escapes the swipe row and widens the page on phones.
* **FAQ questions keep their spaces.** `AccordionTrigger`
  (`components/ui/accordion.tsx`) wraps the question in one element. The trigger
  is a flex row, and bare text beside the keep-together span dropped the space
  between them ("Do youserve Kuna?").
* **Article headings are whole.** `.guide-section-details[open]
  .guide-section-summary > span` keeps the child combinator; without it the rule
  hid the last words of every article heading.
* **Articles and guides**: quiet header and date line, one "On this page" row
  on phones, downloads and the guide note after the article, one share bar and
  one closing call to action on phones, related pages with their photographs.
  On desktop the reading column and the sticky rail fill the container.
* Door styles and finishes on room pages sit two across on phones
  (`.lx-swatch-grid`).

## Photos, thumbnails and phone lists (owner, 19 November 2026)

* No staged props in a photo: no plants, vases, bowls, baskets, fruit or
  flowers. Books on a bookshelf and clothes in a closet are the subject and are
  fine. The homepage hero video and its poster keep their props by the owner's
  decision (see "Homepage hero video" below). `rooms/kitchen-walnut-mountain.webp`
  and `collections/custom.webp` were replaced with prop-free Photo Dump
  kitchens on 19 November 2026 (same paths; the first is hashed in
  `tests/sam-image-swaps.test.ts`, and the pins were updated with it).
* Door style cards (`CatalogVisualCard.tsx`): a profile diagram is shown whole
  on its charcoal ground (`isProfileDiagram()`), never cropped to fill. A door
  style with a photograph must have photograph variants too: `slab` and
  `thin-shaker` once had diagram `-320/-640` files under a photo base, so
  phones and cards got the diagram.
* Replacing a photo means replacing its variants. `npm run images:variants`
  only writes a `-320/-640/-1080` (or `-640/-1080/-1920`) file that does not
  exist, so an old variant keeps serving the OLD picture to phones. Delete the
  base file's variants first, then run `images:variants` and `images:blur`.
* A changed picture needs its words changed with it: the alt in
  `scripts/generate-blog-image-registry.mjs` (then run it; the registry is
  generated), `imageAlt` in `shared/catalog/roomCategories.ts`, and the entry
  in `data/projects.json` (then `npm run projects:build`). Describe only what
  the picture shows.
* Two city cards never share a picture (`shared/cityServiceImages.ts` files).
* Keep exploring (`components/marketing/KeepExploring.tsx`): every row has a
  thumbnail. A page with no photo of its own is in `STATIC_PAGE_IMAGE`; add a
  new static page there. Card rows are balanced for any count
  (`balancedColumns()`): a count that cannot fill whole rows becomes one swipe
  row, never a short last row.
* Phone lists (below 701px, `app/interior-refinement.css`): the blog and guide
  indexes are compact rows (`lx-blog-card`: 112px photo, topic, title; date,
  excerpt and "Read article" hidden; photo `object-position: 50% 20%` so a
  person's head is never cut off). Card sets are two across (`lx-two-up`, and
  the `/cabinets` room grid). City guides are one-line rows
  (`lx-guide-compact`). The copy stays in the HTML.
* `docs/interior-route-audit.json` pins each interior page's metadata and
  schema code. A deliberate SEO change must update the signature in the same
  commit; it sat stale from #116 until 19 November 2026 with twelve tests red.

## Fourth pass (owner, 19 November 2026)

* **No picture twice among neighbours.** Pictures are compared by what they
  show, not by file name: `shared/generated/imageIdentity.ts` (written by
  `scripts/images/build-image-identity.mjs`, part of `npm run images:blur`)
  holds a difference hash for every base photograph, and `samePicture()` /
  `distinctPictures()` in `shared/imageIdentity.ts` read it. "Related
  resources" under an article or guide (`RelatedPostCards.tsx`) drops a card
  whose photograph is the page's own or another card's. On `/guides` and
  `/blog`, cards within three places of each other never share a picture.
  Guard: `tests/index-card-images.test.ts`. After adding or replacing a
  photograph run `npm run images:blur`.
* **Accessories hero** is the oak drawer stack
  (`/images/blog/kitchen-cabinet-organization-ideas.webp`), not the vertical
  divider render, which shows a utensil jar and is also the Vertical Partition
  card on that page.
* **Accessory pictures** (`public/images/catalog/accessories`, 21 files) are
  stills the owner approved on 19 November 2026, replacing a set with a golden
  glow, staged plants and jars, a placeholder graphic and three pairs that were
  one picture twice. They are AI images like the rest of that library: each alt
  says only what its picture shows (`ACCESSORY_IMAGE_DESCRIPTION` and
  `getAccessoryImageDescription()` in `shared/catalog/catalogImages.ts`, in the
  local form with "Cabinet accessories" as the work), never a photograph of
  completed work and no qualifier word. What a tray or drawer holds is its
  contents, not a prop. Every accessory shows its own picture ("partition" no
  longer borrows the vertical divider). Change a file and change its line.
  Guard: `tests/accessory-images.test.ts`.
* **Homepage hero video.** The video and poster in `public/media/cabinet` are
  the owner's original (2026-11-05). The owner reviewed an AI replacement on
  19 November 2026 and chose to keep the original video and poster, props
  included. Do not replace or flag the hero video again unless the owner asks.
* **Door style cards share one image height** (`isDoorStyleImage()` in
  `CatalogVisualCard.tsx`, 4:3 for a photograph and a diagram alike), so titles
  line up across a row.
* **Tablets.** Room page finish swatches are four across from 768px
  (`RoomCatalogShowcase.tsx`); the contact page email address is set at body
  size between 701px and 1023px so it does not break inside the domain; the
  guides index closes with its own bottom padding. A full-page capture shows
  the sticky header row and the bottom bar part way down the page and leaves
  sticky side columns at the top: judge those from viewport captures.

## Replaced photographs get a new URL (19 November 2026)

* `/images` and `/generated` are served `immutable` for a year
  (`next.config.js`), keyed by URL. A photograph replaced under the same file
  name kept its URL, so anyone who had seen the old picture kept seeing it.
  Every file replaced since 1 November 2026 (644, size variants included) now
  goes out as `<path>?v=<content hash>`.
* The list is `shared/generated/imageVersions.ts`, written by
  `npm run images:versions` (`scripts/images/build-image-versions.mjs`), which
  compares each file with `shared/generated/imageHashes.json`. A file that
  changed joins the list and stays; a size variant follows its base. Run it
  LAST after adding or replacing an image: after `images:variants` and
  `images:blur`.
* The version is added only where a URL is handed to the browser:
  `lib/images/staticVariantLoader.ts` (every `next/image`, on the variant it
  picks), `heroImageAttrs()` (src and srcset) and plain `<img>` tags through
  `versionedSrc()` in `lib/images/imageVersion.ts`. Page URLs, sitemaps,
  structured data, Open Graph, alt text, variant lookup and picture identity
  keep the plain path. Do not mark an image `unoptimized` (it skips the loader)
  and do not write a bare `/images`, `/generated` or `/family` path in an
  `<img>`.
* `/media` (the hero video and poster) is not immutable and needs no version.
* Guard: `tests/image-versions.test.ts` (`npm run verify:image-versions`, in
  prebuild).
* **Homepage planning range ids** were made in `ApprovedHome` and passed to
  `KitchenPlanningRange` as `idPrefix`, because an id made with `useId()`
  inside a component loaded with `next/dynamic` differs between server and
  browser and fails hydration. The slider was retired on 21 November 2026; if
  a lazy component with ids is ever added, make its ids the same way.

## Catalog pages follow the interior rules (owner, 19 November 2026)

The owner found the catalog questions block unrefined ("I thought we
redesigned everything"). Catalog, compare, construction, shaker, builders,
accessories, search and the site map follow the same rules as room and
location pages.

* **Questions are `FaqSplit`** (`components/marketing/FaqSplit.tsx`): heading
  in a left column, tap-to-open rows in a wider right column, one column below
  1024px. Rows are native `<details>` sharing one `name` (first open), so every
  answer is in the HTML. `/catalog`, `/builders` and `/shaker-cabinets` use it.
  Do not render a question list as open paragraphs, and do not put a section in
  a `max-w-3xl` column that leaves half the container empty. The words and the
  FAQ structured data come from the same list as before.
* `/kitchen-cabinets` is the paid-traffic landing page; its narrow single
  column is that page's own design. Its questions are tap-to-open too (native
  `<details name="kitchen-landing-faq">`, first one open, same words and the
  same FAQ data); the hero and the form were not touched. The closing call and
  text buttons stack below 480px (`stackOnPhones`), the hero pair does not.
* **Tablets stack a split that leaves a narrow text column.** Cabinet
  installation and the contact heading and form split at `lg`, not `md`.
  Document pages (permit flow, privacy, terms, site map) put the "On this
  page" rail above the text from 701px to 1023px. Check 768px before adding a
  two-column `md:` grid to a page with long copy.
* **404**: the two catalog links are "Cabinets by room" (`/cabinets`) and
  "Full catalog" (`/catalog`); the links are one column below 480px.
* **Search rows** say "gloss finish", not "gloss · gloss", when a finish's
  family and sheen are the same word (`shared/catalog/queries.ts`).
* **Construction**: the "What goes into every order" and "From approved design
  to your home" cards are one column beside their heading. Two columns inside
  the split left a lone third card and 110px text columns.
* **Site map**: the groups use the full container in four columns from 1024px
  (`.interior-sitemap` in `app/interior-refinement.css`); the document rail is
  not used there.

## Plans attached on the builders form (owner, 19 November 2026)

* `/builders` passes `attachFiles` to `KitchenCabinetsQuoteForm`, which shows
  the existing `AttachmentTile` on the first screen of `QuoteRequestForm`,
  above the optional toggle ("Attach plans or files (optional)"). Every other
  page keeps the short form, with files offered on the success screen.
* Nothing new was built for uploads. The tile only collects files. The request
  is saved first by `/api/consultation`; `QuoteFollowUp` then sends each file
  to `/api/consultation/files` (Postgres `consultation_files`) and announces
  them once with `/api/consultation/details` (`kind: "files"`), which adds
  signed links to the request and the lead notes, sends them to p5 in the
  existing `files` field (HubSpot, and p5's "Details added" email) and falls
  back to this site's "Files added" email when p5 does not confirm. The
  visitor's response never waits on p5.
* Limits are `shared/quoteFiles.ts`: 10 files a request, 20 MB each, photos
  (JPEG, PNG, WebP, GIF, HEIC, HEIF) and PDF. The tile's helper text is built
  from those constants. Office files are refused in plain words everywhere.
* **Drawings on the builders form only** (owner, 19 November 2026): the
  "builder" profile also takes DWG and DXF. A drawing is known by its
  extension, because browsers report no dependable type, and the server
  checks the bytes (`sniffCadType()`: a DWG opens with "AC10" and two digits;
  a DXF is text that opens with a section, or the binary form's sentinel), so
  a renamed page or program is refused. The server decides the profile from
  the saved request's project type (`quoteFileProfileForProjectType()`, the
  `builder-contractor:` prefix that form sends); the browser is never asked,
  and any doubt keeps the standard rules. A drawing is never opened, rendered
  or run: it is stored, linked, and served by
  `/api/consultation/files/<id>` as `application/octet-stream` with
  `Content-Disposition: attachment`. It is stored as `application/acad` or
  `application/dxf`, never an `image/` type (the tile previews images).
* **The limit stays 20 MB a file, on every form.** 50 MB was considered for
  builders and not adopted, because the path does not carry it safely: the
  route reads the whole request (`request.formData()`), copies the file again
  (`arrayBuffer()`), turns it into base64 text (a third more) and sends that
  as one query parameter, so one 50 MB upload holds roughly 250 to 300 MB of
  memory; the file is one base64 text value in a single Postgres row
  (`consultation_files.data_base64`), read back whole and decoded for every
  download; and the site runs on Replit Autoscale, which is built on Google
  Cloud Run, whose documented request limit over HTTP/1 is 32 MiB (not
  measured here: that would mean posting to the live site). Raising the limit
  needs chunked storage first. Until then the builders tile tells the builder
  to paste a share link for a larger plan set in the form's own text box.
* A failed upload never loses the lead: the success screen names the file,
  says the request is saved, and offers "Try again" or texting it.
* Guard: the "builder plans" and "upload route" tests in
  `tests/p5-one-team-email.test.ts` (real handlers, fake database, mail and
  p5). Never submit through the live form.

## Homepage finish picker (owner, 19 and 21 November 2026)

The owner asked for the "Find your point of view" section to do something
real, then (21 November 2026) for all of the options in it and for it to
"look feel and function like a mobile application". It is
`components/approved/HomeDoorPicker.tsx` (client), handed its lists by
`FinishPicker.tsx` (server) and styled by `app/finish-picker.css`; only that
section of the homepage changed.

* Every catalog finish (299: matte, gloss, woodgrain tabs with their real
  counts) on every drawn door style (six), resolved on the server by
  `resolveHomePicker()` in `shared/homeFinishes.ts` and passed from
  `app/page.tsx` with versioned URLs, so the browser never loads the finish
  library. In each family the curated set (`HOME_FINISH_SLUGS`) comes first:
  whites first, then the rest in catalog order. A finish shows only the door
  styles in its `compatibleDoorStyleIds` (3 Piece is woodgrain only); the
  others are disabled and choosing such a finish falls back to Modern Shaker.
* The door is `components/catalog/DoorFront.tsx`, the visualizer's drawing,
  with the chosen profile; its surface is the finish's own catalog sample (a
  gloss from its clean surface, see "Gloss surfaces" below). The caption is
  the finish name, family and door style and nothing else: it is a drawn
  door, so do not call it a photograph and add no qualifier word. Never tint
  or recolour a photograph to stand for a finish, and write no description
  the catalog does not hold.
* The choices are native radios in a plain GET form to the door visualizer:
  without JavaScript a visitor picks a finish and a style and "Show this
  door" opens it there. With JavaScript a choice only swaps state; the
  homepage address never changes. One family's chips are on the page at a
  time, 160px and lazy; only the chosen sample loads at full size.
* Desktop keeps the two columns (door left, copy right), with the swatches
  in a scrolling grid and the styles three across. Every changing part keeps
  its place, so a choice moves nothing.
* **Phones and tablets are one app panel** (up to 1000px). The heading and
  intro come first, then the door, the family tabs, the swatch tray and the
  door styles, as one panel whose height is the screen between the header
  and the bottom bar (`--fp-chrome`, `--fp-controls`, `100svh`), so the door
  and every control are seen together. The copy column and the form are
  `display: contents` there so their parts can be ordered around `.fp-view`;
  on desktop `.fp-view` is `display: contents`. Swipe the door or tap an
  arrow (drawn only once the page is interactive) to move through the
  family; the tray follows the choice and the finish is announced. Change
  `--fp-controls` if a control row is added.
* "See this finish" opens `/search?q=<name>&finish=<family>`; "Full door
  visualizer" opens `/catalog/door-visualizer` on the door on screen.
* The chips once used flat tiles of a different colour from their sample;
  on 19 November 2026, 225 of the 732 small finish variants were regenerated
  from the samples. A finish variant must always be a resize of its base.
* Guards: `tests/home-finishes.test.ts` and `tests/door-visualizer.test.ts`.

## Gloss surfaces (owner, 21 November 2026)

"The gloss images look terrible with the 2 tone and abstract shapes... make
them all actually look like gloss." The supplier paints a reflection onto
every gloss sample (a lighter lower-left triangle, an arc or a corner glow).
`scripts/images/build-gloss-surfaces.py` writes a clean surface for each of
the 52 gloss sample files into `public/images/catalog/finishes/gloss-surface/`
(480px, the sample's geometry, plus the 160px chip) and lists them in
`shared/catalog/generated/glossSurfaces.ts`:

* A solid lacquer becomes its own colour, read from the centre and upper
  right of the sample, where every sample shows the surface (checked by eye
  for all 52).
* A grain under gloss with a painted arc (seven: ash, canyon charcoal,
  carbone, the two eucaliptos, palisandro azuro, rovere grigio) becomes the
  arc-free strip of its own pixels (x 340 onward), mirrored across the width
  like bookmatched veneer. Grain samples with no painted reflection are kept.
* The surface fills the whole file, so no white margin shows at a door edge.
* The gloss is drawn in CSS on the door and the chips (`.fp-gloss .fp-sheen`,
  `.fp-opt-gloss`, `.dv-chip-gloss`): light from above, two soft window
  reflections, and a darker band that shows on a white lacquer.
* **Site wide** (owner, 21 November 2026: "whatever provides the absolute
  most accuracy and consistency"). Every gloss swatch on the site shows a
  clean picture with the same drawn gloss: search results, room and catalog
  cards (`CatalogVisualCard` through `CatalogImage`), `FinishSwatch` (article
  strips, the finish grid and selector), the estimate wizard and design
  studio tiles (`VisualOptionTile`, its lightbox too), `FinishDualPreview`,
  `CatalogBrowser`, the design summary and the portal design page.
* `shared/catalog/glossSurface.ts` is the one switch and imports only the
  generated list, so server, client and the estimate engine can use it.
  `glossSurface()` is the door's surface (sample geometry; the picker and the
  door visualizer, re-exported from `shared/doorVisualizer.ts`).
  `finishSwatchSrc()` is every other swatch: a gloss sample becomes
  `public/images/catalog/finishes/gloss-swatch/<file>`, the square the chips
  show (their `scale(1.34)` crop, 358px of the sample, written at 640px with
  -160, -320 and -640 resizes; `images:variants` lists that folder so the
  loader serves them). Edge to edge, so no white margin or carried-out edge
  pixels show in a frame. `getFinishImages().swatch` goes through it, so
  `pickSearchResultImage()`, search, room cards, the estimate engine and the
  selection rows all get it.
* The gloss is ONE drawing: `--gloss-sheen` in `app/gloss-sheen.css` (light
  from the upper left, a window reflection, a darker band that shows on a
  white lacquer, a faint lit edge drawn inside the frame). `.gloss-sheen` goes
  on the positioned, clipping frame that holds the picture;
  `glossSheenClass(src)` sets it for a clean gloss picture only. The picker
  and visualizer chips read the same variable. Never hand `finish.imagePath`
  straight to an image: use `finishSwatchSrc()` and `glossSheenClass()`.
* The downloadable catalog PDF keeps the supplier's samples
  (`getFinishImages().sample` in `catalogPdfContent.ts`): a PDF cannot draw
  the CSS gloss, and a bare surface would read as matte.
* A new gloss finish: run the script again, then `npm run images:variants`,
  `npm run images:blur` and `npm run images:versions` (last).
* Guard: `tests/gloss-swatches.test.ts` (in `verify:images`, so prebuild):
  every gloss finish has its swatch and resized copies, every path that hands
  a finish picture to a page gives a gloss its swatch, the swatch components
  render it with `.gloss-sheen` and leave other finishes alone, and no page or
  component passes a finish's `imagePath` to `src`.

## Door visualizer (owner, 19 November 2026)

The owner liked the homepage finish picker and asked for all of the finishes and
door styles. `/catalog/door-visualizer` shows any of the 299 catalog finishes on
any of the six catalog door styles; the homepage keeps its curated ten and
links to it ("Try all 299 finishes on six door styles").

* **One door drawing.** `components/catalog/DoorFront.tsx` is the door both
  pages draw; its CSS is in `app/finish-picker.css`, shared through
  `:is(.cabinet-approved .fp,.dv)`. The six profiles are in
  `app/door-visualizer.css` (`.fp-profile-<slug>`), each read from the
  catalog's own picture of the style in `public/images/catalog/door-styles`
  and its catalog description: Slab is flat; 3 Piece is two full-height stiles
  and a full-height centre panel whose grain runs across; Modern Shaker has
  stiles, rails and a recessed panel; Thin Shaker is the same with a narrow
  frame; Alpha Shaker has a mitered frame; Beta Shaker a mitered frame with a
  radius profile inside it. A new catalog door style needs a drawing before the
  page offers it (`DRAWN_DOOR_STYLES`; the test fails otherwise). It is a drawn
  door: the caption is the finish name, family and door style and nothing
  else, never "photograph" and never a qualifier word.
* **The catalog decides what is offered.** A finish shows only the door styles
  in its `compatibleDoorStyleIds` (3 Piece is woodgrain only); the others are
  disabled with the catalog's own reason.
* **The selection is the address**: `?finish=<slug>&style=<slug>`, read on the
  server (`parseVisualizerSelection`), so a shared link renders its door with
  JavaScript off. Anything unknown falls back to Snow White on Modern Shaker.
  The controls are one GET form of native radios; the browser only swaps state
  and rewrites the address. The canonical is the page without parameters.
* **Weight.** `shared/doorVisualizerModel.ts` holds no catalog data and is the
  only part the browser imports; the lists are resolved on the server
  (`shared/doorVisualizer.ts`) and passed in with their URLs already
  versioned. Chips are the 160px variants, sixty per family until "Show all",
  lazily loaded; only the chosen sample loads at 480px. Samples are 480px, so
  a woodgrain is slightly soft on the desktop door; sharper needs larger
  samples from the supplier.
* **"Request a quote with this finish"** writes one line ("Door style: X.
  Finish: Y (family).") into the `/estimate` form's own draft
  (`brc_estimate_quote_v1`, this tab only) and opens that form. No new field,
  nothing new sent to p5.
* Every changing part keeps its place (caption, note line, "Show all" row), so
  a choice moves nothing. Guard: `tests/door-visualizer.test.ts`.

## One approved pricing release (owner, 28 November 2026)

The shared estimator (`lib/p5`) prices from ONE approved release of the cost
book and the bid rules, published by an administrator on p5homeco.com
(`/admin/pricing` there). This site never holds its own copy of the rules.

* `lib/p5/pricingReleaseClient.ts` fetches the active release from
  `https://p5homeco.com/api/pricing/release` with
  `Authorization: Bearer <P5_PRICING_RELEASE_TOKEN>`, checks its schema, its
  digest and that it still holds every catalog code this build uses, and
  keeps it for a minute. A release that fails any check never moves a price:
  the last verified release stays in use, and before that the catalog
  compiled into the build (`P5-BID-2026-11-25`). Without the token the site
  prices from the compiled catalog. `P5_PRICING_RELEASE=off` forces that.
* Pricing code reads the release in scope, never a constant: `activeBook()`,
  `activeBookRow()`, `activeBookVersion()` (`priceBook.ts`),
  `releasedJobPolicies()`, `releasedRushFloors()`, `fixedBookCharge()`,
  `releasedVisitMinimum()` (`netPricingPolicy.ts`). `completeSubmission`,
  staff actions and queued pricing jobs run inside `withSitePricing()`, so one
  request uses one release and a queued job finishes under the version it
  started with. A new pricing entry point must do the same.
* The thirteen files are shared: edit them in p5-home-co only. They were
  copied on their own (`pricingRelease` in `lib/p5/shared-manifest.json`), not
  by a full sync.
* Not covered: this site's own planning engines in `shared/` still compute
  their ranges locally and take only their floor from the shared policy. The
  list and what each needs is in p5-home-co
  `docs/p5-pricing-release-cutover.md`.

## Estimator setup screens (owner, 4 December 2026)

`/admin/p5-estimators` is the shared estimator setup page from p5-home-co, as
an app screen: tabs (Costs, Hours, Requests, Estimates, More), a saved
estimate as its own view with three steps, and the costs of an estimate edited
line by line (`components/P5CostEditor.tsx`) instead of as raw text.

* Shared, edit in p5-home-co only: `app/admin/p5-estimators/page.tsx`,
  `components/P5OverheadReview.tsx`, `components/ProjectServiceDefaultsEditor.tsx`,
  `components/P5CostEditor.tsx`, `tests/p5-cost-editor.test.ts`,
  `scripts/p5-admin-pricing-browser.mjs`. They were copied on their own
  (`adminAppScreens` in `lib/p5/shared-manifest.json`), not by a full sync.
* Brand-owned: `app/admin/p5-estimators/layout.tsx` wraps the page in
  `admin-body p5-admin-app` and loads `app-screens.css`. That stylesheet is
  WRITTEN by `node scripts/p5-admin-app-css.mjs <this repo>` in p5-home-co
  (its admin app blocks, plus the colours this site does not define). Never
  edit it here; run the script again when the app blocks change there. Every
  rule is scoped to that wrapper, so no other page on this site changes.
* The cost fields keep `data-clarity-mask="true"`.

## Shared estimator files stay in step with p5-home-co (owner, 5 December 2026)

Owner: "All of them have to be in sync ... Everything has to run off the P5 cost book." This overrides every older note in this file that says shared files "were copied on their own, not by a full sync".

* The shared estimator (`lib/p5`, the `P5*` components, `app/api/p5-estimator`, `app/admin/p5-estimators/page.tsx`, the `tests/p5-*` and `scripts/p5-*` files named in `lib/p5/shared-manifest.json`) is published from p5-home-co with a FULL sync: `node scripts/p5-sync.mjs --all` there. Never edit one of those files here, and never copy a few on their own.
* A shared change in p5-home-co is not finished until this site has the same files, is merged and is republished. From p5-home-co, `node scripts/p5-sync.mjs --all --dry` must print "0 copied" for this site.
* Two files here are this site's own and must follow a shared change by hand, because the shared code calls them: `lib/p5/intakeDeliveryRuntime.ts` (exports `processIntakeDeliveries(limit, options)` and `deliverSavedIntake()`) and `lib/googleAdsConversion.ts` (`trackGoogleAdsLeadConversion(context, key, { accepted })`: a project request counts as a lead only when it was accepted). `npx tsc --noEmit -p .` shows what is missing after a sync.
* A project request named "[QA]" is delivered like any other (team email, P5 lead, HubSpot deal, the marker kept on the name) so a test can be found and deleted. Only the customer confirmation to `@example.invalid` is skipped.
* Every price this site can show comes from the P5 cost book: the instant estimator framed from p5homeco.com, and the shared document estimator on the release fetched from p5homeco.com. Nothing else here computes a price.

## Cabinetry is priced from ProCraft Cabinetry (owner, 5 December 2026)

Owner: "ProCraft Cabinetry will be our standard pricing source for all cabinetry-related products across every estimate, quote, and bid." Permanent, on every P5 brand and tool. The full rule is in p5-home-co `CLAUDE.md`; this is what applies here.

* Cabinetry product (kitchen cabinets, vanities, built-ins, laundry, mudroom, office, pantry and storage cabinetry, accessories, hardware, trim, fillers and panels) is priced from a ProCraft dealer quote by SKU, with freight, tax, assembly, delivery and installation, under the existing pricing and margin rules. A ProCraft quote beats a cost book allowance, a past estimate, an industry average and a price per foot. A product ProCraft does not carry is flagged for another source; never guess its cost.
* Until a job has a ProCraft quote, its cabinetry is priced from the released P5 cost book and the team is told so (price and flag). On this site that is the shared `lib/p5/cabinetSource.ts` and the internal checks of the document estimator (`buildAdminSummary()`); the instant estimator says it in its team email from p5homeco.com. No price changes and nothing is withheld.
* SKUs, dealer costs and the supplier's name are internal. They never reach a customer view, email, PDF or saved link.
* This site computes no cabinet price of its own and must not start. Nothing here logs in to the ProCraft portal.
* Guard: the shared `tests/p5-cabinet-source.test.ts`.

## Google reviews carousel (owner, 10 December 2026)

The homepage shows the two Google reviews of P5 Home Co, the parent company,
under the instant estimate band (`.parent-reviews`), labelled as the parent's.
This site has no Google profile of its own. Verbatim from
`shared/googleReviews.ts`, in `components/ReviewsCarousel.tsx`, the same file
as p5homeco.com and the other brand sites: one continuous row of same-size
cards, a card opens the whole review in a dialog, the row stops on hover,
focus, an open review or Pause, and does not move with reduced motion. No
stars, rating, count or review schema.
