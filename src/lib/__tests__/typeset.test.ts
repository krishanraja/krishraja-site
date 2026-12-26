import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as content from '@/content';
import { executiveProfile, speakerProfile } from '@/content/discovery';
import { typeset } from '../typeset';

/** Every string the content layer exports, with where it is. */
const strings = (value: unknown, path: string, seen = new Set<unknown>()): [string, string][] => {
  if (typeof value === 'string') return [[path, value]];
  if (!value || typeof value !== 'object' || seen.has(value)) return [];
  seen.add(value);
  return Object.entries(value).flatMap(([key, inner]) => strings(inner, `${path}.${key}`, seen));
};

describe('punctuation on the page', () => {
  it('draws a feed title in the site’s own quote marks and changes no word', () => {
    expect(typeset("Claude's AI is eating the jobs of its own humans")).toBe('Claude’s AI is eating the jobs of its own humans');
    expect(typeset("The leaders' guide to 'agents'")).toBe('The leaders’ guide to ‘agents’');
    expect(typeset('Is "good enough" enough?')).toBe('Is “good enough” enough?');
    expect(typeset("What the '90s got right")).toBe('What the ’90s got right');
    expect(typeset('Can Meta’s Muse run my life?')).toBe('Can Meta’s Muse run my life?');
  });

  it('writes every apostrophe in our own copy curly', () => {
    const all = strings({ ...content, executiveProfile, speakerProfile }, 'content');
    expect(all.length).toBeGreaterThan(300);
    expect(all.filter(([, text]) => /[A-Za-z0-9]'([A-Za-z]|\s|$)/.test(text))).toEqual([]);
  });

  it('and in the pages generated from it', () => {
    const profiles = ['executive-profile', 'ai-keynote-speaker'].map((name) => join(process.cwd(), name));
    for (const dir of profiles) for (const file of readdirSync(dir).filter((name) => name.endsWith('.html'))) {
      const text = readFileSync(join(dir, file), 'utf8').replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
      expect(text.match(/\S*[A-Za-z]'[a-z]\S*/g) ?? []).toEqual([]);
    }
  });
});
