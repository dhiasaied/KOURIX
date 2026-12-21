import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { enter } from './actions';
import { Mark } from './Mark';
import { Icon } from './Icon';

export function Loader() {
  const ready = useStore((s) => s.ready);
  const entered = useStore((s) => s.entered);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (ready) { setPct(100); return; }
    const id = setInterval(() => setPct((p) => Math.min(92, p + (92 - p) * 0.08 + 0.5)), 80);
    return () => clearInterval(id);
  }, [ready]);
  return (
    <div className={`loader ${entered ? 'is-gone' : ''}`}>
      <div className="loader-in">
        <Mark size={56} />
        <h1>KOURIX</h1>
        <p>Radès · Tunisia</p>
        <div className="bar"><i style={{ width: `${pct}%` }} /></div>
        <button className="btn btn-red" disabled={!ready} onClick={enter}>
          {ready ? <>Enter the stadium <Icon name="arrow" /></> : `Building the bowl ${Math.round(pct)}%`}
        </button>
      </div>
    </div>
  );
}
