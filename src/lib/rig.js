import gsap from 'gsap';
import { SHOTS, STEP } from '../data/shots';

/** The live camera and mood state. The scroll timeline writes it; the render loop reads it. */
export const rig = {
  az: 0, el: 0, dist: 300, tx: 0, ty: 0, tz: 0, fov: 40, sx: 0, sy: 0,
  night: 0, fill: 0, kick: 0,
  intro: 1, // 1 while the loader is up; tweens to 0 on enter
  dragAz: 0, dragEl: 0, px: 0, py: 0,
  seat: 0, // 0 = story camera, 1 = parked in the chosen seat
  seatPos: [0, 0, 0], seatLook: [0, 0, 0],
};

const KEYS = ['az', 'el', 'dist', 'tx', 'ty', 'tz', 'fov', 'sx', 'sy', 'night', 'fill', 'kick'];
export const shotFor = (i, portrait) => ({ ...SHOTS[i], ...(portrait ? SHOTS[i].m : null) });

/** A paused timeline: each chapter holds for a moment, then flies to the next framing. */
export function buildTimeline(portrait) {
  const first = shotFor(0, portrait);
  KEYS.forEach((k) => { rig[k] = first[k]; });
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
  for (let i = 1; i < SHOTS.length; i++) {
    const s = shotFor(i, portrait);
    const props = Object.fromEntries(KEYS.map((k) => [k, s[k]]));
    tl.to(rig, { ...props, duration: STEP * 0.55 }, (i - 1) * STEP + 0.45);
  }
  tl.to({}, { duration: 0.6 }, (SHOTS.length - 1) * STEP); // tail hold
  return tl;
}
