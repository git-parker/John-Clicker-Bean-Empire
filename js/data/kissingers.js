export const KISSINGER_RARITIES = [
  {
    id: 'common',
    name: 'Common Henry Kissinger',
    label: 'Common',
    multiplier: 1.5,
    image: 'images/commonhk.png',
    borderColor: '#94a3b8',
    bgGrad: 'from-slate-700 to-slate-900',
    badgeClass: 'bg-slate-600 text-slate-100'
  },
  {
    id: 'uncommon',
    name: 'Uncommon Henry Kissinger',
    label: 'Uncommon',
    multiplier: 2,
    image: 'images/uncommonhk.png',
    borderColor: '#22c55e',
    bgGrad: 'from-emerald-700 to-emerald-950',
    badgeClass: 'bg-emerald-600 text-white'
  },
  {
    id: 'rare',
    name: 'Rare Henry Kissinger',
    label: 'Rare',
    multiplier: 3,
    image: 'images/rarehk.png',
    borderColor: '#3b82f6',
    bgGrad: 'from-blue-700 to-blue-950',
    badgeClass: 'bg-blue-600 text-white'
  },
  {
    id: 'epic',
    name: 'Epic Henry Kissinger',
    label: 'Epic',
    multiplier: 5,
    image: 'images/epichk.png',
    borderColor: '#a855f7',
    bgGrad: 'from-purple-700 to-purple-950',
    badgeClass: 'bg-purple-600 text-white'
  },
  {
    id: 'legendary',
    name: 'Legendary Henry Kissinger',
    label: 'Legendary',
    multiplier: 10,
    image: 'images/legendaryhk.png',
    borderColor: '#f59e0b',
    bgGrad: 'from-amber-600 to-amber-950',
    badgeClass: 'bg-amber-500 text-[#2c1a12]'
  },
  {
    id: 'mythic',
    name: 'Mythic Henry Kissinger',
    label: 'Mythic',
    multiplier: 25,
    image: 'images/mythichk.png',
    borderColor: '#ec4899',
    bgGrad: 'from-pink-600 via-rose-700 to-purple-950',
    badgeClass: 'bg-gradient-to-r from-pink-500 to-amber-400 text-white'
  }
];

export const PACK_COST_SCALE = 1.35;

export const KISSINGER_PACKS = [
  {
    id: 'basic',
    name: 'Basic Pack',
    emoji: '📦',
    cost: 50000,
    costScale: PACK_COST_SCALE,
    cardCount: 3,
    color: '#64748b',
    desc: 'Contains Common & Uncommon Henry Kissinger cards.',
    weights: [
      { id: 'common', weight: 70 },
      { id: 'uncommon', weight: 30 }
    ]
  },
  {
    id: 'epic',
    name: 'Epic Pack',
    emoji: '💜',
    cost: 1000000,
    costScale: PACK_COST_SCALE,
    cardCount: 4,
    color: '#7e22ce',
    desc: 'Contains Common, Uncommon, Rare & Epic cards.',
    weights: [
      { id: 'common', weight: 35 },
      { id: 'uncommon', weight: 35 },
      { id: 'rare', weight: 20 },
      { id: 'epic', weight: 10 }
    ]
  },
  {
    id: 'legendary',
    name: 'Legendary Pack',
    emoji: '🌟',
    cost: 50000000,
    costScale: PACK_COST_SCALE,
    cardCount: 5,
    color: '#d97706',
    desc: 'Contains Rare, Epic & Legendary Henry Kissinger cards.',
    weights: [
      { id: 'rare', weight: 50 },
      { id: 'epic', weight: 40 },
      { id: 'legendary', weight: 10 }
    ]
  },
  {
    id: 'mythical',
    name: 'Mythical Pack',
    emoji: '👑',
    cost: 2500000000,
    costScale: PACK_COST_SCALE,
    cardCount: 2,
    color: '#db2777',
    desc: 'Contains only Rare, Legendary & Mythic Henry Kissinger cards!',
    weights: [
      { id: 'epic', weight: 75 },
      { id: 'legendary', weight: 20 },
      { id: 'mythic', weight: 25 }
    ]
  }
];

export function rollKissingerPack(pack) {
  const totalWeight = pack.weights.reduce((sum, w) => sum + w.weight, 0);
  const pulls = [];
  for (let i = 0; i < pack.cardCount; i++) {
    let r = Math.random() * totalWeight;
    let chosenId = pack.weights[0].id;
    for (const entry of pack.weights) {
      r -= entry.weight;
      if (r <= 0) {
        chosenId = entry.id;
        break;
      }
    }
    pulls.push(chosenId);
  }
  return pulls;
}

export function getKissingerRarity(rarityId) {
  return KISSINGER_RARITIES.find((r) => r.id === rarityId) || KISSINGER_RARITIES[0];
}
