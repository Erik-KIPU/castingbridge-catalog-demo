export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__in">
        <div className="footer__brand">
          <svg className="mark" viewBox="0 0 298.71 164.63" aria-hidden="true">
            <use href="#cb-mark" />
          </svg>
          <div>
            <p className="footer__title">Casting Bridge — Talent Catalog (Demo)</p>
            <p className="footer__sub">
              Standalone demo page. Not connected to the production website.
            </p>
          </div>
        </div>

        <div className="footer__meta">
          <a
            href="https://castingbridgelab.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer__link"
          >
            castingbridgelab.com ↗
          </a>
          <span className="footer__copy">© 2026 Casting Bridge</span>
        </div>
      </div>
    </footer>
  );
}