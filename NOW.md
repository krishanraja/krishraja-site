---
repo: krishanraja/krish-raja
product: krishraja.com
as_of: 2026-12-20
head: 952bf56
lifecycle: live
production_url: https://www.krishraja.com
state_doc: README.md
history_log: docs/history/now-notes/
truth_files: [docs/NORTH_STAR.md]
authority_order: [docs/NORTH_STAR.md, README.md]
steward: https://github.com/krishanraja/ai-harness/blob/main/docs/steward/RUNBOOK.md
---

# krishraja.com: where it is right now

## What it is

krishraja.com, Krish Raja's personal site: what he has built, what he is building and what he publishes.

## Who it is for and why it matters for Mindmake

Event organisers and leaders checking who Krish is. It sends the right visitor to Mindmake.

## Where it is right now (as of 2026-12-20)

<!-- north-star-state {"week_of":"2026-11-16","week_target":"private","current":"private","current_as_of":"2026-11-16","current_source":"Control Center site_enquiries with status booked (krishraja.com's enquiries, marked by Krish)","urgency":5,"urgency_reason":"under 40% of the week's target two weeks running (0% now)"} --> **North Star number: U5, stalled.** Confirmed paid speaking bookings: at 0% of this week's target (figures private). Everything else pauses unless it moves the number.

Lifecycle: live at https://www.krishraja.com, deployed by Vercel from `main`. The detail is in `README.md`; each session's closeout note folds into this file from `now-notes/` on main (`.github/workflows/closeout-fold.yml`); the notes before 14 Nov are kept verbatim in `docs/history/now-notes/`.

- Each client now loads the shared guidance once without a circular import. (2026-12-20)
- /api/enquiry now answers 503 and logs which forward variable is missing when ENQUIRY_FORWARD_URL or ENQUIRY_FORWARD_BEARER is unset on the production deployment, instead of a silent 204 that would zero the enquiry count unseen; previews and local builds keep the 204. (2026-12-19)
- Built, PR open on claude/aeo-decisions-2026-12-15. The hidden crawler copy in index.html is now the visible homepage in plain HTML, converted mechanically from the same desktop tree as public/index.md, with the same words in the same order and no new or reworded words; generate:check keeps it in sync and a test compares its words with the page's and with index.md. (2026-12-15)
- Built, PR open on claude/gallant-heisenberg-dki52y. Markdown copies of the homepage and both profile pages (public/index.md, public/executive-profile.md, public/ai-keynote-speaker.md), converted mechanically from the markup each page renders and checked word for word against it by a test; llms-full.txt joins them; every page links its copy as text/markdown and llms.txt lists each copy beside its page; vercel.json holds only the Markdown headers; middleware.ts counts AI crawler visits (host, path, slug only) for Control Center once AEO_CRAWLER_TOKEN is set. Tests 236, typecheck, lint, build, generate:check, profiles:check, hero:check at 11 sizes and mobile:check 79 passed 0 failed. No new copy. (2026-12-15)
- The line under "Your AI Chief of Staff." now reads "For commercial and operating leaders in media, entertainment, sport and creative businesses who owe their board an AI position." (also the /operate label), the credential reads "Content creator", every subscribe link goes to makeyourmindup.ai/go/subscribe?from=mm&src=krishraja-home, and "Book a call with me", "Book an immersion session" and both "Get in touch" buttons go to mindmake.co/?from=mm&src=krishraja-home and still count as `call` rows. Calendly is off the site. Tests 203, typecheck, lint, build, profiles:check, hero:check at 11 sizes and mobile:check 79 passed 0 failed. (2026-12-10)
- the North Star now names what it serves above it (the Serves line Krish approved on 2026-11-29), so the auditor's vision check can trace its number to the Ikigai or the priority ladder. (2026-11-29)
- The proof-feed test now pins retired-names.json by its sha256, the same hash the ai-harness kill list pins for the voice check, so a change to the retired names fails npm test until both pins move together. docs/proof-feed.md says who reads the feed today (the voice check reads retired-names.json; nothing fetches proof.json yet), and the README has a section on the site's place in the fleet, with the missing return path for booked talks named as a proposal for Krish. (2026-11-29)
- Documentation checked against the code. The README now says what the site does in Krish's second brain, names the two profile pages and the three Vercel functions, lists `discovery.ts` and `enquiry-address.json` in the copy table, and lists `hero:check` and `profiles:check`; CLAUDE.md lists those checks, what CI runs, and the enquiry and proof-feed docs. The stale Lovable plan (`.lovable/plan.md`, which described components deleted on 13 Nov) is gone, and decorative divider lines in comments became plain comments with the same words. Every relative link and backticked path in the docs resolves, apart from canon and generated references to other repositories. (2026-11-29)
- Built the approved contact and leadership designs. Both layouts give email the primary position and offer advisory, publishing and call booking as secondary links. All five leadership badges fit on two rows on phones down to 320px. The unit suite, production build, 11 responsive hero checks and 79 mobile checks passed locally. (2026-11-21)
- The hero selector now leads with Media, Immersion, Sprint and Ongoing, with Audit and Modules at the end; the AI learning-loop copy now says "my AIs". (2026-11-20)
- Built an editorial reassurance bridge that groups the pace-of-change message with the rotating engagement routes across mobile and desktop. (2026-11-20)
- The mobile hero lead is larger and split into two deliberate lines. The engagement selector now uses clickable preview tabs, automatic progress wipes and no separate transport controls. The card says AI Judgement Audit, and the five leader qualities stay on two rows at 320px without overflow. Typecheck, 204 tests, the production build, eleven hero widths and the 79-check mobile suite pass. (2026-11-20)
- The executive profile and AI keynote speaker page are live on krishraja.com. Both return their own HTML, canonical address and search metadata, and appear in the public sitemap. Production browser checks covered both enquiry forms on phone and desktop with the final send intercepted. (2026-11-20)
- The Make Your Mind Up card on the public homepage shows the robot's full head below the wordmark. Browser measurements confirmed the framing at 11 screen sizes from 320px to 1440px. (2026-11-20)
- The hero opens directly on the portrait. The leadership badges and industry line introduce Your choice of engagement, and the same corner fold takes visitors into the brain and back to the portrait. The media route shows the supplied robot and both AI Brain routes use the supplied Mindmake mark. (2026-11-20)
- The production contact form sends enquiries directly to Krish. One authorised mobile test through See me in action reached the Gmail Primary inbox with the immersion subject, visitor reply address and message spacing intact. The form waits for its delivery check before enabling submission. The test was excluded from the enquiry count. (2026-11-20)
- The approved hero uses the supplied portrait, a one-press brain reveal, four quality badges and six routes on both layouts. The mobile lead keeps its closing sentence together. The immersion route opens the session evidence and its enquiry form, and longer-term enquiries carry their own subject. The form opens an addressed email draft when direct delivery is unavailable. (2026-11-20)
- the branch sweep takes an approved list (branch@sha) on a hand run and deletes each named branch only at that exact commit, skipping and logging anything else; the weekly run is unchanged. Copied from ai-harness's canonical script and workflow. (2026-11-15)
- A weekly branch sweep (`.github/workflows/branch-sweep.yml`, Sunday 03:17 UTC, and by hand) deletes every remote branch whose work is already on main and lists each branch it keeps with why: unmerged work, an open pull request, protected (Ruling, Krish, 2026-11-15). The script is `.github/scripts/branch_sweep.py`, copied unchanged from ai-harness, which holds the canonical copy. (2026-11-15)
- Four rulings of 14 Nov shipped as one pull request each. 5.8 #44 the two subscribe buttons read "Subscribe", not "Subscribe free" (merged). 5.9 #45 the speaking card reads "Sydney Opera House · Maven"; the POSSIBLE and Cannes recordings stay in In public under Podcasts (merged). 5.12 #46 both subscribe links carry utm_source=krishraja.com, utm_medium=referral, utm_campaign=growth and a utm_content per placement, from one constant in site.ts. 5.10 one enquiry address, krish@mindmake.co, guarded by a test across the content layer, generated files, components and api, and recorded in FACTS.md. Each with its own test; tests, typecheck, lint green; mobile:check 79 passed 0 failed on the combined change. 5.11 untouched until the 3 Dec session exists. (2026-11-14)
- closeout notes now fold into NOW.md on main (.github/workflows/closeout-fold.yml runs the harness's own fold, checked by hash); the eight notes of 6 to 14 Nov, whose content NOW.md already carries, are kept verbatim in docs/history/now-notes/. (2026-11-14)

## What changed recently

- 2026-12-15 scripts/markdown-mirror.ts (markupToPlainHtml), scripts/generate-static.mts (prerenderBlock), index.html (regenerated), src/content/__tests__/markdown-mirror.test.ts, CLAUDE.md.
- 2026-12-10 Krish's brief of 10 Dec 2026. The homepage's speaking, immersion and general enquiry forms no longer open from those buttons, so they write anonymous `call` rows instead of named `enquiry` rows (docs/enquiry-trace.md).
- 2026-11-29 Retired-names pin (kept byte-exact on every checkout by .gitattributes), proof-feed readers and the README's fleet section; npm run typecheck, npm test and npm run build pass.
- 2026-11-29 README.md, CLAUDE.md, .lovable/plan.md removed, comment dividers in scripts/ and src/components/home/ and src/content/types.ts.
- 2026-11-21 The browser test measures the default badge layout before changing the root font size for the separate accessibility check. This keeps a transient reflow in Android desktop-site mode out of the two-row measurement.
- 2026-11-14 **Enquiries counted.** The enquiry form, every email link and every Calendly link write one row to `public.site_enquiries` (fleet Supabase, insert only, production hosts only). Verified with a real production click. Contract in `docs/enquiry-trace.md`.
- 2026-11-14 **Next-session slot.** `lessons.upcoming` holds the 3 Dec session with its link and title empty; once filled it heads the session list, enters llms.txt, the crawler copy and the JSON-LD, and hides when it starts. The crawler files now list the lessons and the booking link.
- 2026-11-14 **Stale facts and CI.** CTRL is live, so it is no longer "coming soon"; the channel is named Make Your Mind Up in llms.txt and the crawler copy; tests, typecheck and lint now run on every pull request.
- 2026-11-14 **Maven profile** points at `maven.com/mindmake` (the old address redirects); `links:check` now reports any link that moved.
- 2026-11-13 **Cleanup.** Deleted the retired sections' code (14 components, 37 unused UI-kit files, the old Supabase contact form), 36 unused npm packages, about 20 unused images, the operating system recordings (90MB of masters) and the content fields nothing read. Docs brought up to date. The 147 slide masters not in the deck stay, by Krish's choice.
- 2026-11-13 **Discoverability.** New title and description naming him as a speaker, a new share card and favicon from the bitmoji, one linked structured-data graph, a crawler copy of the page for AI bots, a fuller `llms.txt`, en-GB throughout.
- 2026-11-11 **Hero and sections.** Fit copy as a lead and four traits, section titles wipe in behind a mint bar, In public runs newest first, Contact and receipts headings at section size.
- 2026-11-09 **Homepage rebuilt** from the mock Krish approved; the OS recordings and portfolio shelf came off.

## What is next and what is waiting on Krish

- Next (2026-12-20): Verify that the repository administration publisher sees no pending changes.
- Mark confirmed bookings `booked` in `public.site_enquiries` (or tell Control Center to), so the North Star number is real.
- Paste the 3 Dec Lightning Lesson's Maven link, title and line into `lessons.upcoming` once it exists in Maven.
- krishraja.ai and www.krishraja.ai redirect permanently (308) to www.krishraja.com, keeping the path, on Vercel since 14 Nov 2026 (Krish moved the domain's nameservers to Vercel; read back that night: `/thinking?x=1` lands on www.krishraja.com with 200). The old copy of the site it served is gone. (2026-11-14)
- Re-run LinkedIn Post Inspector on the new card, and submit the sitemap in Google Search Console and Bing Webmaster Tools.
- Months for the Dan Pratl, Justin Kramm and dothinkdo 2026 appearances and a year for the Captify hire, so In public is dated throughout.
- North Star check (2026-12-20): holds.

## Read next

- `docs/NORTH_STAR.md`: the North Star, its number and its weekly ladder.
- `README.md`: what this repository is and how it runs.

## Do not trust

Nothing at the moment.
