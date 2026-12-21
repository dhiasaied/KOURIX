import { oval } from './shape';
import { LOWER, UPPER } from '../three/stadium/Bowl';
import { ZONE_SEAT } from '../data/zones';
import { rig } from './rig';

/** Puts the seat camera at eye height in the middle of a zone, looking at the centre spot. */
export function aimSeat(zone) {
  const [u, t] = ZONE_SEAT[zone];
  const tier = zone % 2 ? UPPER : LOWER;
  const row = Math.round(tier.rows * t);
  const r = tier.r0 + row * tier.depth + tier.depth * 0.5;
  const h = tier.h0 + (row + 1) * tier.rise + 1.7;
  const p = oval(u, r);
  rig.seatPos = [p.x, h, p.z];
  rig.seatLook = [p.x * 0.25, 0, p.z * 0.1];
}
