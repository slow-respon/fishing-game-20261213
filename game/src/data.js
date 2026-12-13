// Lantern Tide — the lagoon's fish, spots, gear and the shape of one day.
// Every species has a home spot, a favourite hour, a temper on the line
// and a price at the stall; reading those is the game.

export const PHASES = [
  { name: 'Dawn',        sky: ['#2b2a55', '#7a4a72', '#e88a5a'], sun: 0.16, glow: '#ffb37a' },
  { name: 'Morning',     sky: ['#3a5a8c', '#7fb0c9', '#f6d9a0'], sun: 0.42, glow: '#ffe9b0' },
  { name: 'Midday',      sky: ['#2e6ea8', '#79c2d8', '#eaf6ef'], sun: 0.72, glow: '#fff6d8' },
  { name: 'Golden Hour', sky: ['#3a2a63', '#a34a6e', '#ff9a52'], sun: 0.30, glow: '#ffb37a' },
  { name: 'Dusk',        sky: ['#1d1b45', '#5c3468', '#d96a5a'], sun: 0.10, glow: '#ff9a6a' },
  { name: 'Lantern Night', sky: ['#0d1029', '#23204d', '#4a3468'], sun: -0.2, glow: '#ffd98a' },
];

export const SPOTS = [
  { id: 'pier',  name: 'Lantern Pier',   depth: 'shallow lanterns', tint: '#2a6a7a',
    note: 'Koi circle the pier lights; gentle water, honest fish.' },
  { id: 'reeds', name: 'Reed Shallows',  depth: 'reed beds',        tint: '#2a7a5e',
    note: 'Catfish and eels hunt the reeds when the light goes low.' },
  { id: 'buoy',  name: 'Deep Lantern Buoy', depth: 'deep water',    tint: '#1d4a72',
    note: 'The big ones cruise under the buoy lantern. Bring a real rod.' },
];

// body/top/fin/belly colours, size range (cm), temper = how hard it fights,
// window = phases it bites in, spot = where it lives, base = coin value.
export const SPECIES = [
  { name: 'Ember Koi',        spot: 'pier',  window: [0, 1, 3],    size: [28, 55],  temper: 0.35, base: 34,
    body: '#f2762e', top: '#c94f1e', fin: '#ffb37a', belly: '#ffe3c2', pattern: 'spots', rare: 'COMMON' },
  { name: 'Paper Lantern Tetra', spot: 'pier', window: [1, 2],    size: [9, 16],   temper: 0.15, base: 12,
    body: '#ffd98a', top: '#f2a541', fin: '#fff3d6', belly: '#fffaf0', pattern: 'stripe', rare: 'COMMON' },
  { name: 'Moonscale Perch',  spot: 'pier',  window: [3, 4, 5],    size: [24, 44],  temper: 0.45, base: 46,
    body: '#b8c9e8', top: '#5a6ea8', fin: '#e8eefc', belly: '#f4f7ff', pattern: 'bands', rare: 'UNCOMMON' },
  { name: 'Reed Whisker Catfish', spot: 'reeds', window: [0, 4, 5], size: [40, 78], temper: 0.6, base: 62,
    body: '#5e7a5a', top: '#3d5540', fin: '#8aa883', belly: '#d8e2c8', pattern: 'mottle', rare: 'UNCOMMON', whiskers: true },
  { name: 'Jade Ribbon Eel',  spot: 'reeds', window: [4, 5],       size: [55, 110], temper: 0.55, base: 88,
    body: '#2ea87a', top: '#1d7a5c', fin: '#7ad8b0', belly: '#d2f2e2', pattern: 'stripe', rare: 'RARE', eel: true },
  { name: 'Sunpetal Gourami', spot: 'reeds', window: [1, 2, 3],    size: [18, 34],  temper: 0.3,  base: 40,
    body: '#f2b04a', top: '#d97a2e', fin: '#ffd98a', belly: '#fff0d2', pattern: 'bands', rare: 'COMMON' },
  { name: 'Abyss Lanternfish', spot: 'buoy', window: [4, 5],       size: [20, 38],  temper: 0.5,  base: 120,
    body: '#2a3a6e', top: '#1a2447', fin: '#5a7ac9', belly: '#a8bde8', pattern: 'glow', rare: 'RARE', lure: true },
  { name: 'Crimson Sailfin',  spot: 'buoy',  window: [2, 3],       size: [48, 86],  temper: 0.8,  base: 110,
    body: '#c93a4a', top: '#8c2434', fin: '#ff8a7a', belly: '#ffd9d2', pattern: 'stripe', rare: 'RARE', sail: true },
  { name: 'Old Grandfather Carp', spot: 'buoy', window: [0, 3],    size: [80, 140], temper: 1.0,  base: 220,
    body: '#a87a3a', top: '#7a5526', fin: '#d8a85a', belly: '#f2dfba', pattern: 'scales', rare: 'LEGENDARY', whiskers: true },
  { name: 'Starfall Trout',   spot: 'buoy',  window: [5],          size: [36, 64],  temper: 0.7,  base: 160,
    body: '#7a5ac9', top: '#4a348c', fin: '#c9a8ff', belly: '#efe6ff', pattern: 'spots', rare: 'LEGENDARY' },
];

export const GEAR = [
  { id: 'rod1', name: 'Bamboo Rod',      kind: 'rod',  price: 0,   tension: 1.0,  reel: 1.0,
    desc: 'Your grandfather\'s rod. It has opinions.' },
  { id: 'rod2', name: 'Reedglass Rod',   kind: 'rod',  price: 120, tension: 1.35, reel: 1.25,
    desc: 'Forgives a heavy hand; reels 25% faster.' },
  { id: 'rod3', name: 'Lanternwood Rod', kind: 'rod',  price: 320, tension: 1.8,  reel: 1.55,
    desc: 'Built for Grandfather Carp. Tension barely bites.' },
  { id: 'bait1', name: 'Rice Cake Bait', kind: 'bait', price: 0,   bite: 1.0,  luck: 0,
    desc: 'Simple, honest, occasionally ignored.' },
  { id: 'bait2', name: 'Glow Shrimp',    kind: 'bait', price: 60,  bite: 1.5,  luck: 0.06,
    desc: 'Bites come half again as fast; rare fish notice.' },
  { id: 'bait3', name: 'Moonmoth Lure',  kind: 'bait', price: 180, bite: 1.9,  luck: 0.14,
    desc: 'It flutters like something alive. Legends look up.' },
];

export const CASTS_PER_DAY = 18;
export const CASTS_PER_PHASE = 3;

export function speciesFor(spotId, phaseIdx, luck, rand) {
  const pool = SPECIES.filter(s => s.spot === spotId);
  const weighted = pool.map(s => {
    let w = s.window.includes(phaseIdx) ? 3 : 0.35;
    if (s.rare === 'RARE') w *= 0.45 + luck * 3;
    if (s.rare === 'LEGENDARY') w *= 0.14 + luck * 2.2;
    return { s, w };
  });
  let total = weighted.reduce((a, b) => a + b.w, 0);
  let roll = rand() * total;
  for (const { s, w } of weighted) { roll -= w; if (roll <= 0) return s; }
  return weighted[0].s;
}
