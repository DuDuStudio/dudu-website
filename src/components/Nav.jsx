import { withWaitlistUtm, WaitlistUtmContext } from '../gigra/useWaitlistUtm.js';
import { useContext, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import BrandMark from './BrandMark';
import { companyCopy, companyPathFor } from '../data/companyContent';

const menuLabel = 'MENU [04]';
const closeLabel = 'CLOSE [×]';

export default function Nav({ lang = 'zh-TW', page = 'home' }) {
  const utm = useContext(WaitlistUtmContext);
  const drawer = useRef(null);
  const trigger = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerReady, setDrawerReady] = useState(false);
  const en = lang === 'en';
  const copy = companyCopy[lang].nav;
  const homeHref = companyPathFor(lang);
  const otherLang = en ? 'zh-TW' : 'en';
  const routes = [
    { page: 'home', label: copy.home, href: homeHref },
    { page: 'research', label: copy.research, href: companyPathFor(lang, 'research') },
    { page: 'enterprise', label: copy.enterprise, href: companyPathFor(lang, 'enterprise') },
    { page: 'gigra', label: copy.gigra, href: en ? '/en/gigra/' : '/gigra/' },
  ];

  useEffect(() => {
    setDrawerReady(typeof drawer.current?.showModal === 'function');
  }, []);

  const close = () => {
    drawer.current.close();
    setMenuOpen(false);
    trigger.current.focus();
  };

  return (
    <header className="hud">
      <a className="hud__brand" href={homeHref} aria-label={en ? 'Dudu Technology Ltd. home' : '嘟嘟數位科技首頁'}>
        <BrandMark name="company" size={24} loading="eager" />
        <span className="mono">94139082</span>
      </a>
      <div className="hud__controls">
        <button
          ref={trigger}
          type="button"
          className="hud__menu"
          hidden={!drawerReady}
          aria-label={`${menuLabel} — ${copy.menuOpen}`}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => {
            drawer.current.showModal();
            setMenuOpen(true);
          }}
        >
          {menuLabel}
        </button>
        <a
          className="hud__language"
          href={companyPathFor(otherLang, page)}
          lang={otherLang}
          hrefLang={otherLang}
          aria-label={en ? '切換為繁體中文' : 'Switch to English'}
        >
          {en ? '繁' : 'EN'}
        </a>
      </div>
      <nav className="hud__fallback" hidden={drawerReady} aria-label={copy.ariaLabel}>
        {routes.map((route) => (
          <a key={route.page} href={withWaitlistUtm(route.href, utm)} aria-current={page === route.page ? 'page' : undefined}>
            {route.label}
          </a>
        ))}
      </nav>
      <dialog
        ref={drawer}
        className="hud-drawer"
        id="site-navigation"
        aria-label={copy.ariaLabel}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <div className="hud-drawer__bar">
          <span className="mono">94139082</span>
          <button
            type="button"
            className="hud__menu"
            onClick={close}
            aria-label={`${closeLabel} — ${copy.menuClose}`}
          >
            {closeLabel}
          </button>
        </div>
        <nav aria-label={copy.ariaLabel}>
          <ol className="hud-drawer__grid">
            {routes.map((route, index) => (
              <li key={route.page}>
                <a href={withWaitlistUtm(route.href, utm)} onClick={close} aria-current={page === route.page ? 'page' : undefined}>
                  <span className="mono">0{index + 1}</span>
                  <span>{route.label}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </dialog>
    </header>
  );
}
