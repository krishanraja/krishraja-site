import { useCallback, useEffect, useRef, useState } from 'react';
import BlockTitle from '@/components/home/BlockTitle';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { deck, home } from '@/content';
import { HoloCard, cardRow } from '@/components/home/HoloCard';
import { SlideTurn } from '@/components/home/pictures';

const full = (id: string) => `/media/deck/${id}-1600.webp`;

const deckTitle = (id: string) => deck.decks.find((d) => d.id === id)?.title ?? '';
const deckHref = (id: string) => deck.decks.find((d) => d.id === id)?.href;

/**
 * The full-screen reader.
 *
 * These slides were built for a projector, so this is where one is legible, and
 * where all thirty are: the section itself shows four cards. The two arrows in
 * the bar, the arrow keys and a swipe all move between slides; Escape closes.
 *
 * The arrows are there because the section no longer shows thirty cards to
 * click: without them the counter said "1 / 30" and nothing on screen said how
 * to reach the other twenty-nine.
 */
const Reader = ({
  index,
  onClose,
  onMove,
}: {
  index: number;
  onClose: () => void;
  onMove: (delta: number) => void;
}) => {
  const slide = deck.slides[index];
  const touchX = useRef<number | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const reader = useRef<HTMLDivElement>(null);

  // Focus moves into the reader when it opens; the section puts it back on the row that opened it.
  useEffect(() => { close.current?.focus(); }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
      if (e.key === 'Tab') {
        // The page is still there underneath, so Tab goes round the reader's own controls and never on to it.
        const stops = reader.current?.querySelectorAll<HTMLElement>('button, a[href]');
        if (!stops?.length) return;
        const at = Array.from(stops).indexOf(document.activeElement as HTMLElement);
        const past = e.shiftKey ? at <= 0 : at === stops.length - 1 || at < 0;
        if (!past) return;
        e.preventDefault();
        stops[e.shiftKey ? stops.length - 1 : 0].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose, onMove]);

  const href = deckHref(slide.deck);

  return (
    <div
      ref={reader}
      className="h-reader"
      role="dialog"
      aria-modal="true"
      aria-label={slide.alt}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) onMove(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="bar">
        <span className="t">{deckTitle(slide.deck)}</span>
        <span className="nav">
          <button type="button" onClick={() => onMove(-1)} aria-label="Previous slide">
            <ChevronLeft aria-hidden />
          </button>
          <span className="n" aria-live="polite">
            {index + 1} / {deck.slides.length}
          </span>
          <button type="button" onClick={() => onMove(1)} aria-label="Next slide">
            <ChevronRight aria-hidden />
          </button>
        </span>
        <button type="button" ref={close} onClick={onClose} aria-label="Close">
          <X aria-hidden />
        </button>
      </div>

      <div className="slide">
        <img src={full(slide.id)} alt={slide.alt} />
      </div>

      {href && (
        <div className="more">
          <a className="h-link" href={href} target="_blank" rel="noopener noreferrer">{deck.sessionLabel}</a>
        </div>
      )}
    </div>
  );
};

/** Each talk with its line, and its own slides in deck order: `at` is where each sits among all thirty. */
const talks = deck.lines.flatMap((line) => {
  const first = deck.slides.find((s) => s.id === line.slide);
  if (!first) return [];
  const at = deck.slides.flatMap((s, i) => (s.deck === first.deck ? [i] : []));
  return [{
    id: first.deck,
    title: deckTitle(first.deck),
    line: line.text,
    at,
    pictures: at.map((i) => `/media/deck/${deck.slides[i].id}-640.webp`),
    start: at.indexOf(deck.slides.indexOf(first)),
  }];
});

const TalkCard = ({ talk, n, onOpen }: { talk: (typeof talks)[number]; n: number; onOpen: (index: number, from: HTMLButtonElement) => void }) => {
  // The slide on the card now, so pressing it opens what the reader was looking at.
  const up = useRef(talk.start);
  return (
    <HoloCard
      as="button"
      type="button"
      n={n}
      className="h-say"
      onClick={(e) => onOpen(talk.at[up.current], e.currentTarget)}
      picture={<SlideTurn slides={talk.pictures} start={talk.start} wait={n * 900} onShow={(i) => { up.current = i; }} />}
    >
      <span className="t">{talk.title}</span>
      <span className="l">{talk.line}</span>
    </HoloCard>
  );
};

/**
 * The thinking: four talks, one card each. The picture turns over that talk's own
 * slides, the words are one line from it, and a press opens the reader at the slide
 * showing, so all thirty and the session links stay one press away.
 *
 * It was thirty flickable cards until 25 Dec 2026 and four lines of text until
 * 31 Dec 2026, when Krish said the slides had disappeared and that it diminished the
 * proof. A projector slide is hard to read at card size, so the line is the reading
 * and the slide is the evidence.
 */
const SlideDeck = ({ compact = false }: { compact?: boolean }) => {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const move = useCallback((delta: number) => {
    setOpen((current) => {
      if (current === null) return current;
      return (current + delta + deck.slides.length) % deck.slides.length;
    });
  }, []);

  const shut = useCallback(() => {
    setOpen(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }, []);

  return (
    <section id={deck.id} className="h-sec h-mist">
      <div className="shell">
        <div className="h-sec-head">
          <BlockTitle className="h-h2" text={deck.title} />
          <p className="h-lede">{deck.sub}</p>
        </div>
        <ul className={`hc-row h-says${compact ? ' h-rail mobile-snap-track' : ''}`} {...cardRow(3)}>
          {talks.map((talk, n) => (
            <li key={talk.id}>
              <TalkCard talk={talk} n={n} onOpen={(index, from) => { opener.current = from; setOpen(index); }} />
            </li>
          ))}
        </ul>
        {compact && <p className="h-swipe">{home.swipeHint} &rarr;</p>}
      </div>

      {open !== null && <Reader index={open} onClose={shut} onMove={move} />}
    </section>
  );
};

export default SlideDeck;
