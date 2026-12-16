export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__in">
        <div className="footer__brand">
          <svg className="mark" viewBox="0 0 298.71 164.63" aria-hidden="true">
            <use href="#cb-mark" />
          </svg>
          <div>
            <p className="footer__title">Casting Bridge — Каталог участников (Демо)</p>
            <p className="footer__sub">
              Автономная демонстрационная страница. Не привязана к продакшен-сайту.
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
