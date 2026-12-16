import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, RotateCcw, SlidersHorizontal } from 'lucide-react';

export type SortMode = 'default' | 'languages' | 'video';

interface FilterBarProps {
  query: string;
  onQueryChange: (val: string) => void;
  profession: string;
  onProfessionChange: (val: string) => void;
  country: string;
  onCountryChange: (val: string) => void;
  language: string;
  onLanguageChange: (val: string) => void;
  sortBy: SortMode;
  onSortChange: (val: SortMode) => void;
  professions: string[];
  countries: string[];
  languages: string[];
  shownCount: number;
  totalCount: number;
  onReset: () => void;
}

export function FilterBar({
  query,
  onQueryChange,
  profession,
  onProfessionChange,
  country,
  onCountryChange,
  language,
  onLanguageChange,
  sortBy,
  onSortChange,
  professions,
  countries,
  languages,
  shownCount,
  totalCount,
  onReset,
}: FilterBarProps) {
  const hasFilters = Boolean(query.trim() || profession || country || language || sortBy !== 'default');

  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (query.trim()) {
    activeChips.push({
      key: 'query',
      label: `Поиск: «${query.trim()}»`,
      clear: () => onQueryChange(''),
    });
  }
  if (profession) {
    activeChips.push({
      key: 'profession',
      label: `Профессия: ${profession}`,
      clear: () => onProfessionChange(''),
    });
  }
  if (country) {
    activeChips.push({
      key: 'country',
      label: `Страна: ${country}`,
      clear: () => onCountryChange(''),
    });
  }
  if (language) {
    activeChips.push({
      key: 'language',
      label: `Язык: ${language}`,
      clear: () => onLanguageChange(''),
    });
  }

  return (
    <div className="filter-shell">
      <div className="filter-bar">
        <div className="filter-field filter-field--search">
          <Search size={17} className="filter-field__icon" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Поиск по имени и фамилии..."
            aria-label="Поиск участника по имени и фамилии"
          />
          {query && (
            <button
              type="button"
              className="filter-clear-input"
              onClick={() => onQueryChange('')}
              aria-label="Очистить поиск"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <label className="filter-field">
          <span className="filter-field__label">Профессия</span>
          <select
            value={profession}
            onChange={(e) => onProfessionChange(e.target.value)}
            aria-label="Фильтр по профессии"
          >
            <option value="">Все профессии</option>
            {professions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span className="filter-field__label">Страна</span>
          <select
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            aria-label="Фильтр по стране проживания"
          >
            <option value="">Все страны</option>
            {countries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span className="filter-field__label">Язык</span>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            aria-label="Фильтр по языку"
          >
            <option value="">Все языки</option>
            {languages.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field filter-field--sort">
          <span className="filter-field__label">Сортировка</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortMode)}
            aria-label="Сортировка каталога"
          >
            <option value="default">По анкетам</option>
            <option value="languages">Больше языков</option>
            <option value="video">Сначала с видео</option>
          </select>
        </label>
      </div>

      <div className="filter-meta">
        <div className="filter-meta__count">
          <SlidersHorizontal size={14} aria-hidden="true" />
          <span>
            Найдено <strong>{shownCount}</strong> из {totalCount} участников
          </span>
        </div>

        <AnimatePresence>
          {activeChips.length > 0 && (
            <motion.div
              className="filter-chips"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="filter-chip"
                  onClick={chip.clear}
                  title="Убрать фильтр"
                >
                  <span>{chip.label}</span>
                  <X size={13} aria-hidden="true" />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {hasFilters && (
          <button type="button" className="filter-reset" onClick={onReset}>
            <RotateCcw size={14} aria-hidden="true" />
            Сбросить фильтры
          </button>
        )}
      </div>
    </div>
  );
}
