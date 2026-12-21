/** Copy for each scroll chapter. Camera framing for the same index lives in shots.js. */
export const CHAPTERS = [
  {
    id: 'hero', side: 'left', kicker: 'Radès · Tunis · Tunisia',
    title: ['The bowl', 'of Radès.'],
    body: 'An interactive 3D portrait of Tunisia\'s great football stadium: sixty thousand seats under a white sail, rebuilt in light, ready for matchday.',
    stats: [['60,000', 'seats'], ['2001', 'opened'], ['8', 'lanes of track']],
  },
  {
    id: 'roof', side: 'right', kicker: '01 · The sail',
    title: ['A roof', 'of white sails.'],
    body: 'Sixty-four tensile bays ride a ring truss above the upper tier. A blue band ties the sail to the facade, and slim masts hold it to the sky.',
    stats: [['64', 'membrane bays'], ['46 m', 'roof height']],
  },
  {
    id: 'bowl', side: 'left', kicker: '02 · The stands',
    title: ['Pink and', 'sea blue.'],
    body: 'Two tiers wrap the pitch without a break. The seats are painted in the soft pink and sea blue of Tunis, with an arcade of concourses between them.',
    stats: [['2', 'tiers'], ['66', 'rows']],
  },
  {
    id: 'pitch', side: 'right', kicker: '03 · Pitch and track',
    title: ['Grass at', 'the centre.'],
    body: 'A 105 by 68 metre pitch, cut in stripes, inside a red eight-lane athletics track. The stadium was built for the 2001 Mediterranean Games.',
    stats: [['105 × 68', 'metres'], ['400 m', 'track']],
  },
  {
    id: 'match', side: 'left', kicker: '04 · Matchday',
    title: ['When the', 'lights come on.'],
    body: 'At night the ring of floodlights wakes the bowl, the stands fill, and the whole of Radès sings in red and white.',
    stats: [['67′', 'on the clock'], ['2 – 1', 'live']],
  },
  {
    id: 'seats', side: 'right', kicker: '05 · Your seat',
    title: ['Choose', 'your seat.'],
    body: 'Tap a zone on the stadium or in the list. Then sit down and see the pitch from there before you book.',
    seats: true,
  },
  {
    id: 'arrive', side: 'left', kicker: '06 · Arrival',
    title: ['See you', 'at the gate.'],
    body: 'Palm trees, a blue canal and the arched windows of the main entrance. Your pass is one tap away.',
    cta: true,
  },
];
