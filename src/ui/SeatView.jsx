import { ZONES, ZONE_COLORS } from '../data/zones';
import { useStore } from '../store/useStore';
import { standUp } from './actions';
import { Icon } from './Icon';

/** Shown while the camera sits in a zone. */
export function SeatView() {
  const seated = useStore((s) => s.seatView);
  const z = ZONES[useStore((s) => s.zone)];
  return (
    <div className={`seatview ${seated ? 'is-on' : ''}`} aria-hidden={!seated}>
      <div className="seat-card" style={{ '--c': ZONE_COLORS[z.id] }}>
        <p className="kicker">Your view from</p>
        <h2>{z.code}</h2>
        <p>{z.name} · {z.tier} · {z.gate}</p>
        <div className="row">
          <button className="btn btn-ghost" tabIndex={seated ? 0 : -1} onClick={standUp}><Icon name="back" /> Back to map</button>
          <button className="btn btn-red" tabIndex={seated ? 0 : -1} onClick={() => useStore.setState({ ticketOpen: true })}><Icon name="ticket" /> Book · {z.price} TND</button>
        </div>
      </div>
      <p className="seat-hint"><Icon name="move" size={14} /> Move the pointer to look around</p>
    </div>
  );
}
