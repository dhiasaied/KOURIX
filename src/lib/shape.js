/**
 * The bowl is laid out on one "athletics oval": two straights joined by half circles.
 * Every ring of the stadium (track, tiers, roof, facade) is that oval grown outwards,
 * so any (u, r) pair is a point: u runs once round the oval, r is the distance from the
 * centre line. The segment shares are fixed, so the same u lines up radially on every ring.
 *
 *   u 0.0 - 0.2  north straight (z < 0), x from -L to +L   main stand "A"
 *   u 0.2 - 0.5  east curve                                 "E"
 *   u 0.5 - 0.7  south straight, x from +L to -L            "D" then "C"
 *   u 0.7 - 1.0  west curve                                 "B"
 */
export const L = 42.2; // half the straight
export const R_TRACK = 36.5; // inner edge of the running track
export const R_LANES = 46.2; // outer edge of lane 8
export const R_STAND = 51; // front wall of the lower tier

const S1 = 0.2, S2 = 0.5, S3 = 0.7;

export function oval(u, r, out = {}) {
  u = ((u % 1) + 1) % 1;
  let x, z, nx, nz;
  if (u < S1) {
    const t = u / S1;
    x = -L + 2 * L * t; z = -r; nx = 0; nz = -1;
  } else if (u < S2) {
    const a = -Math.PI / 2 + Math.PI * ((u - S1) / (S2 - S1));
    nx = Math.cos(a); nz = Math.sin(a); x = L + r * nx; z = r * nz;
  } else if (u < S3) {
    const t = (u - S2) / (S3 - S2);
    x = L - 2 * L * t; z = r; nx = 0; nz = 1;
  } else {
    const a = Math.PI / 2 + Math.PI * ((u - S3) / (1 - S3));
    nx = Math.cos(a); nz = Math.sin(a); x = -L + r * nx; z = r * nz;
  }
  out.x = x; out.z = z; out.nx = nx; out.nz = nz;
  return out;
}

/** Approximate length of the oval at radius r, in metres. */
export const ovalLength = (r) => 4 * L + 2 * Math.PI * r;

/** Seat zones, matching the club's seating plan. */
export function zoneAt(u, upper) {
  u = ((u % 1) + 1) % 1;
  let z;
  if (u < S1) z = 0; // A
  else if (u < S2) z = 4; // E
  else if (u < 0.6) z = 3; // D
  else if (u < S3) z = 2; // C
  else z = 1; // B
  return z * 2 + (upper ? 1 : 0);
}

/**
 * Builds a surface swept round the oval from a cross-section profile.
 * profile: [[r, h], ...]. Each profile segment gets its own vertices so steps stay crisp.
 * opts.segments, opts.color(u, segIndex, r, h) -> [r,g,b], opts.zone(u, segIndex) -> number,
 * opts.uScale (metres per texture repeat along the ring), opts.vOf(segIndex) -> [v0, v1]
 */
export function sweep(profile, opts = {}) {
  const N = opts.segments ?? 480;
  const pos = [], nor = [], uv = [], col = [], zon = [], idx = [];
  const p = {};
  let base = 0;
  for (let s = 0; s < profile.length - 1; s++) {
    const [r0, h0] = profile[s];
    const [r1, h1] = profile[s + 1];
    let dr = r1 - r0, dh = h1 - h0;
    const len = Math.hypot(dr, dh) || 1;
    // Normal in the radial plane, facing the pitch side / sky.
    const nr = -dh / len, ny = dr / len;
    const [v0, v1] = opts.vOf ? opts.vOf(s) : [0, 1];
    const rMid = (r0 + r1) / 2;
    const metres = ovalLength(rMid);
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const c = opts.color ? opts.color(u, s, rMid, (h0 + h1) / 2) : null;
      const zn = opts.zone ? opts.zone(Math.min(u, 0.99999), s) : -1;
      for (const [r, h, v] of [[r0, h0, v0], [r1, h1, v1]]) {
        oval(u, r, p);
        pos.push(p.x, h, p.z);
        const n = opts.flip ? -1 : 1;
        nor.push(p.nx * nr * n, ny * n, p.nz * nr * n);
        uv.push((u * metres) / (opts.uScale ?? 1), v);
        if (c) col.push(c[0], c[1], c[2]);
        zon.push(zn);
      }
    }
    for (let i = 0; i < N; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      if (opts.flip) idx.push(a, b, c, b, d, c);
      else idx.push(a, c, b, b, c, d);
    }
    base += (N + 1) * 2;
  }
  return { pos, nor, uv, col, zon, idx };
}
