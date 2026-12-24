// The Lantern Vale: world layout, landmarks, people and the quest chain.
// One vale, five regions, crossed on foot or on the horse Bramble.

export const WORLD = { w: 3600, h: 2600 };
export const TILT = 0.84; // oblique projection: the world leans toward the viewer

export const REGIONS = [
  { name: 'Emberbrook Village', x: 1500, y: 1480, r: 430 },
  { name: 'Whisperpine Forest', x: 620, y: 1150, r: 620 },
  { name: 'Mirror Lake', x: 1080, y: 2080, r: 560 },
  { name: 'Sunscar Desert', x: 3050, y: 1950, r: 620 },
  { name: 'Snowpeak', x: 1850, y: 330, r: 520 },
  { name: 'Lantern Beacon', x: 3060, y: 470, r: 420 },
  { name: 'Harbour of Bells', x: 1850, y: 2380, r: 380 },
  { name: 'Golden Fields', x: 2280, y: 1420, r: 460 },
];

export const LANDMARKS = [
  { id: 'windmill', name: 'Emberbrook Windmill', x: 1180, y: 1180, kind: 'windmill' },
  { id: 'oak', name: 'The Great Oak', x: 760, y: 880, kind: 'oak' },
  { id: 'shrine', name: 'Snowpeak Shrine', x: 1850, y: 360, kind: 'shrine' },
  { id: 'beacon', name: 'Lantern Beacon Tower', x: 3060, y: 470, kind: 'beacon' },
  { id: 'arch', name: 'Ruined Sun Arch', x: 3060, y: 1880, kind: 'arch' },
  { id: 'lighthouse', name: 'Harbour Lighthouse', x: 2050, y: 2320, kind: 'lighthouse' },
  { id: 'bridge', name: 'Mirror Lake Bridge', x: 1420, y: 2050, kind: 'bridge' },
];

export const ROADS = [
  [[1500, 1560], [1900, 1250], [2400, 900], [2820, 620], [3040, 520]],          // village -> beacon
  [[1500, 1560], [1600, 1950], [1780, 2300]],                                   // village -> harbour
  [[1500, 1480], [1150, 1250], [800, 950]],                                     // village -> great oak
  [[1560, 1520], [2150, 1500], [2650, 1700], [3020, 1860]],                     // village -> sun arch
  [[1500, 1400], [1650, 950], [1800, 500], [1850, 400]],                        // village -> snowpeak
  [[1850, 2350], [2400, 2250], [2950, 2050]],                                   // harbour -> desert
  [[1500, 1600], [1450, 1900], [1420, 2050], [1250, 2200]],                     // village -> bridge -> lake shore
];

export const LAKE = { x: 1080, y: 2080, rx: 540, ry: 300 };
export const RIVER = [[1850, 420], [1600, 720], [1180, 1000], [980, 1400], [1150, 1800], [1360, 1980], [1330, 2080]];

export const VILLAGERS = [
  { name: 'Elder Maren', role: 'elder', x: 1500, y: 1420, home: [1500, 1420], coat: '#7a4a8c', hat: '#e8d8a8',
    lines: ['The beacon went dark three nights ago, and the vale has been holding its breath since.',
            'Gather six lantern shards, drive off the gloom wolves, then carry the flame north-east to the tower.',
            'Bramble the horse is yours to ride. Press E beside him. He knows every road in the vale.'] },
  { name: 'Pell the Baker', role: 'baker', x: 1330, y: 1500, home: [1330, 1500], coat: '#c96f3b', hat: '#fff4e0',
    lines: ['Fresh ember-buns! Well, they will be fresh once the beacon is lit and folk come back to market.',
            'A shard glittered by the windmill last spring. Everything lost turns up by the windmill.'] },
  { name: 'Sister Wren', role: 'healer', x: 1660, y: 1390, home: [1660, 1390], coat: '#3f7d6b', hat: '#d8ecd8',
    lines: ['Rest at my door any time, traveller. Wounds mend faster with soup and a roof.',
            'The wolves fear lantern-light. A shard in your pack makes them hesitate.'] },
  { name: 'Old Tam', role: 'fisher', x: 1720, y: 2300, home: [1720, 2300], coat: '#3b5a8c', hat: '#c8a85a',
    lines: ['Mirror Lake keeps what it is given. Dropped a shard in there in my youth, I did.',
            'Saw it shine under the bridge at dawn. Go on, it is no use to the fish.'] },
  { name: 'Kaia of the Dunes', role: 'wanderer', x: 2880, y: 2020, home: [2880, 2020], coat: '#b8452e', hat: '#f0d9a0',
    lines: ['The Sun Arch was a gate once, when the desert was a sea. Shards wash up in its shadow.',
            'Sand-wolves hunt the ruins at dusk. Keep your sword loose and your horse close.'] },
  { name: 'Brother Ansel', role: 'monk', x: 1780, y: 480, home: [1780, 480], coat: '#5a5f8c', hat: '#e8e8f0',
    lines: ['Snowpeak shrine keeps one shard for the beacon, always. Take it with our blessing.',
            'From up here you can see the whole vale. That is the point of a beacon, child.'] },
  { name: 'Fen the Woodcutter', role: 'woodcutter', x: 880, y: 1080, home: [880, 1080], coat: '#6b4a2a', hat: '#8c3b2e',
    lines: ['Gloom wolves den west of the Great Oak. Four of them, bold as brass since the dark came.',
            'The old oak drops a shard every autumn. Check its roots, mind the roots back.'] },
];

export const SHARD_SPOTS = [
  [1180, 1300], [760, 1010], [1850, 470], [3060, 2010], [1420, 2050], [2050, 2200],
  [2280, 1320], [620, 1500], [2600, 760], [960, 1960], [3300, 1500], [1500, 900],
];

export const QUESTS = [
  { title: 'The Dark Beacon', text: 'Speak with Elder Maren in Emberbrook Village', target: [1500, 1420] },
  { title: 'Shards of Lantern-Light', text: 'Gather lantern shards across the vale', need: 6 },
  { title: 'Teeth in the Pines', text: 'Drive off the gloom wolves west of the Great Oak', need: 4, target: [560, 980] },
  { title: 'Carry the Flame', text: 'Ride north-east and relight the Lantern Beacon Tower', target: [3060, 560] },
  { title: 'The Vale Breathes Again', text: 'The beacon burns. Roam free: find every shard, help who you can', target: [1500, 1480] },
];

export const PALETTE = {
  ink: '#1c2430', parchment: '#f3e5c3', gold: '#ffcf5e', ember: '#ff9a3d',
  grass: '#6fae4e', pine: '#2e6b46', water: '#3d8fa8', sand: '#e3c184', snow: '#eef3f7',
};
