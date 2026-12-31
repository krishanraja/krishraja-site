/**
 * The whole homepage on a phone. `npm run mobile:check` after `npm run build`.
 *
 * These exist because of what the static checks missed on 12 August 2026. The
 * build was green, the unit suite was green, and the phone was still serving
 * the desktop tree at 40% scale, a marquee animating four logos that already
 * fit on screen, and a two-row dock hiding five of its nine destinations. None
 * of that is expressible as an assertion about the content layer, and all of it
 * is obvious to anything that opens the page at phone size and looks.
 *
 * So: drive a real browser at real device sizes and assert on what rendered.
 *
 *   node scripts/mobile-check.mjs              the build in dist/, with nothing outside it reached
 *   node scripts/mobile-check.mjs <url>        a page that is already being served
 *   node scripts/mobile-check.mjs --self-test  breaks the page on purpose; each check must notice
 *
 * The browser is Chromium on every profile, so nothing here speaks for Safari.
 */
import { launch, phones, serveBuild } from './built-site.mjs';

const args = process.argv.slice(2);
const SELF_TEST = args.includes('--self-test');
const given = args.find((a) => !a.startsWith('--'));
const site = given ? null : await serveBuild();
const URL = given ?? `${site.origin}/`;
// site.links.booking in src/content/site.ts. This script runs under plain Node,
// which cannot import the TypeScript content layer.
const BOOKING = 'https://mindmake.co/?from=mm&src=krishraja-home';

let failures = [];
const passes = [];
const warnings = [];
const check = (ok, label, detail = '') => {
  (ok ? passes : failures).push(detail ? `${label} (${detail})` : label);
};

/**
 * Nothing in the portfolio may be clipped, on either tree.
 *
 * The Also Building cards used `truncate` and `line-clamp-1`, so a real
 * sentence became "Conversations with operators on how AI is..." for every
 * reader. The clamps are gone; this is what stops them coming back, and it
 * catches the other direction too, a name overflowing a box that got narrower.
 *
 * Both trees, deliberately. The first version of this ran only on the phone
 * profiles, which never render LivePortfolio, so it passed while the desktop
 * card was still truncating: a guard that cannot fail is not a guard.
 *
 * The portfolio came off the homepage on 9 Nov 2026 (Krish). The same guard now
 * watches the three ways in, section#build, which is where clipped text would
 * hurt most: each carries one line and one button, and neither may be cut.
 *
 * Since 25 Dec 2026 it also watches the three other places the One Slash look
 * sets words in a box that does not grow sideways: the live tiles (their titles
 * come from a feed nobody here controls), the receipts (a figure never wraps, so
 * a narrow panel could cut it) and the dock (five labels in one row of a 320px
 * screen). A box one pixel square is hidden on purpose, for a screen reader, and
 * is not a cut.
 */
const clippedText = (page) =>
  page.evaluate(() => {
    const bad = [];
    if (!document.querySelector('section#build')) return ['no build section'];
    const places = ['section#build', 'section#live', 'section#proof-points', '[role="navigation"][aria-label]'];
    for (const el of document.querySelectorAll(places.map((place) => `${place} :is(h3, h4, p, span, .h-fig)`).join(', '))) {
      if (el.children.length > 0 && !el.matches('.h-fig')) continue;
      if (el.clientWidth <= 1 && el.clientHeight <= 1) continue;
      const text = (el.textContent ?? '').trim();
      if (!text) continue;
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        bad.push(`${el.tagName.toLowerCase()} "${text.slice(0, 30)}"`);
      }
    }
    return bad;
  });

/**
 * Cards that share a row share their lines: picture level with picture, title with title,
 * button with button. Krish, 31 Dec 2026: "carousel cards don't horizontally align in terms
 * of the elements inside them". Every row of cards takes its tracks from the row by subgrid
 * (`.hc-row` in holo.css, `.h-rc-row` in home.css), and this is what fails when one stops.
 *
 * `offsetTop` rather than a rect: it is where the layout put the line, before the card's
 * drift tilts it. The large first card in In public and the invitation are built differently
 * on purpose and sit in no comparison.
 */
const unlevelCards = (page) =>
  page.evaluate(() => {
    const bad = [];
    let compared = 0;
    for (const row of document.querySelectorAll('.hc-row, .h-rc-row')) {
      const places = [...row.children].filter((el) => !el.matches('.big, .invite'));
      const rows = new Map();
      for (const place of places) {
        const card = place.querySelector('.hc-in') ?? place;
        const base = card.matches('.hc-in') ? 0 : place.offsetTop;
        // A receipt's figure sits on the foot of its line, so a smaller one starts lower: read from its bars on.
        const lines = [...card.children].slice(card.matches('.hc-in') ? 0 : 1).map((el) => el.offsetTop - base);
        const at = place.offsetTop;
        if (!rows.has(at)) rows.set(at, { lines, height: place.offsetHeight });
        else {
          compared += 1;
          const first = rows.get(at);
          const off = first.lines.findIndex((top, i) => Math.abs(top - (lines[i] ?? -999)) > 1);
          if (off >= 0 || lines.length !== first.lines.length || Math.abs(first.height - place.offsetHeight) > 1) {
            bad.push(`${row.closest('section[id]')?.id}: "${(card.querySelector('h3, .t')?.textContent ?? '').trim().slice(0, 24)}" line ${off + 1}`);
          }
        }
      }
    }
    return { bad, compared };
  });

/** Anyone who asks their device for less motion gets still cards: no drift, no foil, no film. */
const movingCards = (page) =>
  page.evaluate(() => ({
    cards: document.querySelectorAll('.hc').length,
    moving: document.getAnimations().filter((a) => a.effect?.target?.closest?.('.hc') && a.effect.getComputedTiming().duration > 1).length
      + [...document.querySelectorAll('.hc video')].filter((v) => !v.paused).length,
  }));

const browser = await launch();
const LAPTOP = { viewport: { width: 1440, height: 900 } };

/** A page on one device. Checking the build, it reaches nothing outside dist/, so no feed can turn it red. */
async function open(profile, path = '') {
  const ctx = await browser.newContext(profile);
  if (site) {
    await ctx.route('**/*', (route) => {
      const { origin, pathname } = new globalThis.URL(route.request().url());
      if (origin !== site.origin) return route.fulfill({ status: 204 });
      return pathname.startsWith('/api/') ? route.fulfill({ status: 404 }) : route.continue();
    });
  }
  const page = await ctx.newPage();
  await page.goto(new globalThis.URL(path, URL).href, { waitUntil: 'networkidle' });
  return page;
}

/** Every rule for the phone homepage, on a page that is already open. */
async function inspect(name, page) {
  const onMobileTree = await page.evaluate(() => document.body.dataset.mobileSnap === 'true');
  check(onMobileTree, `${name}: renders the mobile tree`);

  // clientWidth, never innerWidth: a phone browser widens innerWidth to fit whatever
  // overflows, so the two always matched and this could not fail until 24 Dec 2026.
  const overflows = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth > clientWidth + 1;
  });
  check(!overflows, `${name}: no horizontal overflow`);

  /**
   * The check that was missing, and the reason three rounds of mobile fixes
   * looked like nothing had changed.
   *
   * Rendering the mobile tree is half the job. The other half is rendering it
   * at phone scale. Chrome's desktop-site mode lays out at ~980px and shrinks
   * the result to fit the screen, so a correct mobile layout still arrived at
   * 42% size with 6px body text. Nothing measured that, because every
   * measurement was taken inside the 980px document where all of it looked
   * right.
   *
   * `offsetWidth` is the layout width and reflects the root zoom; the bounding
   * rect does not. The gap between the two is the correction.
   */
  const scale = await page.evaluate(() => ({
    layout: document.body.offsetWidth,
    painted: Math.round(document.body.getBoundingClientRect().width),
    bodyText: Math.round(
      // The hero drops its paragraph on a short phone, so measure the first body paragraph on the page.
      parseFloat(getComputedStyle(document.querySelector('#hero p') ?? document.querySelector('main p')).fontSize),
    ),
  }));
  check(
    scale.layout >= 320 && scale.layout <= 460,
    `${name}: the document lays out at phone width`,
    `${scale.layout}px`,
  );
  check(
    scale.painted >= scale.layout,
    `${name}: painted at least as wide as it is laid out`,
    `${scale.layout} -> ${scale.painted}`,
  );

  // Breakpoints measure the viewport, which zoom does not change, so a phone in
  // desktop-site mode still fires `md:`. Nothing in the mobile tree may depend
  // on that: shared components take their layout from a prop instead.
  const desktopVariants = await page.evaluate(() => {
    const bad = [];
    const roots = document.querySelectorAll('main#main, header[role="banner"], [role="navigation"]');
    for (const el of [...roots].flatMap((r) => [r, ...r.querySelectorAll('[class]')])) {
      const cls = typeof el.className === 'string' ? el.className : '';
      const hit = cls.match(/\b(sm|md|lg|xl):[A-Za-z0-9_./[\]-]+/g);
      if (hit) bad.push(`${el.tagName.toLowerCase()} ${hit.slice(0, 2).join(' ')}`);
    }
    return bad;
  });
  check(
    desktopVariants.length === 0,
    `${name}: nothing in the mobile tree keys off a breakpoint`,
    desktopVariants.slice(0, 3).join('; '),
  );

  // An entry with no page to open must be a plain card, never a link that does nothing.
  const deadLinks = await page.evaluate(() =>
    [...document.querySelectorAll('a:not([href])')].map((el) => (el.textContent ?? '').trim().slice(0, 40)));
  check(deadLinks.length === 0, `${name}: every link has an address`, deadLinks.slice(0, 3).join('; '));

  // A tap target under 40px is a miss on a phone.
  const small = await page.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll('a, button')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (el.offsetHeight < 40 && (el.textContent ?? '').trim().length > 0) {
        bad.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 28)}" ${el.offsetHeight}px`);
      }
    }
    return bad;
  });
  check(small.length === 0, `${name}: every tap target clears 40px`, small.slice(0, 4).join('; '));

  /**
   * The hero ends where the screen ends, with the logos seated on it.
   *
   * A phone shows the hero and nothing else before the first swipe, so the
   * trust strip is the last thing in that frame. It used to stop wherever the
   * content stopped and leave a band of dead background between the logos and
   * the dock, which reads as the page having ended rather than continued.
   *
   * Positions, unlike sizes, cannot be had from `offsetHeight`: the dock is
   * fixed, so its offset parent is not the hero's. Rects are painted pixels,
   * so both sides are divided by the zoom to land back in layout pixels, the
   * unit a thumb experiences.
   *
   * Not asserted the other way on a short screen. An iPhone SE lays out at
   * 320px and the hero's own content is taller than 505px there whatever the
   * spacing, so the strip is legitimately below the fold and the honest report
   * is the measured overhang, not a failure.
   */
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  const seat = await page.evaluate(() => {
    const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const strip = document.querySelector('#hero [data-trust-strip]');
    const dock = document.querySelector('[role="navigation"][aria-label]');
    if (!strip || !dock) return null;
    return {
      screen: Math.round(window.innerHeight / zoom),
      // Positive: the logos sit this far above the dock. Negative: this much of
      // the hero is below the fold.
      gap: Math.round((dock.getBoundingClientRect().top - strip.getBoundingClientRect().bottom) / zoom),
    };
  });
  check(seat !== null, `${name}: the hero trust strip and the dock are both present`);
  if (seat) {
    check(
      seat.gap <= 40,
      `${name}: the trust logos are seated at the foot of the first screen`,
      `${seat.gap}px of slack under them`,
    );
    if (seat.gap < 0) {
      warnings.push(
        `${name}: the hero runs ${-seat.gap}px past a ${seat.screen}px screen, so the logos are below the fold`,
      );
    }
  }

  /**
   * The subscribe button and the six offers are on the first screen, clear of the dock.
   *
   * The button is the one thing the first screen asks a visitor to press and the
   * offers are how they see what he does. In the look approved on 25 Dec 2026
   * the photograph comes first, and on a short screen (an iPhone with Safari's
   * bars showing is 664px tall) it pushed the second row (tabs, until 31 Dec 2026) under the dock,
   * and on a 568px screen the button itself. Nothing measured that: the seat
   * rule above only looks at the logos. So the photograph now gives up height
   * until the offers are clear (coverHeight in src/components/home/sections.tsx),
   * and this holds it there.
   *
   * Under 550px of screen both rows cannot fit whatever the spacing: the
   * photograph is already at the least that keeps his face in frame. There the
   * button must still be whole, and the overhang of the offers is reported.
   */
  const routes = await page.evaluate(() => {
    const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const dock = document.querySelector('[role="navigation"][aria-label]');
    const button = document.querySelector('#hero .mr-mainlink');
    const offers = [...document.querySelectorAll('#hero .mr-tile')];
    if (!dock || !button || offers.length === 0) return null;
    const fold = dock.getBoundingClientRect().top;
    const under = (el) => Math.round((el.getBoundingClientRect().bottom - fold) / zoom);
    return { screen: Math.round(window.innerHeight / zoom), button: under(button), offers: Math.max(...offers.map(under)) };
  });
  check(routes !== null, `${name}: the hero's button and offers are present`);
  if (routes) {
    check(
      routes.button <= 0,
      `${name}: the subscribe button is whole above the dock on the first screen`,
      routes.button > 0 ? `${routes.button}px of it under the dock` : `${-routes.button}px clear`,
    );
    if (routes.screen >= 550) {
      check(
        routes.offers <= 0,
        `${name}: both rows of offers are above the dock on the first screen`,
        routes.offers > 0 ? `${routes.offers}px under the dock` : `${-routes.offers}px clear`,
      );
    } else if (routes.offers > 0) {
      warnings.push(`${name}: the offers end ${routes.offers}px under the dock on a ${routes.screen}px screen`);
    }
  }

  // A fixed pixel budget, not a multiple of the viewport, because the content
  // is the same on an SE and a Pixel and only the wrapping differs. 950px is
  // roughly a screen and a bit on any phone: enough for a heading, an intro
  // and a list, and short of the multi-screen slog this is here to prevent.
  const heights = await page.evaluate(() => {
    const BUDGET = 950;
    const all = [...document.querySelectorAll('section[id]')].map((s) => ({
      id: s.id,
      h: s.offsetHeight,
    }));
    return {
      over: all.filter((s) => s.h > BUDGET).map((s) => `${s.id} ${s.h}px of ${BUDGET}`),
      near: all.filter((s) => s.h <= BUDGET && s.h > BUDGET * 0.95).map((s) => `${s.id} ${s.h}px`),
    };
  });
  check(
    heights.over.length === 0,
    `${name}: no section outruns its height budget`,
    heights.over.join('; '),
  );
  // Not a failure, a heads-up. The portfolio came within 10px of the budget on
  // an SE the moment a section intro grew by a sentence, and the run before
  // that gave no sign it was close. A guard that only speaks at the moment of
  // breach makes every breach a surprise.
  for (const n of heights.near) warnings.push(`${name}: ${n} is within 5% of the 950px budget`);

  const clipped = await clippedText(page);
  check(
    clipped.length === 0,
    `${name}: no clipped text in the three ways in, the live tiles, the receipts or the dock`,
    clipped.slice(0, 3).join('; '),
  );

  const level = await unlevelCards(page);
  check(
    level.compared > 0 && level.bad.length === 0,
    `${name}: cards in a row line up`,
    level.bad.slice(0, 3).join('; ') || `${level.compared} compared`,
  );

  // The dock is orientation, not a page. One row, nothing scrolling sideways.
  const dock = await page.evaluate(() => {
    const el = document.querySelector('[role="navigation"][aria-label]');
    if (!el) return null;
    return {
      height: el.offsetHeight,
      scrolls: [...el.querySelectorAll('*')].some((n) => n.scrollWidth > n.clientWidth + 1),
      items: el.querySelectorAll('a, button').length,
    };
  });
  check(dock !== null, `${name}: the dock is present`);
  if (dock) {
    check(dock.height <= 110, `${name}: the dock stays under 110px`, `${dock.height}px`);
    check(!dock.scrolls, `${name}: nothing in the dock scrolls sideways`);
    check(dock.items <= 5, `${name}: the dock holds five slots or fewer`, `${dock.items}`);
  }

  // Every horizontal rail must actually be swipeable and land somewhere.
  const rails = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('.mobile-snap-track')) {
      out.push({
        overflowing: el.scrollWidth > el.clientWidth + 1,
        id: el.closest('section[id]')?.id ?? '?',
      });
    }
    return out;
  });
  check(rails.length > 0, `${name}: horizontal rails exist`);
  check(
    rails.every((r) => r.overflowing),
    `${name}: every rail has something to swipe to`,
    rails.filter((r) => !r.overflowing).map((r) => r.id).join('; '),
  );

  // The dock's contact slot is the site's one ask. Since 10 Dec 2026 (Krish) it
  // goes to the booking address on mindmake.co, site.links.booking, instead of
  // opening the enquiry form, so it must be that link and open in a new tab.
  const contactSlot = page.locator('[role="navigation"][aria-label] a').last();
  const slot = {
    label: (await contactSlot.innerText()).trim(),
    href: await contactSlot.getAttribute('href'),
    target: await contactSlot.getAttribute('target'),
  };
  check(
    slot.label === 'Get in touch' && slot.href === BOOKING && slot.target === '_blank',
    `${name}: the dock's Get in touch goes to the booking address`,
    `${slot.label} -> ${slot.href}`,
  );

  // Nothing invented. The eyebrow labels are gone from every section header.
  const invented = await page.evaluate(() => {
    const banned = [
      'The operating stack',
      '60-minute Maven sessions',
      'Taken by more than 4,000 people',
    ];
    const text = document.body.innerText;
    return banned.filter((b) => text.includes(b));
  });
  check(invented.length === 0, `${name}: no invented mobile-only copy`, invented.join('; '));
}

/** A touchscreen laptop keeps the desktop tree: coarse pointer, but not primary. */
async function inspectLaptop() {
  const page = await open(LAPTOP);
  await page.waitForTimeout(600);
  check(
    await page.evaluate(() => document.body.dataset.mobileSnap !== 'true'),
    'Desktop 1440: keeps the desktop tree',
  );
  await page.evaluate(() => document.querySelector('section#build')?.scrollIntoView());
  await page.waitForTimeout(400);
  const clipped = await clippedText(page);
  check(clipped.length === 0, 'Desktop 1440: no clipped text in the three ways in, the live tiles or the receipts', clipped.slice(0, 3).join('; '));
  const level = await unlevelCards(page);
  check(level.compared > 0 && level.bad.length === 0, 'Desktop 1440: cards in a row line up', level.bad.slice(0, 3).join('; ') || `${level.compared} compared`);
  await page.context().close();
}

/**
 * Short section addresses land on their section, on both trees.
 *
 * krishraja.com/thinking is the link an organiser gets sent. The browser's own
 * hash jump cannot do this on a single page app (it fires before React renders
 * the target), so use-land-on-section does it, and this is what proves it ran
 * at real phone scale. Measured in layout pixels: the rect divided by the zoom.
 */
async function inspectLanding(name, profile, path = 'thinking') {
  const page = await open(profile, path);
  await page.waitForTimeout(2300);
  const top = await page.evaluate(() => {
    const el = document.getElementById('the-thinking');
    if (!el) return null;
    const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    return Math.round(el.getBoundingClientRect().top / zoom);
  });
  check(top !== null && top >= 0 && top <= 140, `${name}: /thinking lands on the slides`, `top ${top}px`);
  await page.context().close();
}

/** The cards move for everyone else and stand still for this visitor. */
async function inspectStill(name, profile, plant) {
  const page = await open({ ...profile, reducedMotion: 'reduce' });
  await page.waitForTimeout(700);
  await page.locator('section#build').scrollIntoViewIfNeeded();
  if (plant) await page.evaluate(plant);
  await page.waitForTimeout(500);
  const { cards, moving } = await movingCards(page);
  check(cards > 0 && moving === 0, `${name}: the cards stand still when less motion is asked for`, `${moving} moving of ${cards} cards`);
  await page.context().close();
}

/**
 * Ways to break the page, and the check that must notice each one. The first run,
 * on 24 Dec 2026, found that the overflow check above could not fail.
 */
const FAULTS = [
  ['the desktop tree on a phone', 'renders the mobile tree', () => { delete document.body.dataset.mobileSnap; }],
  ['a block wider than the screen', 'no horizontal overflow', () => {
    document.querySelector('main').insertAdjacentHTML('beforeend', '<div style="width:900px;height:4px"></div>');
  }],
  ['a breakpoint class in the mobile tree', 'keys off a breakpoint', () => document.querySelector('main section').classList.add('md:flex')],
  ['a link with no address', 'every link has an address', () => document.querySelector('main a[href]').removeAttribute('href')],
  ['a 30px button', 'every tap target clears 40px', () => {
    document.querySelector('main').insertAdjacentHTML('beforeend', '<button style="height:30px;min-height:0">Ask</button>');
  }],
  ['logos floating above the dock', 'seated at the foot', () => {
    document.querySelector('#hero [data-trust-strip]').style.transform = 'translateY(-120px)';
  }],
  ['the offers pushed under the dock', 'rows of offers are above the dock', () => {
    document.querySelector('#hero .mr-tiles').style.transform = 'translateY(70px)';
  }],
  ['the subscribe button pushed under the dock', 'subscribe button is whole above the dock', () => {
    document.querySelector('#hero .mr-mainlink').style.transform = 'translateY(140px)';
  }],
  ['a section of 1,000px', 'height budget', () => { document.querySelector('section#build').style.minHeight = '1000px'; }],
  ['a heading cut short', 'no clipped text', () => {
    Object.assign(document.querySelector('section#build h3').style, { height: '8px', overflow: 'hidden', display: 'block' });
  }],
  ['a live tile title cut short', 'no clipped text', () => {
    Object.assign(document.querySelector('section#live .h-ep h3').style, { height: '8px', overflow: 'hidden' });
  }],
  ['a receipt figure wider than its panel', 'no clipped text', () => {
    document.querySelector('section#proof-points .h-fig').style.fontSize = '120px';
  }],
  ['a dock label cut short', 'no clipped text', () => {
    Object.assign(document.querySelector('[role="navigation"][aria-label] a span').style, { width: '12px', overflow: 'hidden' });
  }],
  ['a way in whose title pushes its button out of line', 'cards in a row line up', () => {
    document.querySelector('section#build .h-opt .line').style.marginTop = '34px';
  }],
  ['a receipt with bars taller than its neighbours allow', 'cards in a row line up', () => {
    const rc = document.querySelector('section#proof-points .h-rc');
    Object.assign(rc.style, { gridTemplateRows: 'repeat(4, auto)' });
  }],
  ['a dock two rows deep', 'the dock stays under 110px', () => { document.querySelector('[role="navigation"][aria-label]').style.height = '130px'; }],
  ['a sixth slot in the dock', 'five slots or fewer', () => {
    const slots = document.querySelector('[role="navigation"][aria-label] a').parentElement;
    slots.prepend(slots.firstElementChild.cloneNode(true));
  }],
  ['a rail with nothing to swipe to', 'every rail has something to swipe to', () => {
    [...document.querySelector('.mobile-snap-track').children].slice(1).forEach((el) => el.remove());
  }],
  ['Get in touch going somewhere else', 'goes to the booking address', () => {
    [...document.querySelectorAll('[role="navigation"][aria-label] a')].at(-1).href = 'https://example.invalid/';
  }],
  ['a heading Krish never wrote', 'no invented mobile-only copy', () => document.querySelector('main').append('The operating stack')],
];

async function selfTest() {
  const [pixel, , , desktopSite] = phones.map(([, profile]) => profile);
  const missed = [];
  const expectFailure = (fault, label) => {
    const caught = failures.some((f) => f.includes(label));
    console.log(`  ${caught ? 'ok    caught' : 'FAIL  missed'} ${fault}`);
    if (!caught) missed.push(fault);
    failures = [];
  };
  // The pages load side by side, a few at a time; each fault is still planted and read on its own.
  for (let i = 0; i < FAULTS.length; i += 5) {
    const batch = await Promise.all(FAULTS.slice(i, i + 5).map(async (fault) => ({ fault, page: await open(pixel) })));
    await batch[0].page.waitForTimeout(900);
    for (const { fault: [fault, label, plant], page } of batch) {
      await page.evaluate(plant);
      await inspect(fault, page);
      await page.context().close();
      expectFailure(fault, label);
    }
  }
  // Desktop-site mode without the zoom that brings it back to phone scale: 980px of page on a 410px screen.
  const shrunk = await open(desktopSite);
  await shrunk.waitForTimeout(900);
  await shrunk.evaluate(() => document.documentElement.style.removeProperty('zoom'));
  await inspect('shrunk', shrunk);
  await shrunk.context().close();
  expectFailure('a page shrunk to 42% on a phone', 'lays out at phone width');
  // The homepage opened at its top is what /thinking would show if it stopped landing on its section.
  await inspectLanding('top of page', pixel, '');
  expectFailure('/thinking left at the top of the page', 'lands on the slides');
  // A card that goes on turning for someone who asked for less motion.
  await inspectStill('restless', pixel, () => {
    document.head.insertAdjacentHTML('beforeend', '<style>.hc-in { animation: hc-drift 8s linear infinite !important; }</style>');
  });
  expectFailure('a card that moves when less motion is asked for', 'stand still');
  console.log(`\nmobile self-test: ${FAULTS.length + 3 - missed.length} of ${FAULTS.length + 3} planted faults caught`);
  return missed.length;
}

async function finish(code) {
  await browser.close();
  await site?.close();
  process.exit(code);
}

if (SELF_TEST) await finish((await selfTest()) ? 1 : 0);

for (const [name, profile] of phones) {
  const page = await open(profile);
  await page.waitForTimeout(900);
  await inspect(name, page);
  await page.context().close();
}
await inspectLaptop();
await inspectStill('Pixel 7', phones[0][1]);
await inspectStill('Desktop 1440', LAPTOP);
for (const [name, profile] of [['Desktop 1440', LAPTOP], ...phones]) await inspectLanding(name, profile);

for (const p of passes) console.log(`  ok    ${p}`);
for (const w of warnings) console.warn(`  near  ${w}`);
for (const f of failures) console.error(`  FAIL  ${f}`);
console.log(
  `\nmobile: ${passes.length} passed, ${failures.length} failed` +
    (warnings.length ? `, ${warnings.length} near the budget` : ''),
);
await finish(failures.length ? 1 : 0);
