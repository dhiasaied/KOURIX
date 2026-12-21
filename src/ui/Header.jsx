import { goToChapter } from '../lib/scroll';
import { useStore } from '../store/useStore';
import { Icon } from './Icon';
import { Mark } from './Mark';

export function Header() {
  const night = useStore((s) => s.near === 4);
  return (
    <header className={`header ${night ? 'is-night' : ''}`}>
      <button className="brand" onClick={() => goToChapter(0)} aria-label="KOURIX, back to top">
        <Mark /><span>KOURIX</span>
      </button>
      <nav className="nav">
        <button onClick={() => goToChapter(1)}>Stadium</button>
        <button onClick={() => goToChapter(4)}>Matchday</button>
        <button onClick={() => goToChapter(5)}>Seats</button>
      </nav>
      <button className="btn btn-red" onClick={() => goToChapter(5)}><Icon name="ticket" /> Book</button>
    </header>
  );
}
