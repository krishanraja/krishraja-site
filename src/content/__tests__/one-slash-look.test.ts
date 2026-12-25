/**
 * Two things the One Slash look draws from the content layer, held to it.
 *
 * 1. The thinking section shows four lines, each a slide's own sentence. A line
 *    must name a slide that is in the deck, because its row opens the reader at
 *    that slide, and no talk may be quoted twice.
 * 2. The receipts draw one bar for each unit in a figure. The bars are a picture
 *    of the metric beside them and nothing else, so every number in `units` must
 *    be a number written in that entry's metric, in the same order, and no number
 *    in the metric may be left without its bars.
 *
 * Ruling (Krish, 2026-12-25): this venture takes the look he approved from
 * pictures ("The rest you can upgrade").
 */
import { describe, expect, it } from 'vitest';

import { appearances } from '../appearances';
import { deck } from '../deck';
import { receipts } from '../receipts';

describe('the thinking section quotes real slides', () => {
  it('shows one line from each talk', () => {
    expect(deck.lines).toHaveLength(deck.decks.length);
    const talks = deck.lines.map((line) => deck.slides.find((s) => s.id === line.slide)?.deck);
    expect(new Set(talks).size).toBe(deck.decks.length);
  });

  it.each(deck.lines.map((line) => [line.slide, line.text] as const))('%s is a slide in the deck', (slide, text) => {
    expect(deck.slides.some((s) => s.id === slide)).toBe(true);
    expect(text.trim()).toBe(text);
    expect(text.length).toBeGreaterThan(10);
    // No em dashes, anywhere (CLAUDE.md, hard rules for copy).
    expect(text).not.toMatch(/\u2014/);
  });
});

describe('a receipt draws exactly the numbers in its figure', () => {
  it.each(receipts.achievements.map((a) => [a.metric, a.units] as const))('%s', (metric, units) => {
    // Whole numbers of one or more: $9M -> 9, 18 People -> 18. A $0 start has nothing to draw.
    const inMetric = (metric.match(/\d+/g) ?? []).map(Number).filter((n) => n > 0);
    expect([...units]).toEqual(inMetric);
  });

  it('has a word to show where a figure carries an arrow', () => {
    expect(receipts.rangeWord).toBe('to');
    expect(receipts.achievements.some((a) => a.metric.includes(' → '))).toBe(true);
  });
});

describe('the In public photograph', () => {
  it('is an appearance on the page, with a capture to show', () => {
    const feature = appearances.items.find((a) => a.appearanceId === appearances.featureId);
    expect(feature).toBeDefined();
    expect(feature?.media).toMatch(/^\/media\/appearances\/.+\.webp$/);
  });
});
