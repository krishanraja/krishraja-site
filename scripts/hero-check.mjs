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
  assert(hierarchy.routeIsGrouped, label + ' separated the line under the H1 from the route selector');
}

/**
 * A wide desktop. From 1366px up the six tabs sit on one row, as in the approved picture, and the
 * panel is never taller than its 900px limit. Added 25 Dec 2026 with the 2560px size: past about
 * 2400px the words' column had narrowed until the tabs wrapped and the panel grew, and nothing here
 * looked wider than 1440.
 */
async function checkWide(page, label) {
  const wide = await page.locator('#hero').evaluate(hero => ({
    rows: new Set([...hero.querySelectorAll('.mr-index')].map(tab => Math.round(tab.getBoundingClientRect().top))).size,
    height: hero.offsetHeight,
  }));
  assert.equal(wide.rows, 1, label + ' breaks the six tabs on to ' + wide.rows + ' rows');
  assert(wide.height <= 900, label + ' grows the first screen to ' + wide.height + 'px, past its 900px limit');
  assert.equal((await renderedLines(page.locator('#hero h1'))).length, 3, label + ' no longer sets the headline on three lines');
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
    return { fit: style.objectFit, inFrame: x0 >= 0 && x1 <= width && y0 >= 0 && y1 <= height, clearOfCut: x0 >= edgeAtTop, x0, y0, edgeAtTop };
  });
  assert.equal(face.fit, 'cover', label + ' portrait no longer fills its frame');
  assert(face.inFrame, label + ' cropped the face out of the portrait');
  assert(face.clearOfCut, label + ' ran the cut through the face');
  for (const selector of ['#build [data-id="mindmake"] .mk img', '#build [data-id="channel"] .mk img', '#live .mast img']) {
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

// heroRoutes in src/content/hero-routes.ts, in order. This script runs under plain Node,
// which cannot import the TypeScript content layer.
const routes = [
  ['media', 'Subscribe to Make Your Mind Up'],
  ['immersion', 'See an AI Immersion Session'],
  ['sprint', 'Explore the AI Brain Sprint'],
  ['ongoing', 'Discuss a longer-term engagement'],
  ['audit', 'Take the AI Judgement Audit'],
  ['modules', 'Choose an AI Brain module'],
];

/**
 * Each route shows its own title on the one button, and the button never changes size. Until
 * 25 Dec 2026 this place checked the small pictures beside each route; the look has none. All six
 * titles sit in one cell, so the size is the longest one's whichever is showing.
 */
async function checkRoutes(page, label) {
  const sizes = [];
  for (const [id, title] of routes) {
    await page.locator(`#hero .mr-index[data-route="${id}"]`).focus();
    const button = page.locator('#hero .mr-mainlink');
    assert.equal(await button.getAttribute('data-route'), id, label);
    assert.deepEqual(await button.locator('.mr-title[data-on]').allTextContents(), [title], label + ' shows the wrong title for ' + id);
    const shown = await button.evaluate(element => ({
      width: element.offsetWidth, height: element.offsetHeight,
      visible: [...element.querySelectorAll('.mr-title')].filter(item => getComputedStyle(item).visibility === 'visible').length,
      // Read in the same instant as the choice, with no frame in between: the title that can be seen is the chosen one.
      currentIsVisible: getComputedStyle(element.querySelector('.mr-title[data-on]')).visibility === 'visible',
      clipped: element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1,
    }));
    assert.equal(shown.visible, 1, label + ' does not show exactly one route title: ' + shown.visible);
    assert(shown.currentIsVisible, label + ' is still showing another route\'s title after ' + id + ' was chosen');
    assert(!shown.clipped, label + ' clips the title of ' + id);
    sizes.push(shown.width + 'x' + shown.height);
  }
  assert.equal(new Set(sizes).size, 1, label + ' changes the button size between routes: ' + sizes.join(', '));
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
  for (const [width, height, mobile] of [[320,568,true],[360,640,true],[375,667,true],[390,844,true],
    [412,915,true],[430,932,true],[540,800,true],[767,1024,true],[980,1750,true],[1024,768,false],[1440,880,false],[2560,1440,false],[3840,1600,false]]) {
    const context = await browser.newContext({ viewport:{width,height}, hasTouch:mobile, isMobile:mobile, reducedMotion:'reduce' });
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
      await checkSlash(page, width + 'px', false);
      if (!mobile && width >= 1366) await checkWide(page, width + 'px desktop');
      assert.equal(await page.locator('#hero .mr-index').count(), 6);
      assert.equal(await page.locator('#hero .mr-index[type="button"]').count(), 6);
      assert.deepEqual(await page.locator('#hero .mr-index').allTextContents(),
        ['Media','Immersion','Sprint','Ongoing','Audit','Modules']);
      assert.equal(await page.locator('#hero .mr-route').getAttribute('data-current'), 'media');
      assert.equal(await page.locator('#hero .mr-controls').count(), 0);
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
        await page.locator('#hero [data-route="modules"].mr-index').click();
        await page.mouse.move(0, 0);
        await page.locator('#hero .mr-route').evaluate(el => el.setAttribute('data-rotating', ''));
        assert.equal(await page.locator('#hero .mr-current span').evaluate(el => getComputedStyle(el, '::after').animationName), 'mr-progress');
        await page.locator('#hero .mr-route').evaluate(el => el.removeAttribute('data-rotating'));
        await page.emulateMedia({ reducedMotion:'reduce' });
      }
      const routeUrl = page.url();
      await page.locator('#hero [data-route="immersion"].mr-index').click();
      assert.equal(page.url(), routeUrl);
      assert.equal(await page.locator('#hero .mr-mainlink').getAttribute('data-route'), 'immersion');
      await page.locator('#hero .mr-mainlink').click();
      // Get in touch leaves for the booking address on mindmake.co (Krish,
      // 2026-12-10) instead of opening the form, so it is checked, not followed.
      const sessionContact = page.locator('#lightning-lessons').getByRole('link',{name:'Get in touch'});
      assert.equal(await sessionContact.getAttribute('href'), booking);
      assert.equal(await sessionContact.getAttribute('target'), '_blank');
      // The form is still the longer-term engagement route's: check its delivery from there.
      await page.locator('#hero [data-route="ongoing"].mr-index').evaluate(el => el.scrollIntoView({ block:'center' }));
      await page.waitForTimeout(900);
      await page.locator('#hero [data-route="ongoing"].mr-index').click();
      assert.equal(await page.locator('#hero .mr-mainlink').getAttribute('data-route'), 'ongoing');
      await page.locator('#hero .mr-mainlink').evaluate(el => el.click());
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
  }
} finally {
  await browser?.close();
  await close();
}
