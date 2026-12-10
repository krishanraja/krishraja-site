/**
 * Every subscribe link (the hero's media route, the channel card and the Make
 * Your Mind Up section) goes to the one tagged address in site.ts, so a reader
 * who subscribes from krishraja.com is credited to it rather than read as
 * unattributed. The go route on makeyourmindup.ai turns from and src into its
 * own utm tags, so the page carries no utm tags of its own.
 *
 * Ruling (Krish, 2026-12-10): all three subscribe links go to
 * makeyourmindup.ai/go/subscribe?from=mm&src=krishraja-home. It replaced the
 * four utm tags per placement of ruling 5.12 (2026-11-14).
 */
import { describe, expect, it } from 'vitest';

import { heroRoutes } from '../hero-routes';
import { home } from '../home';
import { site } from '../site';

const channelCard = home.practice.options.find((o) => o.id === 'channel');
const mediaRoute = heroRoutes.find((r) => r.id === 'media');
const hrefs = [mediaRoute?.href ?? '', channelCard?.href ?? '', home.channel.subscribe.href];

describe('the subscribe links are tagged', () => {
  it('each subscribe link uses the one constant in site.ts', () => {
    expect(hrefs).toEqual([site.links.subscribe, site.links.subscribe, site.links.subscribe]);
  });

  it('the constant is the go route, tagged as coming from this page', () => {
    const url = new URL(site.links.subscribe);
    expect(`${url.origin}${url.pathname}`).toBe('https://makeyourmindup.ai/go/subscribe');
    expect(url.searchParams.get('from')).toBe('mm');
    expect(url.searchParams.get('src')).toBe('krishraja-home');
    expect([...url.searchParams.keys()].filter((k) => k.startsWith('utm_'))).toEqual([]);
  });
});
