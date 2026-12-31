# Quality manual

**What this repository makes.** krishraja.com, the site that exists to get Krish booked to speak, for a fee.

**What 11 out of 10 means.** Ten event organisers who do not know Krish open the speaker page on their own phone for 60 seconds. At least eight can then say what he speaks about, name one proof point and show where to ask. The phone checks fail on a page broken on purpose. Each month, enquiries and confirmed bookings match Krish's own list with no gaps. The ten, the eight and the 60 seconds are this manual's proposal; Krish has not ruled on them.

**Where it stands, 24 December 2026.** The site opens, asks and counts an enquiry correctly in every check here. Nobody has ever tested whether it persuades. The target is 12 confirmed paid bookings by 22 February 2027 ([North Star](NORTH_STAR.md)), and [NOW.md](../NOW.md) marks the count as stalled. The count can miss a real booking, because no button records one.

## How to use this

1. Pick one part below and read its entry, then the document it links to. That document holds the rule.
2. Follow [The loop](#the-loop). Change one thing.
3. Prove it with the named check, and with the named judge where a check cannot decide.
4. Write the reading back into **Last result** with its date. If something got through, add a row to the misses table.

"Blocks the merge" means the command runs in `.github/workflows/ci.yml` on every pull request. A pull request merges itself only when no check has failed (`AGENTS.md`, Authority). Whether GitHub also stops a merge by hand is a setting on GitHub that this file does not know. A merge to `main` puts the site live.

## The parts

Krish's own words set the copy; the pixel limits are the repository's.

### Speaker page

`/ai-keynote-speaker`. The only page that carries the speaking form. Reached from the speaking card on the homepage and the footer, and listed in the sitemap.

- **Bar.** The 60-second test above. Before that test is run: what he speaks about, one proof point and the button to ask are all on the first screen of an iPhone SE.
- **Good.** The proof line in `src/content/discovery.ts`: "I’ve spoken at the Sydney Opera House and taught more than 4,000 students on Maven." It names a place and a number, and the button "Ask about a keynote" sits right under it.
- **Bad.** Until 20 November 2026 there was no such page (commit 147474e). From then until 24 December no wording check read its words, so a banned word or an American spelling would have passed.
- **Check.** Blocks the merge: `npm run ask:check` opens it on four phones and a laptop, holds it to phone width and sends the form. `npm test` checks its facts, spelling and banned words, and `npm run profiles:check` checks that the address serves its own page. None of them checks what fits on the first screen, or can say whether an organiser would book.
- **Judge.** Organisers who have never met Krish. He and the maker already know what the page means to say.
- **Last result.** 25 December 2026, in the new look. Persuasion: never measured. Form and layout: passed at all five sizes. First screen, measured by hand on an iPhone SE: the button ends at pixel 477 of 568, with scripts on and with scripts off. On a phone the words come before the photograph so that this holds.
- **Raise it.** Run the 60-second test with three organisers, fix the question most of them fail, then run the other seven. Next, replace the photograph: it shows him seated and looking down, under a line about the Sydney Opera House. That needs a stage photograph from Krish.
- **Stop when.** Eight of ten pass. Then leave the words alone and work on how many organisers reach the page.

### Asking, and counting who asked

The form, the email links and the booking links, and the row each one leaves. [enquiry-trace.md](enquiry-trace.md) is the owner.

- **Bar.** One request makes one email to the published address and one counted row. Every confirmed paid booking appears in the count.
- **Good.** The speaking form: subject "Speaking enquiry: " and the event name, which is what Control Center looks for, and a reply that goes straight to the organiser (`api/contact.js`).
- **Bad.** 14 November 2026: the first version wrote to the database from the browser and put its address and a key in the public page for most of an hour. Removed in 5be34ba.
- **Check.** Blocks the merge: `npm run ask:check` sends the form through the two real server functions with stand-ins behind them, and `npm test` runs `src/lib/__tests__/enquiry-endpoint.test.ts`, `src/lib/__tests__/contact-endpoint.test.ts` and `src/content/__tests__/one-enquiry-address.test.ts`. `npm run build` fails if the page mentions a database or a key. None yet: the match between recorded bookings and Krish's list. It should be a monthly comparison in Control Center, where the rows are.
- **Judge.** Krish, for which talks were confirmed and paid.
- **Last result.** 24 December 2026: both profile forms sent and counted once in the check. The live count is behind its target and is not trusted (`NOW.md`, 21 December).
- **Raise it.** Get the true count first: Krish names every paid talk confirmed since 14 November, and a Control Center session records them. Then add the button that sets `booked`. That button belongs in the Control Center repository.
- **Stop when.** The count equals Krish's list two months running.

### The first screen of the homepage

The portrait behind its one diagonal cut, the brain that opens behind it ("Open my brain", or `/operate`), the headline and the line under it, one block of everything he offers (the Make Your Mind Up wordmark on top, six offers under it), four logos and the dock.

- **Bar.** The line says who it is for, a stranger can read all six offers and what each one is without pressing anything, each is its own link in two even rows of three, only a light moves across them, the cut is 10.3 degrees and straightens while the brain is open, no word sits over the portrait, and the logos have 40 pixels of slack at most above the dock. In the look Krish approved on 25 December 2026 the photograph comes first on a phone, so on the four phones checked the logos start just under the first screen: the check prints how far, and does not fail. What must be whole above the dock is the button, and on a screen of 550 pixels or more both rows of offers.
- **Good.** Krish's line of 10 December 2026, "For commercial and operating leaders in media, entertainment, sport and creative businesses who owe their board an AI position." (commit bfc1ac6).
- **Bad.** 31 December 2026: one button whose words changed, over six one-word tabs that wrapped unevenly. Krish: "It doesn't feel alive enough or make it clear in a small amount of space what I can offer at a glance and it sprawls over two lines on mobile." And 9 November 2026: on a tall phone the spare height sat in one hole between the buttons and the logos (127692e).
- **Check.** Blocks the merge: `npm run hero:check` opens the brain, measures the cut and his face inside it, and checks the wordmark, the six offers and the rest at 24 sizes from 320 to 3840 pixels wide, phones on their side and tablets included. At each one the headline, his whole face and the button must be on the first screen. And `npm run mobile:check` for where the button, the offers and the logos sit.
- **Judge.** Krish, on his own phone. He has ruled on this screen many times since 9 November.
- **Last result.** 31 December 2026: rebuilt, all 24 sizes pass. The whole block is clear of the dock on every upright phone measured from 553 pixels of screen up, with his whole face in the photograph; on screens under 600 pixels the headline takes two lines to make the room. A phone held sideways with its browser bars showing (300 pixels) has the button and the first row clear, and the second row under the dock. The logos start just under the first screen on most phones. Not looked at in Safari on a real iPhone, and no visitor has been asked what it says.
- **Raise it.** "Speaking" took a place in the block on 31 December 2026: until then nothing on this screen said that he speaks. Count how many visitors press it before changing the order.
- **Stop when.** Now, until bookings are counted. Six commits changed the hero or portrait between 20 November and 10 December, and none can be tied to a booking. Krish overrode this twice, with the whole new look on 25 December 2026 and the block of offers on 31 December; bookings before and after that day cannot be compared cleanly.

### The homepage on a phone

Every section, on the phone layout. `CLAUDE.md` explains why there are two layouts and what breaks them.

- **Bar.** Laid out between 320 and 460 pixels wide at any browser setting, no sideways scroll, every button at least 40 pixels tall, no section over 950 pixels, five slots in the dock, and in every swiped row the pictures, titles and buttons level with each other.
- **Good.** Android with "Request desktop site" on now lays out at 400 pixels and fills the screen (25b5efb).
- **Bad.** 12 August 2026: every check was green while phones showed the desktop page at 40% of its size. Three rounds of phone fixes looked as if nothing had shipped (c5e1be0, e9737db, 25b5efb).
- **Check.** Blocks the merge: `npm run mobile:check` on four phone settings, after `npm run mobile:check:self-test` has broken the page twenty-three ways and seen each one noticed. All four run in Chromium. Safari on a real iPhone is not covered.
- **Judge.** Someone looking at a real phone. The defects of 12 August were all visible and none was measured.
- **Last result.** 31 December 2026, with the holo cards: 101 passed, 0 failed, and all 23 planted faults caught. The tallest section is the three ways in, at 936 of 950 pixels on an iPhone SE, so it has no room for another line. Rows are swiped sideways by decision (Krish, 31 December 2026: "Keep swiping, fix alignment").
- **Raise it.** Look at it in Safari on a real iPhone and write down what differs, the moving cards above all: how they blend and what they cost the battery is unmeasured there.
- **Stop when.** The check passes and a person has looked. Do not polish a section that passes both.

### Three ways in

`#build`: speaking and immersion, the Mindmake practice, the channel.

- **Bar.** Three cards of one build: a moving picture, one title, one line, one button, one quiet link, each level with its neighbours, and nothing cut short.
- **Good.** Krish's titles of 9 November 2026, such as "Educate and inspire your team on what's next." (`src/content/home.ts`).
- **Bad.** Krish rejected the first version for three or four blocks of text on a card and headers that sat differently on each (`src/content/home.ts`, 9 November 2026).
- **Check.** Blocks the merge: `npm run mobile:check` finds clipped text here on phones and on a laptop, and `npm run hero:check` sees both wordmarks drawn and the sentence about the leaders he works best with read whole. `npm test` also runs `src/content/__tests__/speaking-card.test.ts`, but the line of venues it reads is no longer shown: a link to the speaker page replaced it on 20 November.
- **Judge.** Krish.
- **Last result.** 31 December 2026: checks pass. Mindmake shows its machinery film and the channel its rising ink again; Krish had called both cards "outdated and visually stunted". How many people press each way in is not known here; the presses on the booking button are counted in Control Center.
- **Raise it.** Ask Krish for a larger original of the photograph on the white chair: it is a 700 pixel copy and looks soft on a sharp screen. Do not add the line of venues without taking another out, because the section is 936 of 950 pixels on an iPhone SE.
- **Stop when.** A card says one thing and its button does it.

### Receipts and figures

`#proof-points`, and every number on the site.

- **Bar.** Every figure is in [FACTS.md](../project-documentation/FACTS.md) with its source, and reads the same everywhere it appears. The bars beside a figure are a picture of that figure and nothing more: one bar for each unit in it, no axis, no label.
- **Good.** The Nine revenue growth, which FACTS.md marks as first-party only, so nobody calls it independently confirmed.
- **Bad.** Until 11 August 2026 the sessions said "20 years of business building" beside a spine that said sixteen (9721c6d).
- **Check.** Blocks the merge: `npm test` runs `src/content/__tests__/positioning.test.ts`, which compares the headline figures across the cards, the role history and `public/llms.txt`, and fails when a generated file is out of date, so the structured data follows. It also fails on a dollar figure that is not in FACTS.md, a price beside the ask, a venture count, a retired name or a client's name. It does not know whether a figure is true.
- **Judge.** The source named beside the figure in FACTS.md. Krish settles a conflict.
- **Last result.** 25 December 2026: passes. FACTS.md lists no open conflict. `src/content/__tests__/one-slash-look.test.ts` holds every bar count to the number written in its figure.
- **Raise it.** Find one outside source for the Nine figure, for example a trade article, and put it in FACTS.md. Next, ask Krish about the heading "Success across UK, AU and USA.", which sits beside a house rule that the site makes no geographic claim.
- **Stop when.** Every figure on the page has a source. Four receipts are enough.

### In public

`#selected-work`: the talks, podcasts and articles, as a wall of picture cards with one large.

- **Bar.** Every entry is Krish, is proven by a record in the [content index](<../public/files/content index/krish-raja-content-index.md>), links to one of that record's own sources, and runs newest first (Krish, 11 November 2026).
- **Good.** The Adobe Symposium talk at the Sydney Opera House, backed by a trade interview and Adobe's own release in the index.
- **Bad.** A threat-modelling podcast ran here because the guest shares his name. Krish said on 19 August 2026 that it is not him (8f3b247).
- **Check.** Blocks the merge: `npm test` refuses an entry with no record in the index, a record that is not marked approved, or a link that is not among its sources, and `npm run mobile:check` fails on a link with no address. Run by hand: `npm run links:check` asks every outside page whether it still opens.
- **Judge.** Krish, for whether it is him. A matching name proves nothing.
- **Last result.** 31 December 2026: the wall of pictures is back, 15 of the 21 entries with their designed thumbnail and the rest with their capture. Nine on a laptop before the button that opens the other twelve; all 21 in one swiped row on a phone. The links were last asked on 21 December 2026, when every one opened except two sites that refuse automated checks (`NOW.md`).
- **Raise it.** Run `npm run links:check` once a month and read the failures by hand. Then get the missing dates from Krish: months for three 2026 entries and a year for the Captify article.
- **Stop when.** Every entry is dated and opens. Add a new one only when it is stronger than the last on the wall.

### Sessions and attendee logos

`#lightning-lessons`: five sessions on Maven. `#attendees`, the band under it: 28 employer logos as a still wall.

- **Bar.** The next session is listed before it happens. The logos claim attendance and nothing more.
- **Good.** "Attendees from household name businesses learn with me", which is exactly what the record supports.
- **Bad.** The session of 3 December 2026 was never listed. Its link and title were not pasted, so the slot stayed empty (`NOW.md`).
- **Check.** Blocks the merge: `npm test` refuses "clients", "customers" or "trusted by" beside the logos, finds a missing or repeated logo, and hides a session once it starts. None yet: a warning when the slot is empty or its date has passed. It should be a line in Krish's list, because an empty slot is not a fault in the code.
- **Judge.** Krish, for whether the logos should stay: FACTS.md says some of those companies restrict the use of their marks.
- **Last result.** 31 December 2026: the five sessions show their covers from Maven again, less the strip along the foot, which still carries the retired brand name and "100+ enterprise students". The next-session slot is empty and its date is 28 days past.
- **Raise it.** Fill `lessons.upcoming` in `src/content/lessons.ts` with the next session, two weeks ahead. If there is none, clear the old date. Then have Krish replace the strip on the five covers on Maven itself.
- **Stop when.** The next session shows, or there is honestly none to show.

### The thinking

`#the-thinking`: four cards, one a talk, with its slides turning over and one line from it, and a reader that holds all 30 slides.

- **Bar.** Each line on the page is a slide's own sentence, word for word. A slide is his own analysis, can be read at full size, and links to the session it came from where there is one.
- **Good.** `ab-17` in `src/content/deck.ts`: "you're not adding a tool to your company, you're hiring a second species of worker".
- **Bad.** The slide that opens with "Operator, not advisor", a retired description of him, is left out (`src/content/deck.ts`).
- **Check.** Blocks the merge: `npm test` finds a slide with a missing image or no talk, and `src/content/__tests__/one-slash-look.test.ts` refuses a line that names no slide or a talk quoted twice. `npm run mobile:check` checks that `/thinking` lands on it. None reads the words inside a slide image, so a line is compared with its slide by eye.
- **Judge.** A person who opens each slide on a phone and can say its point.
- **Last result.** 31 December 2026: checks pass, and a press opens the slide that was showing. The four lines were read against slides ab-17, aoc-25, vc-26 and ae-10 on 25 December. Which slides people open is not measured.
- **Raise it.** Ask Krish whether these are the four lines he would choose. Then cut any slide in the reader that a person cannot explain.
- **Stop when.** The four lines are his choice. More lines do not help.

### The AI system

`#the-system`: the twelve engines Krish runs his work on, in four jobs.

- **Bar.** Someone who has never heard of them can say what each engine is for after one read, and why it matters beyond the task. A name and one line of about ten words, with no term that needs the engine explained first; no status, money, client or private detail; no count that is not in [FACTS.md](../project-documentation/FACTS.md).
- **Good.** "Pushes my thinking past what everyone else's AI would say." (`src/content/fleet.ts`).
- **Bad.** "Checks my websites and apps on phones and desktops." It names a task and no reason to care; Krish called that set "very small minded and not very visionary or big picture". Earlier the same day, of the page before the section existed: it "completely underplays and undersells" what he does. The page then gave the system one receipt and a line inside the brain.
- **Check.** Blocks the merge: `npm test` reads the words for spelling, banned terms and a venture count, and `npm run mobile:check` holds the four cards level. None of them knows whether an engine still does what its line says: that is read from its entry in the harness registry of what each repository does.
- **Judge.** Krish, for the words. An organiser, for whether it makes him more bookable; none has been asked.
- **Last result.** 31 December 2026: Krish approved the words, after four rounds. He has not yet approved the measured figures.
- **Raise it.** Put the figures he approves into FACTS.md and one line of them on the page.
- **Stop when.** The figures are settled. Twelve engines is the most this section can hold.

### Live channel

`#live`: four recent pieces from Make Your Mind Up, each a card in its series' colour with its video still.

- **Bar.** The newest piece appears within about half an hour, in its own series' colour and with its picture. If the feed fails, the page still shows four pieces.
- **Good.** `api/live.js` falls back to the article's own picture when it finds no video.
- **Bad.** 11 November 2026: the video feed answered 404 and no piece had a picture (19f5448).
- **Check.** Blocks the merge: `npm test` runs `src/lib/__tests__/live-feed.test.ts` on invented feeds. With the video feed down, four pieces must still have a picture; with the main feed down, the function must say so. It cannot notice the real feeds changing their format.
- **Judge.** Nobody is needed: the right answer is on the channel itself.
- **Last result.** The test passes, 24 December 2026. The live section was not opened that day, because the session called no live service. The fallback list in `src/content/home.ts` stops at 6 November 2026.
- **Raise it.** Refresh the fallback list, so a visitor who sees it is not reading November.
- **Stop when.** The section shows this week's piece with a picture. It sends people away from booking, so do not make it bigger.

### Executive profile

`/executive-profile`, for a leadership or advisory brief. Reached from the footer and the receipts.

- **Bar.** Each role has a figure and, where one exists, an outside source. The form says what a brief needs.
- **Good.** The Captify role links to Captify's own announcement (`src/content/discovery.ts`).
- **Bad.** An enquiry from this page reaches the inbox and never becomes an item on Krish's list, because Control Center looks only for "Speaking enquiry:" (`NOW.md`, 21 December 2026).
- **Check.** Blocks the merge: `npm run ask:check` sends its form from a Pixel 7, `npm run profiles:check` checks its address, and `npm test` checks its dollar figures against FACTS.md.
- **Judge.** An executive recruiter who does not know him. None has been asked.
- **Last result.** Form and layout pass on one phone, 25 December 2026, in the new look. Persuasion: never measured.
- **Raise it.** Have Control Center list these enquiries too. That change belongs in the Control Center repository.
- **Stop when.** An enquiry from here reaches Krish's list. It does not move the North Star, so do nothing more.

### What machines read

The share card, the structured data, the Markdown copies, `public/llms.txt` and `public/proof.json` ([proof-feed.md](proof-feed.md)).

- **Bar.** The same words as the page, in the same order (Krish, 15 December 2026). The share card can be read at the 550 pixels LinkedIn gives it.
- **Good.** The hidden copy of the homepage is made from the page itself by `scripts/markdown-mirror.ts` (31f0cf7).
- **Bad.** 13 November 2026: nothing on the share card could be read in LinkedIn's preview (713272d).
- **Check.** Blocks the merge: `npm test` runs `src/content/__tests__/markdown-mirror.test.ts` and `src/content/__tests__/proof-feed.test.ts`, which compare each copy with its page and fail when a generated file is out of date. Nothing checks that the share card is readable.
- **Judge.** The copies need none. For the card, a person looking at it at 550 pixels.
- **Last result.** 24 December 2026: every copy matches. 25 December 2026: the share card was redrawn in the One Slash look (sky ground, the name in Piazzolla, the bitmoji on an ink panel behind the cut) and its three lines read at 550 pixels, looked at by the session that drew it. Whether the search engines have read the sitemap is waiting on Krish (`NOW.md`).
- **Raise it.** Submit the sitemap in the two search consoles, which only Krish can do. Then see whether anything reads `public/proof.json`; nothing did on 29 November.
- **Stop when.** The copies match and the sitemap is read. Add no new format until something uses the ones here.

## The loop

1. Say which part, and which of its lines you mean to move. If it cannot bring an organiser closer to asking, put the "Next" line in `NOW.md` to Krish first.
2. Take the reading before you change anything: `npm run build`, then the part's own check. Note the number.
3. Change one thing. Words live only in `src/content/`; `README.md` says which file. A number must be in FACTS.md first.
4. `npm run generate`, then `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`.
5. `npm run hero:check`, `npm run mobile:check` and `npm run ask:check`. Allow about three minutes.
6. Look at it on a phone, and at 980 pixels wide with touch turned on. A passing check is not a look.
7. Compare with step 2. If it is no better, take it out. If two tries at the same line change nothing, stop and pick another part.
8. If something got through, write the check that would have stopped it, break the page on purpose to see it fail, then add the row below.
9. Write **Last result** here and a closeout note in `now-notes/`.

## Focus on

- The true count of bookings. No change here can be judged without it (874e399, and the "Next" line in `NOW.md`).
- The 60-second test of the speaker page. It has carried the speaking form alone since 10 December (bfc1ac6).
- The way from the homepage to the speaker page: one link in the second section and one in the footer, and nothing on the first screen.
- The next live session in its slot before the day. The last one was missed (`src/content/lessons.ts`).

## Avoid

- Trusting height checks or a 390-pixel view for phone work. Three rounds shipped and looked unchanged (c5e1be0, e9737db, 25b5efb).
- Filling a gap in the layout with words Krish never wrote. All eight labels above the phone headings had been invented (e9737db).
- More work on the hero while bookings are not counted (six commits from eba0f6e to bfc1ac6).
- Any database address or key in the page (5be34ba).
- Treating a matching name as proof that it is Krish (8f3b247).
- Believing a check that has never been seen to fail. Two here could not: the sideways-scroll check, and the wording checks on three files (24 December, below).

## Misses that became checks

| Date | What got through | What stops it now |
|---|---|---|
| 31 December 2026 | On a phone the live row opened on its oldest piece, because the browser followed a card that moved when the live feed arrived; seen on the live site | `npm run hero:check` holds the feed back, lets it arrive and reads where the row stands |
| 31 December 2026 | Swiped cards did not line up with each other, and the look of 25 December had taken the slides, covers and thumbnails off; Krish saw both on his phone | `npm run mobile:check` reads every line of every card in a row ("cards in a row line up"). Nothing can tell that a page has too few pictures |
| 12 August 2026 | Phones showed the desktop page at 40% of its size | `npm run mobile:check` (25b5efb); blocks the merge since 24 December |
| 19 August 2026 | Another person's podcast on the wall | `npm test`: only records the index approves |
| 11 November 2026 | The channel's pieces lost their pictures when the video feed failed (19f5448) | `src/lib/__tests__/live-feed.test.ts`, since 24 December |
| 14 November 2026 | A database address and key in the public page | `npm run build` fails (`scripts/public-script-guard.ts`, 1b55617) |
| 14 November 2026 | The channel described as free, though it has paid tiers | `src/content/__tests__/subscribe-label.test.ts` (60a4a3c) |
| 20 November 2026 | The robot's head cut off in its card | `npm run hero:check` (390fd7e), until the robot left the page on 25 December 2026; the same place now keeps Krish's face inside the cut |
| 25 December 2026 | A receipt figure wider than its panel pushed the phone page sideways, and a first check for it could not fail | `npm run mobile:check`, proved by `npm run mobile:check:self-test` |
| 25 December 2026 | With reduced motion on, the route button showed the last route's title, or none, for a frame after a choice; the check counted visible titles and passed with the wrong one showing | `npm run hero:check` now requires the visible title to be the chosen one |
| 25 December 2026 | Past 2400 pixels wide the hero's tabs wrapped, the panel grew past its limit and the portrait was cropped at the hairline; nothing looked wider than 1440 | `npm run hero:check` at 2560 and 3840 pixels: one row of tabs, three lines of headline, 900 pixels at most |
| 26 December 2026 | At 1280 by 720 the fold cut the logos and one tab sat alone on a second row; the crop took the top of his head on short phones and past 2000 pixels wide | `npm run hero:check`, now at 1280 by 720 too, holds the logos and the top of his head |
| 26 December 2026 | A phone held sideways opened on half a face with no headline, and an upright iPad got the phone's page at twice its size with the dock over the button; no size checked was wider than tall on a finger, and none was a tablet | `npm run hero:check` at five sideways and four tablet sizes: the headline, his face and the button on the first screen, and the right page for the device |
| 26 December 2026 | Two pieces from one series touched in the live section and read as one block | No longer possible: since 31 December 2026 the pieces are cards that stand apart, and `npm run hero:check` holds that. Until then it fed the section four orders of series and wanted an ink rule wherever two of one colour touched |
| 26 December 2026 | The slide reader showed "1 / 30" and no way to turn the slide, and Tab walked out of it on to the page behind | `npm run hero:check` presses both arrows at four sizes and tabs round the reader |
| 19 December 2026 | A lost setting would have stopped the count with no sign of it | The function answers with an error and logs it (2fca4f6) |
| 21 December 2026 | A link to a page that had gone | `npm run links:check`, by hand; an entry with no address fails `npm run mobile:check` (a3d2b7c) |
| 24 December 2026 | The index still approved a second recording of that other person, though commit 8f3b247 said it was marked | The record is marked reject, so `npm test` refuses it |
| 24 December 2026 | The wording checks never read the homepage, hero-route or speaker-page words | `npm test` now reads every file in `src/content/` |
| 24 December 2026 | "No sideways scroll" could not fail on a phone: the browser widens the number it was compared with | `npm run mobile:check:self-test` |
| 24 December 2026 | A dollar figure typed by hand on a profile page was compared with nothing | `npm test` checks each one against FACTS.md |
| 24 December 2026 | Nothing sent the speaking form from button to count | `npm run ask:check` |
| 3 December 2026 | A live session was never listed | no check yet |
| 21 December 2026 | A confirmed booking cannot be recorded with a button | no check yet |

## Open

- **Krish:** which paid talks were confirmed since 14 November. His answer makes the count true.
- **Krish:** whether to run the 60-second test, and with whom. It costs ten organisers a minute each and the favour of asking them.
- **Krish:** whether a route or line on the first screen should lead to the speaker page. It changes the page.
- **Krish:** which measured figures about the AI system go into FACTS.md, and so on to the page.
- **Krish:** larger originals of two photographs, him on the white chair (700 pixels wide here) and the portrait (1024). The new look shows both bigger than their files.
- **Krish:** whether the In public photograph is framed on the right person. It shows the man in the middle of the Cannes Lions panel, as the picture he approved on 25 December 2026 did. If he is one of the other two, the crop moves (`featureId` and its `crop` in `src/content/appearances.ts`, then `npm run media`).
- **Krish:** three places where the page and a written rule disagree. The heading "Success across UK, AU and USA." makes a geographic claim. The hero route marked "Free · 6 questions" names a price. The speaker page opens with a question, "When an AI agent does the work, who makes the call?", which the voice rules in `CLAUDE.md` ban.
- **Control Center:** the button that sets `booked`, and a place on Krish's list for enquiries that are not about speaking.
- **Whoever has an iPhone:** a look at the site in Safari. No check here covers it.
- **Built and not shown:** the portfolio section (`src/content/portfolio.ts`) feeds only the machine-read files and one line in the three ways in, and the enquiry form's general, immersion and copy-address options can no longer be opened from any button.
