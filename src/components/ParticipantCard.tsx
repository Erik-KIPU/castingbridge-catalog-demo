import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin, Play, Camera, Award } from 'lucide-react';
import type { Participant } from '../types/participant';
import { PortraitImage } from './PortraitImage';

interface ParticipantCardProps {
  participant: Participant;
  index: number;
  onSelect: (participant: Participant) => void;
}

export function ParticipantCard({ participant, index, onSelect }: ParticipantCardProps) {
  const locationText = participant.locations.map((l) => l.label).join(' / ');
  const hasVideo = participant.links.some((l) => Boolean(l.embedUrl));
  const summaryParts: string[] = [];

  if (participant.education.length > 0) {
    summaryParts.push(participant.education[0]);
  } else if (participant.skills.length > 0) {
    summaryParts.push(participant.skills.slice(0, 4).join(', '));
  }

  const visibleLanguages = participant.languages.slice(0, 3);
  const extraLanguages = participant.languages.length - visibleLanguages.length;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.035, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="talent-card"
    >
      <button
        type="button"
        className="talent-card__trigger"
        onClick={() => onSelect(participant)}
        aria-label={`Открыть профиль: ${participant.name}`}
      >
        <div className="talent-card__portrait">
          <PortraitImage photo={participant.photos[0]} name={participant.name} priority={index < 4} />

          <div className="talent-card__badges">
            {participant.photos.length > 1 && (
              <span className="talent-badge">
                <Camera size={12} aria-hidden="true" />
                {participant.photos.length}
              </span>
            )}
            {hasVideo && (
              <span className="talent-badge talent-badge--red">
                <Play size={11} fill="currentColor" aria-hidden="true" />
                {participant.mediaSectionTitle === 'Showreel' ? 'Showreel' : 'Видео'}
              </span>
            )}
            {participant.awards.length > 0 && (
              <span className="talent-badge talent-badge--dark" title="Есть награды и номинации">
                <Award size={12} aria-hidden="true" />
              </span>
            )}
          </div>

          <div className="talent-card__hover-cta" aria-hidden="true">
            <span>Открыть профиль</span>
            <ArrowUpRight size={16} />
          </div>
        </div>

        <div className="talent-card__body">
          <p className="talent-card__role">{participant.specialization}</p>
          <h3 className="talent-card__name">{participant.name}</h3>

          {locationText && (
            <p className="talent-card__loc">
              <MapPin size={14} aria-hidden="true" />
              <span>{locationText}</span>
            </p>
          )}

          {summaryParts[0] && <p className="talent-card__bio">{summaryParts[0]}</p>}

          {participant.representative?.contact && (
            <p className="talent-card__rep">
              Агент: {participant.representative.name ? `${participant.representative.name} · ` : ''}
              {participant.representative.contact}
            </p>
          )}

          {visibleLanguages.length > 0 && (
            <div className="talent-card__langs">
              {visibleLanguages.map((lang) => (
                <span key={lang.name} className="lang-pill">
                  {lang.name}
                  {lang.level ? ` · ${lang.level}` : ''}
                </span>
              ))}
              {extraLanguages > 0 && <span className="lang-pill lang-pill--more">+{extraLanguages}</span>}
            </div>
          )}
        </div>
      </button>
    </motion.article>
  );
}
