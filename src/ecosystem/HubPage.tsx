import { Link } from 'react-router-dom';

const CARDS = [
  {
    to: '/lab',
    kicker: 'castingbridgelab.com',
    title: 'Casting Bridge LAB',
    text: 'Лаборатория международной карьеры в кино',
  },
  {
    to: '/platform',
    kicker: 'castingbridge.com',
    title: 'Casting Bridge',
    text: 'Сообщество, профили и платформа',
  },
  {
    to: '/catalog',
    kicker: 'Каталог',
    title: 'Talent Catalog',
    text: 'Интерактивный каталог участников',
  },
] as const;

export function HubPage() {
  return (
    <div className="eco-hub">
      <div className="wrap eco-hub__inner">
        <p className="crumb">Экосистема</p>
        <h1 className="h1 eco-hub__title">
          Casting Bridge
        </h1>
        <p className="lead eco-hub__lead">Выберите раздел.</p>

        <ul className="eco-hub__list">
          {CARDS.map((card) => (
            <li key={card.to}>
              <Link to={card.to} className="eco-hub__link ch">
                <span className="eco-hub__kicker">{card.kicker}</span>
                <strong>{card.title}</strong>
                <span className="small muted">{card.text}</span>
                <span className="eco-hub__go">Открыть</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}