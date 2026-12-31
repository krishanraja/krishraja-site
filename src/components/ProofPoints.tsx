import BlockTitle from '@/components/home/BlockTitle';
import { receipts } from '@/content';
import { executiveProfile } from '@/content/discovery';
import { Figure, Ranged, UnitBars, YearBars, Prose } from '@/components/Receipts';

/**
 * The receipts on the desktop tree: four ruled rows on ink (the figure, a bar
 * for each unit in it, the story), then the record on white in two columns.
 * The mobile tree draws the same content in MobileReceipts.
 */
const ProofPoints = () => {
  const { achievements, credentials, journey, engagements } = receipts;
  return (
    <>
      <section id={receipts.id} className="h-sec h-ink h-dark">
        <div className="shell">
          <div className="h-sec-head">
            <BlockTitle className="h-h2" text={receipts.title} />
            <p className="h-lede">{receipts.sub}</p>
          </div>
          <div>
            {achievements.map((a) => (
              <article key={a.metric} className="h-rc">
                <Figure metric={a.metric} />
                <UnitBars units={a.units} />
                <div>
                  <h3><Ranged text={a.category} /></h3>
                  <p><b>{a.context}.</b> <Prose text={a.description} /></p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <div className="h-sec">
        <div className="shell h-cv">
          <div>
            <h2>{receipts.journeyHeading}</h2>
            {journey.map((stop) => (
              <div key={stop.city} className="h-j">
                <h3>{stop.city}</h3>
                <span>{stop.period}</span>
                <YearBars period={stop.period} />
                <p><b>{stop.role}.</b> {stop.story}</p>
              </div>
            ))}
          </div>
          <div>
            {engagements.length > 0 && (
              <>
                <h2><a href={executiveProfile.path}>{receipts.engagementsHeading}</a></h2>
                {engagements.map((e) => (
                  <div key={e.name} className="h-j">
                    <h3>{e.name}</h3>
                    <p><b>{e.role}.</b> <Prose text={e.description} /></p>
                  </div>
                ))}
              </>
            )}
            <h2 className="s">{receipts.credentialsHeading}</h2>
            <ul className="h-creds">
              {credentials.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProofPoints;
