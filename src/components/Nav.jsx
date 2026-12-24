import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import BrandMark from './BrandMark';
import { companyCopy } from '../data/companyContent';

const Nav = ({ lang = 'zh-TW' }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef(null);
  const copy = companyCopy[lang].nav;
  const homeHref = lang === 'en' ? '/en/' : '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav__in">
        <a
          className="nav__brand"
          href={homeHref}
          aria-label="Dudu Technology Ltd. 嘟嘟數位科技有限公司"
          onClick={closeMenu}
        >
          <BrandMark name="company" size={34} loading="eager" />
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
          <a href="#divisions" onClick={closeMenu}>{copy.divisions}</a>
          <a href="#about" onClick={closeMenu}>{copy.about}</a>
          <a href="#contact" onClick={closeMenu}>{copy.contact}</a>
          <a
            className="nav__lang"
            href={copy.switchHref}
            lang={copy.switchLang}
            hrefLang={copy.switchLang}
            onClick={closeMenu}
          >
            {copy.switchLabel}
          </a>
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
