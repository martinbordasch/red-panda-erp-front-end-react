import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CloseIcon, MenuIcon, PandaMark } from './Icons';
import './AppHeader.css';

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Chaves de acesso',
    match: (path) =>
      path === '/' || (/^\/chaves\/[^/]+/.test(path) && path !== '/chaves/nova')
  },
  {
    to: '/chaves/nova',
    label: 'Cadastrar chave',
    match: (path) => path === '/chaves/nova'
  },
  {
    to: '/autenticacoes',
    label: 'Histórico de autenticações',
    match: (path) => path === '/autenticacoes'
  }
];

export function AppHeader() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link to="/" className="app-header__brand">
          <PandaMark />
          <span className="app-header__brand-text">
            <span className="app-header__title">Red Panda ERP</span>
            <span className="app-header__module">Portal Único SISCOMEX</span>
          </span>
        </Link>

        <button
          type="button"
          className="app-header__toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <nav
          id="primary-navigation"
          aria-label="Navegação principal"
          className={`app-header__nav ${menuOpen ? 'app-header__nav--open' : ''}`.trim()}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.match(location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={`app-header__link ${isActive ? 'app-header__link--active' : ''}`.trim()}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
