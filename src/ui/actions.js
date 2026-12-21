import gsap from 'gsap';
import { rig } from '../lib/rig';
import { getLenis } from '../lib/scroll';
import { aimSeat } from '../lib/seat';
import { useStore } from '../store/useStore';

/** Lifts the loader and swings the camera in. */
export function enter() {
  if (useStore.getState().entered) return;
  useStore.setState({ entered: true });
  gsap.to(rig, { intro: 0, duration: 3, ease: 'power3.inOut', onComplete: () => getLenis()?.start() });
}

/** Flies from the seat map into the chosen zone and parks the camera at eye height. */
export function sitDown(zone = useStore.getState().zone) {
  aimSeat(zone);
  getLenis()?.stop();
  useStore.setState({ seatView: true, zone });
  gsap.to(rig, { seat: 1, duration: 2.4, ease: 'power3.inOut', overwrite: true });
}

export function standUp() {
  useStore.setState({ seatView: false });
  gsap.to(rig, { seat: 0, duration: 2, ease: 'power3.inOut', overwrite: true, onComplete: () => getLenis()?.start() });
}
