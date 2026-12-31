import { fleet, home } from '@/content';
import type { FleetJob } from '@/content/types';
import { HoloCard, cardRow } from './HoloCard';
import BlockTitle from '@/components/home/BlockTitle';
import './system.css';

const COLS = 13;
const ROWS = 5;
/** The one way through the bars the Decide drawing takes: the row it is on at each column. */
const PATH = [2, 2, 1, 1, 0, 1, 2, 3, 3, 4, 3, 2, 2];

/** When each bar takes its turn, as a share of the loop. The four jobs are one field of bars moving four ways. */
const turn: Record<FleetJob['id'], (col: number, row: number) => number | null> = {
  // A sweep goes across the field and back out from the middle row.
  watch: (c, r) => (c + Math.abs(r - 2) * 1.2) / 18,
  // Every way is there, one is taken.
  decide: (c, r) => (PATH[c] === r ? c / 20 : null),
  // Laid down one at a time from the bottom.
  make: (c, r) => ((ROWS - 1 - r) * COLS + c) / 95,
  // Read line by line; the few that fail stay dark.
  check: (c, r) => ((c * 7 + r * 5) % 11 === 3 ? null : (r * 3 + c * 0.4) / 22),
};

const Field = ({ job }: { job: FleetJob['id'] }) => (
  <svg className="sys-field" data-job={job} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g transform="translate(12 0) skewX(-10.3)">
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const c = i % COLS, r = Math.floor(i / COLS), t = turn[job](c, r);
        return <rect key={i} x={28 + c * 21} y={18 + r * 30} width="11" height="22" className={t === null ? 'off' : undefined} style={t === null ? undefined : { ['--t' as string]: t.toFixed(3) }} />;
      })}
    </g>
  </svg>
);

/** The AI system: four jobs, three engines in each, one line an engine. */
export const System = ({ mobile }: { mobile: boolean }) => (
  <section id={fleet.id} className="h-sec h-sky h-system">
    <div className="shell">
      <div className="h-sec-head">
        <BlockTitle className="h-h2" text={fleet.title} />
        <p className="h-lede">{fleet.sub}</p>
      </div>
      <ul className={`hc-row h-jobs${mobile ? ' h-rail mobile-snap-track' : ''}`} {...cardRow(2 + 3)}>
        {fleet.jobs.map((job, n) => (
          <li key={job.id}>
            <HoloCard n={n} className="h-job" picture={<Field job={job.id} />}>
              <h3>{job.title}</h3>
              {job.engines.map((e) => (
                <p key={e.name}><b>{e.name}</b> <span>{e.does}</span></p>
              ))}
            </HoloCard>
          </li>
        ))}
      </ul>
      {mobile && <p className="h-swipe">{home.swipeHint} &rarr;</p>}
    </div>
  </section>
);
