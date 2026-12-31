import { site } from './site';
import { lessons } from './lessons';
import { speakerProfile } from './discovery';

const toolkit = site.links.mindmake + '/2-minute-ai-upgrade-toolkit';

/** The block's top row: the channel, by its own wordmark (Krish, 2026-12-31: "get the wide "Make Your Mind Up" logo into the button instead of just the text mark"). */
export const leadRoute = {
  id: 'media', action: 'Subscribe to', wordmark: '/media/home/mymu-oneline.svg', wordmarkAlt: 'Make Your Mind Up',
  title: 'Subscribe to Make Your Mind Up', detail: 'My media channel', href: site.links.subscribe,
} as const;

/**
 * Six ways to work with him, each its own link. `short` and `line` are what the tile says, so together
 * they must tell a stranger what it is; `title` is the whole sentence a screen reader hears.
 * `beats` draws how long it lasts: 1 is one sitting, 0 never ends.
 */
export const heroRoutes = [
  { id: 'speaking', short: 'Speaking', line: 'Keynotes', beats: 1, title: 'See the AI keynote talks', detail: 'For your event', href: speakerProfile.path },
  { id: 'immersion', short: 'Immersion', line: 'Team session', beats: 1, title: 'See an AI Immersion Session', detail: 'One-off drop-in · For your team', href: '#' + lessons.id },
  { id: 'sprint', short: 'Sprint', line: '30-day build', beats: 30, title: 'Explore the AI Brain Sprint', detail: '30 days · Build with me', href: site.links.mindmake },
  { id: 'ongoing', short: 'Advisory', line: 'Ongoing', beats: 0, title: 'Discuss a longer-term engagement', detail: 'Ongoing advisory', href: null },
  { id: 'audit', short: 'Audit', line: '6 questions', beats: 6, title: 'Take the AI Judgement Audit', detail: '6 questions', href: toolkit },
  { id: 'modules', short: 'Modules', line: 'Choose one', beats: 1, title: 'Choose an AI Brain module', detail: 'One-off purchase', href: toolkit },
] as const;

export type HeroRoute = typeof heroRoutes[number];

export const routeCopy = {
  portraitAlt: 'Krish Raja',
  openBrain: 'Open my brain',
  mapTabs: ['Revenue', 'System', 'Judgement', 'Build loop'],
  backPortrait: 'Back to portrait',
  region: 'Ways to get started',
  contact: 'Get in touch',
  sessionInvite: 'Bring an AI Immersion Session to your team.',
  sessionLine: 'Tell me who’s in the room and what you want to explore.',
  addressLabel: 'To',
  otherWays: 'Other ways to get in touch',
  name: 'Your name',
  email: 'Your email',
  message: 'What do you have in mind?',
  send: 'Send enquiry',
  close: 'Close',
  general: 'Get in touch',
  immersion: 'AI Immersion Session',
  ongoing: 'Longer-term engagement',
  leadership: 'Leadership or advisory enquiry',
  mailAction: 'Open in email',
  mailHint: 'Press Send in your email app to finish.',
  sending: 'Sending…',
  accepted: 'Your enquiry is on its way.',
  emailReady: 'Your email is ready to send.',
  retryMail: 'Open your draft again',
  failed: 'Delivery could not be confirmed. You can retry or send the same message from your email app.',
};
