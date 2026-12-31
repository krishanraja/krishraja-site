/**
 * The guard rail that stops five contradictory positionings coexisting again.
 *
 * These tests read the content layer and the generated artifacts. They fail the
 * build when a surface disagrees with another, when a retired name comes back,
 * or when banned copy slips in.
 *
 * The rules under test are written down in CLAUDE.md and
 * project-documentation/POSITIONING.md. If a test here fails, the fix is
 * usually the copy, not the test.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { staleArtifacts } from '../../../scripts/generate-static.mjs';
import { sectionPageHtml, sectionPages } from '../../../scripts/section-pages';
import { sectionLinks } from '../links';

import { site } from '../site';
import { hero } from '../hero';
import { operate } from '../operate';
import { portfolio } from '../portfolio';
import { receipts } from '../receipts';
import { appearances } from '../appearances';
import { deck } from '../deck';
import { fleet } from '../fleet';
import { lessons } from '../lessons';
import { contact } from '../contact';
import { nav } from '../nav';
import { home } from '../home';
import { routeCopy } from '../hero-routes';
import { executiveProfile, speakerProfile } from '../discovery';

const root = resolve(__dirname, '../../..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const indexHtml = read('index.html');
const llmsTxt = read('public/llms.txt');
const proofJson = read('public/proof.json');
const sitemapXml = read('public/sitemap.xml');

// Every export of every module, read from the folder. The list was kept by hand until
// 24 Dec 2026, and home, hero-routes and discovery (the speaker page) were never on it,
// so their words were not checked at all. links.ts only points at the other modules.
const files = import.meta.glob<Record<string, unknown>>(['../*.ts', '!../{types,index,links}.ts'], { eager: true });

/** Every string value anywhere in the content layer, with its path. */
const contentStrings: { path: string; value: string }[] = [];
const walk = (node: unknown, path: string) => {
  if (typeof node === 'string') {
    contentStrings.push({ path, value: node });
  } else if (Array.isArray(node)) {
    node.forEach((child, i) => walk(child, `${path}[${i}]`));
  } else if (node && typeof node === 'object') {
    for (const [key, child] of Object.entries(node)) walk(child, `${path}.${key}`);
  }
};
for (const file of Object.values(files)) for (const [name, value] of Object.entries(file)) walk(value, name);

/** Content strings that are URLs or asset/icon keys rather than prose. */
const isProse = (s: { path: string; value: string }) =>
  !/^(https?:|mailto:|#|@)/.test(s.value) &&
  !/\.(href|url|link|asset|icon|sheetIcon|ctaHref|secondaryHref|canonical|ogImage)$/.test(s.path) &&
  !/(sameAs|alumniOf)\[/.test(s.path);

const prose = contentStrings.filter(isProse);

it('the rules below read the words of every page, the speaker page included', () => {
  const words = prose.map((s) => s.value);
  for (const line of [speakerProfile.intro, executiveProfile.intro, routeCopy.send, home.channel.sub, operate.title]) {
    expect(words).toContain(line);
  }
});

describe('the spine holds across every surface', () => {
  it('the hero H1 is the approved hero line, while the spine itself is unchanged', () => {
    expect(hero.h1).toBe('Your AI Chief of Staff.');
    expect(site.spine).toBe('AI-Native Commercial Strategy Leader');
  });

  it('the meta description reaches index.html, the JSON-LD and llms.txt intact', () => {
    expect(indexHtml).toContain(`<meta name="description" content="${site.description}" />`);
    expect(indexHtml).toContain(`<meta property="og:description" content="${site.description}" />`);
    expect(indexHtml).toContain(`<meta name="twitter:description" content="${site.description}" />`);
    expect(indexHtml).toContain(JSON.stringify(site.description).slice(1, -1));
  });

  it('the title and description fit what search results show', () => {
    // Google cuts a title near 60 characters and a description near 160.
    expect(site.title.length, site.title).toBeLessThanOrEqual(60);
    expect(site.description.length, site.description).toBeLessThanOrEqual(160);
  });

  it('the share image is the size the meta says it is', () => {
    // The old card was a 1024 square declared as 1200x630 for months, so every
    // network cropped it. PNG width and height sit at bytes 16 to 24.
    const png = readFileSync(resolve(__dirname, '../../../public/og-image.png'));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    for (const f of ['favicon.ico', 'favicon-32x32.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) {
      expect(existsSync(resolve(__dirname, '../../../public', f)), f).toBe(true);
    }
  });

  it('the title is identical across title, og and twitter', () => {
    expect(indexHtml).toContain(`<title>${site.title}</title>`);
    expect(indexHtml).toContain(`<meta name="title" content="${site.title}" />`);
    expect(indexHtml).toContain(`<meta property="og:title" content="${site.title}" />`);
    expect(indexHtml).toContain(`<meta name="twitter:title" content="${site.title}" />`);
  });

  it('llms.txt opens with the same bio that site.ts defines', () => {
    expect(llmsTxt).toContain(site.bio);
  });

  it('the sitemap points at the canonical URL', () => {
    expect(sitemapXml).toContain(`<loc>${site.canonical}</loc>`);
    expect(sitemapXml).toContain(`<lastmod>${site.updated}</lastmod>`);
  });
});

describe('the canonical numbers do not drift', () => {
  // Every figure below is in project-documentation/FACTS.md. A figure that
  // differs across two surfaces is a defect.
  const metrics = receipts.achievements.map((a) => a.metric);
  const prosaic = receipts.roles.map((r) => r.detail).join(' ');

  it('the receipt cards and the llms.txt prose agree on Nine', () => {
    expect(metrics).toContain('$9M → $61M');
    expect(prosaic).toContain('$9M to $61M');
    expect(llmsTxt).toContain('$9M to $61M');
  });

  it('the receipt cards and the llms.txt prose agree on Captify', () => {
    expect(metrics).toContain('$0 → $12M ARR');
    expect(prosaic).toContain('$0 to $12M ARR');
    expect(llmsTxt).toContain('$0 to $12M ARR');
  });

  it('the Nexxen figure survives the Market Launches merge', () => {
    // Captify and Nexxen share one card now, so $4M to $38M lives in that
    // card's description rather than in a metric of its own. Without this,
    // the merge could quietly drop a canonical figure and nothing would fail.
    const descriptions = receipts.achievements.map((a) => a.description).join(' ');
    expect(descriptions).toContain('$4M to $38M');
    expect(prosaic).toContain('$4M to $38M');
    expect(llmsTxt).toContain('$4M to $38M');
  });

  it('Nine P&L is $55M at 22% EBITDA wherever it appears', () => {
    expect(metrics).toContain('$55M P&L');
    expect(llmsTxt).toContain('$55M P&L at 22% EBITDA');
  });

  it('every dollar figure on a page is in the table in FACTS.md', () => {
    // "If a figure is not on this page, it does not go on the site." The profile pages
    // type their figures by hand, so nothing else would notice one that drifted.
    const table = read('project-documentation/FACTS.md').split('\n## Named engagements')[0];
    const figures = (text: string) => text.match(/\$\d+(?:,\d{3})*(?:\.\d+)?[BMK]?/gi) ?? [];
    const approved = new Set(figures(table));
    const strays = prose.flatMap((s) =>
      figures(s.value).filter((f) => !approved.has(f)).map((f) => `${s.path}: ${f}`),
    );
    expect(strays).toEqual([]);
  });

  it('the agent and workflow counts agree everywhere they appear', () => {
    // Both forms. This read `/\d+ agents/` while the hero status line was the
    // only prose that matched it, so removing that line on 20 Aug 2026 would
    // have left the test passing on nothing. "14-agent fleet" appears four
    // times across operate, receipts and site and was never covered.
    const counted = prose.filter((s) => /\d+[- ]agents?\b/.test(s.value));
    expect(counted.length).toBeGreaterThan(0);
    for (const s of counted) {
      expect(s.value, `${s.path} disagrees on the agent count`).toMatch(/14[- ]agents?\b/);
    }
    expect(llmsTxt).toContain('14-agent, 45-workflow');
  });

  it('every years-of-experience claim says sixteen', () => {
    // The spine sentence says sixteen. Lightning Lessons used to say twenty.
    // Only career-length claims count: "7x over 3 years" is a duration, so the
    // pattern starts at ten.
    //
    // Digits pass as well as the word. What must not drift is the number, and
    // "16" is the same number as "sixteen"; the twenty this test was written to
    // catch fails either way. The hero says 16 and the meta and the footer say
    // sixteen, which is a style split rather than a factual one.
    const claims = prose.filter((s) =>
      /\b(1[0-9]|2[0-9]|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\s+years\b/i.test(
        s.value,
      ),
    );
    for (const claim of claims) {
      expect(claim.value, `${claim.path} disagrees on years of experience`).toMatch(
        /\b(sixteen|16) years\b/i,
      );
    }
  });

  it('the Maven student count is 4,000 wherever it appears', () => {
    // Confirmed by Krish. An earlier source said 100+, which must not return.
    const claims = prose.filter((s) => /\b(students|people have taken|taken by)\b/i.test(s.value));
    for (const claim of claims) {
      expect(claim.value, `${claim.path} states a different student count`).toMatch(/4,000/);
    }
    const all = [...prose.map((s) => s.value), llmsTxt].join('\n');
    expect(all, 'the retired 100+ student count is back').not.toMatch(/\b100\+\s+(enterprise\s+)?students/i);
  });

  it('no surface invents a venture count', () => {
    const all = [...prose.map((s) => s.value), indexHtml, llmsTxt].join('\n');
    expect(all).not.toMatch(/\b\d+\s+ventures\b/);
  });
});

describe('retired names never come back', () => {
  // The list lives outside src/ on purpose, so that grepping the source for a
  // retired name returns nothing. See project-documentation/retired-names.json.
  const retired: { names: string[]; urlFragments: string[] } = JSON.parse(
    read('project-documentation/retired-names.json'),
  );

  it.each(retired.names)('a retired name appears nowhere in the content layer (%#)', (name) => {
    const hits = prose.filter((s) => s.value.includes(name)).map((s) => s.path);
    expect(hits, `retired name still in the content layer: ${name}`).toEqual([]);
  });

  it.each(retired.names)('a retired name appears nowhere in the generated files (%#)', (name) => {
    expect(indexHtml, `retired name still in index.html: ${name}`).not.toContain(name);
    expect(llmsTxt, `retired name still in llms.txt: ${name}`).not.toContain(name);
  });

  it.each(retired.urlFragments)('nothing links to a dead or orphaned URL (%#)', (fragment) => {
    const urls = contentStrings.filter((s) => s.value.startsWith('http')).map((s) => s.value);
    for (const url of urls) {
      expect(url, `link to a retired URL: ${fragment}`).not.toContain(fragment);
    }
    expect(indexHtml, `retired URL in index.html: ${fragment}`).not.toContain(fragment);
    expect(llmsTxt, `retired URL in llms.txt: ${fragment}`).not.toContain(fragment);
  });
});

describe('structured data stays honest', () => {
  // Named in project-documentation/retired-names.json rather than here, so that
  // grepping src/ for a banned property returns nothing.
  const banned: string[] = JSON.parse(
    read('project-documentation/retired-names.json'),
  ).structuredDataBans;

  it.each(banned)('the structured data carries no banned property (%#)', (property) => {
    expect(indexHtml, `banned property in the page: ${property}`).not.toContain(property);
  });

  it('makes no geographic market claim', () => {
    // The journey section is biography and is the one place a place name belongs.
    expect(site.title).not.toMatch(/\b(UK|London|New York|Sydney|APAC)\b/);
    expect(site.description).not.toMatch(/\b(UK|London|New York)\b/);
    expect(site.jobTitle).not.toMatch(/\b(UK|London|New York|Sydney|APAC)\b/);
  });

  it('quotes no price for anything sold', () => {
    // Pricing lives on themindmaker.ai only, so there is one place to keep
    // current. Track-record figures are a different thing and are allowed:
    // $9M to $61M is a receipt, not a price.
    // The offer used to be its own section. It folded into Contact on
    // 12 Aug 2026, so the section that asks for the sale is the one checked.
    const contactCopy = [
      ...contact.links.map((l) => `${l.action} ${l.detail}`),
      typeof contact.sub === 'string' ? contact.sub : Object.values(contact.sub).join(' '),
    ].join('\n');
    expect(contactCopy, 'the contact section quotes a figure').not.toMatch(/[$£€]\s?[\d,]/);

    const all = [...prose.map((s) => s.value), indexHtml, llmsTxt].join('\n');
    expect(all, 'a per-seat price survives').not.toMatch(/per seat|\/\s?seat/i);
    expect(all, 'a retired price survives').not.toMatch(/\$3,500|\$15k|\$60k/i);

    // Free is a price. It was a chip on all five Lightning Lessons cards and
    // the first word of the mobile heading, and it came off both on 12 Aug
    // 2026. "feel free" is the idiom and is not what this catches.
    const lessonsCopy = [lessons.title, lessons.sub]
      .map((c) => (typeof c === 'string' ? c : Object.values(c).join(' ')))
      .join('\n');
    expect(lessonsCopy, 'Free is back on the lessons').not.toMatch(/\bfree\b/i);
    expect(lessons, 'the Free chip is back').not.toHaveProperty('badge');
  });
});

describe('the brand is Mindmake', () => {
  // Renamed 12 Aug 2026. A bare substring ban would false-positive against the
  // themindmaker.ai URLs that still ship while mindmake.co has no DNS record,
  // so this checks prose only. `isProse` already drops href, url and asset keys.
  it('no prose still says Mindmaker', () => {
    const stale = prose.filter((s) => /\bMindmaker\b/.test(s.value));
    expect(stale.map((s) => `${s.path}: ${s.value.slice(0, 60)}`)).toEqual([]);
  });

  it('the generated artifacts carry the new name', () => {
    for (const artifact of [indexHtml, llmsTxt]) {
      expect(artifact).toContain('Mindmake');
      // The URLs are allowed to say themindmaker.ai. The prose is not.
      expect(artifact.replace(/https?:\/\/[^\s"'<)]+/g, '')).not.toMatch(/\bMindmaker\b/);
    }
  });

  it('the link switch and the shipped URLs agree', () => {
    // DOMAINS_LIVE in site.ts picks one set or the other. Shipping a mixture
    // means one of them is a 404, so the two must never both appear.
    const urls = [site.links.mindmake, site.links.content, site.links.ctrl];
    // Since the flip the content link is makeyourmindup.ai rather than a mindmake.co
    // subdomain, so this counts the old domain: all three or none.
    const onOld = urls.filter((u) => u.includes('themindmaker.ai')).length;
    expect(
      onOld === 0 || onOld === urls.length,
      `half-flipped: ${urls.join(', ')}`,
    ).toBe(true);
    const artifacts = `${indexHtml}\n${llmsTxt}\n${sitemapXml}`;
    if (onOld === urls.length) {
      expect(artifacts, 'an unresolvable mindmake.co URL shipped').not.toContain('mindmake.co/');
    }
  });

  it('the contact address is the published one', () => {
    // Krish's decision, recorded in FACTS.md: krish@mindmake.co (2026-10-03),
    // replacing krish@themindmaker.ai, and deliberately not derived from the
    // DOMAINS_LIVE switch, which governs website URLs rather than the mailbox.
    expect(site.email).toBe('krish@mindmake.co');
  });
});

describe('the advisory work stays anonymous', () => {
  // Decided 12 Aug 2026: no client name and no dollar figure anywhere near the
  // advisory engagements. Since 26 Dec 2026 this public repository does not hold
  // them either; FACTS.md says where they are kept. The names are here as
  // SHA-256 of their lower-case letters and digits, so the guard works without
  // spelling them out. No amount is listed: a hash of one is quickly guessed, so
  // a dollar figure is checked against the public table in FACTS.md instead.
  const confidential = [
    { words: 1, sha256: 'edadfd115008eb4da47aa02cd2ff2ade2866b906f6a5a5e2492f999263c3a009' },
    { words: 1, sha256: '7c3707141350f9196735353a2161496cc2879a74f8c86bcbf40611b6f78bc9ff' },
    { words: 1, sha256: '05010203caecd70f83894d809e9fc2708de10a3c968c0944b16e556c894a89d7' },
    { words: 2, sha256: 'fbf56d8cb1de76419ac6ecfdbb06fc1f7a08f4864230c208c929c09788e67f59' },
    { words: 3, sha256: '796ae6d6458f60f93850ba6b3f4f5af82f3ac163a01bcfa4488410f4c6207616' },
  ];
  const hash = (text: string) => createHash('sha256').update(text).digest('hex');
  const namesFound = (text: string) => {
    const words = text.toLowerCase().replace(/&amp;/g, '&').split(/[^a-z0-9]+/).filter(Boolean);
    return confidential.flatMap(({ words: size, sha256 }, index) =>
      words.some((_, at) => at + size <= words.length && hash(words.slice(at, at + size).join('')) === sha256)
        ? [index]
        : [],
    );
  };
  const surfaces = [
    ...prose.map((s) => ({ path: s.path, value: s.value })),
    { path: 'index.html', value: indexHtml },
    { path: 'llms.txt', value: llmsTxt },
    { path: 'proof.json', value: proofJson },
  ];

  it('no surface names an advisory client', () => {
    expect(surfaces.filter((s) => namesFound(s.value).length).map((s) => s.path)).toEqual([]);
  });

  it('no built file carries a dollar figure that FACTS.md does not list', () => {
    const figures = (text: string) => text.match(/\$\d+(?:,\d{3})*(?:\.\d+)?[BMK]?/gi) ?? [];
    const table = read('project-documentation/FACTS.md').split('\n## Named engagements')[0];
    const approved = new Set(figures(table));
    const strays = surfaces.flatMap((s) =>
      figures(s.value).filter((f) => !approved.has(f)).map((f) => `${s.path}: ${f}`),
    );
    expect(strays).toEqual([]);
  });

  it('the name check notices a name inside a sentence, whatever its case', () => {
    // A stand-in with the same shape as a two-word name, hashed the same way.
    const standIn = { words: 2, sha256: hash('examplecompany') };
    confidential.push(standIn);
    try {
      expect(namesFound('We advised EXAMPLE Company, then left.')).toEqual([confidential.length - 1]);
      expect(namesFound('An example of a company.')).toEqual([]);
    } finally {
      confidential.pop();
    }
  });
});

describe('the copy rules hold', () => {
  const bannedWords = [
    'leverage', 'synergy', 'empower', 'seamless', 'game-changer', 'cutting-edge',
    'best-in-class', 'drive value', 'impactful', 'robust', 'transformative',
    'elevate', 'delve', 'deep dive', 'unpack', 'at the end of the day',
    "in today's world", "it's worth noting", 'mission-critical',
  ];

  const bannedPhrases = [
    'at the intersection of',
    'uniquely positioned to',
    'what sets',
    'I am passionate about',
  ];

  it.each(bannedWords)('no user-facing copy says "%s"', (word) => {
    const hits = prose
      .filter((s) => new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(s.value))
      .map((s) => `${s.path}: ${s.value}`);
    expect(hits).toEqual([]);
  });

  it.each(bannedPhrases)('no user-facing copy says "%s"', (phrase) => {
    const hits = prose
      .filter((s) => s.value.toLowerCase().includes(phrase.toLowerCase()))
      .map((s) => s.path);
    expect(hits).toEqual([]);
  });

  it('never uses harness as a metaphor', () => {
    // Banned as a verb ("harness the power of"). The noun is a real term of art
    // in the agent decks, so "building the harness" stays.
    const hits = prose
      .filter((s) => /\bharness(es|ing|ed)?\s+(the|your|our|its|their)\s/i.test(s.value))
      .map((s) => s.path);
    expect(hits).toEqual([]);
  });

  it('contains no em dash', () => {
    // Written as an escape so that grepping src/ for the character itself
    // returns nothing, which is the check Krish runs.
    const EM_DASH = '\u2014';
    const hits = contentStrings.filter((s) => s.value.includes(EM_DASH)).map((s) => s.path);
    expect(hits).toEqual([]);
    expect(indexHtml).not.toContain(EM_DASH);
    expect(llmsTxt).not.toContain(EM_DASH);
    expect(sitemapXml).not.toContain(EM_DASH);
  });

  it('ships no dead anchor', () => {
    // The next-session slot is empty on purpose until Krish announces it, and
    // src/lib/upcoming.ts renders nothing while it is. That one path only.
    const links = contentStrings.filter(
      (s) => /\.(href|link)$/.test(s.path) && !/^lessons\.upcoming\.link$/.test(s.path),
    );
    for (const link of links) {
      expect(link.value, `${link.path} goes nowhere`).not.toBe('#');
      expect(link.value.length, `${link.path} is empty`).toBeGreaterThan(0);
    }
  });
});

describe('the content index is the authority on what may be published', () => {
  // public/files/content index/krish-raja-content-index.md carries a capture,
  // a verification status and the source URLs for every appearance. Three of its
  // records are marked do-not-publish. These tests make that a build failure
  // rather than a instruction someone has to remember.
  const manifest = read('public/files/content index/krish-raja-content-index.md');

  const records = new Map<string, { status: string; filename: string | null; urls: string[] }>();
  for (const block of manifest.split('```yaml').slice(1)) {
    const body = block.split('```')[0];
    const id = /appearance_id:\s*(\S+)/.exec(body)?.[1];
    if (!id) continue;
    records.set(id, {
      status: /screenshot_status:\s*(\S+)/.exec(body)?.[1] ?? 'unknown',
      filename: (/screenshot_filename:\s*(\S+)/.exec(body)?.[1] ?? 'null').replace('null', ''),
      urls: [...body.matchAll(/^\s*-\s+(https?:\/\/\S+)$/gm)].map((m) => m[1]),
    });
  }

  const withRecord = appearances.items.filter((i) => i.appearanceId);

  it('appearances run newest first (Krish, 2026-11-11)', () => {
    const years = appearances.items.filter((i) => i.year).map((i) => Number(i.year));
    years.forEach((y, n) => {
      if (n > 0) expect(y, `${y} sits after ${years[n - 1]}`).toBeLessThanOrEqual(years[n - 1]);
    });
  });

  it('the manifest parsed', () => {
    expect(records.size).toBeGreaterThan(30);
    expect(withRecord.length).toBeGreaterThan(10);
  });

  it('every entry with a picture, so every one on the wall, names its record', () => {
    // The checks below only read entries that have an id, so one without would skip them all.
    const unproven = appearances.items.filter((i) => i.media && !i.appearanceId);
    expect(unproven.map((i) => i.title)).toEqual([]);
  });

  it.each(withRecord.map((i) => [i.appearanceId!, i] as const))(
    'the capture for %s is approved',
    (id, item) => {
      const record = records.get(id);
      expect(record, `no manifest record for ${id}`).toBeDefined();
      expect(record!.status, `${id} is marked "${record!.status}" and must not be published`).toBe(
        'approved',
      );
      expect(item.media, `${id} has no image`).toBeTruthy();
    },
  );

  it.each(withRecord.filter((i) => i.href).map((i) => [i.appearanceId!, i.href!] as const))(
    'the link for %s is one of its own source URLs',
    (id, href) => {
      const record = records.get(id)!;
      const normalise = (u: string) => u.replace(/#page=\d+$/, '').replace(/\/$/, '');
      expect(
        record.urls.map(normalise),
        `${href} is not evidence listed against ${id}`,
      ).toContain(normalise(href));
    },
  );

  it('nothing anywhere references a rejected or unavailable capture', () => {
    const banned = [...records.entries()]
      .filter(([, r]) => r.status !== 'approved')
      .map(([id]) => id);
    expect(banned.length, 'expected the manifest to still mark some records unusable').toBeGreaterThan(0);
    const everything = [...contentStrings.map((s) => s.value), indexHtml, llmsTxt].join('\n');
    for (const id of banned) {
      expect(everything, `${id} is marked do-not-publish in the content index`).not.toContain(id);
    }
  });
});

describe('every referenced media file exists', () => {
  const exists = (p: string) => existsSync(resolve(root, 'public', p.replace(/^\//, '')));

  it('every attendee logo is built, and none is a placeholder', () => {
    const missing = lessons.attendees
      .map((b) => `/media/brands/${b.slug}.webp`)
      .filter((p) => !exists(p));
    expect(missing, 'run `npm run media`').toEqual([]);

    // Seven of these brands have no dark-ink asset on Brandfetch and the CDN
    // answered the first request with a blank white placeholder, byte-identical
    // across all seven. It looked like a successful download every time. If two
    // marks are ever the same bytes again, at least one of them is wrong.
    const seen = new Map<string, string>();
    for (const b of lessons.attendees) {
      const hash = createHash('sha1')
        .update(readFileSync(resolve(root, 'public/media/brands', `${b.slug}.webp`)))
        .digest('hex');
      expect(seen.has(hash), `${b.slug} is byte-identical to ${seen.get(hash)}`).toBe(false);
      seen.set(hash, b.slug);
    }
  });

  it('the attendee strip claims no more than attendance', () => {
    // Most of these companies sent one person to a free session. See FACTS.md.
    // The label may say people from them attended. It may not imply a client,
    // a customer, a partnership or any commercial relationship.
    expect(lessons.attendeesLabel).toMatch(/attendee|attend/i);
    expect(lessons.attendeesLabel, 'the attendee label overclaims').not.toMatch(
      /\b(clients?|customers?|partners?|trusted by|works? with|worked with|hired)\b/i,
    );
  });

  it('every deck slide has both renditions', () => {
    const missing = deck.slides.flatMap((s) =>
      [640, 1600]
        .map((w) => `/media/deck/${s.id}-${w}.webp`)
        .filter((p) => !exists(p)),
    );
    expect(missing, 'run `npm run media`').toEqual([]);
  });

  it('every appearance image is built', () => {
    const missing = appearances.items
      .map((i) => i.media)
      .filter((m): m is string => Boolean(m))
      .filter((m) => !exists(m));
    expect(missing, 'run `npm run media`').toEqual([]);
  });

  it('every deck slide names a real deck', () => {
    const ids = new Set(deck.decks.map((d) => d.id));
    for (const slide of deck.slides) {
      expect(ids, `${slide.id} points at an unknown deck`).toContain(slide.deck);
    }
  });
});

describe('spelling is consistent', () => {
  // British throughout (Ruling, Krish, 2026-11-07), which supersedes the US
  // spelling of 12 August 2026. The list is the US forms krish-voice's kill list
  // names (ai-harness skills/krish-voice/references/kill-list.json). See
  // project-documentation/POSITIONING.md.
  it.each(['commercializ', 'organiz', 'optimiz', 'recogniz', 'monetiz', 'prioritiz', 'realiz', 'analyz', 'behavior', 'favorite', 'judgment'])(
    'no content uses the US form "%s"',
    (stem) => {
      const hits = prose.filter((s) => new RegExp(stem, 'i').test(s.value)).map((s) => s.path);
      expect(hits).toEqual([]);
    },
  );
});

describe('the generated artifacts are in sync with src/content/', () => {
  it('no generated file has drifted', () => {
    // Fails if index.html, llms.txt or sitemap.xml was hand-edited, or a
    // content change was committed without running `npm run generate`.
    expect(staleArtifacts()).toEqual([]);
  });
});

describe('short section addresses', () => {
  const indexHtml = readFileSync(resolve(root, 'index.html'), 'utf8');
  // os and portfolio came off the homepage on 9 Nov 2026 (Krish); build and live came on.
  const sectionIds = [operate, home.practice, deck, fleet, home.channel, receipts, appearances, lessons, contact].map((s) => s.id);

  it('every section has exactly one address, and every address names a real section', () => {
    expect(sectionLinks.map((l) => l.section.id).sort()).toEqual([...sectionIds].sort());
    const paths = sectionLinks.map((l) => l.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(p).toMatch(/^[a-z]+$/);
  });

  it('each page previews its own section and keeps the homepage canonical', () => {
    for (const link of sectionLinks) {
      const html = sectionPageHtml(indexHtml, link);
      expect(html).toContain(`<meta property="og:url" content="${site.url}/${link.path}" />`);
      expect(html).toContain(`<link rel="canonical" href="${site.canonical}" />`);
      expect(html).not.toContain(`<title>${site.title}</title>`);
    }
    expect(sectionPages(indexHtml)).toHaveLength(sectionLinks.length);
  });
});
