import type { NavContent } from './types';
import { discoveryProfiles } from './discovery';

export const nav: NavContent = {
  skipLink: 'Skip to main content',
  brand: 'Krish Raja',
  brandAria: 'Krish Raja - Home',
  navAria: 'Main navigation',
  ctaLabel: 'Get in touch',

  items: [
    { label: 'Mindmake', href: '#build' },
    { label: 'The thinking', href: '#the-thinking' },
    { label: 'Live', href: '#live' },
    { label: 'In public', href: '#selected-work' },
    { label: 'Lessons', href: '#lightning-lessons' },
    { label: 'Receipts', href: '#proof-points' },
  ],

  footerItems: [
    ...discoveryProfiles.map(profile => ({ label: profile.label, href: profile.path })),
    { label: 'How I operate', href: '#how-i-operate' },
    { label: 'Mindmake', href: '#build' },
    { label: 'The thinking', href: '#the-thinking' },
    { label: 'Live', href: '#live' },
    { label: 'In public', href: '#selected-work' },
    { label: 'Contact', href: '#contact' },
  ],

  footerTagline:
    'Sixteen years commercialising content, media and IP businesses. Now building the AI systems that run them.',
  footerRights: 'All rights reserved.',
  sitemapLabel: 'Sitemap',
  linkedInAria: 'LinkedIn profile',

  dockAria: 'Section navigation and primary actions',
  /**
   * Four, plus the contact slot the dock adds itself. Five is the whole row.
   *
   * This was nine chips in a horizontally scrolling rail with a full-width
   * button underneath, so the dock was two rows deep, four of its nine
   * destinations were off-screen at any moment, and it ate 110px of every
   * screen to duplicate headings the page already shows. A phone tab bar is
   * orientation, not a sitemap. Krish's own OS app runs five fixed slots in one
   * row, which is the pattern this now follows.
   */
  dockItems: [
    { id: 'hero', label: 'Home', icon: 'home' },
    { id: 'build', label: 'Mindmake', icon: 'briefcase' },
    { id: 'the-thinking', label: 'Thinking', icon: 'monitor' },
    { id: 'selected-work', label: 'In public', icon: 'award' },
  ],
};
