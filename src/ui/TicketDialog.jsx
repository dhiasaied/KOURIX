import { useEffect, useRef, useState } from 'react';
import { ZONES, ZONE_COLORS } from '../data/zones';
import { useStore } from '../store/useStore';
import { Icon } from './Icon';
import { Mark } from './Mark';

/** A demo matchday pass for the chosen zone. Nothing is sent anywhere. */
export function TicketDialog() {
  const open = useStore((s) => s.ticketOpen);
  const z = ZONES[useStore((s) => s.zone)];
  const [qty, setQty] = useState(2);
  const [done, setDone] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) { setDone(false); d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);
  const close = () => useStore.setState({ ticketOpen: false });
  const ref6 = `KRX-${(z.id + 1) * 1371 + qty * 17}`;
  return (
    <dialog ref={ref} className="ticket" onClose={close} onClick={(e) => e.target === ref.current && close()}>
      <button className="x" onClick={close} aria-label="Close"><Icon name="close" /></button>
      {!done ? (
        <>
          <p className="kicker">Matchday pass</p>
          <h2>KOURIX Cup · Final</h2>
          <p className="muted">Radès · Saturday 20:00 · Doors open 17:30</p>
          <div className="tk-zone" style={{ '--c': ZONE_COLORS[z.id] }}>
            <span className="swatch" /><div><strong>{z.code} · {z.name}</strong><span>{z.tier} · {z.gate}</span></div>
          </div>
          <div className="qty">
            <span>Tickets</span>
            <div><button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="One fewer">−</button><output>{qty}</output><button onClick={() => setQty(Math.min(6, qty + 1))} aria-label="One more">+</button></div>
          </div>
          <div className="total"><span>Total</span><strong>{z.price * qty} TND</strong></div>
          <button className="btn btn-red wide" onClick={() => setDone(true)}><Icon name="ticket" /> Reserve</button>
          <p className="fine">Demo booking: no payment is taken and no data leaves this page.</p>
        </>
      ) : (
        <div className="pass">
          <div className="pass-top"><Mark size={26} /><span>KOURIX</span><em>{ref6}</em></div>
          <h2>{z.code}</h2>
          <dl>
            <div><dt>Gate</dt><dd>{z.gate}</dd></div>
            <div><dt>Tickets</dt><dd>{qty}</dd></div>
            <div><dt>Kick-off</dt><dd>20:00</dd></div>
          </dl>
          <div className="barcode" aria-hidden="true">{Array.from({ length: 64 }, (_, i) => <i key={i} style={{ width: ((i * 7) % 4) + 1 }} />)}</div>
          <button className="btn btn-ghost wide" onClick={close}>Done</button>
        </div>
      )}
    </dialog>
  );
}
