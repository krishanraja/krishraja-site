# krishraja.com

**This site exists to get Krish Raja booked to speak, for a fee.** An organiser finds the talks,
sees the rooms they changed, and asks in one place.

The number is **confirmed paid speaking bookings**. Its target, deadline and weekly ladder are in
[`docs/NORTH_STAR.md`](docs/NORTH_STAR.md); where it stands and the one next step are in
[`NOW.md`](NOW.md). Put work that brings an organiser closer to asking, or makes a
booking count, ahead of everything else here.

It is a portfolio site: what Krish has built, is building and publishes.

There is exactly one thing sold here, Mindmake, and it is sold on
[mindmake.co](https://mindmake.co) rather than on this site. No prices appear in
this repo.

**What it does for Krish.** In his AI second brain this repository is an engine, not a brain
structure or a consultant. It is his public face and the one approved record of what may be said
about him: each piece he publishes lands on it with no extra step, and every speaking enquiry is
counted. It serves the job of using what is around him better, turning the talks, sessions and
pieces he already has into bookings.

## Its place in the fleet

The site is one of Krish's repositories, and four links tie it to the rest:

1. **Enquiries.** The enquiry form, every email link and every booking link post one row to
   `/api/enquiry`, which forwards it to Control Center, where it is stored. A speaking enquiry
   joins Krish's one list there once its email arrives. A row with status `booked` is what the
   North Star counts (`docs/NORTH_STAR.md`, `docs/enquiry-trace.md`).
   The booking link is `mindmake.co/?from=mm&src=krishraja-home` since 10 Dec 2026, behind "Book a
   call with me", "Book an immersion session" and "Get in touch"; it replaced Calendly.
2. **The approved record.** `public/proof.json` (`docs/proof-feed.md`) and
   `project-documentation/retired-names.json` are what anyone writing in his name should check
   against: the figures, sessions and appearances the site publishes, and the names that must
   not come back. Control Center's voice check applies `retired-names.json` at the hash the
   ai-harness kill list pins; nothing reads `proof.json` yet.
3. **The live channel.** `/api/live` reads Make Your Mind Up's feed and YouTube channel, so the
   homepage window shows the latest pieces.
4. **Subscribe referrals.** All three subscribe links (the hero's media route and both Subscribe
   buttons) go to `makeyourmindup.ai/go/subscribe?from=mm&src=krishraja-home`, one constant in
   `src/content/site.ts` (Krish, 2026-12-10). The go route redirects with `utm_source=mm`,
   `utm_medium=krishraja-home` and `utm_campaign=go-subscribe`, so growth-makeyourmindup, which
   counts new subscribers, can tell which came from this site, but no longer which button: the
   per-placement `utm_content` of ruling 5.12 went with the old `home.makeyourmindup.ai/subscribe`
   links.

**The gap that can hide a booking:** Control Center has no press that marks an enquiry
`booked` (checked 21 December 2026), so a talk Krish wins is missing from the count until a session
records it. The next step, and who takes it, is in `NOW.md`. Proposed to Krish after that: Control
Center suggests `booked` when a speaking enquiry's event appears in the calendar, and Krish's tap
decides. An organiser's questions do not reach the site's copy yet either.

## Stack

Vite 6, React 18, TypeScript, Tailwind CSS 3, shadcn/ui. Deployed by Vercel from `main` as a
static build. The homepage is one page with short section addresses (`/thinking` and the rest);
the executive profile (`/executive-profile`) and the AI keynote speaker page
(`/ai-keynote-speaker`) have their own generated HTML. Three Vercel functions sit beside it:
`api/contact.js` (sends the enquiry form), `api/enquiry.js` (counts enquiries,
`docs/enquiry-trace.md`) and `api/live.js` (the live channel). `middleware.ts` counts AI crawler
visits for Control Center, and does nothing until `AEO_CRAWLER_TOKEN` is set.

Desktop and mobile render as two separate component trees, swapped whole by
`useIsMobileResolved()` in `src/pages/Index.tsx`. Both trees read the same copy.

The swap is on input, not only on width: below 768px, or any device whose primary pointer
is coarse and cannot hover, up to 1024px. That keeps a handset on the mobile tree when the
browser is in "Request desktop site" mode and reporting a 980px viewport.

Rendering the mobile tree is only half of it. Chrome then scales that 980px layout down to
fit the screen, so `useForcedDesktopZoom()` applies a compensating `zoom` to the root: the
document lays out at 400px and paints at 980, and the two cancel. The consequence is that
**the mobile tree must not use Tailwind breakpoints**, because zoom does not move a media
query. Shared components take their layout from a prop. See CLAUDE.md.

## Running it

```bash
npm ci
npm run dev        # http://localhost:8080
```

```bash
npm run build      # regenerates static artifacts, then builds to dist/
npm run preview    # serve the production build
npm run lint
npm test           # includes the positioning consistency suite
npm run typecheck  # tsc -b. Plain `tsc --noEmit` checks nothing here
npm run mobile:check   # the whole homepage at four phone settings, after a build
npm run mobile:check:self-test # breaks the page on purpose; each check above must notice
npm run ask:check      # sends the two profile pages' forms through the real functions, after a build
npm run links:check    # requests every external URL in the content layer
npm run generate   # regenerate meta, JSON-LD, llms.txt, Markdown copies, proof.json, sitemap.xml, webmanifest
npm run generate:check # fails if a generated file has drifted from the content layer
npm run media      # rebuild public/media/ from the masters in public/files/ (slow)
npm run brand      # favicons, app icons and the share card, from the bitmoji
npm run hero:check     # the hero at phone and desktop sizes, after a build (starts its own preview)
npm run profiles:check # each profile address serves its own HTML, after a build
```

## Where copy lives

**All of it is in `src/content/`.** Components hold layout, not words.

| Module | What it holds |
|---|---|
| `site.ts` | Name, spine, title and description, share image, profiles, structured data inputs |
| `home.ts` | The homepage sections: the three ways in, the live channel, the loader |
| `hero.ts`, `hero-routes.ts` | H1, trust logos and the six hero routes |
| `operate.ts` | The hero lead and the brain’s four pillars. The engagement badges and industry line live in `home.practice`. |
| `deck.ts` | The slide deck: which slides, and which talk each came from |
| `appearances.ts` | In public, newest first, tied to the content-index manifest |
| `lessons.ts` | The live sessions and the attendee strip |
| `receipts.ts` | Stat cards, the anonymised advisory entry, credentials, journey, roles |
| `portfolio.ts` | Mindmake, its three branches and the other builds. Not rendered; feeds `llms.txt` |
| `contact.ts` | The four ways in |
| `links.ts` | The short section addresses (`/thinking` and the rest) |
| `discovery.ts` | The executive profile and AI keynote speaker pages |
| `enquiry-address.json` | The one published enquiry address, read by the form and `api/contact.js` |
| `nav.ts` | Navigation, dock and footer labels |

Every module is annotated with its type from `src/content/types.ts`, so a missing field is
a compile error rather than a blank card, and a stray field is a compile error rather than
dead data.

The modules are pure data. No React, no lucide, no asset imports, because
`scripts/generate-static.mts` and the test suite import them under plain Node, where a
`.png` import would throw. Icons and images are named by string key and resolved through
`src/lib/icon-map.ts` and `src/lib/asset-map.ts`.

## Changing the positioning in one place

Edit `src/content/site.ts` and run `npm run generate`.

That one file feeds the `<title>`, every meta and share tag, the structured data, the
crawler copy of the page inside `#root`, `public/llms.txt`, `public/sitemap.xml` and
`public/site.webmanifest`. The Markdown copy of each page, `public/llms-full.txt`,
`public/proof.json` and `vercel.json` come from the same run. All of them are **generated** by
`scripts/generate-static.mts`, which runs automatically before every build. Do not
hand-edit them; your changes will be overwritten.

The same generator renders the executive profile at `/executive-profile` and the speaking page at
`/ai-keynote-speaker`. Edit `src/content/discovery.ts` for their copy, evidence links and modification
dates. Both pages have their own canonical address in the sitemap and share the site's person identity.

The favicon, app icons and the 1200x630 share card (`public/og-image.png`) are rendered
from the bitmoji by `npm run brand`. After changing the card, bump the `?v=` on
`site.ogImage` so LinkedIn and WhatsApp fetch the new one.

`npm test` fails the build if a generated file has drifted from the content layer, or if
the spine sentence or any headline number disagrees between the page, the meta, the
structured data and `llms.txt`.

## Adding content without touching a component

Masters go in `public/files/`. The site never references them directly: `npm run media`
renders shippable versions into `public/media/`, which is committed. That step is not part
of `npm run build`, because it takes minutes and the inputs change rarely.

**A slide:** add an entry to `src/content/deck.ts` naming a file in `public/files/slides/`,
run `npm run media`. Two WebP widths are produced: one for the card, one for the
full-screen reader.

**An appearance:** add an entry to `src/content/appearances.ts` with the `appearanceId`
from the content index, run `npm run media`. The build fails if that record is not marked
`approved` in the manifest, or if the link you gave is not one of its own `source_urls`.

**An attendee logo:** put `<slug>.png` in `public/files/brand logos/`, add it to
`lessons.attendees`, run `npm run media`.

**A receipt, a lesson, a section heading:** the matching module in `src/content/`.

Everything above is content-only. No component edits, ever.

## Rules

Copy rules, the settled position and the list of things deliberately absent from this site
are in [`CLAUDE.md`](./CLAUDE.md). The two that catch people out:

1. **No em dashes anywhere**, including code and commit messages.
2. **Never invent a number.** Every approved figure is in
   [`project-documentation/FACTS.md`](./project-documentation/FACTS.md). If it is not
   there, it does not go on the site.

Positioning detail is in
[`project-documentation/POSITIONING.md`](./project-documentation/POSITIONING.md), including
the names that are retired and must never return.

## Documents

| Read | For |
|---|---|
| [`docs/NORTH_STAR.md`](docs/NORTH_STAR.md) | The one number and its weekly ladder. Only Krish changes it |
| [`NOW.md`](NOW.md) | Where it stands, the next step and what waits on Krish |
| [`CLAUDE.md`](CLAUDE.md), [`AGENTS.md`](AGENTS.md) | How to work here, before any change |
| [`docs/QUALITY_MANUAL.md`](docs/QUALITY_MANUAL.md) | Before you improve any part of the site: what good means, how it is checked, the last result |
| [`project-documentation/FACTS.md`](project-documentation/FACTS.md) | Before you write a number, a name or a claim |
| [`project-documentation/POSITIONING.md`](project-documentation/POSITIONING.md) | Before you change how Krish or Mindmake is described |
| [`docs/enquiry-trace.md`](docs/enquiry-trace.md) | How an enquiry is sent, counted and becomes a booking |
| [`docs/proof-feed.md`](docs/proof-feed.md) | What `public/proof.json` holds and who reads it |
| [Content index](<public/files/content index/krish-raja-content-index.md>) | Which appearances are proven, and their sources |
| [`public/media/README.md`](public/media/README.md) | Where each published image comes from |
| [`docs/HARNESS_CONTEXT.md`](docs/HARNESS_CONTEXT.md) | Shared rules ai-harness writes here. Never edited by hand |

`docs/history/` is a record of its dates and is not current guidance.
