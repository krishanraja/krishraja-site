import { Fragment } from 'react';
import { receipts } from '@/content';
import type { Achievement } from '@/content/types';

/**
 * The pieces both trees draw a receipt from, so a figure, its bars and its
 * story are built one way.
 */

/**
 * A string with its arrows shown as the word "to". The arrow stays in the text,
 * for a screen reader, the Markdown copy and anything else that reads the page;
 * the eye gets `receipts.rangeWord` in its place, drawn by CSS from the attribute.
 */
export const Ranged = ({ text }: { text: string }) => {
  const parts = text.split(' → ');
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <> <span className="h-to" data-word={receipts.rangeWord}><span>→</span></span> </>}
          {part}
        </Fragment>
      ))}
    </>
  );
};

/** The headline figure. The one with three words either side of its arrow is set a size down. */
export const Figure = ({ metric }: { metric: string }) => (
  <div className={`h-fig${metric.length > 16 ? ' long' : ''}`}><Ranged text={metric} /></div>
);

/**
 * One bar for each unit in the figure: 9 then 61 for $9M to $61M. A picture of
 * the number beside it, so it is hidden from a screen reader, which has already
 * heard the figure, and it carries no axis, label or claim of its own.
 */
export const UnitBars = ({ units }: { units: Achievement['units'] }) => (
  <div className="h-units h-r" aria-hidden="true">
    {units.map((count, row) => (
      <span key={row}>{Array.from({ length: count }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</span>
    ))}
  </div>
);

/** One bar for each year between the two in a period ("2008-2013" is five). The period beside it says the same in words. */
export const YearBars = ({ period }: { period: string }) => {
  const [from, to] = (period.match(/\d{4}/g) ?? []).map(Number);
  return to > from ? <UnitBars units={[to - from]} /> : null;
};

/**
 * Prose with a number tied to the word it is hyphenated to ("18-person"), so a
 * line never ends on "18-". The characters are untouched: only where the line
 * may turn changes.
 */
export const Prose = ({ text }: { text: string }) => (
  <>{text.split(/(\b\d+-[A-Za-z]+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))}</>
);
