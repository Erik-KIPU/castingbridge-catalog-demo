import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Mail,
  Check,
  Copy,
  ExternalLink,
  Award,
  GraduationCap,
  Sparkles,
  Film,
  Languages,
  UserCheck,
} from 'lucide-react';
import type { Participant } from '../types/participant';
import { PortraitImage } from './PortraitImage';

interface ParticipantModalProps {
  participant: Participant | null;
  currentIndex: number;
  totalFiltered: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ParticipantModal({
  participant,
  currentIndex,
  totalFiltered,
  onClose,
  onPrev,
  onNext,
}: ParticipantModalProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    setActivePhotoIndex(0);
    setCopiedEmail(false);
  }, [participant?.id]);

  useEffect(() => {
    if (!participant) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [participant, onClose, onPrev, onNext]);

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard API may be unavailable
    }
  };

  return (
    <AnimatePresence>
      {participant && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-participant-name"
        >
          <motion.div
            className="modal-dialog"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top bar */}
            <div className="modal-topbar">
              <div className="modal-topbar__nav">
                <button
                  type="button"
                  className="modal-nav-btn"
                  onClick={onPrev}
                  disabled={totalFiltered <= 1}
                  aria-label="Предыдущий участник"
                >
                  <ChevronLeft size={18} />
                  <span>Предыдущий</span>
                </button>
                <span className="modal-topbar__counter">
                  {currentIndex + 1} / {totalFiltered}
                </span>
                <button
                  type="button"
                  className="modal-nav-btn"
                  onClick={onNext}
                  disabled={totalFiltered <= 1}
                  aria-label="Следующий участник"
                >
                  <span>Следующий</span>
                  <ChevronRight size={18} />
                </button>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={onClose}
                aria-label="Закрыть профиль"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="modal-content">
              {/* Left sticky media column */}
              <div className="modal-media">
                <div className="modal-main-photo">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${participant.id}-${activePhotoIndex}`}
                      className="modal-main-photo__frame"
                      initial={{ opacity: 0.35 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0.35 }}
                      transition={{ duration: 0.22 }}
                    >
                      <PortraitImage
                        photo={participant.photos[activePhotoIndex]}
                        name={participant.name}
                        priority
                      />
                    </motion.div>
                  </AnimatePresence>

                  {participant.photos[activePhotoIndex] && (
                    <a
                      href={participant.photos[activePhotoIndex].driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="modal-photo-drive-link"
                      title="Открыть оригинал фото на Google Drive"
                    >
                      Оригинал фото <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                {participant.photos.length > 1 && (
                  <div className="modal-thumbs" aria-label="Фотографии участника">
                    {participant.photos.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        className={`modal-thumb ${idx === activePhotoIndex ? 'is-active' : ''}`}
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={`Фотография ${idx + 1}`}
                      >
                        <PortraitImage photo={photo} name={participant.name} />
                      </button>
                    ))}
                  </div>
                )}

                {/* Contact & Representative */}
                {(participant.contactEmail || participant.representative) && (
                  <div className="modal-contact-card">
                    <p className="modal-section-eyebrow">Связаться с участником</p>

                    {participant.contactEmail && (
                      <div className="modal-contact-actions">
                        <a
                          href={`mailto:${participant.contactEmail}?subject=${encodeURIComponent(
                            `Casting Bridge: ${participant.name}`
                          )}`}
                          className="btn btn--primary ch modal-email-btn"
                        >
                          <Mail size={15} />
                          <span>Написать на Email</span>
                        </a>
                        <button
                          type="button"
                          className="modal-copy-btn"
                          onClick={() => handleCopyEmail(participant.contactEmail!)}
                          title="Скопировать email"
                        >
                          {copiedEmail ? <Check size={15} /> : <Copy size={15} />}
                          <span>{copiedEmail ? 'Скопировано' : participant.contactEmail}</span>
                        </button>
                      </div>
                    )}

                    {participant.representative && (
                      <div className="modal-rep-row">
                        <UserCheck size={15} />
                        <span>
                          Представитель:{' '}
                          <strong>
                            {participant.representative.name || participant.representative.contact}
                          </strong>
                          {participant.representative.name && participant.representative.contact
                            ? ` (${participant.representative.contact})`
                            : ''}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* External Links */}
                {participant.links.length > 0 && (
                  <div className="modal-links-card">
                    <p className="modal-section-eyebrow">Профессиональные ссылки</p>
                    <div className="modal-links-list">
                      {participant.links.map((link, idx) => (
                        <a
                          key={`${link.url}-${idx}`}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`modal-ext-link ${link.isPrimary ? 'is-primary' : ''}`}
                        >
                          <span className="modal-ext-link__platform">{link.platform}</span>
                          {link.label && <span className="modal-ext-link__hint">{link.label}</span>}
                          <ExternalLink size={14} className="modal-ext-link__icon" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right profile details column */}
              <div className="modal-details">
                <header className="modal-header">
                  <p className="crumb">{participant.specialization}</p>
                  <h2 id="modal-participant-name" className="h2 modal-name">
                    {participant.name}
                  </h2>

                  {participant.locations.length > 0 && (
                    <div className="modal-locations">
                      <MapPin size={16} aria-hidden="true" />
                      <span>{participant.locations.map((l) => l.label).join(' · ')}</span>
                    </div>
                  )}
                </header>

                {/* Languages */}
                {participant.languages.length > 0 && (
                  <section className="modal-block">
                    <h3 className="modal-block__title">
                      <Languages size={17} aria-hidden="true" />
                      <span>Языки и уровень владения</span>
                    </h3>
                    <div className="modal-pills">
                      {participant.languages.map((lang) => (
                        <div key={lang.name} className="modal-lang-chip">
                          <span className="modal-lang-chip__name">{lang.name}</span>
                          {lang.level && <span className="modal-lang-chip__level">{lang.level}</span>}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Bio */}
                {participant.bio && (
                  <section className="modal-block">
                    <h3 className="modal-block__title">О себе</h3>
                    <p className="modal-prose">{participant.bio}</p>
                  </section>
                )}

                {/* Projects & Roles */}
                {participant.projects.length > 0 && (
                  <section className="modal-block">
                    <h3 className="modal-block__title">
                      <Film size={17} aria-hidden="true" />
                      <span>Ключевые проекты и роли</span>
                    </h3>
                    <ul className="modal-list">
                      {participant.projects.map((proj, i) => (
                        <li key={i}>
                          <strong>{proj.title}</strong>
                          {proj.role ? ` — ${proj.role}` : ''}
                          {proj.year ? ` (${proj.year})` : ''}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Education */}
                {participant.education.length > 0 && (
                  <section className="modal-block">
                    <h3 className="modal-block__title">
                      <GraduationCap size={17} aria-hidden="true" />
                      <span>Профессиональное образование</span>
                    </h3>
                    <ul className="modal-list">
                      {participant.education.map((edu, i) => (
                        <li key={i}>{edu}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Awards */}
                {participant.awards.length > 0 && (
                  <section className="modal-block">
                    <h3 className="modal-block__title">
                      <Award size={17} aria-hidden="true" />
                      <span>Награды и номинации</span>
                    </h3>
                    <ul className="modal-list modal-list--awards">
                      {participant.awards.map((award, i) => (
                        <li key={i}>{award}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Skills */}
                {participant.skills.length > 0 && (
                  <section className="modal-block">
                    <h3 className="modal-block__title">
                      <Sparkles size={17} aria-hidden="true" />
                      <span>Навыки и направления работы</span>
                    </h3>
                    <div className="modal-pills">
                      {participant.skills.map((skill, i) => (
                        <span key={i} className="skill-pill">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {/* Video / Showreel / Portfolio section */}
                {participant.links.some((l) => Boolean(l.embedUrl)) && (
                  <section className="modal-block">
                    <h3 className="modal-block__title">
                      <Film size={17} aria-hidden="true" />
                      <span>{participant.mediaSectionTitle}</span>
                    </h3>
                    <div className="modal-videos">
                      {participant.links
                        .filter((l) => Boolean(l.embedUrl))
                        .map((link, idx) => (
                          <div key={idx} className="modal-video-item">
                            {(link.label || participant.links.filter((x) => x.embedUrl).length > 1) && (
                              <p className="modal-video-item__label">
                                {link.label || `${participant.mediaSectionTitle} ${idx + 1}`} ·{' '}
                                <span>{link.platform}</span>
                              </p>
                            )}
                            <div className="modal-video-frame">
                              <iframe
                                src={link.embedUrl}
                                title={`${participant.name} — ${link.label || link.platform}`}
                                loading="lazy"
                                allow="encrypted-media; fullscreen; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
