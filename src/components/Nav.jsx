import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import BrandMark from './BrandMark';
import { companyCopy, companyPathFor } from '../data/companyContent';

const Nav = ({ lang = 'zh-TW', page = 'home' }) => {
  const [overHero, setOverHero] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const menuBtnRef = useRef(null);
  const en = lang === 'en';
  const copy = companyCopy[lang].nav;

  const homeHref = companyPathFor(lang, 'home');
  const researchHref = companyPathFor(lang, 'research');
  const enterpriseHref = '/enterprise/';
  const gigraHref = en ? '/en/gigra/' : '/gigra/';

  // Map language switcher to equivalent page (EN minimizes enterprise link -> falls back to /en/).
  const switchHref =
    page === 'research'
      ? companyPathFor(en ? 'zh-TW' : 'en', 'research')
      : page === 'enterprise'
        ? en
          ? '/enterprise/'
          : '/en/'
        : companyPathFor(en ? 'zh-TW' : 'en', 'home');

  useEffect(() => {
    const stage = document.querySelector('.hero-stage, .subpage-stage');
    if (!stage) {
      setOverHero(false);
      return undefined;
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        ([entry]) => {
          setOverHero(entry.isIntersecting && entry.boundingClientRect.bottom > 68);
        },
        { threshold: [0, 0.05, 0.25], rootMargin: '-64px 0px 0px 0px' },
      );
      io.observe(stage);

      const onScroll = () => {
        const rect = stage.getBoundingClientRect();
        setOverHero(rect.bottom > 68);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
      };
    }

    const onScroll = () => setOverHero(window.scrollY < 160);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [page, lang]);

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    setDarkMode(current === 'dark');
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      return next;
    });
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`v3-nav nav${overHero ? ' is-over-hero' : ''}`}>
      <div className="nav__in">
        <a
          className="nav__brand"
          href={homeHref}
          aria-label="Dudu Technology Ltd. 嘟嘟數位科技有限公司"
          onClick={closeMenu}
        >
          <BrandMark name="company" size={32} loading="eager" />
          <span className="nav__word">
            <span className="nav__word-en">Dudu Technology Ltd.</span>
            <span className="nav__word-zh">嘟嘟數位科技有限公司</span>
          </span>
        </a>

        <nav
          id="site-navigation"
          className={`nav__links${menuOpen ? ' is-open' : ''}`}
          aria-label={copy.ariaLabel}
        >
          <a
            href={homeHref}
            aria-current={page === 'home' ? 'page' : undefined}
            onClick={closeMenu}
          >
            {copy.home}
          </a>
          <a
            href={researchHref}
            aria-current={page === 'research' ? 'page' : undefined}
            onClick={closeMenu}
          >
            {copy.research}
          </a>
          {!en && (
            <a
              href={enterpriseHref}
              aria-current={page === 'enterprise' ? 'page' : undefined}
              onClick={closeMenu}
            >
              {copy.enterprise}
            </a>
          )}
          <a href={gigraHref} onClick={closeMenu}>
            {copy.gigra}
          </a>
          <div className="nav__utils">
            <a
              className="nav__lang"
              href={switchHref}
              lang={copy.switchLang}
              hrefLang={copy.switchLang}
              onClick={closeMenu}
            >
              {copy.switchLabel}
            </a>
            <button
              type="button"
              className="nav__theme-btn"
              aria-label={darkMode ? copy.themeToLight : copy.themeToDark}
              aria-pressed={darkMode}
              onClick={toggleTheme}
            >
              {darkMode ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </div>
        </nav>

        <button
          ref={menuBtnRef}
          type="button"
          className="nav__menu-btn"
          aria-label={menuOpen ? copy.menuClose : copy.menuOpen}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
};

export default Nav;
