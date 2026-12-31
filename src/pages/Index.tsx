import { useState } from 'react';
import { nav } from '@/content';
import SlideDeck from '@/components/SlideDeck';
import ProofPoints from '@/components/ProofPoints';
import Contact from '@/components/Contact';
import { HomeHero, WaysIn, Channel, InPublic, Sessions } from '@/components/home/sections';
import { System } from '@/components/home/System';
import { AskProvider } from '@/components/home/EnquiryDialog';
import { PageLoader, useReveals } from '@/components/home/shared';
import '@/components/home/home.css';
import '@/components/home/hero-routes.css';
import '@/components/home/hero.css';
import '@/components/home/portrait-reveal.css';
import Footer from '@/components/Footer';
import MobileIndex from '@/components/mobile/MobileIndex';
import { useIsMobileResolved } from '@/hooks/use-mobile';
import { useLandOnSection } from '@/hooks/use-land-on-section';

/**
 * The desktop page as people see it once the loader has gone: every section in
 * order, then the footer. Exported so scripts/generate-static.mts can render
 * the same words into public/index.md.
 */
export const DesktopPage = () => (
  <>
    <main id="main" tabIndex={-1}>
      <HomeHero mobile={false} />
      <WaysIn mobile={false} />
      <SlideDeck />
      <System mobile={false} />
      <Channel mobile={false} />
      <InPublic mobile={false} />
      <Sessions mobile={false} />
      <ProofPoints />
      <Contact />
    </main>

    <Footer />
  </>
);

const DesktopIndex = () => {
  const [ready, setReady] = useState(false);
  useReveals(ready);

  return (
    <AskProvider>
      <div className="home home--d min-h-screen">
        <PageLoader onDone={() => setReady(true)} />
        <a href="#main" className="skip-link">{nav.skipLink}</a>

        <DesktopPage />
      </div>
    </AskProvider>
  );
};

const Index = () => {
  const isMobile = useIsMobileResolved();
  useLandOnSection(isMobile !== undefined);
  if (isMobile === undefined) return <div className="min-h-screen bg-background" />;
  return isMobile ? <MobileIndex /> : <DesktopIndex />;
};

export default Index;
