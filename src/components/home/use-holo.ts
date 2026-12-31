import { useEffect, useRef } from 'react';

/**
 * Keeps a holo card alive only while somebody can see it, and lets a mouse tip it.
 *
 * The shimmer and the drift are CSS keyframes on transform and opacity (holo.css),
 * so the page's own thread does nothing for them. This hook does two small jobs:
 *
 * 1. One shared observer marks the cards on screen with `data-live`. The rest are
 *    paused, so thirty cards on a page cost what the four in view cost.
 * 2. Where the main pointer is a mouse, the card leans towards it. The lean is
 *    written to `rotate` and `translate`, which the browser adds to the `transform`
 *    the keyframes drive, so the drift carries on underneath and nothing jumps when
 *    the mouse arrives or leaves. A finger never does this: on a phone a swipe
 *    belongs to the row.
 *
 * Neither runs under reduced motion.
 */
let watcher: IntersectionObserver | null = null;
const watch = (el: Element) => {
  watcher ??= new IntersectionObserver((entries) => {
    for (const e of entries) e.target.toggleAttribute('data-live', e.isIntersecting);
  }, { rootMargin: '40px' });
  watcher.observe(el);
  return () => watcher?.unobserve(el);
};

const LEAN = 7;

export const useHolo = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  useEffect(() => {
    const card = ref.current;
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const unwatch = watch(card);
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return unwatch;

    const body = card.querySelector<HTMLElement>('.hc-in');
    const foil = card.querySelector<HTMLElement>('.hc-foil > i');
    const glare = card.querySelector<HTMLElement>('.hc-glare > i');
    let raf = 0, x = 0, y = 0, toX = 0, toY = 0;
    const step = () => {
      x += (toX - x) * .14;
      y += (toY - y) * .14;
      const rest = Math.abs(toX - x) + Math.abs(toY - y) < .002;
      const tip = Math.hypot(x, y);
      if (body) body.style.rotate = tip < .002 ? '' : `${-y} ${x} 0 ${(tip * LEAN).toFixed(2)}deg`;
      if (foil) foil.style.translate = `${(x * 9).toFixed(2)}% 0`;
      if (glare) glare.style.translate = `${(x * 22).toFixed(2)}% ${(y * 22).toFixed(2)}%`;
      raf = rest ? 0 : requestAnimationFrame(step);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const box = card.getBoundingClientRect();
      toX = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width) * 2 - 1));
      toY = Math.max(-1, Math.min(1, ((e.clientY - box.top) / box.height) * 2 - 1));
      go();
    };
    const leave = () => { toX = 0; toY = 0; go(); };
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
    return () => {
      unwatch();
      cancelAnimationFrame(raf);
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', leave);
    };
  }, []);
  return ref;
};
