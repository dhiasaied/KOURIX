/** Ten seating zones, following the stadium's own plan: A main stand, B and E curves, C and D opposite. */
const base = [
  { key: 'A', name: 'Tribune A', side: 'Main stand, west-facing', gate: 'Gate 1', lower: 85, upper: 45 },
  { key: 'B', name: 'Virage B', side: 'Curve, behind the north-west goal', gate: 'Gate 4', lower: 20, upper: 15 },
  { key: 'C', name: 'Tribune C', side: 'Opposite stand, left half', gate: 'Gate 6', lower: 35, upper: 25 },
  { key: 'D', name: 'Tribune D', side: 'Opposite stand, right half', gate: 'Gate 7', lower: 35, upper: 25 },
  { key: 'E', name: 'Virage E', side: 'Curve, behind the south-east goal', gate: 'Gate 9', lower: 20, upper: 15 },
];

export const ZONES = base.flatMap((z, i) => [
  { id: i * 2, code: `${z.key} INF`, tier: 'Lower tier', price: z.lower, ...z },
  { id: i * 2 + 1, code: `${z.key} SUP`, tier: 'Upper tier', price: z.upper, ...z },
]);

/** Where a fan of each zone sits: centre u of the zone, and how far up the tier (0..1). */
export const ZONE_SEAT = [
  [0.1, 0.45], [0.1, 0.55],
  [0.85, 0.45], [0.85, 0.55],
  [0.65, 0.45], [0.65, 0.55],
  [0.55, 0.45], [0.55, 0.55],
  [0.35, 0.45], [0.35, 0.55],
];

export const ZONE_COLORS = ['#3f6fe0', '#2b56c4', '#f39a2b', '#e08417', '#2fa35a', '#258a4a', '#f2cf3b', '#d9b528', '#e0444f', '#c4303c'];
