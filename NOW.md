---
repo: krishanraja/krishraja-site
product: krishraja.com
as_of: 2026-12-31
head: 952bf56
lifecycle: live
production_url: https://www.krishraja.com
state_doc: README.md
history_log: docs/history/LOG.md
truth_files: [docs/NORTH_STAR.md]
authority_order: [docs/NORTH_STAR.md, README.md]
steward: https://github.com/krishanraja/ai-harness/blob/main/docs/steward/RUNBOOK.md
---

# krishraja.com: where it is right now

## What it is

krishraja.com, Krish Raja's personal site: the talks, the rooms and one way to ask. It exists to get Krish booked to speak, for a fee.

## Who it is for and why it matters for Mindmake

Event organisers deciding who to book, and leaders checking who Krish is. A booked talk puts Krish in front of the people Mindmake serves, and the site sends the right visitor on to mindmake.co.

## Where it is right now (as of 2026-12-31)

<!-- north-star-state {"week_of":"2026-12-28","week_target":"private","current":"private","current_as_of":"2026-12-28","current_source":"Control Center site_enquiries with status booked: enquiries from krishraja.com that Krish marked as booked, and talks he added himself","urgency":5,"urgency_reason":"under 40% of the week's target two weeks running (0% now)"} --> **North Star number: U5, needs a new plan.** Confirmed paid speaking bookings: at 0% of this week's target, 100% to go (figures private). This number needs a new plan. The next step that moves it goes first, every time, and other building carries on.

The site is live at https://www.krishraja.com, deployed by Vercel from `main`. How it runs is in `README.md`; older state is in `docs/history/LOG.md`. A session's closeout note folds into this file from `now-notes/` on main (`.github/workflows/closeout-fold.yml`).

- The first screen of the homepage has a new block in place of the button and six text tabs Krish disliked: the drawn Make Your Mind Up wordmark in the subscribe button, and six offers under it, each named, explained and linked, with a light moving across them. "Speaking" is new there. Krish said yes to it going live, with Speaking included. (2026-12-31). On the North Star: The first screen now says that he speaks and links to his talks, which an organiser could not see there before; no booking is added by it, and the number is still U5. (2026-12-31)
- On a phone, the Make Your Mind Up row on the homepage opened on its oldest piece once the live feed arrived. It now opens on the newest, held by a check that failed before the fix. (2026-12-31). On the North Star: A fault repaired; it adds no booking by itself, and the number is still U5. (2026-12-31)
- The homepage has its pictures and movement back, and Krish said yes to it going live (2026-12-31). Every picture sits on one square holo card that shimmers and drifts, on both the phone and the desktop page; swiped cards now line up, held by a check; the talk slides, podcast thumbnails, session covers, video stills, the Mindmake film and the Make Your Mind Up ink are back; a new section, `/system`, names the twelve engines Krish runs his work on. Not looked at in Safari on a real iPhone. On the North Star: This helps an organiser trust the talks; it adds no booking by itself, and the number is still U5. (2026-12-31)
- The advisory clients' names and the one contract figure are out of this public repository's documents, comments and tests. They were copied first to Krish's private control-center repository; `project-documentation/FACTS.md` ("Named engagements") says where. The test that keeps them off the site still works: it holds the names as hashes, and it checks every dollar figure against the public table. Nothing a visitor sees changed. Git history was not rewritten, so older versions still hold them. (2026-12-26)
- krishraja.com is redrawn in the One Slash look Krish approved from pictures on 25 December 2026 ("The rest you can upgrade"): sky, ink and white, Piazzolla 800 for headlines and Sofia Sans for the rest (both served from `src/assets/fonts/` with their licences, and preloaded), the portrait behind one 10.3 degree cut, square buttons, ruled lists. Done and looked at: every section of both trees, the enquiry dialog in all its delivery states, the slide reader, the loader, the dock, the footer, the 404, both profile pages (scripts on and off), the toasts, the share card (read at 550 pixels) and the icons. The whole page was looked at beside the approved pictures at 1440x900 and 390x844, and by eye at 320, 768, 1024, 1366, 1920, 2560 and 3840 wide and at 980 with touch. The words did not change; the live words won wherever the pictures differed. The old typeface is gone from the repository: `@fontsource/onest` is uninstalled, and the thumbnail generator that loaded Onest and Instrument Serif from Google Fonts (it was served publicly at `/files/thumbs/render.html`) is deleted with the thumbnails. Checks on the branch: `npm test` 257 passed, typecheck, lint, build, `profiles:check`, `hero:check` at 24 sizes (1280 by 720, 2560, 3840, five sideways phones and four tablets are new), `mobile:check` 94 passed with all 20 planted faults caught, `ask:check`, `media:check`, `generate:check`, the quality manual check and the banned-font rule. An independent reader scored it 93 of 100 on 26 December and said yes to going live. The look does not itself move confirmed paid bookings. (2026-12-25)
- The two lines in the North Star file that say which of Krish's goals this project helps, and what the project is for, are now plain sentences that make sense to someone who has never seen it. The North Star, its number, target and date are unchanged. (2026-12-25)
- The North Star file now names the goal of Krish's that this repository serves, and says in one line what the repository is there to do. Its North Star, number, target and date are unchanged. (2026-12-25)
- The site has a quality manual (`docs/QUALITY_MANUAL.md`): twelve parts, what good means for each, how it is checked, the last result and the next move. The whole homepage on four phone settings, and the two profile forms from button to counted row, are now checked before every merge. Whether the speaker page persuades an organiser has never been measured. Nothing visible on the site changed. (2026-12-24)
- `npm audit` reads zero, down from 23 with 2 critical, after updates that include the page router every visitor loads. Every appearance linked on the site opens, except two hosts that refuse automated checks; the Balancing the Grind interview stays on the wall as a plain card because its page is gone. (2026-12-21)
- **The count can miss a real booking.** It reads rows marked `booked` in `site_enquiries`, and Control Center has no button that sets it: Clear marks an enquiry replied and Purge marks it declined. A paid talk confirmed since 14 November stays out of the number until a session records it. The recovery is the Next line below.
- **Asking works.** Each enquiry form sends email directly (`/api/contact` reported available on 21 December), and forms, email links and booking links are each recorded once through `/api/enquiry`.
- **Only speaking enquiries reach Krish's one list.** Control Center matches the email subject "Speaking enquiry:", so a leadership or longer-term enquiry arrives in the inbox and is stored, and never becomes a list item.
- **Homepage buttons lead to mindmake.co.** Since 10 December "Get in touch", "Book an immersion session" and "Book a call with me" open the booking page there and leave an anonymous `call` row. The speaking form is on `/ai-keynote-speaker`.
- **Answer engines get the real words.** Each page has a Markdown copy, `llms-full.txt` joins them, and the crawler copy of the homepage carries the visible words (#75, #76). Crawler counting stays off until `AEO_CRAWLER_TOKEN` is set.

## What changed recently

- 2026-12-26 Ruling (Krish, 2026-12-26) on the two public projects. Left in: the list of public pages under `public/files/content index/` still names two company websites. It gives no engagement and no figure.
- 2026-12-25 On a phone the ways in, the channel and the receipts stay swiped sideways where the approved picture stacks them, because stacked each passes the 950 pixel limit a section may take; Krish decides whether to lift it. The phone's advisory entry moved from under the receipts rail to the Credentials tab. The attendee logos are a still wall in a band of their own (`#attendees`). The phone dock keeps the live five slots; the picture's "More" has no menu behind it. The In public photograph keeps the approved picture's framing, on the man in the middle of the Cannes Lions panel, now cut from its master at full size; whether that is the right person to frame is asked in `docs/QUALITY_MANUAL.md`, "Open". Two photographs are shown larger than their files (the white chair at 700 pixels, the portrait at 1024); only Krish has bigger originals. Three faults found by looking were fixed and given checks or measurements: past 2400 pixels wide the hero's tabs wrapped and the portrait lost the top of his head; between 960 and 1000 pixels the hero button's words wrapped; with reduced motion on, the route button showed the last route's title for a frame. On 26 December, after a review: two live tiles of one colour are parted by an ink rule, the slide reader has arrows and keeps Tab inside it, the hero fits 1280 by 720, the button and both rows of tabs clear the dock on a 664 pixel phone, the top of his head stays in the portrait, and light capture edges are cropped off two photographs. The four logos start just under the first screen on most phones, where they fitted before; that is the price of the photograph coming first, and Krish should see it on his phone. A cold review the same day found the first screen broken on a phone held sideways and on an upright iPad, both of which the old site handled: sideways now puts the words left and the portrait right, and a tablet gets the desktop's page. Apostrophes are curly throughout, and the page no longer jumps when its fonts arrive. Focus on the ink sections is now a sky ring, where the page's ink ring could not be seen. Removed as unused: seven ui components and four packages, the looping engine video, the robot photograph, the old Make Your Mind Up wordmark, and the global classes no element carried.
- 2026-12-24 `npm run mobile:check` runs on pull requests after a self-test that breaks the page fifteen ways; `npm run ask:check` is new; the wording checks now read every file in `src/content/`, the speaker page included; a dollar figure on a page must be in FACTS.md; an entry on the wall must name its record in the content index; `api/live.js` has a test that keeps a picture on every piece when the video feed is down; `npm run hero:check` waits for the badges to settle, because it could fail a good page; the content index now refuses the recording of another person; documents corrected against the code.
- 2026-12-21 a fleet check found known holes in the site's packages, one press link answering 404, and a closeout fold that checked for an old hook and would have failed on the next note. The fold now reads the expected hash from the harness's own workflow.
- 2026-12-21 Every document checked against the code and the live site. The enquiry document said a booking was one tap in Control Center; no such tap exists, and the documents now say so.
- 2026-12-20 Each client loads the shared guidance once, without a circular import (#79, #80).
- 2026-12-19 `/api/enquiry` answers 503 and logs the missing variable when its forward is unset in production. Before, a silent 204 would have zeroed the enquiry count unseen (#77).
- 2026-12-15 scripts/markdown-mirror.ts (markupToPlainHtml), scripts/generate-static.mts (prerenderBlock), index.html (regenerated), src/content/__tests__/markdown-mirror.test.ts, CLAUDE.md.
- 2026-12-10 Krish's brief of 10 Dec 2026. The homepage's speaking, immersion and general enquiry forms no longer open from those buttons, so they write anonymous `call` rows instead of named `enquiry` rows (docs/enquiry-trace.md).
- 2026-11-29 Retired-names pin (kept byte-exact on every checkout by .gitattributes), proof-feed readers and the README's fleet section; npm run typecheck, npm test and npm run build pass.
- 2026-11-29 README.md, CLAUDE.md, .lovable/plan.md removed, comment dividers in scripts/ and src/components/home/ and src/content/types.ts.

## What is next and what is waiting on Krish

- Next (2026-12-31): Krish looks at the live first screen in Safari on his iPhone, and says which measured figures (repositories, skills, changes merged in a month) may go into FACTS.md and on the AI system section.
- After that: a Control Center session adds the booking question Control Center's own enquiry document lists as still to come, so a confirmed talk is one press. Done when a press on a test enquiry sets `booked` and its undo takes it back.
- Missed: the 3 December Lightning Lesson. Its Maven link and title were never pasted, so `lessons.upcoming` in `src/content/lessons.ts` stayed empty and the site never listed it. Way out: Krish gives the next session's date, link, title and one line and a session fills the slot, or a session clears the old date.
- Waiting on Krish: re-run LinkedIn Post Inspector on the share card, and submit the sitemap in Google Search Console and Bing Webmaster Tools. No record shows either was done (checked in this repository only, 21 December). Done when both consoles show the sitemap read.
- Waiting on Krish: `AEO_CRAWLER_TOKEN` on the Vercel project, so crawler visits are counted. Done when Control Center shows a first visit from krishraja.com. Whether it is set was not checked.
- Waiting on Krish: months for the Dan Pratl, Justin Kramm and dothinkdo 2026 appearances and a year for the Captify hire. Until then they sit after the dated entries.
- Likely answered: the open action asking whether the homepage's hidden summary should say what the visible page says. #76 did that on 15 December; Krish clears it.
- Held from 20 December: verify that the repository administration publisher sees no pending changes. Any ai-harness session can close it with the publisher's next run.
- North Star check (2026-12-31): holds.

## Read next

- `docs/NORTH_STAR.md`: the North Star, its number and its weekly ladder.
- `docs/enquiry-trace.md`: how an enquiry becomes a counted booking, and where that breaks today.
- `README.md`: what this repository is and how it runs.

## Do not trust

- A zero in the bookings count as proof that no talk was booked, until the Next step above is done.
- `docs/history/`: records of their dates, kept word for word.
