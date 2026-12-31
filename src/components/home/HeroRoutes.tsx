import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { heroRoutes, leadRoute, routeCopy, type HeroRoute } from '@/content/hero-routes';

/**
 * Everything Krish offers, in one block: the channel on top, then six ways to work with him.
 *
 * Until 31 Dec 2026 this was one button whose words changed and six text tabs under it. Krish:
 * "It doesn't feel alive enough or make it clear in a small amount of space what I can offer at a
 * glance and it sprawls over two lines on mobile." So nothing is behind a tab now: each offer says
 * what it is and is its own link, one press instead of two. A light crosses the block from offer to
 * offer; it only points, and no word ever changes or hides.
 */
const interval = 3400;

/** How long an offer lasts, drawn: one sitting is one bar, six questions are six, thirty days are thirty. */
const Beats = ({ count }: { count: number }) => (
  <span className="mr-beats" data-endless={count === 0 || undefined} aria-hidden="true">
    {Array.from({ length: count || 14 }, (_, i) =>
      <i key={i} style={{ '--at': count > 1 ? i / count : 0 } as CSSProperties} />)}
  </span>
);

function Tile({ route, state, onOngoing, onPoint }: { route: HeroRoute; state?: 'on' | 'was'; onOngoing: () => void; onPoint: () => void }) {
  const props = {
    className: 'mr-tile', 'data-route': route.id, 'data-state': state,
    'aria-label': `${route.short}, ${route.line}: ${route.title}`,
    onFocus: onPoint,
    onPointerEnter: (e: { pointerType: string }) => { if (e.pointerType === 'mouse') onPoint(); },
  };
  const words: ReactNode = <>
    <strong>{route.short}</strong>
    <span className="mr-line">{route.line}</span>
    <Beats count={route.beats} />
  </>;
  if (!route.href) return <button {...props} type="button" aria-haspopup="dialog" onClick={onOngoing}>{words}</button>;
  return <a {...props} href={route.href}
    {...(route.href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    onClick={route.href.startsWith('#') ? () => requestAnimationFrame(() => document.querySelector<HTMLElement>('#lightning-lessons h2')?.focus({ preventScroll: true })) : undefined}>{words}</a>;
}

export function HeroRoutes({ onOngoing }: { onOngoing: () => void }) {
  // -1 is nobody's turn: the light is resting, as it always is under reduced motion.
  const [{ on, was }, setLight] = useState({ on: -1, was: -1 });
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(!document.hidden);
  const [reduce, setReduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const root = useRef<HTMLElement>(null);
  const light = (next: number) => setLight(now => now.on === next ? now : { on: next, was: now.on });

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setReduce(mq.matches);
    const visibility = () => setForeground(!document.hidden);
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .45 });
    if (root.current) io.observe(root.current);
    mq.addEventListener('change', motion);
    document.addEventListener('visibilitychange', visibility);
    return () => { mq.removeEventListener('change', motion); document.removeEventListener('visibilitychange', visibility); io.disconnect(); };
  }, []);

  const moving = !reduce && !held && visible && foreground;
  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => light((on + 1) % heroRoutes.length), on < 0 ? 900 : interval);
    return () => clearTimeout(timer);
  }, [on, moving]);

  const rest = () => { setHeld(false); if (reduce) light(-1); };
  return (
    <section ref={root} className="mr-route" aria-label={routeCopy.region} data-moving={moving || undefined}
      style={{ '--mr-interval': interval + 'ms' } as CSSProperties}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHeld(true); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') rest(); }}
      onFocusCapture={e => { if ((e.target as HTMLElement).matches(':focus-visible')) setHeld(true); }}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) rest(); }}>
      <div className="mr-board">
        <span className="mr-rim" aria-hidden="true"><i /></span>
        <a className="mr-mainlink" data-route={leadRoute.id} href={leadRoute.href} target="_blank" rel="noopener noreferrer">
          <span>{leadRoute.action}</span>
          <img src={leadRoute.wordmark} alt={leadRoute.wordmarkAlt} width={799} height={89} />
        </a>
        <div className="mr-tiles">
          {heroRoutes.map((route, i) =>
            <Tile key={route.id} route={route} state={i === on ? 'on' : i === was ? 'was' : undefined}
              onOngoing={onOngoing} onPoint={() => light(i)} />)}
        </div>
      </div>
    </section>
  );
}
