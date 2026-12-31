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
 * Each line says why the engine matters, in plain words, before how it works. The first set only
 * described the task, and Krish called them "very small minded and not very visionary or big picture".
 *
 * TODO(krish): the measured line (repositories, skills, changes merged in a month) waits
 * for your yes in project-documentation/FACTS.md. Until then the section carries no count
 * but the twelve you can see.
 */
export const fleet: FleetContent = {
  id: 'the-system',
  title: 'The AI system\nbehind my work.',
  sub: 'I built twelve engines to carry my taste, judgement, standards and vision further than I can alone. Nothing goes out in my name until I say so.',
  jobs: [
    {
      id: 'watch',
      title: 'Watch',
      engines: [
        { name: 'Observatory', does: 'Sees where AI is heading while there’s still time to act.' },
        { name: 'Answers Engine', does: 'Shows which businesses win when buyers ask AI instead of searching.' },
        { name: 'Music Watcher', does: 'Builds a music brain that grows with my taste.' },
      ],
    },
    {
      id: 'decide',
      title: 'Decide',
      engines: [
        { name: 'Strategist', does: 'Turns a big ambition into something I can test in a week.' },
        { name: 'Divergence Engine', does: 'Pushes my thinking past what everyone else’s AI would say.' },
        { name: 'Compound', does: 'Shows me the big picture of my own money.' },
      ],
    },
    {
      id: 'make',
      title: 'Make',
      engines: [
        { name: 'Content Engine', does: 'Makes what’s coming in AI clear enough to act on.' },
        { name: 'Ghostwriter', does: 'Carries my thinking from my own words to the stage.' },
        { name: 'Krish Clone', does: 'My AI voice and face, checked against the real me.' },
      ],
    },
    {
      id: 'check',
      title: 'Check',
      engines: [
        { name: 'Taste Engine', does: 'Teaches AI what great looks like to me.' },
        { name: 'Humour Engine', does: 'Protects the human part AI still struggles with: wit.' },
        { name: 'Software QA', does: 'Holds everything I build to a standard people can feel.' },
      ],
    },
  ],
};
