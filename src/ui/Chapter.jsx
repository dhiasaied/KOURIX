import { useStore } from '../store/useStore';
import { SeatPicker } from './SeatPicker';
import { Icon } from './Icon';
import { goToChapter } from '../lib/scroll';

export function Chapter({ chapter: c, index }) {
  const on = useStore((s) => s.active === index && !s.seatView);
  const openTicket = () => useStore.setState({ ticketOpen: true });
  return (
    <section className={`chapter side-${c.side} ${on ? 'is-on' : ''} ${c.seats ? 'has-seats' : ''}`} aria-hidden={!on}>
      <p className="kicker">{c.kicker}</p>
      <h1 className="title">{c.title.map((l, i) => <span key={i} style={{ '--i': i }}><b>{l}</b></span>)}</h1>
      <p className="body">{c.body}</p>
      {c.stats && (
        <dl className="stats">
          {c.stats.map(([v, k]) => <div key={k}><dt>{v}</dt><dd>{k}</dd></div>)}
        </dl>
      )}
      {c.seats && <SeatPicker />}
      {c.cta && (
        <div className="cta">
          <button className="btn btn-red" tabIndex={on ? 0 : -1} onClick={openTicket}><Icon name="ticket" /> Get my matchday pass</button>
          <button className="btn btn-ghost" tabIndex={on ? 0 : -1} onClick={() => goToChapter(5)}><Icon name="seat" /> Change seat</button>
        </div>
      )}
      {index === 0 && <p className="hint"><Icon name="down" /> Scroll to enter the bowl · drag to look around</p>}
    </section>
  );
}
