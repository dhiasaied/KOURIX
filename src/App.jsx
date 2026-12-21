import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useStore } from './store/useStore';
import { detectQuality, hasWebGL } from './lib/quality';
import { CHAPTERS } from './data/chapters';
import { useStory } from './hooks/useStory';
import { usePointer } from './hooks/usePointer';
import { Chapter } from './ui/Chapter';
import { Header } from './ui/Header';
import { Loader } from './ui/Loader';
import { Rail } from './ui/Rail';
import { SeatView } from './ui/SeatView';
import { TicketDialog } from './ui/TicketDialog';

const Experience = lazy(() => import('./three/Experience').then((m) => ({ default: m.Experience })));
const webgl = hasWebGL();
useStore.setState({ quality: detectQuality(), ready: !webgl });

export default function App() {
  const track = useRef();
  const [fonts, setFonts] = useState(false);
  const entered = useStore((s) => s.entered);
  const seatView = useStore((s) => s.seatView);
  useStory(track);
  usePointer();

  useEffect(() => {
    // Board and scoreboard text are painted on canvas, so the typefaces must be loaded first.
    const faces = ['800 40px "Unbounded Variable"', '600 30px "Manrope Variable"', '400 30px "JetBrains Mono"'];
    Promise.allSettled(faces.map((f) => document.fonts.load(f))).then(() => setFonts(true));
  }, []);

  return (
    <>
      {webgl ? fonts && <Suspense fallback={null}><Experience /></Suspense>
        : <p className="no-webgl">KOURIX needs WebGL 2. Turn on hardware acceleration or try another browser.</p>}
      <div className="track" ref={track} style={{ '--chapters': CHAPTERS.length }} />
      <div className={`overlay ${entered ? 'is-in' : ''} ${seatView ? 'is-seated' : ''}`}>
        <div className="scrim" aria-hidden="true" />
        <Header />
        <main>{CHAPTERS.map((c, i) => <Chapter key={c.id} chapter={c} index={i} />)}</main>
        <Rail />
      </div>
      <SeatView />
      <TicketDialog />
      <Loader />
    </>
  );
}
