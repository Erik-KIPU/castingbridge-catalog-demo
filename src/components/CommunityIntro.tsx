import { motion } from 'framer-motion';
import { Users, Languages, Clapperboard } from 'lucide-react';

interface CommunityIntroProps {
  participantCount: number;
  countryCount: number;
  languageCount: number;
}

export function CommunityIntro({
  participantCount,
  countryCount,
  languageCount,
}: CommunityIntroProps) {
  return (
    <section className="community-intro" aria-labelledby="community-intro-title">
      <div className="wrap">
        <motion.div
          className="community-intro__panel ch"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="crumb">Casting Bridge Community</p>
          <h1 id="community-intro-title" className="h1 community-intro__title">
            International network of film &amp; TV professionals
          </h1>

          <div className="community-intro__prose">
            <p className="lead">
              <strong>Casting Bridge Community</strong> connects actors, directors, writers,
              producers, and crew who collaborate on cross-border cinema, television, and streaming
              work. It is a trusted space to discover talent, share verified profiles, and build
              production teams across languages and territories.
            </p>
            <p>
              Each member profile brings together credits, training, awards, skills, showreels, and
              professional links — so casting directors and producers can evaluate fit quickly. Use
              the location explorer below to browse city hubs, or open the catalog for search and
              filters.
            </p>
          </div>

          <ul className="community-intro__stats" aria-label="Community snapshot">
            <li>
              <Users size={18} aria-hidden="true" />
              <span>
                <strong>{participantCount}</strong> member profiles
              </span>
            </li>
            <li>
              <Clapperboard size={18} aria-hidden="true" />
              <span>
                <strong>{countryCount}</strong> countries represented
              </span>
            </li>
            <li>
              <Languages size={18} aria-hidden="true" />
              <span>
                <strong>{languageCount}</strong> working languages
              </span>
            </li>
          </ul>
        </motion.div>
      </div>
    </section>
  );
}