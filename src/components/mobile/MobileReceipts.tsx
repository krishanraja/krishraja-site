import { useState } from 'react';
import MobileSection from './MobileSection';
import { home, receipts } from '@/content';
import { executiveProfile } from '@/content/discovery';
import { Figure, Ranged, UnitBars, YearBars, Prose } from '@/components/Receipts';

type Tab = 'receipts' | 'journey' | 'credentials';

/**
 * The receipts on a phone: three text tabs, and under the first a rail of four
 * ink panels, one figure each. Stacked in full they would run past the 950px a
 * section may take, so the rail stays (Krish's budget, kept on 25 Dec 2026).
 */
const MobileReceipts = () => {
  const [tab, setTab] = useState<Tab>('receipts');

  return (
    <MobileSection id={receipts.id} title={receipts.title} intro={receipts.sub} tone="ink">
      <div className="h-tabs h-rc-tabs" role="group" aria-label={receipts.title}>
        {(['receipts', 'journey', 'credentials'] as Tab[]).map((t) => (
          <button key={t} type="button" className="h-tab" data-label={receipts.tabs[t]} aria-pressed={tab === t} onClick={() => setTab(t)}>
            <span>{receipts.tabs[t]}</span>
          </button>
        ))}
      </div>

      {tab === 'receipts' && (
        <>
          <div className="h-rail h-rc-row mobile-snap-track">
            {receipts.achievements.map((a) => (
              <article key={a.metric} className="h-rc">
                <Figure metric={a.metric} />
                <UnitBars units={a.units} />
                <h3><Ranged text={a.category} /></h3>
                <p><b>{a.context}.</b> <Prose text={a.description} /></p>
              </article>
            ))}
          </div>
          <p className="h-swipe">{home.swipeHint} &rarr;</p>
        </>
      )}

      {tab === 'journey' && (
        <div>
          {receipts.journey.map((l) => (
            <div key={l.city} className="h-j">
              <h3>{l.city}</h3>
              <span>{l.period}</span>
              <YearBars period={l.period} />
              <p><b>{l.role}.</b> {l.story}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'credentials' && (
        <>
          {receipts.engagements.map((e) => (
            <div key={e.name} className="h-j">
              <h3><a className="h-link" href={executiveProfile.path}>{e.name}</a></h3>
              <p><b>{e.role}.</b> <Prose text={e.description} /></p>
            </div>
          ))}
          <ul className="h-creds">
            {receipts.credentials.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </>
      )}
    </MobileSection>
  );
};

export default MobileReceipts;
