import type { HomeContent } from './types';
import { site } from './site';
import { portfolio } from './portfolio';
import { executiveProfile, speakerProfile } from './discovery';

/**
 * The homepage built on 9 Nov 2026, approved by Krish round by round in review.
 *
 * Every line here is either one he wrote in review ("Your AI Chief of Staff.",
 * "Book an immersion session", "What's coming in AI, before it's obvious.") or
 * an existing approved string reused from its own module. The section title and
 * the three card titles are his wording of 9 Nov 2026 ("Your AI Chief of Staff",
 * "Educate and inspire your team on what's next.", "Build your growth engine for
 * an AI era.", "Keep up to date with live business learnings.").
 *
 * The three ways in keep one anatomy on purpose: title, one line, one button.
 * Krish rejected the first version for carrying three or four blocks of text
 * per card and for headers that sat differently on each card.
 *
 * 31 Dec 2026: all three are the same holo card again, each with a picture that
 * moves (Krish: the redraw of 25 Dec left them "outdated and visually stunted").
 * The Mindmake film is the one on mindmake.co; the channel shows the splash from
 * makeyourmindup.ai. Every line and link is one the site already carried.
 */

const MYMU = 'https://home.makeyourmindup.ai';
const channelLine = 'What’s coming in AI, before it’s obvious.';
const youtube = { label: 'YouTube', href: 'https://www.youtube.com/@makeyourmind-up' } as const;

const engagementFit = {
  lead: 'Leaders I work best with',
  traits: ['curious', 'determined to evolve', 'strong standards', 'imaginative', 'could 10x if they had the fuel to'],
  close: 'I work to 🚀 businesses building the next era of creative, media & entertainment technologies.',
} as const;

export const home: HomeContent = {
  loader: {
    tagline: 'Your AI Chief of Staff.',
    label: 'Loading',
  },
  bitmoji: '/media/home/bitmoji.jpg',

  practice: {
    id: 'build',
    title: 'Your choice of engagement.',
    fit: engagementFit,
    sub: `I work best with leaders who are ${engagementFit.traits.slice(0, -1).join(', ')} and ${engagementFit.traits.at(-1)}. ${engagementFit.close}`,
    options: [
      {
        id: 'speaking',
        label: 'Speaking & immersion sessions',
        title: 'Educate and inspire your team on what’s next.',
        line: 'Speaking & immersion sessions',
        cta: 'Book an immersion session',
        href: site.links.booking,
        more: { label: 'AI keynote talks and speaking footage', href: speakerProfile.path },
        image: '/media/home/stage.jpg',
      },
      {
        id: 'mindmake',
        label: 'Build your AI brain with me',
        title: 'Build your growth engine for an AI era.',
        line: portfolio.primary.description,
        cta: 'See the advisory practice',
        href: site.links.mindmake,
        more: { label: 'Advisory work', href: executiveProfile.path },
        image: '/media/home/mindmake-engine.webp',
        video: '/media/home/mindmake-engine.mp4',
        wordmark: '/media/home/mindmake-wordmark.png',
        wordmarkAlt: 'Mindmake',
      },
      {
        id: 'channel',
        label: 'Subscribe to the channel',
        title: 'Keep up to date with live business learnings.',
        line: channelLine,
        cta: 'Subscribe',
        href: site.links.subscribe,
        more: youtube,
        // The brand's stacked mark, whole and in ink. The splash fills it.
        image: '/media/home/mymu-square-ink.svg',
        wordmarkAlt: 'Make Your Mind Up',
      },
    ],
  },

  channel: {
    id: 'live',
    title: 'Make Your Mind Up',
    sub: channelLine,
    wordmark: '/media/home/mymu-oneline.svg',
    series: [
      { name: 'follow.the.money', day: 'Mon' },
      { name: 'under.the.hood', day: 'Wed' },
      { name: 'mind.the.gap', day: 'Fri' },
    ],
    subscribe: { label: 'Subscribe', href: site.links.subscribe },
    youtube,
    feedUrl: `${MYMU}/feed`,
    youtubeChannelId: 'UCvxmp6eKUqrjGGbCGl7f9-A',
    snapshotLabel: 'Latest episodes',
    // Fallback only. The page asks /api/live first (api/live.js), which reads the
    // Substack and YouTube feeds and caches them at the edge for 30 minutes. This
    // list is what shows if that call fails, so refresh it now and then by hand.
    snapshot: [
      {
        title: 'Why every country wants its own AI, and what that means for your business',
        link: `${MYMU}/p/why-every-country-wants-its-own-ai`,
        date: '2026-11-06',
        series: 'mind.the.gap',
        format: 'Watch now (5 mins)',
        video: 'SxWsxqbrJh4',
      },
      {
        title: 'AI used to reply. Now it acts first. Claude Duet is the start.',
        link: `${MYMU}/p/ai-used-to-reply-now-it-acts-first`,
        date: '2026-11-04',
        series: 'under.the.hood',
        format: 'Listen now',
        video: '2ikBqjPsB7o',
      },
      {
        title: 'Claude’s AI is eating the jobs of its own humans. What does that signal for the rest of us?',
        link: `${MYMU}/p/claudes-ai-is-eating-the-jobs-of`,
        date: '2026-11-02',
        series: 'follow.the.money',
        format: 'Watch now (5 mins)',
        video: 'TXvQmPEGRKs',
      },
      {
        title: 'Can Meta’s Muse or Grok Bot run my life? I tested both.',
        link: `${MYMU}/p/can-metas-muse-or-grok-bot-run-my`,
        date: '2026-10-24',
        format: 'Watch now (5 mins)',
        video: '1nCobSFt2rc',
      },
    ],
  },

  ask: {
    title: 'Tell me about the event.',
    fields: {
      name: 'Name',
      namePlaceholder: 'Your name',
      event: 'Event or organisation',
      eventPlaceholder: 'Event name',
      when: 'Date and city',
      whenPlaceholder: 'When and where',
      message: 'What you have in mind',
      messagePlaceholder: 'The audience, the topic, the format.',
    },
    subjectPrefix: 'Speaking enquiry: ',
    note: 'Opens your email app, addressed to',
    submit: 'Write the email',
    sentTitle: 'Your email is ready to send',
    sentBody: 'If your email app did not open, write to',
    sentOr: 'or',
    sentCall: 'book a call with me',
    close: 'Close',
  },

  swipeHint: 'Swipe for more',
  brainAria: 'The operating system as a brain, one part lit at a time',
  brainPartsAria: 'Parts of the operating system',
  wallFilters: [
    { id: 'all', label: 'All' },
    { id: 'podcast', label: 'Podcasts' },
    { id: 'talk', label: 'Talks' },
    { id: 'press', label: 'Press' },
  ],
};

