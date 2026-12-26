import { useCallback, useEffect, useRef, useState } from 'react';
import BlockTitle from '@/components/home/BlockTitle';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { deck } from '@/content';

const full = (id: string) => `/media/deck/${id}-1600.webp`;

const deckTitle = (id: string) => deck.decks.find((d) => d.id === id)?.title ?? '';
const deckHref = (id: string) => deck.decks.find((d) => d.id === id)?.href;

/**
 * The full-screen reader.
 *
 * These slides were built for a projector, so this is where one is legible, and
 * where all thirty are: the section itself shows four lines. The two arrows in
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

/**
 * The thinking: one line from each of four talks, in the slide's own words,
 * beside the talk's title. Each row is a button that opens the reader at that
 * slide, so all thirty slides and the session links stay one press away.
 *
 * It was a flickable deck of thirty cards until 25 Dec 2026. The cards were
 * texture: at card size a projector slide's body text is about two pixels tall,
 * so the section showed thirty pictures of sentences nobody could read. Four
 * sentences set large say what the talks say.
 *
 * `compact` is passed by the mobile tree and changes nothing here now: the two
 * layouts differ only in CSS, under `.home--m` and `.home--d`. It stays so the
 * caller, which knows which tree is rendering, keeps saying so.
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
    <section id={deck.id} className="h-sec h-mist" data-compact={compact || undefined}>
      <div className="shell">
        <div className="h-sec-head">
          <BlockTitle className="h-h2" text={deck.title} />
          <p className="h-lede">{deck.sub}</p>
        </div>
        <ul className="h-says">
          {deck.lines.map((line) => {
            const index = deck.slides.findIndex((s) => s.id === line.slide);
            if (index < 0) return null;
            return (
              <li key={line.slide}>
                <button type="button" className="h-say" onClick={(e) => { opener.current = e.currentTarget; setOpen(index); }}>
                  <span className="t">{deckTitle(deck.slides[index].deck)}</span>
                  <span className="l">{line.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {open !== null && <Reader index={open} onClose={shut} onMove={move} />}
    </section>
  );
};

export default SlideDeck;
