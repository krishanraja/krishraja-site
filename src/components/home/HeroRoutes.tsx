import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from 'react';
import { heroRoutes, routeCopy, type HeroRoute } from '@/content/hero-routes';

const interval = 6500;
const last = heroRoutes.length;
const wrap = (index: number) => (index + last) % last;

function RouteTarget({ route, children, className, onOngoing, featured = false }: {
  route: HeroRoute; children: ReactNode; className: string; onOngoing: () => void; featured?: boolean;
}) {
  const props = {
    className, 'aria-label': route.title + ', ' + route.detail, 'data-route': route.id,
  };
  if (!route.href) return <button {...props} type="button" aria-haspopup="dialog" onClick={onOngoing}>{children}</button>;
  const external = route.href.startsWith('https:');
  return <a {...props} href={route.href}
    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    onClick={!external ? () => requestAnimationFrame(() => document.querySelector<HTMLElement>('#lightning-lessons h2')?.focus({ preventScroll: true })) : undefined}
    data-featured={featured || undefined}>{children}</a>;
}

export function HeroRoutes({ onOngoing }: { onOngoing: () => void }) {
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [foreground, setForeground] = useState(!document.hidden);
  const [reduce, setReduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [announcement, setAnnouncement] = useState('');
  const root = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const ignoreClickUntil = useRef(0);
  const route = heroRoutes[current];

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

  useEffect(() => {
    if (hovered || keyboardFocused || reduce || !visible || !foreground) return;
    const timer = window.setTimeout(() => setCurrent(i => wrap(i + 1)), interval);
    return () => clearTimeout(timer);
  }, [current, hovered, keyboardFocused, reduce, visible, foreground]);

  function select(index: number) {
    setCurrent(index);
    setAnnouncement(heroRoutes[index].title + ', ' + heroRoutes[index].detail);
  }
  function step(delta: number) { select(wrap(current + delta)); }
  function focus(event: FocusEvent<HTMLElement>) {
    if ((event.target as HTMLElement).matches(':focus-visible')) setKeyboardFocused(true);
  }
  function openOngoing() {
    onOngoing();
  }
  const rotating = !reduce && !hovered && !keyboardFocused && visible && foreground;
  return (
    <section ref={root} className="mr-route" aria-label={routeCopy.region} data-current={route.id}
      data-rotating={rotating || undefined}
      style={{ '--mr-interval': interval + 'ms' } as CSSProperties}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') setHovered(false); }}
      onPointerDownCapture={() => setKeyboardFocused(false)}
      onFocusCapture={focus}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeyboardFocused(false); }}
      onKeyDown={e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const indexLink = (e.target as HTMLElement).closest('.mr-index');
        const mainLink = (e.target as HTMLElement).closest('.mr-mainlink');
        step(delta);
        if (indexLink) {
          root.current?.querySelector<HTMLElement>('.mr-index[data-route="' + heroRoutes[wrap(current + delta)].id + '"]')?.focus();
        } else if (mainLink) {
          requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.mr-mainlink')?.focus());
        }
      }}>
      <div className="mr-feature"
        onTouchStart={e => { const t=e.changedTouches[0]; touch.current={x:t.clientX,y:t.clientY}; }}
        onTouchEnd={e => {
          if (!touch.current) return;
          const t=e.changedTouches[0], dx=t.clientX-touch.current.x, dy=t.clientY-touch.current.y; touch.current=null;
          if (Math.abs(dx)>38 && Math.abs(dx)>Math.abs(dy)*1.45) { ignoreClickUntil.current=performance.now()+500; step(dx<0?1:-1); }
        }}
        onTouchCancel={() => { touch.current=null; }}
        onClickCapture={e => { if(performance.now()<ignoreClickUntil.current) { e.preventDefault(); e.stopPropagation(); } }}>
        {/* One button, a square label. Every title sits in the same cell and only the chosen one shows,
            so the button keeps the size of the longest and choosing a route never moves the page. */}
        <RouteTarget route={route} className="h-btn mr-mainlink" onOngoing={openOngoing} featured>
          <span className="mr-stack">
            {heroRoutes.map((item, index) =>
              <span key={item.id} className="mr-title" data-on={index === current || undefined} aria-hidden={index !== current}>{item.title}</span>)}
          </span>
        </RouteTarget>
      </div>
      <nav className="mr-links h-tabs" aria-label={routeCopy.links}>
        {heroRoutes.map((item, index) =>
          <button key={item.id} type="button" data-route={item.id} data-label={item.short} aria-pressed={index === current}
            className={'h-tab mr-index' + (index === current?' mr-current':'')}
            onClick={() => select(index)} onFocus={() => select(index)}>
            <span>{item.short}</span>
          </button>)}
      </nav>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</span>
    </section>
  );
}
