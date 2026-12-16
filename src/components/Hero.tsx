import { motion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';

interface HeroProps {
  totalParticipants: number;
  totalCountries: number;
  totalLanguages: number;
  onExplore: () => void;
}

export function Hero({
  totalParticipants,
  totalCountries,
  totalLanguages,
  onExplore,
}: HeroProps) {
  return (
    <section className="hero" id="top">
      <div className="wrap hero__grid">
        <motion.div
          className="hero__copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="crumb">Международный каталог талантов · Демо</p>
          <h1 className="h1">
            Участники <span className="red">Casting Bridge</span> для международных проектов
          </h1>
          <p className="lead">
            Актёры, режиссёры, сценаристы и продюсеры с опытом работы на европейских, британских,
            американских и русскоязычных площадках. Выбирайте по профессии, стране и рабочим
            языкам.
          </p>
          <div className="hero__actions">
            <button type="button" className="btn btn--primary ch" onClick={onExplore}>
              Смотреть каталог
              <ArrowDownRight size={17} strokeWidth={2.2} />
            </button>
            <span className="hero__hint small muted">
              Нажмите на любую карточку, чтобы открыть полную анкету и showreel
            </span>
          </div>
        </motion.div>

        <motion.div
          className="hero__visual"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg className="pat pat--hero" aria-hidden="true">
            <rect width="100%" height="100%" fill="url(#pat-red)" />
          </svg>

          <div className="hero-panel ch">
            <div className="hero-panel__top">
              <svg className="mark" viewBox="0 0 298.71 164.63" aria-hidden="true">
                <use href="#cb-mark" />
              </svg>
              <span className="hero-panel__tag">DIRECTORY DEMO</span>
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <span className="hero-stat__num">{totalParticipants}</span>
                <span className="hero-stat__label">анкет участников</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat__num">{totalCountries}</span>
                <span className="hero-stat__label">стран проживания</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat__num">{totalLanguages}</span>
                <span className="hero-stat__label">рабочих языков</span>
              </div>
            </div>

            <p className="hero-panel__note">
              Профили содержат образование, награды, навыки, шоурилы и проверенные ссылки на
              международные кастинг-платформы.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
