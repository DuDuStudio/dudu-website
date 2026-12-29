import { useState } from 'react';
import Nav from './components/Nav';
import ChapterProgressRail from './components/ChapterProgressRail';
import Hero from './components/Hero';
import PanoramicMediaStrips from './components/PanoramicMediaStrips';
import ResearchLabSwitcher from './components/ResearchLabSwitcher';
import HomeRoutes from './components/HomeRoutes';
import ResearchPage from './components/ResearchPage';
import EnterprisePage from './components/EnterprisePage';
import SiteFooter from './components/SiteFooter';
import { companyCopy } from './data/companyContent';
import { useWaitlistUtm, WaitlistUtmContext } from './gigra/useWaitlistUtm.js';
import { useReveal } from './useReveal';

function App({ lang = 'zh-TW', page = 'home' }) {
  const [activeChapter, setActiveChapter] = useState('');
  useReveal(`${lang}:${page}`, setActiveChapter);
  const copy = companyCopy[lang];
  const utm = useWaitlistUtm();

  return (
    <WaitlistUtmContext.Provider value={utm}>
      <div className="site">
        <a href="#main-content" className="sr-only">
          {copy.skip}
        </a>
        <Nav lang={lang} page={page} />
        <ChapterProgressRail lang={lang} page={page} activeChapter={activeChapter} />
        <main id="main-content" tabIndex="-1">
          {page === 'research' ? (
            <ResearchPage lang={lang} />
          ) : page === 'enterprise' ? (
            <EnterprisePage lang={lang} />
          ) : (
            <>
              <Hero lang={lang} />
              <PanoramicMediaStrips lang={lang} />
              <ResearchLabSwitcher lang={lang} />
              <HomeRoutes lang={lang} />
            </>
          )}
        </main>
        <SiteFooter lang={lang} />
      </div>
    </WaitlistUtmContext.Provider>
  );
}

export default App;
