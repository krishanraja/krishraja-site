import { lessons } from '@/content';

/**
 * The employer marks under the sessions: a still wall of all twenty-eight, in a
 * white band of its own.
 *
 * It rotated until 25 Dec 2026, because a single row cannot show twenty-eight
 * logos at once and motion was what made the set legible. A wall shows every
 * one of them standing still, seven across on a desktop and four on a phone, so
 * nothing needs to move. The label's words are fixed: see FACTS.md.
 *
 * Its own section with its own id, so the phone height budget measures it
 * instead of adding it to the sessions above.
 */
const AttendeeStrip = () => (
  <section id="attendees" className="h-attend" aria-labelledby="attendees-label">
    <div className="shell">
      <p id="attendees-label">{lessons.attendeesLabel}</p>
      <ul className="h-logos">
        {lessons.attendees.map((b) => (
          // Every derivative is the same 200x72 canvas with the mark scaled to a
          // constant area inside it, so one box sizes all 28 evenly.
          <li key={b.slug}><img src={`/media/brands/${b.slug}.webp`} alt={b.name} loading="lazy" decoding="async" /></li>
        ))}
      </ul>
    </div>
  </section>
);

export default AttendeeStrip;
