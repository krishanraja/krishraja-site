import { useEffect, useRef, useState } from 'react';
import { nav, site } from '@/content';

const sections = nav.dockItems;

/**
 * One row, five slots, nothing scrolls.
 *
 * It used to be a rail of nine chips that scrolled sideways under a full-width
 * "Get in touch" button, so the dock stood two rows tall, five of its nine
 * destinations sat off-screen, and it spent 110px of permanent height
 * restating headings the page shows anyway. Contact is the fifth slot, because
 * the site has exactly one ask. Since 10 Dec 2026 it links to the booking
 * address on mindmake.co instead of opening the enquiry form.
 *
 * 25 Dec 2026: an ink bar of words, no icons, the current section underlined
 * in sky.
 */
const MobileActionDock = () => {
  const [activeId, setActiveId] = useState<string>(sections[0].id);
  const barRef = useRef<HTMLDivElement>(null);

  /**
   * Publish the dock's own height so the hero can seat its last row directly
   * above it.
   *
   * Measured rather than written down, because the height is not a constant a
   * stylesheet knows: `env(safe-area-inset-bottom)` adds a home indicator's
   * worth on the phones that have one, and a hard-coded reserve would hide the
   * trust logos behind the dock on exactly those devices. `offsetHeight` is
   * layout pixels, the same unit the hero's minimum height is written in.
   */
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty('--mobile-dock-h', `${el.offsetHeight}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--mobile-dock-h');
    };
  }, []);

  useEffect(() => {
    const targets = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={barRef}
      className="h-dock"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      role="navigation"
      aria-label={nav.dockAria}
    >
      <div>
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`} aria-current={activeId === section.id ? 'true' : undefined}>
            <span>{section.label}</span>
          </a>
        ))}
        <a href={site.links.booking} target="_blank" rel="noopener noreferrer" data-placement="dock">
          <span>{nav.ctaLabel}</span>
        </a>
      </div>
    </div>
  );
};

export default MobileActionDock;
