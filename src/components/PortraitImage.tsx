import { useEffect, useState } from 'react';
import type { ParticipantPhoto } from '../types/participant';

interface PortraitImageProps {
  photo?: ParticipantPhoto;
  name: string;
  className?: string;
  priority?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function resolvePhotoUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('/')) {
    const base = import.meta.env.BASE_URL || './';
    return `${base.endsWith('/') ? base : `${base}/`}${url.slice(1)}`;
  }
  return url;
}

export function PortraitImage({
  photo,
  name,
  className = '',
  priority = false,
}: PortraitImageProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'empty'>(
    photo ? 'primary' : 'empty'
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setStage(photo ? 'primary' : 'empty');
    setLoaded(false);
  }, [photo?.id]);

  const rawSrc =
    stage === 'primary' ? photo?.url : stage === 'fallback' ? photo?.fallbackUrl : undefined;
  const src = resolvePhotoUrl(rawSrc);

  return (
    <div className={`portrait-wrap ${className}`}>
      {/* Always render editorial monogram underneath so there is never a blank dark box while loading */}
      {!loaded && (
        <div className="portrait-fallback" aria-label={name}>
          <svg className="portrait-fallback__pat" aria-hidden="true">
            <rect width="100%" height="100%" fill="url(#pat-white)" />
          </svg>
          <div className="portrait-fallback__silhouette" aria-hidden="true" />
          <div className="portrait-fallback__badge">
            <span className="portrait-fallback__initials">{getInitials(name)}</span>
          </div>
          <span className="portrait-fallback__mark">
            <svg viewBox="0 0 298.71 164.63" aria-hidden="true">
              <use href="#cb-mark" />
            </svg>
          </span>
        </div>
      )}

      {src && stage !== 'empty' && (
        <img
          src={src}
          alt={name}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (stage === 'primary' && photo?.fallbackUrl) {
              setStage('fallback');
            } else {
              setStage('empty');
            }
          }}
          className={`portrait-img ${loaded ? 'is-loaded' : ''}`}
        />
      )}
    </div>
  );
}
