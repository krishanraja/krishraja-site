import type { FleetContent } from './types';

/**
 * The AI system, twelve engines in four jobs. Krish named eleven of them for this page on
 * 31 Dec 2026 and asked for it "as minimalistically and simply as possible without
 * overloading the screen or someone's ability to understand it"; the content engine is
 * the twelfth.
 *
 * What each one does is read from its own repository's entry in ai-harness
 * (krish-principles, references/capabilities.md). No status, no money, no client, and
 * nothing about what a private engine holds: a name and what it is for, in one line.
 *
 * "Music brain" and the four words in the line under the title are his (31 Dec 2026: "music
 * watcher builds my music brain, and captures my taste, judgement, standards, and vision").
 *
 * TODO(krish): the measured line (repositories, skills, changes merged in a month) waits
 * for your yes in project-documentation/FACTS.md. Until then the section carries no count
 * but the twelve you can see.
 */
export const fleet: FleetContent = {
  id: 'the-system',
  title: 'The AI system\nbehind my work.',
  sub: 'Twelve engines I built around my taste, judgement, standards and vision. Nothing goes out in my name until I say so.',
  jobs: [
    {
      id: 'watch',
      title: 'Watch',
      engines: [
        { name: 'Observatory', does: 'Predicts where AI is heading, then checks if it was right.' },
        { name: 'Answers Engine', does: 'Checks whether AI assistants mention my businesses to buyers.' },
        { name: 'Music Watcher', does: 'Builds my music brain and captures my taste.' },
      ],
    },
    {
      id: 'decide',
      title: 'Decide',
      engines: [
        { name: 'Strategist', does: 'Finds a one-week test when a business goal stalls.' },
        { name: 'Divergence Engine', does: 'Warns me when an idea sounds like everyone else’s.' },
        { name: 'Compound', does: 'Keeps track of my own finances.' },
      ],
    },
    {
      id: 'make',
      title: 'Make',
      engines: [
        { name: 'Content Engine', does: 'Turns research into articles, videos and carousels.' },
        { name: 'Ghostwriter', does: 'Drafts talks and scripts from my own recorded words.' },
        { name: 'Krish Clone', does: 'My AI voice and face, checked against the real me.' },
      ],
    },
    {
      id: 'check',
      title: 'Check',
      engines: [
        { name: 'Taste Engine', does: 'Learns what I like from my own words.' },
        { name: 'Humour Engine', does: 'Checks that my humour reads the way I meant it.' },
        { name: 'Software QA', does: 'Checks my websites and apps on phones and desktops.' },
      ],
    },
  ],
};
