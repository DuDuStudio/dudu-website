import Nav from './components/Nav';
import Hero from './components/Hero';
import Divisions from './components/Divisions';
import About from './components/About';
import Contact from './components/Contact';
import SiteFooter from './components/SiteFooter';
import { companyCopy } from './data/companyContent';
import { useReveal } from './useReveal';

function App({ lang = 'zh-TW' }) {
  useReveal();
  const copy = companyCopy[lang];

  return (
    <div className="site">
      <a href="#main-content" className="sr-only">
        {copy.skip}
      </a>
      <Nav lang={lang} />
      <main id="main-content" tabIndex="-1">
        <Hero lang={lang} />
        <Divisions lang={lang} />
        <About lang={lang} />
        <Contact lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

export default App;
