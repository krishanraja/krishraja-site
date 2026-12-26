import { ReactNode } from 'react';
import BlockTitle from '@/components/home/BlockTitle';

/**
 * No eyebrow prop. Every section used to pass one, and because no desktop copy
 * existed to fill it, all eight labels were invented for the slot. The slot is
 * gone, so the temptation is too.
 */
interface MobileSectionProps {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
  tone?: 'default' | 'mist' | 'ink' | 'sky';
}

const tones = { default: '', mist: ' h-mist', ink: ' h-ink h-dark', sky: ' h-sky' };

const MobileSection = ({ id, title, intro, children, tone = 'default' }: MobileSectionProps) => (
  <section id={id} className={`h-sec${tones[tone]}`}>
    <div className="shell">
      <header className="h-sec-head">
        <BlockTitle className="h-h2" text={title} />
        {intro && <p>{intro}</p>}
      </header>
      {children}
    </div>
  </section>
);

export default MobileSection;
