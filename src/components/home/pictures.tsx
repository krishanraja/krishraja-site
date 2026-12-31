import { useEffect, useRef, useState } from 'react';

/** The moving pictures inside the holo cards. None of them runs off screen or under reduced motion. */

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A muted loop that loads when it nears the screen and plays only while on it. Its poster is what shows otherwise. */
export const OnScreenVideo = ({ src, poster }: { src: string; poster?: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || still()) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!el.getAttribute('src')) el.src = src; el.play().catch(() => {}); } else el.pause();
    }, { threshold: .2 });
    io.observe(el);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} muted loop playsInline preload="none" poster={poster} aria-hidden="true" />;
};

/**
 * The Make Your Mind Up splash as a loop: ink rising and settling inside the stacked
 * mark, on butter. The mark is the brand's own file, never redrawn here.
 *
 * On makeyourmindup.ai a script draws the waves inside an SVG mask on every frame. Here
 * the mark stands still in full ink and two sheets of butter with a wavy lower edge
 * rise and fall in front of it, which looks the same and moves on transforms alone.
 */
export const RisingInk = ({ mark, alt }: { mark: string; alt: string }) => (
  <span className="ink-rise">
    <img src={mark} alt={alt} loading="lazy" />
    <span className="air back" aria-hidden="true"><i /></span>
    <span className="air front" aria-hidden="true"><i /></span>
  </span>
);

/**
 * A talk's own slides, turning over one at a time while the card is on screen.
 * `onShow` says which is up, so pressing the card opens the slide the reader was looking at.
 */
export const SlideTurn = ({ slides, start, wait, onShow }: { slides: readonly string[]; start: number; wait: number; onShow: (at: number) => void }) => {
  const box = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(start);
  // The one before stays underneath until the next has slid over it.
  const [under, setUnder] = useState(start);
  const show = useRef(onShow);
  show.current = onShow;
  useEffect(() => {
    const el = box.current;
    if (!el || slides.length < 2 || still()) return;
    let timer = 0, live = true, now = start;
    const turn = () => {
      const next = (now + 1) % slides.length;
      const img = new Image();
      const flip = () => { if (!live) return; setUnder(now); setAt(next); now = next; show.current(next); };
      img.onload = flip;
      img.src = slides[next];
      timer = window.setTimeout(turn, 4200);
    };
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (e.isIntersecting) timer = window.setTimeout(turn, 1600 + wait);
    }, { threshold: .4 });
    io.observe(el);
    return () => { live = false; io.disconnect(); window.clearTimeout(timer); };
  }, [slides, start, wait]);
  return (
    <span ref={box} className="slide-turn">
      <img src={slides[under]} alt="" loading="lazy" />
      {at !== under && <img key={at} className="over" src={slides[at]} alt="" />}
    </span>
  );
};
