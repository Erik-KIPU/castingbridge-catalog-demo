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
          <p className="crumb">International talent catalog · Demo</p>
          <h1 className="h1">
            <span className="red">Casting Bridge</span> participants for global projects
          </h1>
          <p className="lead">
            Actors, directors, writers, and producers with experience across European, British,
            American, and Russian-speaking markets. Filter by profession, country, and working
            languages.
          </p>
          <div className="hero__actions">
            <button type="button" className="btn btn--primary ch" onClick={onExplore}>
              Browse catalog
              <ArrowDownRight size={17} strokeWidth={2.2} />
            </button>
            <span className="hero__hint small muted">
              Click any card to open a full profile and showreel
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
                <span className="hero-stat__label">participant profiles</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat__num">{totalCountries}</span>
                <span className="hero-stat__label">countries of residence</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat__num">{totalLanguages}</span>
                <span className="hero-stat__label">working languages</span>
              </div>
            </div>

            <p className="hero-panel__note">
              Profiles include education, awards, skills, showreels, and verified links to
              international casting platforms.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}