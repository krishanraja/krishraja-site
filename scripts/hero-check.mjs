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
      bridgeWidth: element.closest('.mp-decision')?.querySelector('.mp-bridge')?.getBoundingClientRect().width ?? 0,
    };
  });
  assert(hierarchy.h1 >= hierarchy.line * 1.45, label + ' lost the type hierarchy under the H1');
  assert(hierarchy.fits, label + ' pushed the line under the H1 sideways');
  assert(hierarchy.routeIsGrouped, label + ' separated the line under the H1 from the route selector');
  assert(hierarchy.bridgeWidth >= 40, label + ' lost the copper bridge into the selector');
}

async function checkChannelArtwork(page, label) {
  const photo = page.locator('#build [data-id="channel"] .head .bg');
  await photo.scrollIntoViewIfNeeded();
  const faceInFrame = await photo.evaluate(async image => {
    await image.decode();
    const { width, height } = image.getBoundingClientRect();
    const style = getComputedStyle(image);
    const scale = style.objectFit === 'contain' ? Math.min : Math.max;
    const paintedWidth = image.naturalWidth * scale(width / image.naturalWidth, height / image.naturalHeight);
    const left = (width - paintedWidth) * parseFloat(style.objectPosition) / 100;
    // The entire head spans 74.7% to 87.1% of the original panoramic photograph.
    return left + paintedWidth * .747 >= 0 && left + paintedWidth * .871 <= width;
  });
  assert(faceInFrame, label + ' cropped the robot’s head out of the Make Your Mind Up card');
}

/**
 * The five badges once their rows have stopped moving. In desktop-site mode the root zoom
 * lands a frame before the badges take their final width, so one early reading can show
 * three rows on a page that settles on two.
 */
async function settledChips(fit) {
  const read = () => fit.locator('li').evaluateAll(items => items.map(item => {
    const box = item.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(item);
    const text = range.getBoundingClientRect();
    return {
      label: item.textContent,
      row: Math.round(box.top),
      fits: range.getClientRects().length === 1 && text.left > box.left && text.right < box.right,
    };
  }));
  let chips = await read();
  for (let tries = 0; tries < 20; tries += 1) {
    await fit.page().waitForTimeout(100);
    const next = await read();
    if (JSON.stringify(next) === JSON.stringify(chips)) break;
    chips = next;
  }
  return chips;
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
    [412,915,true],[430,932,true],[540,800,true],[767,1024,true],[980,1750,true],[1024,768,false],[1440,880,false]]) {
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
      if (mobile) {
        assert.notEqual((await renderedLines(fit.locator('#engagement-fit-label'))).at(-1), 'with');
        const chips = await settledChips(fit);
        assert.equal(new Set(chips.map(chip => chip.row)).size, 2, width + 'px must fit the five badges in two rows');
        for (const chip of chips) assert(chip.fits, width + 'px clips or wraps ' + chip.label);
      }
      assert.equal(await page.locator('#hero').getByText(/creative, media & entertainment technologies/).count(), 0);
      await open.click();
      const back = stage.getByRole('button',{name:'Back to portrait'});
      assert.equal(await back.getAttribute('aria-expanded'), 'true');
      assert.equal(await stage.locator('.pv-portrait-peek').evaluate(el => getComputedStyle(el).opacity), '1');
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
        const artwork = {};
        for (const id of ['modules','media','sprint']) {
          await page.locator(`#hero .mr-index[data-route="${id}"]`).focus();
          artwork[id] = await page.locator(`#hero .mr-${id} img`).evaluate(async img => { await img.decode(); return img.currentSrc; });
        }
        assert.equal(artwork.modules, artwork.sprint);
        assert.notEqual(artwork.media, artwork.sprint);
      }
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
      await checkChannelArtwork(page, width + 'px');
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
