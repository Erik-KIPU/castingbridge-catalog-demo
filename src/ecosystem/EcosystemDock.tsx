import { Link, useLocation } from 'react-router-dom';
import { CHAPTERS, chapterFromPath } from './chapters';

export function EcosystemDock() {
  const location = useLocation();
  const current = chapterFromPath(location.pathname);
  if (!current) return null;

  const index = CHAPTERS.findIndex((chapter) => chapter.id === current);
  const chapter = CHAPTERS[index];
  const next = CHAPTERS[index + 1];
  const prev = CHAPTERS[index - 1];

  return (
    <nav className="eco-dock" aria-label="Ecosystem chapters">
      <div className="eco-dock__now">
        <span>{chapter.step}</span>
        <strong>{chapter.title}</strong>
      </div>

      <div className="eco-dock__rail" aria-hidden="true">
        {CHAPTERS.map((item, i) => (
          <i key={item.id} className={i <= index ? 'is-on' : ''} />
        ))}
      </div>

      {prev && (
        <Link to={prev.to} className="eco-dock__back">
          {prev.title}
        </Link>
      )}

      {next ? (
        <Link to={next.to} className="eco-dock__next ch">
          <span>Next</span>
          <strong>{next.title}</strong>
        </Link>
      ) : (
        <Link to="/" className="eco-dock__next ch">
          <span>Back</span>
          <strong>Home</strong>
        </Link>
      )}
    </nav>
  );
}