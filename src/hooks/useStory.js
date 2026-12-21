import gsap from 'gsap';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { buildTimeline } from '../lib/rig';
import { chapterAt, setLenis } from '../lib/scroll';
import { SHOTS, TOTAL } from '../data/shots';
import { useStore } from '../store/useStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Wires native scroll, Lenis smoothing and the scrubbed camera timeline together. */
export function useStory(trackRef) {
  useGSAP(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.85, touchMultiplier: 1.3 });
      lenis.on('scroll', ScrollTrigger.update);
      if (!useStore.getState().entered) lenis.stop();
      setLenis(lenis);
    }
    const raf = (t) => lenis?.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const sync = (t) => {
      const { active, near } = chapterAt(t, SHOTS.length);
      const s = useStore.getState();
      if (s.active !== active || s.near !== near) s.setActive(active, near);
    };
    const make = (portrait) => {
      const tl = buildTimeline(portrait);
      tl.eventCallback('onUpdate', () => sync(tl.time()));
      const st = ScrollTrigger.create({
        trigger: trackRef.current, start: 'top top', end: 'bottom bottom', animation: tl, scrub: reduced ? true : 0.8,
      });
      tl.time(st.progress * TOTAL);
      sync(tl.time());
      return () => { st.kill(); tl.kill(); };
    };

    const mm = gsap.matchMedia();
    mm.add('(max-aspect-ratio: 1/1)', () => make(true));
    mm.add('not all and (max-aspect-ratio: 1/1)', () => make(false));
    return () => { gsap.ticker.remove(raf); mm.revert(); lenis?.destroy(); setLenis(null); };
  }, []);
}
