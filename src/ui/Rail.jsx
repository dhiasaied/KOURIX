import { CHAPTERS } from '../data/chapters';
import { goToChapter } from '../lib/scroll';
import { useStore } from '../store/useStore';

const LABELS = ['Radès', 'Roof', 'Stands', 'Pitch', 'Matchday', 'Seats', 'Arrival'];

export function Rail() {
  const near = useStore((s) => s.near);
  return (
    <nav className="rail" aria-label="Chapters">
      {CHAPTERS.map((c, i) => (
        <button key={c.id} className={near === i ? 'is-on' : ''} onClick={() => goToChapter(i)} aria-label={LABELS[i]}>
          <span>{LABELS[i]}</span><i />
        </button>
      ))}
    </nav>
  );
}
