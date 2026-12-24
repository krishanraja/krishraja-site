/**
 * Can an organiser ask, and is it counted? `npm run ask:check` after `npm run build`.
 *
 * Opens the speaker page on every phone and a laptop, fills in the form and sends it, then
 * reads what the two real server functions would pass on: the email to Krish and the row
 * Control Center counts. Every step of that path had its own test and nothing ran them
 * together, so the button, the form and the two endpoints could each pass and still not meet.
 *
 * Nothing leaves this machine. The page is dist/ answered at the real address, because the
 * page only counts an enquiry there; the browser can reach no network; the server functions
 * get stand-ins for the mail provider and Control Center.
 */
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { createContactHandler } from '../api/contact.js';
import { createHandler } from '../api/enquiry.js';
import { executiveProfile, speakerProfile, type DiscoveryProfile } from '../src/content/discovery.js';
import { routeCopy } from '../src/content/hero-routes.js';
import { site } from '../src/content/site.js';
import { launch, phones, serveBuild } from './built-site.mjs';

type Sent = Record<string, unknown>;

const build = await serveBuild();
const browser = await launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });

/** The live site's settings. Every one but the first reads as an address that goes nowhere. */
const production = new Proxy({ VERCEL_ENV: 'production' } as Record<string, string>, {
  get: (settings, name) => settings[String(name)] ?? 'https://example.invalid/',
});

/** Runs one Vercel function on a browser request and returns its answer. */
async function answer(handler: (req: object, res: object) => unknown, request: { method: string; headers: object; body: string | null }) {
  const out = { status: 200, headers: {} as Record<string, string>, body: '' };
  const res = {
    setHeader: (key: string, value: string) => { out.headers[key] = value; },
    status: (code: number) => { out.status = code; return res; },
    json: (value: unknown) => { out.headers['Content-Type'] = 'application/json'; out.body = JSON.stringify(value); },
    end: () => undefined,
  };
  await handler(request, res);
  return out;
}

/** The page at its real address, with the real endpoints behind it. `mail` is what the provider was given, `rows` what was forwarded. */
async function open(profile: DiscoveryProfile, device: object, canSend: boolean) {
  const mail: Sent[] = [];
  const rows: Sent[] = [];
  const keep = (list: Sent[], reply: object) => async (_url: string, init: { body: string }) => {
    list.push(JSON.parse(init.body));
    return new Response(JSON.stringify(reply), { status: 200 });
  };
  const contact = createContactHandler({
    env: canSend ? production : {}, fetchImpl: keep(mail, { id: 'stand-in' }), now: undefined,
  });
  const enquiry = createHandler({ env: production, fetchImpl: keep(rows, {}), now: undefined });

  const context = await browser.newContext(device);
  await context.route('**/*', async (route) => {
    const request = route.request();
    const { origin, pathname, search } = new URL(request.url());
    if (origin !== site.url) return route.fulfill({ status: 204 });
    const handler = pathname === '/api/contact' ? contact : pathname === '/api/enquiry' ? enquiry : null;
    if (!handler) return route.fulfill({ response: await route.fetch({ url: build.origin + pathname + search }) });
    return route.fulfill(await answer(handler, { method: request.method(), headers: await request.allHeaders(), body: request.postData() }));
  });
  const page = await context.newPage();
  await page.goto(site.url + profile.path);
  // Until the page's own script runs, this is a plain email link.
  await page.getByRole('button', { name: profile.action }).first().waitFor();
  return { page, mail, rows };
}

async function fillAndSend(page: Page, profile: DiscoveryProfile, button: string) {
  await page.getByRole('button', { name: profile.action }).first().click();
  const form = page.getByRole('dialog');
  await form.getByLabel(routeCopy.name).fill('Test Organiser');
  await form.getByLabel(routeCopy.email).fill('organiser@example.com');
  if (profile.intent === 'speaking') {
    await form.getByLabel('Event or organisation').fill('Test Summit');
    await form.getByLabel('Date and city').fill('12 March, Leeds');
  }
  await form.getByLabel(routeCopy.message).fill('Two hundred people in retail.');
  await form.getByRole('button', { name: button }).click();
}

/** The layout rules mobile:check holds the homepage to, on the page that carries the speaking form. */
async function fitsAPhone(page: Page, label: string) {
  await page.waitForFunction(() => document.body.offsetWidth <= 460, null, { timeout: 3000 }).catch(() => undefined);
  const { width, scrollWidth, clientWidth } = await page.evaluate(() => ({
    width: document.body.offsetWidth,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  assert(width >= 320 && width <= 460, `${label}: laid out at ${width}px, not at phone width`);
  assert(scrollWidth <= clientWidth + 1, `${label}: ${scrollWidth}px of page on a ${clientWidth}px screen`);
}

// The subjects are written out here on purpose. Control Center finds a speaking enquiry in the
// inbox by "Speaking enquiry:", so a reworded subject would drop it from Krish's list unseen.
const speaking = {
  subject: 'Speaking enquiry: Test Summit',
  row: { kind: 'enquiry', placement: 'ask-form', name: 'Test Organiser', event: 'Test Summit', event_when: '12 March, Leeds' },
};
const leadership = {
  subject: 'Leadership or advisory enquiry',
  row: { kind: 'enquiry', placement: 'leadership', name: 'Test Organiser', event: 'Leadership or advisory enquiry' },
};

const laptop = ['Desktop 1440', { viewport: { width: 1440, height: 900 } }] as const;
const visits = [
  ...[...phones, laptop].map(([device, settings]) => ({ device, settings, profile: speakerProfile, want: speaking })),
  { device: phones[0][0], settings: phones[0][1], profile: executiveProfile, want: leadership },
];

try {
  for (const { device, settings, profile, want } of visits) {
    const label = `${profile.path} on ${device}`;
    const { page, mail, rows } = await open(profile, settings, true);
    if (device !== laptop[0]) await fitsAPhone(page, label);
    await fillAndSend(page, profile, routeCopy.send);
    await page.getByRole('heading', { name: routeCopy.accepted }).waitFor();
    assert.equal(mail.length, 1, `${label}: one email`);
    assert.deepEqual(mail[0].to, [site.email], `${label}: to the published address`);
    assert.equal(mail[0].reply_to, 'organiser@example.com', `${label}: replies reach the organiser`);
    assert.equal(mail[0].subject, want.subject, `${label}: the subject Control Center looks for`);
    assert.equal(rows.length, 1, `${label}: one row counted`);
    assert.partialDeepStrictEqual(rows[0], { ...want.row, landing: profile.path }, `${label}: the row counted`);
    console.log(`  ok    ${label}: asked, emailed and counted once`);
    await page.context().close();
  }

  // With no mail provider set, the form hands over to the visitor's own mail app and still counts the enquiry.
  const { page, mail, rows } = await open(speakerProfile, phones[0][1], false);
  await fillAndSend(page, speakerProfile, routeCopy.mailAction);
  const draft = new URL(await page.getByRole('link', { name: routeCopy.retryMail }).getAttribute('href') ?? '');
  assert.equal(draft.protocol + draft.pathname, `mailto:${site.email}`);
  assert.equal(draft.searchParams.get('subject'), speaking.subject);
  assert.equal(mail.length, 0);
  assert.equal(rows.length, 1);
  console.log('  ok    /ai-keynote-speaker without a mail provider: the draft opens and the enquiry is counted');
} finally {
  await browser.close();
  await build.close();
}
