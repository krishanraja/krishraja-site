import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import BlockTitle from './BlockTitle';
import { appearances, hero, home, lessons, operate, site, type ChannelItem } from '@/content';
import { asset } from '@/lib/asset-map';
import { useMobileViewportHeight } from '@/hooks/use-mobile';
import { sectionIdForPath } from '@/hooks/use-land-on-section';
import AttendeeStrip from '@/components/AttendeeStrip';
import { Btn, TextLink } from './shared';
import { useAsk } from './EnquiryDialog';
import { isAhead, shortDate } from '@/lib/upcoming';
import { HeroRoutes } from './HeroRoutes';
import { routeCopy } from '@/content/hero-routes';
import { PortraitStage } from './PortraitStage';
import { speakerProfile } from '@/content/discovery';

type Tree = { mobile: boolean };
const d = (ms: number): CSSProperties => ({ ['--d' as string]: `${ms}ms` });
/* hero */

const TrustStrip = () => (
  <div className="h-exp" data-trust-strip>
    <span>{hero.trustLabel}</span>
    <ul>
      {hero.trustLogos.map((l) => (
        <li key={l.alt}><img src={asset(l.asset)} alt={l.alt} /></li>
      ))}
    </ul>
  </div>
);

const HeroLead = () => (
  <p className="mp-sub">
    <span className="mp-context">{operate.title}</span>
  </p>
);

/** The headline's last two words travel together, so it always breaks before "of Staff." and never after "of". */
const tieLastWords = (text: string) => text.replace(/ (\S+)$/, '\u00A0$1');

/**
 * How tall the phone's photograph is: whatever the screen has left once the dock
 * and the words under the photograph are in, between a floor and a ceiling. The
 * floor keeps a face in frame on a short screen, where the logos then sit just
 * under the fold; the ceiling is the approved 336px on a 390px phone, and the
 * same shape on a wider one. Layout pixels throughout, never vh.
 */
const coverHeight = (screen: number, width: number, dock: number, copy: number) => {
  const floor = screen >= 780 ? 292 : screen >= 690 ? 240 : 190;
  const ceiling = Math.max(336, Math.round(width * .86));
  return Math.round(Math.min(ceiling, Math.max(floor, screen - dock - copy)));
};

export const HomeHero = ({ mobile }: Tree) => {
  const enquire = useAsk();
  const brainHash = '#' + operate.id;
  const [brainOpen, setBrainOpen] = useState(() =>
    window.location.hash === brainHash || (!window.location.hash && sectionIdForPath(window.location.pathname) === operate.id));
  useEffect(() => {
    const followHash = () => { if (window.location.hash === brainHash) setBrainOpen(true); };
    const followLink = (event: MouseEvent) => {
      if (!event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
          (event.target as Element | null)?.closest?.('a')?.getAttribute('href') === brainHash) setBrainOpen(true);
    };
    window.addEventListener('hashchange', followHash);
    document.addEventListener('click', followLink);
    return () => {
      window.removeEventListener('hashchange', followHash);
      document.removeEventListener('click', followLink);
    };
  }, [brainHash]);
  const screen = useMobileViewportHeight();
  // The words under the phone's photograph, measured: the two blocks, the gap between them and the padding round them.
  const copy = useRef<HTMLDivElement>(null);
  const [copySize, setCopySize] = useState({ height: 600, width: 400, dock: 56 });
  useLayoutEffect(() => {
    const box = copy.current;
    if (!mobile || !box) return;
    const measure = () => {
      const style = getComputedStyle(box);
      const blocks = Array.from(box.children) as HTMLElement[];
      const height = blocks.reduce((sum, block) => sum + block.offsetHeight, 0)
        + (parseFloat(style.rowGap) || 0) * Math.max(0, blocks.length - 1)
        + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const dock = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mobile-dock-h')) || 56;
      setCopySize(was => was.height === height && was.width === box.offsetWidth && was.dock === dock ? was : { height, width: box.offsetWidth, dock });
    };
    measure();
    const watch = new ResizeObserver(measure);
    Array.from(box.children).forEach(block => watch.observe(block));
    return () => watch.disconnect();
  }, [mobile, screen]);
  const fill = mobile && screen > 0 ? {
    minHeight: `min(calc(${screen}px - var(--mobile-dock-h, 56px)), 940px)`,
    '--cover-height': coverHeight(screen, copySize.width, copySize.dock, copySize.height) + 'px',
  } as CSSProperties : undefined;
  return (
    <section id="hero" className="h-hero mp-hero" data-brain-open={brainOpen || undefined} data-short={mobile && screen < 690 || undefined} data-compact={mobile && screen < 780 || undefined}>
      <div className="mp-layout" style={fill}>
        {mobile && <PortraitStage mobile open={brainOpen} onChange={setBrainOpen}/>}
        <div className="copy mp-copy" ref={copy}>
          <div className="mp-main">
            <h1 className="h-h1 mp-h1">{tieLastWords(hero.h1)}</h1>
            <div className="mp-decision">
              <HeroLead />
              <HeroRoutes onOngoing={() => enquire('ongoing')}/>
            </div>
          </div>
          <TrustStrip/>
        </div>
        {!mobile && <PortraitStage mobile={false} open={brainOpen} onChange={setBrainOpen}/>}
      </div>
    </section>
  );
};

/* your choice of engagement */

export const WaysIn = ({ mobile }: Tree) => {
  const ask = useAsk();
  const p = home.practice;
  return (
    <section id={p.id} className="h-sec">
      <div className="shell">
        <div className="h-sec-head">
          <BlockTitle className="h-h2 h-h2--two" text={p.title} />
          <div className="engagement-fit h-r" style={d(120)}>
            {/* One sentence to the eye; a labelled list of five to anything that reads the page. */}
            <div className="engagement-qualities">
              <span id="engagement-fit-label">{p.fit.lead}</span>
              <ul role="list" aria-labelledby="engagement-fit-label">
                {p.fit.traits.map(trait => <li key={trait}>{trait}</li>)}
              </ul>
            </div>
            <p>{p.fit.close}</p>
          </div>
        </div>
      </div>
      <div className={mobile ? 'shell' : undefined}>
        <div className={`h-opts${mobile ? ' h-rail mobile-snap-track' : ''}`}>
          {p.options.map((o, i) => {
            const button = o.href
              ? <Btn label={o.cta} href={o.href} external />
              : <Btn label={o.cta} onClick={() => ask('speaking')} />;
            return o.image ? (
              <article key={o.id} className="h-opt h-lead" data-id={o.id}>
                <div className="ph"><img src={o.image} alt="" loading="lazy" /></div>
                <div className="tx">
                  <h3>{o.title}</h3>
                  <p className="line">{o.label}</p>
                  {button}
                  {o.id === 'speaking' && <TextLink label="AI keynote talks and speaking footage" href={speakerProfile.path} />}
                </div>
              </article>
            ) : (
              <article key={o.id} className="h-opt h-col h-r" data-id={o.id} style={d(i * 90)}>
                {o.wordmark && <span className="mk"><img src={o.wordmark} alt={o.wordmarkAlt ?? ''} /></span>}
                <h3>{o.title}</h3>
                {o.line && <p className="line">{o.line}</p>}
                {button}
              </article>
            );
          })}
        </div>
        <p className="h-swipe">{home.swipeHint} &rarr;</p>
      </div>
    </section>
  );
};

/* live channel */

const fmtDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

/** One piece as a square colour tile. The colour is the series', so it follows a piece wherever the feed puts it. */
const Episode = ({ it, lead, same }: { it: ChannelItem; lead: boolean; same: boolean }) => {
  const meta = <p className="h-meta">{[it.series, fmtDate(it.date)].filter(Boolean).join(', ')}{lead && it.format ? `. ${it.format}` : ''}</p>;
  return (
    <a className={`h-ep${lead ? ' lead' : ''}`} data-series={it.series} data-same={same || undefined} href={it.link} target="_blank" rel="noopener noreferrer">
      {lead && meta}
      <h3>{it.title}</h3>
      {!lead && meta}
    </a>
  );
};

export const Channel = ({ mobile }: Tree) => {
  const c = home.channel;
  const [items, setItems] = useState<readonly ChannelItem[]>(c.snapshot);
  useEffect(() => {
    let live = true;
    fetch('/api/live').then((r) => (r.ok ? r.json() : null)).then((j) => { if (live && Array.isArray(j) && j.length >= 4) setItems(j); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const four = items.slice(0, 4);
  const rest = four.slice(1);
  return (
    <section id={c.id} className="h-sec h-live h-ink h-dark">
      <div className="shell">
        <div className="mast">
          <h2><img src={c.wordmark} alt={c.title} /></h2>
          <p className="tag">{c.sub}</p>
        </div>
        <div className={`h-feed${mobile ? ' h-rail mobile-snap-track' : ''}`}>
          {four[0] && <Episode it={four[0]} lead same={false} />}
          <div className="rest">
            {rest.map((it, i) => <Episode key={it.link} it={it} lead={false} same={i > 0 && (rest[i - 1].series ?? '') === (it.series ?? '')} />)}
          </div>
        </div>
        <p className="h-swipe">{home.swipeHint} &rarr;</p>
        <div className="foot h-acts">
          <Btn label={c.subscribe.label} href={c.subscribe.href} external tone="white" />
          <TextLink label={c.youtube.label} href={c.youtube.href} external />
        </div>
      </div>
    </section>
  );
};

/* in public */

export const InPublic = ({ mobile }: Tree) => {
  const [filter, setFilter] = useState<string>('all');
  const [open, setOpen] = useState(false);
  const head = useRef<HTMLDivElement>(null);
  // The same set the wall of thumbnails showed: an entry with no capture on file stays off the page.
  const all = appearances.items.filter((a) => a.thumb || a.media);
  const feature = all.find((a) => a.appearanceId === appearances.featureId);
  // Filtering never removes a row: matches move to the front and the rest fade back.
  // Same count, same size, so nothing under the list moves.
  const match = (a: (typeof all)[number]) => filter === 'all' || a.kind === filter;
  const items = [...all.filter(match), ...all.filter((a) => !match(a))];
  const limit = open ? items.length : mobile ? 4 : 10;
  const hidden = items.length - limit;
  const toggle = () => {
    if (open) head.current?.scrollIntoView({ block: 'start' });
    setOpen(!open);
  };
  return (
    <section id={appearances.id} className="h-sec">
      <div className="shell">
        <div className="h-sec-head" ref={head}>
          <BlockTitle className="h-h2" text={appearances.title} />
          <div>
            <p className="h-r" style={d(120)}>{appearances.sub}</p>
            <div className="h-tabs" role="group" aria-label={appearances.title}>
              {home.wallFilters.map((f) => (
                <button key={f.id} type="button" className="h-tab" data-label={f.label} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}><span>{f.label}</span></button>
              ))}
            </div>
          </div>
        </div>
        <div className="h-pub">
          {feature && (
            <figure>
              <img src={appearances.featureMedia} alt="" loading="lazy" />
              <figcaption>{feature.title}</figcaption>
            </figure>
          )}
          <ul className="h-wall">
            {items.slice(0, limit).map((a) => {
              const on = match(a);
              // An appearance whose page is gone stays in the list as plain text, never as a dead link.
              const link = a.href ? { href: a.href, target: '_blank', rel: 'noopener noreferrer', tabIndex: on ? 0 : -1 } : null;
              const Piece = link ? 'a' : 'div';
              return (
                <li key={a.appearanceId ?? a.title} className={on ? '' : 'dim'}>
                  <Piece className="h-piece" {...link}>
                    <h3>{a.title}</h3>
                    {/* The year follows the outlet, unless the outlet's own name already carries it (POSSIBLE 2026). */}
                    <p>{a.outlet}{a.year && !a.outlet.includes(a.year) ? `, ${a.year}` : ''}</p>
                  </Piece>
                </li>
              );
            })}
          </ul>
        </div>
        {(open || hidden > 0) && (
          <div className="h-more">
            <Btn label={open ? appearances.lessLabel : `${appearances.moreLabel} (${hidden} more)`} onClick={toggle} />
          </div>
        )}
      </div>
    </section>
  );
};

/* sessions */

export const Sessions = ({ mobile }: Tree) => {
  // The next session, once Krish has announced it in src/content/lessons.ts.
  // Read on mount, so it never shows after it has started.
  const [next] = useState(() => (isAhead(lessons.upcoming, Date.now()) ? lessons.upcoming : null));
  return (
    <>
      <section id={lessons.id} className="h-sec h-sessions h-sky mr-sessions">
        <div className="shell wrap">
          <div className="sd">
            <h2 className="h-h2" tabIndex={-1}>{lessons.title}</h2>
            <p className="h-r" style={d(120)}>{lessons.sub}</p>
            <h3>{routeCopy.sessionInvite}</h3>
            <p>{routeCopy.sessionLine}</p>
            <Btn label={routeCopy.contact} href={site.links.booking} external />
          </div>
          <ol className="h-setlist">
            {next && (
              <li className="h-r next">
                <a href={next.link} target="_blank" rel="noopener noreferrer">
                  <time dateTime={next.startDate}>{shortDate(next)}</time>
                  <h3>{next.title}</h3>{next.description && <p>{next.description}</p>}
                </a>
              </li>
            )}
            {lessons.lessons.map((l, i) => (
              <li key={l.link} className="h-r" style={d((i + (next ? 1 : 0)) * 70)}>
                <a href={l.link} target="_blank" rel="noopener noreferrer">
                  <h3>{l.title}</h3><p>{l.description}</p>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <AttendeeStrip />
    </>
  );
};
