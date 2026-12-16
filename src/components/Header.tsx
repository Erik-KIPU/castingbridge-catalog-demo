import { motion } from 'framer-motion';
import { Globe2, LayoutGrid } from 'lucide-react';

export type AppView = 'home' | 'catalog';

interface HeaderProps {
  activeView: AppView;
  shownCount: number;
  totalCount: number;
  onChangeView: (view: AppView) => void;
}

export function Header({ activeView, shownCount, totalCount, onChangeView }: HeaderProps) {
  return (
    <motion.header
      className="nav"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="wrap nav__in">
        <button
          type="button"
          className="logo logo-btn"
          onClick={() => onChangeView('home')}
          aria-label="Casting Bridge — На главную"
        >
          <svg viewBox="0 0 879.89 165.54" aria-hidden="true">
            <use href="#cb-logo" />
          </svg>
        </button>

        <nav className="nav__tabs" aria-label="Навигация">
          <button
            type="button"
            className={`nav__tab ${activeView === 'home' ? 'is-active' : ''}`}
            onClick={() => onChangeView('home')}
          >
            <Globe2 size={15} />
            <span>Главная · Карта</span>
          </button>
          <button
            type="button"
            className={`nav__tab ${activeView === 'catalog' ? 'is-active' : ''}`}
            onClick={() => onChangeView('catalog')}
          >
            <LayoutGrid size={15} />
            <span>Каталог</span>
            <span className="nav__tab-badge">
              {activeView === 'catalog' ? shownCount : totalCount}
            </span>
          </button>
        </nav>

        <button
          type="button"
          className="btn btn--primary ch nav__cta"
          onClick={() => onChangeView(activeView === 'home' ? 'catalog' : 'home')}
        >
          <span className="full">
            {activeView === 'home' ? 'Все анкеты' : 'На карту мира'}
          </span>
          <span className="short">
            {activeView === 'home' ? 'Каталог' : 'Карта'}
          </span>
        </button>
      </div>
    </motion.header>
  );
}
