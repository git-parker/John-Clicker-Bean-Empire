import { ENTER_OVERLOAD_CAP } from '../state.js';

export const SKILL_TREE = [
  {
    id: 'powerups',
    name: 'Power-Ups',
    emoji: '⚡',
    cost: 100000,
    parent: null,
    comingSoon: false,
    desc: 'Unlocks the Power-Ups branch for rare game-changing boosts.',
    children: ['bean_frenzy', 'colin_mode', 'enter_glitch']
  },
  {
    id: 'bean_frenzy',
    name: 'Bean Frenzy',
    emoji: '🫘',
    cost: 1000000,
    parent: 'powerups',
    comingSoon: false,
    desc: 'Golden Beans appear every 60–120s! Click them for 7x Beans for 10 seconds.'
  },
  {
    id: 'enter_glitch',
    name: 'Enter Glitch',
    emoji: '⌨️',
    cost: 25000000,
    parent: 'powerups',
    comingSoon: false,
    desc: '1 in 2,400 chance per tick to trigger a 15s glitch where holding Enter rapid-clicks!'
  },
  {
    id: 'colin_mode',
    name: 'Colin Mode',
    emoji: '🌀',
    cost: 500000000,
    parent: 'powerups',
    comingSoon: false,
    desc: '1 in 1,000,000,000 chance per tick for 1,000,000x BPS & BPC for 10 seconds!'
  },
  {
    id: 'henry_kissingers',
    name: 'Henry Kissingers',
    emoji: '🕶️',
    cost: 5000000,
    parent: null,
    comingSoon: false,
    desc: 'Unlocks the Henry Kissinger Card Shop! Buy packs & collect rare cards.'
  },
  {
    id: 'casino',
    name: 'Casino',
    emoji: '🎰',
    cost: 0,
    parent: null,
    comingSoon: true,
    desc: 'High-stakes bean gambling & minigames. Coming in a future update!'
  }
];

function buildScaledTiers(startCost, costScale, specs) {
  return specs.map((desc, idx) => ({
    cost: Math.round(startCost * Math.pow(costScale, idx)),
    desc
  }));
}

export const POWERUP_PATHS = {
  bean_frenzy: [
    {
      id: 'frenzy_chance',
      name: 'Golden Magnet',
      emoji: '🧲',
      tiers: buildScaledTiers(5000000, 3, [
        'Golden Beans spawn every 56–112s.',
        'Golden Beans spawn every 52–104s.',
        'Golden Beans spawn every 48–96s.',
        'Golden Beans spawn every 44–88s.',
        'Golden Beans spawn every 40–80s.',
        'Golden Beans spawn every 36–72s.',
        'Golden Beans spawn every 32–64s.',
        'Golden Beans spawn every 28–56s.',
        'Golden Beans spawn every 24–48s.',
        'Golden Beans spawn every 20–40s.'
      ])
    },
    {
      id: 'frenzy_duration',
      name: 'Extended Frenzy',
      emoji: '⏳',
      tiers: buildScaledTiers(7500000, 3, [
        'Bean Frenzy lasts 12 seconds.',
        'Bean Frenzy lasts 14 seconds.',
        'Bean Frenzy lasts 16 seconds.',
        'Bean Frenzy lasts 18 seconds.',
        'Bean Frenzy lasts 20 seconds.',
        'Bean Frenzy lasts 22 seconds.',
        'Bean Frenzy lasts 25 seconds.',
        'Bean Frenzy lasts 28 seconds.',
        'Bean Frenzy lasts 32 seconds.',
        'Bean Frenzy lasts 36 seconds.'
      ])
    },
    {
      id: 'frenzy_power',
      name: 'Frenzy Potency',
      emoji: '🔥',
      tiers: buildScaledTiers(10000000, 3, [
        'Bean Frenzy gives 10x Beans.',
        'Bean Frenzy gives 14x Beans.',
        'Bean Frenzy gives 18x Beans.',
        'Bean Frenzy gives 24x Beans.',
        'Bean Frenzy gives 30x Beans.',
        'Bean Frenzy gives 40x Beans.',
        'Bean Frenzy gives 55x Beans.',
        'Bean Frenzy gives 75x Beans.',
        'Bean Frenzy gives 100x Beans.',
        'Bean Frenzy gives 150x Beans.'
      ])
    }
  ],
  enter_glitch: [
    {
      id: 'glitch_chance',
      name: 'Glitch Frequency',
      emoji: '📡',
      tiers: buildScaledTiers(50000000, 2.8, [
        '1 in 2,100 chance per tick to trigger Enter Glitch.',
        '1 in 1,850 chance per tick to trigger Enter Glitch.',
        '1 in 1,600 chance per tick to trigger Enter Glitch.',
        '1 in 1,350 chance per tick to trigger Enter Glitch.',
        '1 in 1,150 chance per tick to trigger Enter Glitch.',
        '1 in 950 chance per tick to trigger Enter Glitch.',
        '1 in 800 chance per tick to trigger Enter Glitch.',
        '1 in 650 chance per tick to trigger Enter Glitch.',
        '1 in 500 chance per tick to trigger Enter Glitch.',
        'PERMANENT Enter Glitch! Hold Enter anytime.'
      ])
    },
    {
      id: 'enter_overload',
      name: 'Enter Overload',
      emoji: '🌋',
      tiers: [
        {
          cost: 1000000000000,
          desc: `Holding Enter exponentially ramps click power up to ${ENTER_OVERLOAD_CAP}x!`
        }
      ]
    },
    {
      id: 'glitch_power',
      name: 'Turbo Keypress',
      emoji: '⚡',
      tiers: buildScaledTiers(75000000, 2.8, [
        'Holding Enter clicks 2x per tick.',
        'Holding Enter clicks 3x per tick.',
        'Holding Enter clicks 4x per tick.',
        'Holding Enter clicks 5x per tick.',
        'Holding Enter clicks 6x per tick.',
        'Holding Enter clicks 8x per tick.',
        'Holding Enter clicks 10x per tick.',
        'Holding Enter clicks 12x per tick.',
        'Holding Enter clicks 16x per tick.',
        'Holding Enter clicks 20x per tick.'
      ])
    }
  ],
  colin_mode: [
    {
      id: 'colin_chance',
      name: 'Cosmic Alignment',
      emoji: '🌠',
      tiers: buildScaledTiers(1000000000, 2.8, [
        '1 in 750,000,000 chance per tick for Colin Mode.',
        '1 in 500,000,000 chance per tick for Colin Mode.',
        '1 in 300,000,000 chance per tick for Colin Mode.',
        '1 in 175,000,000 chance per tick for Colin Mode.',
        '1 in 100,000,000 chance per tick for Colin Mode.',
        '1 in 60,000,000 chance per tick for Colin Mode.',
        '1 in 35,000,000 chance per tick for Colin Mode.',
        '1 in 20,000,000 chance per tick for Colin Mode.',
        '1 in 10,000,000 chance per tick for Colin Mode.',
        '1 in 5,000,000 chance per tick for Colin Mode.'
      ])
    },
    {
      id: 'colin_duration',
      name: 'Colin Endurance',
      emoji: '⏱️',
      tiers: buildScaledTiers(1500000000, 2.8, [
        'Colin Mode lasts 12 seconds.',
        'Colin Mode lasts 14 seconds.',
        'Colin Mode lasts 16 seconds.',
        'Colin Mode lasts 18 seconds.',
        'Colin Mode lasts 20 seconds.',
        'Colin Mode lasts 22 seconds.',
        'Colin Mode lasts 25 seconds.',
        'Colin Mode lasts 28 seconds.',
        'Colin Mode lasts 32 seconds.',
        'Colin Mode lasts 36 seconds.'
      ])
    },
    {
      id: 'colin_power',
      name: 'Colin Overdrive',
      emoji: '💥',
      tiers: buildScaledTiers(2000000000, 2.8, [
        'Colin Mode gives 2,000,000x BPS & BPC.',
        'Colin Mode gives 4,000,000x BPS & BPC.',
        'Colin Mode gives 8,000,000x BPS & BPC.',
        'Colin Mode gives 15,000,000x BPS & BPC.',
        'Colin Mode gives 25,000,000x BPS & BPC.',
        'Colin Mode gives 45,000,000x BPS & BPC.',
        'Colin Mode gives 75,000,000x BPS & BPC.',
        'Colin Mode gives 125,000,000x BPS & BPC.',
        'Colin Mode gives 200,000,000x BPS & BPC.',
        'Colin Mode gives 350,000,000x BPS & BPC.'
      ])
    }
  ],
  henry_kissingers: [
    {
      id: 'kissinger_stack',
      name: 'Kissinger Stacking',
      emoji: '🃏',
      tiers: [
        {
          cost: 10000000,
          desc: 'Stack up to 2 Henry Kissingers on each BPS & BPC John!'
        },
        {
          cost: 500000000,
          desc: 'Stack up to 3 Henry Kissingers on each BPS & BPC John!'
        }
      ]
    }
  ]
};
