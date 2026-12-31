import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import BlockTitle from './BlockTitle';
import { appearances, hero, home, lessons, operate, site, type ChannelItem } from '@/content';
import { asset } from '@/lib/asset-map';
import { useMobileViewport } from '@/hooks/use-mobile';
import { sectionIdForPath } from '@/hooks/use-land-on-section';
import AttendeeStrip from '@/components/AttendeeStrip';
import { Btn, TextLink } from './shared';
import { HoloCard, cardRow } from './HoloCard';
import { OnScreenVideo, RisingInk } from './pictures';
import { useAsk } from './EnquiryDialog';
import { isAhead, shortDate } from '@/lib/upcoming';
import { typeset } from '@/lib/typeset';
import { HeroRoutes } from './HeroRoutes';
import { routeCopy } from '@/content/hero-routes';
import { PortraitStage } from './PortraitStage';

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
 * above the block of offers, so all of it stays clear of the dock: it is how a visitor
 * sees what he does. On a short screen that room is small, and the
 * photograph stops at the least that keeps his face in frame. It is fitted by its
 * width, so that floor is lower on a narrower phone (203px at 390 wide and above): hair to chin is .514 of the width.
 */
type HeroCopy = { toOffers: number; gap: number; strip: number; foot: number; width: number; dock: number };
const OFFERS_CLEAR = 10;
const coverHeight = (screen: number, { toOffers, gap, strip, foot, width, dock }: HeroCopy) => {
  const holds = screen >= 780 ? 292 : screen >= 690 ? 240 : 190;
  const room = screen - dock - toOffers;
  const seated = room - gap - strip - foot;
  // The padding under the logos may run under the dock; the logos themselves may not.
  if (seated + foot - 4 >= holds) return Math.round(Math.min(Math.max(336, width * .86), Math.max(holds, seated)));
  return Math.round(Math.max(Math.min(203, width * .52), room - OFFERS_CLEAR));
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
  // The words under the phone's photograph, measured: down to the foot of the offers, the gap, the logos and the padding under them.
  const copy = useRef<HTMLDivElement>(null);
  const [copySize, setCopySize] = useState<HeroCopy>({ toOffers: 470, gap: 18, strip: 58, foot: 26, width: 400, dock: 56 });
  useLayoutEffect(() => {
    const box = copy.current;
    if (!mobile || !box) return;
    const measure = () => {
      const style = getComputedStyle(box);
      const [main, strip] = Array.from(box.children) as HTMLElement[];
      const now: HeroCopy = {
        toOffers: parseFloat(style.paddingTop) + (main?.offsetHeight ?? 0),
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
    <section id="hero" className="h-hero mp-hero" data-brain-open={brainOpen || undefined} data-wide={wide ? (cover < 262 ? 'low' : 'full') : undefined} data-tiny={mobile && !wide && screen < 600 || undefined} data-short={mobile && !wide && screen < 720 || undefined} data-compact={mobile && !wide && screen < 780 || undefined}>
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
      <div className="shell">
        <div className={`hc-row h-opts${mobile ? ' h-rail mobile-snap-track' : ''}`} {...cardRow(4)}>
          {p.options.map((o, i) => (
            <HoloCard
              key={o.id}
              n={i}
              className="h-opt"
              data-id={o.id}
              picture={
                <>
                  {o.video ? <OnScreenVideo src={o.video} poster={o.image} />
                    : o.id === 'channel' && o.image ? <RisingInk mark={o.image} alt={o.wordmarkAlt ?? ''} />
                    : <img src={o.image} alt="" loading="lazy" />}
                  {o.wordmark && <span className="mk"><img src={o.wordmark} alt={o.wordmarkAlt ?? ''} /></span>}
                </>
              }
            >
              <h3>{o.title}</h3>
              <p className="line">{o.line}</p>
              <div className="acts">
                {o.href ? <Btn label={o.cta} href={o.href} external /> : <Btn label={o.cta} onClick={() => ask('speaking')} />}
                <TextLink label={o.more.label} href={o.more.href} external={/^https?:/.test(o.more.href)} />
              </div>
            </HoloCard>
          ))}
        </div>
        <p className="h-swipe">{home.swipeHint} &rarr;</p>
      </div>
    </section>
  );
};

/* live channel */

const fmtDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

/** One piece: its still, the show and day, the title. The colour behind the words is the series', so it follows a piece wherever the feed puts it. */
const Episode = ({ it, n }: { it: ChannelItem; n: number }) => {
  // hqdefault exists for every video; maxresdefault answers 404 when none was uploaded.
  const still = it.video ? `https://i.ytimg.com/vi/${it.video}/hqdefault.jpg` : it.image;
  return (
    <HoloCard as="a" n={n} className="h-ep" data-series={it.series} href={it.link} target="_blank" rel="noopener noreferrer"
      picture={still ? <img src={still} alt="" loading="lazy" /> : null}>
      <p className="h-meta">{[it.series, fmtDate(it.date)].filter(Boolean).join(', ')}</p>
      <h3>{typeset(it.title)}</h3>
    </HoloCard>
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
  return (
    <section id={c.id} className="h-sec h-live h-ink h-dark">
      <div className="shell">
        <div className="mast">
          <h2><img src={c.wordmark} alt={c.title} /></h2>
          <p className="tag">{c.sub}</p>
        </div>
        <div className={`hc-row h-feed${mobile ? ' h-rail mobile-snap-track' : ''}`} {...cardRow(3)}>
          {/* Keyed by place, not by piece: a card that moved when the live feed replaced the saved list
              took a phone's scroll with it, and the row opened on its oldest piece. */}
          {items.slice(0, 4).map((it, i) => <Episode key={i} it={it} n={i} />)}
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
  const wall = useRef<HTMLUListElement>(null);
  // An entry with no capture on file stays off the page.
  const all = appearances.items.filter((a) => a.media);
  // Filtering never removes a card: matches move to the front and the rest fade back.
  // Same count, same size, so nothing under the wall moves.
  const match = (a: (typeof all)[number]) => filter === 'all' || a.kind === filter;
  const items = [...all.filter(match), ...all.filter((a) => !match(a))];
  // The desktop wall opens on one large card: the chosen photograph while it matches, else the newest that does.
  const lead = items.find((a) => a.appearanceId === appearances.featureId && match(a)) ?? items[0];
  const ordered = mobile ? items : [lead, ...items.filter((a) => a !== lead)];
  // The large card takes four places, so nine cards fill three rows and all twenty-one fill six.
  const limit = open || mobile ? ordered.length : 9;
  const hidden = ordered.length - limit;
  const toggle = () => {
    if (open) head.current?.scrollIntoView({ block: 'start' });
    setOpen(!open);
  };
  const choose = (id: string) => {
    setFilter(id);
    wall.current?.scrollTo({ left: 0 });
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
                <button key={f.id} type="button" className="h-tab" data-label={f.label} aria-pressed={filter === f.id} onClick={() => choose(f.id)}><span>{f.label}</span></button>
              ))}
            </div>
          </div>
        </div>
        <ul ref={wall} className={`hc-row h-wall${mobile ? ' h-rail mobile-snap-track' : ''}`} {...cardRow(3)}>
          {ordered.slice(0, limit).map((a, i) => {
            const on = match(a);
            const big = !mobile && a === lead;
            // An appearance whose page is gone stays on the wall as a plain card, never as a dead link.
            const link = a.href ? { as: 'a' as const, href: a.href, target: '_blank', rel: 'noopener noreferrer', tabIndex: on ? 0 : -1 } : { as: 'div' as const };
            return (
              <li key={a.appearanceId ?? a.title} className={[!on && 'dim', big && 'big'].filter(Boolean).join(' ') || undefined}>
                <HoloCard {...link} n={i} className="h-piece" picture={<img src={big && a.appearanceId === appearances.featureId ? appearances.featureMedia : a.thumb ?? a.media} alt="" loading="lazy" />}>
                  <h3>{a.title}</h3>
                  {/* The year follows the outlet, unless the outlet's own name already carries it (POSSIBLE 2026). */}
                  <p>{a.outlet}{a.year && !a.outlet.includes(a.year) ? `, ${a.year}` : ''}</p>
                </HoloCard>
              </li>
            );
          })}
        </ul>
        {mobile && <p className="h-swipe">{home.swipeHint} &rarr;</p>}
        {!mobile && (open || hidden > 0) && (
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
  const invite = (
    <>
      <h3>{routeCopy.sessionInvite}</h3>
      <p>{routeCopy.sessionLine}</p>
      <Btn label={routeCopy.contact} href={site.links.booking} external tone={mobile ? 'dark' : 'white'} />
    </>
  );
  return (
    <>
      <section id={lessons.id} className="h-sec h-sessions h-sky mr-sessions">
        <div className="shell">
          <div className="h-sec-head">
            <h2 className="h-h2" tabIndex={-1}>{lessons.title}</h2>
            <p className="h-r" style={d(120)}>{lessons.sub}</p>
          </div>
          <ul className={`hc-row h-setlist${mobile ? ' h-rail mobile-snap-track' : ''}${next ? ' has-next' : ''}`} {...cardRow(3)}>
            {next && (
              <li className="next">
                <HoloCard as="a" href={next.link} target="_blank" rel="noopener noreferrer" picture={<img src={next.cover} alt="" loading="lazy" />}>
                  <h3>{next.title}</h3>
                  <p><time dateTime={next.startDate}>{shortDate(next)}</time>{next.description && ` ${next.description}`}</p>
                </HoloCard>
              </li>
            )}
            {lessons.lessons.map((l, i) => (
              <li key={l.link}>
                <HoloCard as="a" n={i + (next ? 1 : 0)} href={l.link} target="_blank" rel="noopener noreferrer" picture={<img src={l.cover} alt="" loading="lazy" />}>
                  <h3>{l.title}</h3>
                  <p>{l.description}</p>
                </HoloCard>
              </li>
            ))}
            {!mobile && <li className="invite">{invite}</li>}
          </ul>
          {mobile && <p className="h-swipe">{home.swipeHint} &rarr;</p>}
          {mobile && <div className="invite">{invite}</div>}
        </div>
      </section>
      <AttendeeStrip />
    </>
  );
};
