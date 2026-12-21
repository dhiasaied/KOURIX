import { ZONES, ZONE_COLORS } from '../data/zones';
import { useStore } from '../store/useStore';
import { sitDown } from './actions';
import { Icon } from './Icon';

/** The list half of the seat map; the 3D stands are the other half (hover and tap work there too). */
export function SeatPicker() {
  const zone = useStore((s) => s.zone);
  const hover = useStore((s) => s.hoverZone);
  const on = useStore((s) => s.active === 5);
  const z = ZONES[zone];
  return (
    <div className="picker">
      <div className="zones" role="listbox" aria-label="Seat zones">
        {ZONES.map((o) => (
          <button key={o.id} role="option" aria-selected={zone === o.id} tabIndex={on ? 0 : -1}
            className={`zone ${zone === o.id ? 'is-sel' : ''} ${hover === o.id ? 'is-hover' : ''}`}
            style={{ '--c': ZONE_COLORS[o.id] }}
            onPointerEnter={() => useStore.setState({ hoverZone: o.id })}
            onPointerLeave={() => useStore.setState({ hoverZone: -1 })}
            onClick={() => useStore.setState({ zone: o.id })}>
            <span className="swatch" />{o.code}<em>{o.price} TND</em>
          </button>
        ))}
      </div>
      <div className="pick-summary">
        <div>
          <strong>{z.name} · {z.tier}</strong>
          <span>{z.side} · {z.gate}</span>
        </div>
        <button className="btn btn-red" tabIndex={on ? 0 : -1} onClick={() => sitDown(zone)}><Icon name="seat" /> View from here</button>
      </div>
    </div>
  );
}
