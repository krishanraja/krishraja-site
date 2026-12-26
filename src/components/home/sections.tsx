import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import BlockTitle from './BlockTitle';
import { appearances, hero, home, lessons, operate, site, type ChannelItem } from '@/content';
import { asset } from '@/lib/asset-map';
import { useMobileViewport } from '@/hooks/use-mobile';
import { sectionIdForPath } from '@/hooks/use-land-on-section';
import AttendeeStrip from '@/components/AttendeeStrip';
import { Btn, TextLink } from './shared';
import { useAsk } from './EnquiryDialog';
import { isAhead, shortDate } from '@/lib/upcoming';
import { typeset } from '@/lib/typeset';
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
 * How tall the phone's photograph is. Layout pixels throughout, never vh.
 *
 * The first screen ends in one of two ways, and never through the middle of the logos.
 *
 * Seated: the logos sit whole at the foot of the screen, and the photograph takes
 * what is left, up to the approved 336px on a 390px phone (the same shape on a
 * wider one). That is only done while the photograph keeps a fair height (`holds`).
 *
 * Otherwise the logos start just under the fold and the photograph takes the room
 * above the route tabs, so the button and both rows of tabs stay clear of the dock:
 * the tabs are how a visitor chooses. On a short screen that room is small, and the
 * photograph stops at the least that keeps his face in frame. It is fitted by its
 * width, so that floor is lower on a narrower phone (190px at 390 wide and above).
 */
type HeroCopy = { toTabs: number; gap: number; strip: number; foot: number; width: number; dock: number };
const TABS_CLEAR = 10;
const coverHeight = (screen: number, { toTabs, gap, strip, foot, width, dock }: HeroCopy) => {
  const holds = screen >= 780 ? 292 : screen >= 690 ? 240 : 190;
  const room = screen - dock - toTabs;
  const seated = room - gap - strip - foot;
  // The padding under the logos may run under the dock; the logos themselves may not.
  if (seated + foot - 4 >= holds) return Math.round(Math.min(Math.max(336, width * .86), Math.max(holds, seated)));
  return Math.round(Math.max(Math.min(190, width * .487), room - TABS_CLEAR));
};

/**
 * Where the photograph sits in a cover shorter than it is wide, as the share of the spare
 * height that is cut off its top (object-position's own percentage). The file is square: his
 * hair starts .067 of the way down it and his chin ends at .57. A tall cover keeps the crop
 * in the approved picture. A shorter one lets go of the space over his head and no more, so
 * his hair is not sliced, unless the chin would be lost: on the shortest screens that wins.
 */
const coverTop = (height: number, width: number) => {
  const spare = width - height;
  if (spare <= 0) return 22;
  const cut = Math.max(Math.min(spare * .22, width * .055), width * .6 - height);
  return Math.round(cut / spare * 1000) / 10;
};

/**
 * A phone on its side, or a window made that shape by zooming in: the words go left and the
 * portrait right, as on a desktop, because stacked they never share a screen that is 300px tall.
 * The portrait stops at the top of the dock, so the curl and its label are on the first screen. In a
 * taller window it would grow until the cut reached his face, so there it stops early and the logos'
 * line (58px) sits whole above the dock instead.
 */
const SIDE_BY_SIDE = 560;
const STAGE_SHARE = .44;
const isWide = (width: number, height: number) => width >= SIDE_BY_SIDE && height < width * 1.15;
const wideCover = (width: number, height: number, dock: number) => {
  const room = height - dock, tallest = width * STAGE_SHARE * 1.35;
  return Math.round(Math.max(160, room <= tallest ? room : Math.min(tallest, room - 58)));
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
  const { width: across, height: screen } = useMobileViewport();
  const wide = mobile && isWide(across, screen);
  // The words under the phone's photograph, measured: down to the foot of the tabs, the gap, the logos and the padding under them.
  const copy = useRef<HTMLDivElement>(null);
  const [copySize, setCopySize] = useState<HeroCopy>({ toTabs: 470, gap: 18, strip: 58, foot: 26, width: 400, dock: 56 });
  useLayoutEffect(() => {
    const box = copy.current;
    if (!mobile || !box) return;
    const measure = () => {
      const style = getComputedStyle(box);
      const [main, strip] = Array.from(box.children) as HTMLElement[];
      const now: HeroCopy = {
        toTabs: parseFloat(style.paddingTop) + (main?.offsetHeight ?? 0),
        gap: parseFloat(style.rowGap) || 0,
        strip: strip?.offsetHeight ?? 0,
        foot: parseFloat(style.paddingBottom),
        width: box.offsetWidth,
        dock: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mobile-dock-h')) || 56,
      };
      setCopySize(was => (Object.keys(now) as (keyof HeroCopy)[]).every(key => was[key] === now[key]) ? was : now);
    };
    measure();
    const watch = new ResizeObserver(measure);
    Array.from(box.children).forEach(block => watch.observe(block));
    return () => watch.disconnect();
  }, [mobile, screen, wide]);
  const cover = wide ? wideCover(across, screen, copySize.dock) : coverHeight(screen, copySize);
  const fill = mobile && screen > 0 ? {
    minHeight: wide ? undefined : `min(calc(${screen}px - var(--mobile-dock-h, 56px)), 940px)`,
    '--cover-height': cover + 'px',
    '--cover-top': (wide ? 20 : coverTop(cover, copySize.width)) + '%',
  } as CSSProperties : undefined;
  return (
    <section id="hero" className="h-hero mp-hero" data-brain-open={brainOpen || undefined} data-wide={wide ? (cover < 262 ? 'low' : 'full') : undefined} data-short={mobile && !wide && screen < 720 || undefined} data-compact={mobile && !wide && screen < 780 || undefined}>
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

/** The three shows with a colour of their own (home.css). A piece from no series, or from one not named here, takes the fourth. */
const shows = ['mind.the.gap', 'under.the.hood', 'follow.the.money'];
const tileColour = (it: ChannelItem) => (it.series && shows.includes(it.series) ? it.series : '');

/**
 * One piece as a square colour tile. The colour is the series', so it follows a piece wherever the feed puts it.
 * `same` says the tile above is the same colour, `sameLead` that the lead tile beside it is: each gets an ink rule
 * on that side, or two tiles would read as one block.
 */
const Episode = ({ it, lead, same, sameLead }: { it: ChannelItem; lead: boolean; same: boolean; sameLead: boolean }) => {
  const meta = <p className="h-meta">{[it.series, fmtDate(it.date)].filter(Boolean).join(', ')}{lead && it.format ? `. ${it.format}` : ''}</p>;
  return (
    <a className={`h-ep${lead ? ' lead' : ''}`} data-series={it.series} data-same={same || undefined} data-same-lead={sameLead || undefined} href={it.link} target="_blank" rel="noopener noreferrer">
      {lead && meta}
      <h3>{typeset(it.title)}</h3>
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
          {four[0] && <Episode it={four[0]} lead same={false} sameLead={false} />}
          <div className="rest">
            {rest.map((it, i) => <Episode key={it.link} it={it} lead={false} same={i > 0 && tileColour(rest[i - 1]) === tileColour(it)} sameLead={tileColour(four[0]) === tileColour(it)} />)}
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
  // An entry with no capture on file stays off the page.
  const all = appearances.items.filter((a) => a.media);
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
