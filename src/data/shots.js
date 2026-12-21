/**
 * One camera framing per chapter. The camera orbits a target point:
 * az (deg, 0 = from the south, +90 = from the east), el (deg above the horizon), dist (m).
 * sx/sy shift the picture so the text column stays clear. night 0..1, fill = crowd, kick = ball flight.
 * `m` overrides for portrait screens.
 */
export const SHOTS = [
  { az: 32, el: 36, dist: 360, tx: 0, ty: 6, tz: 0, fov: 34, sx: 0.12, sy: 0, night: 0, fill: 0.1, kick: 0,
    m: { dist: 600, sx: 0, sy: 0.14, el: 42 } },
  { az: 128, el: 16, dist: 150, tx: 30, ty: 42, tz: -70, fov: 38, sx: -0.12, sy: 0.02, night: 0, fill: 0.1, kick: 0,
    m: { dist: 240, sx: 0, sy: 0.12 } },
  { az: 8, el: 3, dist: 128, tx: 0, ty: 20, tz: -68, fov: 50, sx: 0.12, sy: 0.04, night: 0.05, fill: 0.15, kick: 0,
    m: { dist: 140, fov: 70, sx: 0, sy: 0.1 } },
  { az: -64, el: 9, dist: 11, tx: 0, ty: 0.9, tz: 0, fov: 40, sx: -0.14, sy: 0, night: 0.15, fill: 0.2, kick: 0,
    m: { dist: 17, sx: 0, sy: 0.12 } },
  { az: 142, el: 36, dist: 185, tx: 6, ty: 6, tz: 4, fov: 42, sx: 0.12, sy: 0, night: 1, fill: 1, kick: 1,
    m: { dist: 260, sx: 0, sy: 0.14 } },
  { az: 0, el: 88, dist: 360, tx: 0, ty: 0, tz: 0, fov: 38, sx: -0.16, sy: 0, night: 0.55, fill: 0.85, kick: 1,
    m: { az: 90, dist: 640, sx: 0, sy: 0.26 } },
  { az: 184, el: 9, dist: 165, tx: 0, ty: 18, tz: -118, fov: 40, sx: 0.14, sy: 0, night: 0.3, fill: 0.5, kick: 1,
    m: { dist: 200, sx: 0, sy: 0.12 } },
];

export const STEP = 1; // timeline seconds per chapter
export const TOTAL = SHOTS.length - 1 + 0.6;
export const chapterStart = (i) => i * STEP;
