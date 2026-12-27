import { motion } from 'framer-motion';
import { Globe2, LayoutGrid, Moon, Sun } from 'lucide-react';
import type { Theme } from '../hooks/useTheme';

export type AppView = 'home' | 'catalog';

interface HeaderProps {
  activeView: AppView;
  shownCount: number;
  totalCount: number;
  theme: Theme;
  onToggleTheme: () => void;
  onChangeView: (view: AppView) => void;
}

export function Header({
  activeView,
  shownCount,
  totalCount,
  theme,
  onToggleTheme,
  onChangeView,
}: HeaderProps) {
  const isDark = theme === 'dark';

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
          aria-label="Casting Bridge — Home"
        >
          <svg viewBox="0 0 879.89 165.54" aria-hidden="true">
            <use href="#cb-logo" />
          </svg>
        </button>

        <nav className="nav__tabs" aria-label="Main navigation">
          <button
            type="button"
            className={`nav__tab ${activeView === 'home' ? 'is-active' : ''}`}
            onClick={() => onChangeView('home')}
          >
            <Globe2 size={15} />
            <span>Home · Map</span>
          </button>
          <button
            type="button"
            className={`nav__tab ${activeView === 'catalog' ? 'is-active' : ''}`}
            onClick={() => onChangeView('catalog')}
          >
            <LayoutGrid size={15} />
            <span>Catalog</span>
            <span className="nav__tab-badge">
              {activeView === 'catalog' ? shownCount : totalCount}
            </span>
          </button>
        </nav>

        <button
          type="button"
          className="theme-toggle ch"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Light theme' : 'Dark theme'}
        >
          {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>

        <button
          type="button"
          className="btn btn--primary ch nav__cta"
          onClick={() => onChangeView(activeView === 'home' ? 'catalog' : 'home')}
        >
          <span className="full">
            {activeView === 'home' ? 'Browse all profiles' : 'Back to world map'}
          </span>
          <span className="short">{activeView === 'home' ? 'Catalog' : 'Map'}</span>
        </button>
      </div>
    </motion.header>
  );
}