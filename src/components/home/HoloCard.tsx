import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';
import { useHolo } from './use-holo';
import './holo.css';

/**
 * The one picture card on this site: a picture under moving foil, then its words.
 *
 * Krish chose it on 31 Dec 2026 ("Holo cards", on "Every picture card but can we
 * just make the corners sharp instead?"). The idea is the tilting card on
 * mindmake.co; the code is this site's own.
 *
 * Every child after the picture is one row, and `.hc-row` (holo.css) gives every
 * card in it the same rows at the same heights. That is what keeps titles level
 * with titles and buttons level with buttons as a phone swipes along: a card
 * cannot drift out of line, whatever its words do. So give each card in a row the
 * same number of children, and tell the row how many (`rows`, the picture included).
 */
type Common = {
  /** What fills the picture: an image, a film, a drawing. Decoration, so it is never the only place a word appears. */
  picture: ReactNode;
  /** Place in its row. Neighbours start at different points of the same loop, so a row never moves in step. */
  n?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};
type Props =
  | (Common & { as?: 'article' | 'div' } & HTMLAttributes<HTMLElement>)
  | (Common & { as: 'a' } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | (Common & { as: 'button' } & ButtonHTMLAttributes<HTMLButtonElement>);

export const HoloCard = ({ as = 'article', picture, n = 0, className = '', style, children, ...rest }: Props) => {
  const ref = useHolo<HTMLElement>();
  const Tag = as as 'article';
  // A button may hold only phrasing content, so its boxes are spans.
  const Box = as === 'button' ? 'span' : 'div';
  return (
    <Tag ref={ref as Ref<HTMLElement>} className={`hc ${className}`.trim()} style={{ ...style, ['--n' as string]: n }} {...(rest as HTMLAttributes<HTMLElement>)}>
      <Box className="hc-in">
        <Box className="hc-pic">
          {picture}
          <span className="hc-foil" aria-hidden="true"><i /></span>
          <span className="hc-glare" aria-hidden="true"><i /></span>
        </Box>
        {children}
      </Box>
    </Tag>
  );
};

/** The props a row of cards needs. `rows` counts a card's children, picture included. */
export const cardRow = (rows: number): { style: CSSProperties } => ({ style: { ['--rows' as string]: rows } });

export default HoloCard;
