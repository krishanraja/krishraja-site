/**
 * The Markdown copies carry the same words as the pages people see, in the
 * same order, and nothing else. A copy that said something the page does not
 * would be cloaking, so this compares them word for word.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { homeMarkup } from '../../../scripts/generate-static.mjs';
import { decode, visibleWords } from '../../../scripts/markdown-mirror';
import { discoveryProfiles } from '../discovery';
import { site } from '../site';

const root = resolve(__dirname, '../../..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

// Markdown back to plain words: drop link targets, heading and list marks,
// emphasis and escapes. Written apart from the converter on purpose.
const markdownWords = (md: string): string[] =>
  md
    .replace(/\]\((?:https?:|mailto:)[^)\s]*\)/g, ' ')
    .replace(/(^|\s)\[/g, '$1')
    .replace(/^#{1,6} /gm, '')
    .replace(/^\s*- /gm, '')
    .replace(/\*\*/g, '')
    .replace(/\\([\\`*_[\]])/g, '$1')
    .split(/\s+/)
    .filter(Boolean);

const prerender = (html: string) =>
  html.slice(html.indexOf('<!-- content:prerender:start -->'), html.indexOf('<!-- content:prerender:end -->'));

describe('Markdown copies', () => {
  it.each(discoveryProfiles.map((p) => [p.path, p] as const))('%s.md has the words of the page it copies', (_, profile) => {
    const served = prerender(read(profile.path.slice(1) + '/index.html'));
    const md = read('public' + profile.path + '.md');
    const words = visibleWords(served);
    expect(words.length).toBeGreaterThan(100);
    expect(markdownWords(md)).toEqual(words);
    expect(md).toContain(`# ${profile.headline}`);
  });

  it('index.md has the words of the homepage people see', () => {
    const md = read('public/index.md');
    const words = visibleWords(homeMarkup());
    expect(words.length).toBeGreaterThan(500);
    expect(markdownWords(md)).toEqual(words);
  });

  it('the crawler copy in index.html has the words of the homepage people see, and index.md the same', () => {
    const words = visibleWords(homeMarkup());
    const served = visibleWords(prerender(read('index.html')));
    expect(served.length).toBeGreaterThan(500);
    expect(served).toEqual(words);
    expect(markdownWords(read('public/index.md'))).toEqual(served);
    // A reader that only strips the tags reads the same words, none run together.
    const stripped = decode(prerender(read('index.html')).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ''));
    expect(stripped.split(/\s+/).filter(Boolean)).toEqual(words);
  });

  it('every page links its copy, llms.txt lists each copy beside its page, and the sitemap does not', () => {
    const llms = read('public/llms.txt');
    const sitemap = read('public/sitemap.xml');
    for (const [file, page, md] of [
      ['index.html', site.canonical, `${site.url}/index.md`],
      ...discoveryProfiles.map((p) => [p.path.slice(1) + '/index.html', site.url + p.path, site.url + p.path + '.md']),
    ]) {
      expect(read(file)).toContain(`<link rel="alternate" type="text/markdown" href="${md}" />`);
      expect(llms).toContain(`(${md}) (${page})`);
      expect(sitemap).not.toContain('.md<');
    }
  });

  it('llms-full.txt is the three copies, one after another', () => {
    const full = read('public/llms-full.txt');
    for (const file of ['public/index.md', ...discoveryProfiles.map((p) => 'public' + p.path + '.md')]) {
      expect(full).toContain(read(file));
    }
  });

  it('vercel.json only sets headers', () => {
    const config = JSON.parse(read('vercel.json'));
    expect(Object.keys(config).sort()).toEqual(['$schema', 'headers']);
    expect(config.headers[0]).toEqual({
      source: '/(.*)\\.md',
      headers: [{ key: 'Content-Type', value: 'text/markdown; charset=utf-8' }],
    });
  });
});
