import assert from 'node:assert/strict';
import { launch, serveBuild } from './built-site.mjs';

// Use the built site's real CSS, fonts and both React trees. No external services are needed.
const { origin, close } = await serveBuild();
let browser;

/** Read the physical line that each word occupies, including copy that spans DOM nodes. */
const renderedLines = paragraph => paragraph.evaluate(element => {
  const lines = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const match of node.textContent.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rect = range.getBoundingClientRect();
      const previous = lines.at(-1);
      if (previous && Math.abs(rect.top - previous.y) < 1) previous.words.push(match[0]);
      else lines.push({ y: rect.top, words: [match[0]] });
    }
  }
  return lines.map(line => line.words.join(' '));
});

// operate.title in src/content/operate.ts, Krish's line of 2026-12-10. It
// replaced the two-part "The pace of change is intense. I'm here to help."
const lead = 'For commercial and operating leaders in media, entertainment, sport and creative businesses who owe their board an AI position.';
// site.links.booking in src/content/site.ts, where every "Get in touch" goes.
const booking = 'https://mindmake.co/?from=mm&src=krishraja-home';

async function checkLead(page, label) {
  const lines = await renderedLines(page.locator('#hero .mp-sub'));
  assert.equal(lines.join(' '), lead, label);
  const hierarchy = await page.locator('#hero .mp-sub').evaluate(element => {
    const line = element.querySelector('.mp-context');
    return {
      h1: parseFloat(getComputedStyle(element.closest('#hero').querySelector('h1')).fontSize),
      line: parseFloat(getComputedStyle(line).fontSize),
      fits: element.scrollWidth <= element.clientWidth + 1,
      routeIsGrouped: element.closest('.mp-decision')?.querySelector('.mr-route') !== null,
    };
  });
  assert(hierarchy.h1 >= hierarchy.line * 1.45, label + ' lost the type hierarchy under the H1');
  assert(hierarchy.fits, label + ' pushed the line under the H1 sideways');
  assert(hierarchy.routeIsGrouped, label + ' separated the line under the H1 from the offers');
}

/**
 * A wide desktop. The six offers sit three and three, and the
 * panel is never taller than its 900px limit. Added 25 Dec 2026 with the 2560px size: past about
 * 2400px the words' column had narrowed until the tabs wrapped and the panel grew, and nothing here
 * looked wider than 1440.
 */
async function checkWide(page, label) {
  const wide = await page.locator('#hero').evaluate(hero => ({
    rows: new Set([...hero.querySelectorAll('.mr-tile')].map(tile => Math.round(tile.getBoundingClientRect().top))).size,
    height: hero.offsetHeight,
    logos: hero.querySelector('[data-trust-strip]').getBoundingClientRect().bottom,
    screen: innerHeight,
  }));
  assert.equal(wide.rows, 2, label + ' sets the six offers on ' + wide.rows + ' rows');
  assert(wide.height <= 900, label + ' grows the first screen to ' + wide.height + 'px, past its 900px limit');
  // On a 1280 by 720 laptop the logos were cut by the fold and "Modules" sat alone on a second row.
  assert(wide.logos <= wide.screen, label + ' cuts the logos off at the foot of the first screen, ' + Math.round(wide.logos - wide.screen) + 'px past it');
  assert.equal((await renderedLines(page.locator('#hero h1'))).length, 3, label + ' no longer sets the headline on three lines');
}

/**
 * The first screen, before anyone scrolls: the headline, his whole face and the button are on it,
 * above the dock where there is one. Added 26 Dec 2026. A phone held sideways opened on half a face
 * with no headline, because the photograph's height was worked out for a tall screen and an 844px
 * window was magnified twice over; an upright iPad was served that same magnified phone page, with
 * the dock over the button. Every size here passed at the time, because none was wider than tall on
 * a finger and none was a tablet. So the tree is held as well: a tablet gets the desktop's page, and
 * a handset gets the phone's however wide its window claims to be.
 */
async function checkFirstScreen(page, label, phoneTree) {
  const seen = await page.evaluate(() => {
    scrollTo(0, 0);
    const dock = document.querySelector('.h-dock');
    const box = selector => { const { top, bottom, left, right } = document.querySelector(selector).getBoundingClientRect(); return { top, bottom, left, right }; };
    const image = document.querySelector('#how-i-operate img.mp-portrait'), frame = image.getBoundingClientRect();
    // object-position gives the crop's top as a share of the height that is cut; hair starts .066 down the file, the chin ends at .58.
    const painted = Math.max(frame.width, frame.height), cut = (frame.height - painted) * parseFloat(getComputedStyle(image).objectPosition.split(' ')[1]) / 100;
    return {
      phoneTree: !!dock, fold: dock ? dock.getBoundingClientRect().top : innerHeight, width: innerWidth,
      headline: box('#hero h1'), button: box('#hero .mr-mainlink'), cue: box('.pv-cue-open'),
      face: { hair: frame.top + cut + painted * .066, chin: frame.top + cut + painted * .58 },
      sideways: !!dock && innerWidth > innerHeight,
    };
  });
  assert.equal(seen.phoneTree, phoneTree, label + ' was served the ' + (seen.phoneTree ? 'phone' : 'desktop') + ' page');
  for (const [name, part] of [['headline', seen.headline], ['button', seen.button]])
    assert(part.top >= 0 && part.bottom <= seen.fold && part.left >= 0 && part.right <= seen.width,
      label + ' does not hold the whole ' + name + ' on the first screen: it ends ' + Math.round(part.bottom - seen.fold) + 'px from the fold');
  assert(seen.face.chin <= seen.fold && (seen.face.hair >= 0 || label.startsWith('320')), label + ' does not hold his whole face on the first screen');
  if (seen.sideways) assert(seen.cue.bottom <= seen.fold, label + ' hides "Open my brain" under the dock');
}

/**
 * The one cut. Until 25 Dec 2026 this place checked a copper bridge between the line under the H1
 * and the routes; the look Krish approved that day has no bridge, and its one mark is a diagonal
 * down the portrait's left edge, 10.3 degrees off vertical. So that is what is held here: the angle,
 * read from the clip the browser computed against the height it laid out; a full rectangle while the
 * brain is open, because the way back sits in the corner the cut removes; and the words of the hero
 * clear of the portrait's whole rectangle in both states.
 */
async function checkSlash(page, label, open) {
  const cut = await page.locator('#how-i-operate').evaluate(stage => {
    const box = stage.matches('[data-slash]') ? stage : stage.querySelector('[data-slash]');
    if (!box) return null;
    const clip = getComputedStyle(box).clipPath;
    const points = [...clip.matchAll(/(-?[\d.]+)(px|%)\s+(-?[\d.]+)(px|%)/g)].map(point => point[1] + point[2] + ' ' + point[3] + point[4]);
    // Layout pixels, the unit the clip is written in: a phone in desktop-site mode paints both larger.
    const frame = box.getBoundingClientRect();
    const words = [...document.querySelectorAll('#hero h1, #hero .mp-sub, #hero .mr-route, #hero [data-trust-strip]')];
    return {
      clip, points, height: box.offsetHeight,
      overlapping: words.filter(element => {
        const rect = element.getBoundingClientRect();
        return rect.right > frame.left + 1 && rect.left < frame.right - 1 && rect.bottom > frame.top + 1 && rect.top < frame.bottom - 1;
      }).map(element => element.className || element.tagName),
    };
  });
  assert(cut, label + ' has no cut on the portrait');
  assert.equal(cut.points.length, 4, label + ' cut is not one four-cornered shape: ' + cut.clip);
  assert.deepEqual(cut.points.slice(1), ['100% 0px', '100% 100%', '0px 100%'], label + ' cut more than the one corner: ' + cut.clip);
  const inset = parseFloat(cut.points[0]);
  assert(/^-?[\d.]+px 0px$/.test(cut.points[0]), label + ' cut does not start on the top edge: ' + cut.clip);
  if (open) assert.equal(inset, 0, label + ' kept the cut while the brain is open, which hides the way back');
  else {
    const angle = Math.atan(inset / cut.height) * 180 / Math.PI;
    assert(Math.abs(angle - 10.3) <= .3, label + ' cut is ' + angle.toFixed(2) + ' degrees, not 10.3');
  }
  assert.deepEqual(cut.overlapping, [], label + ' put hero words over the portrait');
}

/**
 * The face, and the two wordmarks. Until 25 Dec 2026 this place checked that the robot's head was in
 * frame on the Make Your Mind Up card; that photograph left the page with the look, and the wordmarks
 * took its place. What the cut could now take is Krish's own face, so that is held: forehead to chin
 * and ear to ear stay inside the portrait's box and clear of the diagonal, at every size.
 */
async function checkPortraitAndWordmarks(page, label) {
  const face = await page.locator('#how-i-operate').evaluate(async stage => {
    const image = stage.querySelector('img.mp-portrait');
    await image.decode();
    const box = stage.matches('[data-slash]') ? stage : stage.querySelector('[data-slash]');
    const width = image.offsetWidth, height = image.offsetHeight;
    const style = getComputedStyle(image);
    const [px, py] = style.objectPosition.split(' ').map(value => parseFloat(value) / 100);
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const paintedWidth = image.naturalWidth * scale, paintedHeight = image.naturalHeight * scale;
    const left = (width - paintedWidth) * px, top = (height - paintedHeight) * py;
    // The hairline to the chin and one ear to the other, as fractions of the 1024px square master.
    const x0 = left + paintedWidth * .31, x1 = left + paintedWidth * .67, y0 = top + paintedHeight * .12, y1 = top + paintedHeight * .58;
    const slash = parseFloat(getComputedStyle(box).clipPath.match(/polygon\((-?[\d.]+)px/)?.[1] ?? 'NaN');
    // The diagonal runs from (slash, 0) to (0, height): at the face's top edge it has come in this far.
    const edgeAtTop = slash * (1 - Math.max(0, y0) / box.offsetHeight);
    return { fit: style.objectFit, inFrame: x0 >= 0 && x1 <= width && y0 >= 0 && y1 <= height, hairInFrame: top + paintedHeight * .066 >= 0, clearOfCut: x0 >= edgeAtTop, x0, y0, edgeAtTop };
  });
  assert.equal(face.fit, 'cover', label + ' portrait no longer fills its frame');
  assert(face.inFrame, label + ' cropped the face out of the portrait');
  // Only an iPhone SE is too short for his hair and his chin both; everywhere else the top of his head stays on.
  if (!label.startsWith('320px')) assert(face.hairInFrame, label + ' sliced the top of his head off');
  assert(face.clearOfCut, label + ' ran the cut through the face');
  for (const selector of ['#build [data-id="mindmake"] .mk img', '#build [data-id="channel"] .ink-rise > img', '#live .mast img']) {
    const mark = page.locator(selector);
    await mark.scrollIntoViewIfNeeded();
    const drawn = await mark.evaluate(async image => { await image.decode(); return image.naturalWidth > 0 && image.offsetWidth > 40 && image.offsetHeight >= 20; });
    assert(drawn, label + ' did not draw the wordmark at ' + selector);
  }
}

/**
 * The five traits read as one sentence. They were five badges on two rows until 25 Dec 2026; the
 * look has no badges, so the two-row rule went with them. What stays true is held instead: the
 * label and the five traits are read in order, none of them is clipped, and nothing runs out of
 * the box or past the screen. In desktop-site mode the root zoom lands a frame before the text
 * takes its final width, so the reading is taken once it has stopped moving.
 */
async function settledFit(fit) {
  const read = () => fit.evaluate(box => {
    const frame = box.getBoundingClientRect();
    return {
      overflows: box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1,
      pageOverflows: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      outside: [...box.querySelectorAll('span, li, p')].filter(element =>
        [...element.getClientRects()].some(rect => rect.width && (rect.left < frame.left - 1 || rect.right > frame.right + 1 || rect.bottom > frame.bottom + 1)),
      ).map(element => element.textContent),
    };
  });
  let state = await read();
  for (let tries = 0; tries < 20; tries += 1) {
    await fit.page().waitForTimeout(100);
    const next = await read();
    if (JSON.stringify(next) === JSON.stringify(state)) break;
    state = next;
  }
  return state;
}

// heroRoutes in src/content/hero-routes.ts, in order: what each tile says and where it goes. This
// script runs under plain Node, which cannot import the TypeScript content layer.
const routes = [
  ['speaking', 'Speaking', 'Keynotes', '/ai-keynote-speaker'],
  ['immersion', 'Immersion', 'Team session', '#lightning-lessons'],
  ['sprint', 'Sprint', '30-day build', 'https://mindmake.co'],
  ['ongoing', 'Advisory', 'Ongoing', null],
  ['audit', 'Audit', '6 questions', 'https://mindmake.co'],
  ['modules', 'Modules', 'Choose one', 'https://mindmake.co'],
];

/**
 * Everything on offer is readable without a press. Until 31 Dec 2026 this place checked one button whose
 * title changed and six tabs that said one word each; Krish: it did not "make it clear in a small amount
 * of space what I can offer at a glance and it sprawls over two lines on mobile". So each of the six
 * offers must show its name and its line whole, in even rows of one height, and be its own link; the top
 * row must show the channel's drawn wordmark; and the light crossing them may not move or resize a thing.
 */
async function checkRoutes(page, label) {
  const read = () => page.locator('#hero .mr-route').evaluate(block => {
    const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const logo = block.querySelector('.mr-mainlink img');
    const inside = (part, whole) => { const a = part.getBoundingClientRect(), b = whole.getBoundingClientRect(); return a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom; };
    return {
      logo: { alt: logo.alt, drawn: logo.complete && logo.naturalWidth > 0, whole: inside(logo, logo.parentElement), wide: logo.offsetWidth },
      lead: block.querySelector('.mr-mainlink').getAttribute('href'),
      tiles: [...block.querySelectorAll('.mr-tile')].map(tile => {
        const rect = tile.getBoundingClientRect(), name = tile.querySelector('strong'), line = tile.querySelector('.mr-line');
        return {
          id: tile.dataset.route, name: name.textContent, line: line.textContent, href: tile.getAttribute('href'),
          whole: inside(name, tile) && inside(line, tile), lineSize: parseFloat(getComputedStyle(line).fontSize),
          top: Math.round(rect.top / zoom), width: Math.round(rect.width / zoom), height: Math.round(rect.height / zoom),
        };
      }),
    };
  });
  const block = await read();
  assert.deepEqual([block.logo.alt, block.logo.drawn, block.logo.whole], ['Make Your Mind Up', true, true], label + ' does not show the whole Make Your Mind Up wordmark on the button');
  assert(block.logo.wide >= 140, label + ' draws the wordmark only ' + block.logo.wide + 'px wide');
  assert.match(block.lead, /^https:\/\/makeyourmindup\.ai\/go\/subscribe/, label);
  assert.deepEqual(block.tiles.map(tile => [tile.id, tile.name, tile.line]), routes.map(route => route.slice(0, 3)), label + ' does not say what the six offers are');
  block.tiles.forEach((tile, index) => {
    const goes = routes[index][3];
    assert(goes === null ? tile.href === null : tile.href.startsWith(goes), label + ' sends ' + tile.id + ' to ' + tile.href);
    assert(tile.whole, label + ' clips the words of ' + tile.id);
    assert(tile.lineSize >= 13, label + ' sets the line of ' + tile.id + ' at ' + tile.lineSize + 'px');
  });
  assert.equal(new Set(block.tiles.map(tile => tile.height)).size, 1, label + ' has offers of different heights');
  const rows = Object.values(Object.groupBy(block.tiles, tile => tile.top)).map(row => row.length);
  assert.deepEqual(rows, [3, 3], label + ' sets the offers in uneven rows: ' + rows.join(', '));
  await page.locator('#hero .mr-tile[data-route="sprint"]').focus();
  assert.equal(await page.locator('#hero .mr-tile[data-state="on"]').getAttribute('data-route'), 'sprint', label + ' does not light the offer in focus');
  const lit = await read();
  assert.deepEqual(lit.tiles.map(tile => [tile.width, tile.height]), block.tiles.map(tile => [tile.width, tile.height]), label + ' changes size as the light moves');
}

/** The homepage with nothing outside the build reached, and /api/live answered as given. */
async function openHome(width, height, mobile, live = { available:false }) {
  const context = await browser.newContext({ viewport:{width,height}, hasTouch:mobile, isMobile:mobile, reducedMotion:'reduce' });
  await context.addInitScript(() => sessionStorage.setItem('kr-loaded', '1'));
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.fulfill({ status:204 });
    if (url.pathname === '/api/live') return route.fulfill({ json:live });
    if (url.pathname.startsWith('/api/')) return route.fulfill({ json:{ available:false } });
    return route.continue();
  });
  const page = await context.newPage();
  await page.goto(origin);
  await page.locator('#hero .mr-mainlink').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

/**
 * The four live pieces are four holo cards of one build. They were flat tiles that touched until
 * 31 Dec 2026, and what mattered then was a rule between two of one colour. Now each stands apart, so
 * what is held is what the cards are for: four of them, each in its own series' colour whatever the
 * feed sends, none touching another, and in every row the pictures, dates and titles start level.
 */
async function checkLiveCards(width, height, mobile, series) {
  const label = width + 'px live cards ' + series.map(name => name ?? 'none').join(', ');
  const feed = series.map((name, index) => ({ title:index % 2 ? 'Piece ' + (index + 1) + ' with a title long enough to run on to a second and a third line' : 'Piece ' + (index + 1), link:'https://makeyourmindup.ai/p/' + index, date:'2026-12-0' + (index + 1), series:name }));
  const { context, page } = await openHome(width, height, mobile, feed);
  try {
    await page.waitForFunction(() => document.querySelector('#live .h-ep h3')?.textContent === 'Piece 1');
    // A card keeps its place and takes the new piece's colour, which fades across: read it once it has settled.
    await page.evaluate(() => Promise.all([...document.querySelectorAll('#live .h-ep')].flatMap(card => card.getAnimations({ subtree:true })).filter(move => move instanceof CSSTransition).map(move => move.finished.catch(() => {}))));
    const cards = await page.locator('#live .h-feed .h-ep').evaluateAll(elements => elements.map(element => {
      const box = element.getBoundingClientRect(), inner = element.querySelector('.hc-in');
      return { left:box.left, right:box.right, top:box.top, bottom:box.bottom, series:element.dataset.series ?? '', colour:getComputedStyle(inner).backgroundColor,
        starts:[...inner.children].map(child => child.offsetTop) };
    }));
    assert.equal(cards.length, 4, label);
    const colours = { 'mind.the.gap':'rgb(255, 107, 74)', 'under.the.hood':'rgb(183, 166, 255)', 'follow.the.money':'rgb(255, 216, 77)' };
    let level = 0;
    for (const [index, card] of cards.entries()) {
      const own = colours[series[index]] ?? null;
      if (own) assert.equal(card.colour, own, label + ': card ' + (index + 1) + ' is not in its series colour');
      else assert(!Object.values(colours).includes(card.colour), label + ': card ' + (index + 1) + ' has no series here but wears one\'s colour');
      for (const other of cards.slice(index + 1)) {
        assert(card.right < other.left - 4 || other.right < card.left - 4 || card.bottom < other.top - 4 || other.bottom < card.top - 4, label + ': two cards touch');
        if (Math.abs(card.top - other.top) > 1) continue;
        level += 1;
        assert.deepEqual(card.starts, other.starts, label + ': two cards in one row do not line up');
      }
    }
    // So that this cannot pass by measuring nothing: some cards must share a row.
    assert(level > 0, label + ': no two cards share a row');
  } finally {
    await context.close();
  }
}

/**
 * The phone's row opens on the newest piece. The page draws a saved list and then swaps in the live
 * one, so a saved piece still in the feed moves along. On 31 Dec 2026 the browser followed it and the
 * row opened on its oldest card. The feed is held back until the saved list has been laid out.
 */
async function checkLiveOpensOnNewest() {
  const { context, page } = await openHome(390, 844, true, { available:false });
  try {
    const saved = await page.locator('#live .h-ep').evaluateAll(cards => cards.map(card => ({ title:card.querySelector('h3').textContent, link:card.href, date:'2026-11-06' })));
    let answer;
    const held = new Promise(resolve => { answer = resolve; });
    await page.route('**/api/live', async route => { await held; await route.fulfill({ json:[1, 2, 3].map(n => ({ title:'Newer ' + n, link:'https://makeyourmindup.ai/p/newer-' + n, date:'2026-12-0' + n })).concat(saved[0]) }); });
    await page.reload();
    await page.locator('#live').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    answer();
    await page.waitForFunction(() => document.querySelector('#live .h-ep h3')?.textContent === 'Newer 1');
    await page.waitForTimeout(400);
    assert.equal(await page.locator('#live .h-feed').evaluate(row => Math.round(row.scrollLeft)), 0, 'the live row does not open on its newest piece');
  } finally {
    await context.close();
  }
}

/**
 * The slide reader can be turned from the screen. The section shows four cards where it showed
 * thirty cards, so the reader is the only way to the other slides, and as first built on 25 Dec 2026 it showed
 * "1 / 30" and a close button: the arrow keys and a swipe moved it, and nothing on screen said so.
 * Held here: two arrows a thumb can hit, each moving one slide and wrapping at the ends, the arrow
 * keys still working, Tab staying inside the reader, and Escape handing focus back to the card that opened it.
 */
async function checkReader(width, height, mobile) {
  const label = width + 'px slide reader';
  const { context, page } = await openHome(width, height, mobile);
  try {
    const row = page.locator('#the-thinking .h-say').first();
    await row.click();
    const reader = page.locator('.h-reader');
    const previous = reader.getByRole('button', { name:'Previous slide' }), next = reader.getByRole('button', { name:'Next slide' });
    const place = async () => (await reader.locator('.n').innerText()).split(' / ').map(Number);
    const [start, total] = await place();
    assert(total >= 4 && start >= 1 && start <= total, label + ' shows no count of slides');
    for (const button of [previous, next, reader.getByRole('button', { name:'Close' })]) {
      const size = await button.evaluate(element => {
        const box = element.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return { width:element.offsetWidth, height:element.offsetHeight, reachable:element.contains(top), inView:box.left >= 0 && box.right <= innerWidth + 1 };
      });
      assert(size.width >= 44 && size.height >= 44, label + ' has a control smaller than 44px: ' + size.width + 'x' + size.height);
      assert(size.reachable && size.inView, label + ' has a control that is covered or off the screen');
    }
    // A phone on its side: bars above and below left the slide 220px of a 390px screen.
    if (mobile && width > height) {
      await reader.locator('img').evaluate(image => image.decode());
      const slide = await reader.locator('img').evaluate(image => {
        const box = image.getBoundingClientRect(), hit = other => { const b = other.getBoundingClientRect(); return b.left < box.right - 1 && b.right > box.left + 1 && b.top < box.bottom - 1 && b.bottom > box.top + 1; };
        return { share: box.height / innerHeight, covered: [...document.querySelectorAll('.h-reader button, .h-reader a, .h-reader .t')].filter(hit).length };
      });
      assert(slide.share >= .8, label + ' gives the slide only ' + Math.round(slide.share * 100) + '% of the height');
      assert.equal(slide.covered, 0, label + ' lays a control over the slide');
    }
    const turn = (from, by) => (from - 1 + by + total) % total + 1;
    await next.click();
    assert.equal((await place())[0], turn(start, 1), label + ': the next arrow did not move one slide on');
    await previous.click();
    await previous.click();
    assert.equal((await place())[0], turn(start, -1), label + ': the previous arrow did not move one slide back');
    // From the first slide, back goes to the last, and on from the last returns to the first.
    for (let at = turn(start, -1); at !== 1; at = turn(at, -1)) await previous.click();
    await previous.click();
    assert.equal((await place())[0], total, label + ': back from the first slide did not reach the last');
    await next.click();
    assert.equal((await place())[0], 1, label + ': on from the last slide did not return to the first');
    await page.keyboard.press('ArrowRight');
    assert.equal((await place())[0], 2, label + ': the right arrow key no longer turns the slide');
    // The page is still under the reader, so Tab has to go round its controls, both ways, and never out of it.
    for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      assert(await reader.evaluate(element => element.contains(document.activeElement)), label + ' lets ' + key + ' walk out on to the page behind it');
    }
    await page.keyboard.press('Escape');
    await reader.waitFor({ state:'detached' });
    await page.waitForFunction(() => document.activeElement?.classList.contains('h-say'));
    assert(await row.evaluate(element => element === document.activeElement), label + ' did not hand focus back to the card that opened it');
  } finally {
    await context.close();
  }
}

// Sample the actual animated mask halfway through each turn. Checking the end states
// alone would also pass a return button that jumped straight back to the portrait.
const sampleFold = stage => stage.evaluate(async element => {
  const cut = () => parseFloat(getComputedStyle(element).getPropertyValue('--peel-cut'));
  const start = cut();
  element.querySelector('.pv-trigger').click();
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const wipe = element.getAnimations().find(animation => animation.transitionProperty === '--peel-cut');
  if (!wipe) throw new Error('The corner did not animate the photograph mask');
  const duration = wipe.effect.getTiming().duration;
  wipe.pause();
  wipe.currentTime = duration / 2;
  const middle = cut();
  wipe.finish();
  return { start, middle, end:cut(), duration };
});

try {
  browser = await launch();
  // mind.the.gap, under.the.hood, follow.the.money, mind.the.gap is the order the feed served on 25 Dec 2026.
  const gap = 'mind.the.gap', hood = 'under.the.hood', money = 'follow.the.money';
  for (const series of [[gap, hood, money, gap], [money, money, money, money], [hood, gap, gap, hood], [undefined, hood, 'a.new.series', undefined]]) {
    // Each opens its own page, so the three sizes run side by side.
    await Promise.all([[1440, 880, false], [1024, 768, false], [390, 844, true]].map(size => checkLiveCards(...size, series)));
  }
  await checkLiveOpensOnNewest();
  console.log('live cards passed');
  for (const lot of [[[320,568,true],[390,844,true],[844,390,true]], [[667,375,true],[980,1750,true],[1440,880,false]]]) await Promise.all(lot.map(size => checkReader(...size)));
  console.log('slide reader passed');
  // `mobile` is the page expected. `device` is what differs from it: a tablet is a finger on the desktop's
  // page, and a handset asking for the desktop site keeps its own screen while its window claims 980.
  const tablet = { touch:true }, handset = { screen:{ width:412, height:735 } }, zoomedLaptop = { touch:false };
  const sizes = [[320,568,true],[360,640,true],[375,667,true],[390,844,true],
    [412,915,true],[430,932,true],[540,800,true],[767,1024,true],[980,1750,true],[980,1750,true,handset],
    [667,375,true],[740,360,true],[844,390,true],[844,342,true,{ screen:{ width:844, height:390 } }],[720,450,true,zoomedLaptop],
    [768,1024,false,tablet],[820,1180,false,tablet],[1024,1366,false,tablet],[1180,820,false,tablet],
    [1024,768,false],[1280,720,false],[1440,880,false],[2560,1440,false],[3840,1600,false]];
  const checkSize = async ([width, height, mobile, device = {}]) => {
    const touch = device.touch ?? mobile;
    const context = await browser.newContext({ viewport:{width,height}, screen:device.screen ?? {width,height}, hasTouch:touch, isMobile:touch, reducedMotion:'reduce' });
    await context.addInitScript(() => sessionStorage.setItem('kr-loaded', '1'));
    let holdContactRequest;
    const contactRequested = new Promise(resolve => { holdContactRequest = resolve; });
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.fulfill({ status:204 });
      if (url.pathname === '/api/contact') return holdContactRequest(route);
      if (url.pathname.startsWith('/api/')) return route.fulfill({ json:{ available:false } });
      return route.continue();
    });
    const page = await context.newPage();
    try {
      await page.goto(origin);
      const stage = page.locator('#how-i-operate');
      const open = stage.getByRole('button', { name:'Open my brain' });
      await open.waitFor();
      await page.evaluate(() => document.fonts.ready);
      await checkLead(page, width + (mobile ? 'px portrait' : 'px desktop'));
      await checkFirstScreen(page, width + 'x' + height, mobile);
      await checkSlash(page, width + 'px', false);
      if (!mobile && width >= 1264) await checkWide(page, width + 'px desktop');
      assert.equal(await page.locator('#hero .mr-tile').count(), 6);
      assert.equal(await page.locator('.home > header').count(), 0);
      assert.equal(await page.locator('#hero').getByText('Leaders I work best with').count(), 0);
      const fit = page.locator('#build .engagement-fit');
      assert.deepEqual(await fit.getByRole('list', { name:'Leaders I work best with' }).getByRole('listitem').allTextContents(),
        ['curious','determined to evolve','strong standards','imaginative','could 10x if they had the fuel to']);
      assert.match(await fit.locator('p').innerText(), /creative, media & entertainment technologies\./);
      if (mobile) assert.notEqual((await renderedLines(fit.locator('#engagement-fit-label'))).at(-1), 'with');
      const sentence = await settledFit(fit);
      assert(!sentence.overflows, width + 'px clips the sentence about the leaders I work best with');
      assert(!sentence.pageOverflows, width + 'px runs past the screen');
      assert.deepEqual(sentence.outside, [], width + 'px lets part of the sentence out of its box');
      assert.equal((await renderedLines(fit.locator('.engagement-qualities'))).join(' '),
        'Leaders I work best with curious determined to evolve strong standards imaginative could 10x if they had the fuel to');
      assert.equal(await page.locator('#hero').getByText(/creative, media & entertainment technologies/).count(), 0);
      await open.click();
      const back = stage.getByRole('button',{name:'Back to portrait'});
      assert.equal(await back.getAttribute('aria-expanded'), 'true');
      assert.equal(await stage.locator('.pv-portrait-peek').evaluate(el => getComputedStyle(el).opacity), '1');
      await checkSlash(page, width + 'px open', true);
      await back.click();
      assert.equal(await open.getAttribute('aria-expanded'), 'false');
      await open.click();
      await stage.getByRole('button',{name:'The Taste & Judgement Engine'}).click();
      assert.equal(await stage.locator('.item.on h2').textContent(),'The Taste & Judgement Engine');
      if (mobile) await checkLead(page, width + 'px revealed');
      await page.keyboard.press('Escape');
      assert(await open.evaluate(el => el === document.activeElement));
      if (width === 390 || width === 1440) {
        await page.mouse.move(0, 0);
        await page.emulateMedia({ reducedMotion:'no-preference' });
        const forward = await sampleFold(stage);
        const reverse = await sampleFold(stage);
        assert(forward.start < forward.middle && forward.middle < forward.end, 'Open must peel towards the portrait corner');
        assert(reverse.start > reverse.middle && reverse.middle > reverse.end, 'Return must follow the same diagonal back');
        assert.equal(forward.duration, reverse.duration);
        await page.emulateMedia({ reducedMotion:'reduce' });
      }
      await checkSlash(page, width + 'px closed again', false);
      await checkRoutes(page, width + 'px');
      if (width === 390) {
        await page.emulateMedia({ reducedMotion:'no-preference' });
        await page.locator('#hero .mr-route').scrollIntoViewIfNeeded();
        await page.evaluate(() => document.activeElement?.blur());
        await page.mouse.move(0, 0);
        // The light moves on its own, and stops for a keyboard.
        await page.waitForFunction(() => document.querySelector('#hero .mr-route[data-moving] .mr-tile[data-state="on"]'), null, { timeout:5000 });
        const first = await page.locator('#hero .mr-tile[data-state="on"]').getAttribute('data-route');
        await page.waitForFunction(was => { const now = document.querySelector('#hero .mr-tile[data-state="on"]'); return now && now.dataset.route !== was; }, first, { timeout:5000 });
        await page.keyboard.press('Tab');
        await page.locator('#hero .mr-tile[data-route="audit"]').focus();
        assert.equal(await page.locator('#hero .mr-route[data-moving]').count(), 0, 'the light keeps moving under a keyboard');
        await page.evaluate(() => document.activeElement?.blur());
        await page.emulateMedia({ reducedMotion:'reduce' });
      }
      const routeUrl = page.url();
      await page.locator('#hero .mr-tile[data-route="immersion"]').click();
      assert.equal(page.url(), routeUrl.split('#')[0] + '#lightning-lessons');
      // Get in touch leaves for the booking address on mindmake.co (Krish,
      // 2026-12-10) instead of opening the form, so it is checked, not followed.
      const sessionContact = page.locator('#lightning-lessons').getByRole('link',{name:'Get in touch'});
      assert.equal(await sessionContact.getAttribute('href'), booking);
      assert.equal(await sessionContact.getAttribute('target'), '_blank');
      // The form is still the longer-term engagement route's: check its delivery from there.
      await page.locator('#hero .mr-tile[data-route="ongoing"]').evaluate(el => el.scrollIntoView({ block:'center' }));
      await page.waitForTimeout(900);
      await page.locator('#hero .mr-tile[data-route="ongoing"]').click();
      const dialog = page.getByRole('dialog');
      assert.equal(await dialog.locator('.mr-context').textContent(),'Longer-term engagement');
      assert.equal(await dialog.locator('.mr-emailto strong').innerText(),'krish@mindmake.co');
      const contactRoute = await contactRequested;
      const submit = dialog.locator('button[type=submit]');
      assert.equal(await submit.innerText(), 'Send enquiry');
      assert(await submit.isDisabled(), 'An unresolved delivery check must not open an email app');
      const direct = width === 390 || !mobile;
      if (width === 320) await contactRoute.abort();
      else await contactRoute.fulfill({ json:{ available:direct } });
      await page.waitForFunction(() => document.querySelector('dialog button[type=submit]')?.disabled === false);
      assert.equal(await submit.innerText(), direct ? 'Send enquiry' : 'Open in email');
      await page.keyboard.press('Escape');
      await checkPortraitAndWordmarks(page, width + 'px');
      if (mobile) {
        // Root zoom and container queries can reflow a frame apart. Measure the
        // enlarged layout last so its font override cannot affect the other checks.
        await page.locator('#hero .mp-sub').scrollIntoViewIfNeeded();
        await page.addStyleTag({ content:'html { font-size:125% } #hero .mp-sub {font-family:Arial,sans-serif}' });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await checkLead(page, width + 'px enlarged fallback font');
      }
      console.log(width + '×' + height + ' hero passed');
    } finally {
      await context.close();
    }
  };
  // Every size opens its own page, so three run side by side; one at a time took minutes.
  await Promise.all([0, 1, 2].map(async () => { while (sizes.length) await checkSize(sizes.shift()); }));
} finally {
  await browser?.close();
  await close();
}
