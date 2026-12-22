export const SKILL_TREE = [
  {
    id: 'powerups',
    name: 'Power-Ups',
    emoji: '⚡',
    cost: 50000,
    parent: null,
    comingSoon: false,
    desc: 'Unlocks the Power-Ups branch for rare game-changing boosts.',
    children: ['bean_frenzy', 'colin_mode', 'enter_glitch']
  },
  {
    id: 'bean_frenzy',
    name: 'Bean Frenzy',
    emoji: '🫘',
    cost: 250000,
    parent: 'powerups',
    comingSoon: false,
    desc: 'Golden Beans appear every 60–120s! Click them for 7x Beans for 10 seconds.'
  },
  {
    id: 'enter_glitch',
    name: 'Enter Glitch',
    emoji: '⌨️',
    cost: 5000000,
    parent: 'powerups',
    comingSoon: false,
    desc: '1 in 2,400 chance per tick to trigger a 10s glitch where holding Enter rapid-clicks!'
  },
  {
    id: 'colin_mode',
    name: 'Colin Mode',
    emoji: '🌀',
    cost: 100000000,
    parent: 'powerups',
    comingSoon: false,
    desc: '1 in 1,000,000,000 chance per tick for 1,000,000x BPS & BPC for 10 seconds!'
  },
  {
    id: 'henry_kissingers',
    name: 'Henry Kissingers',
    emoji: '🕶️',
    cost: 0,
    parent: null,
    comingSoon: true,
    desc: 'Diplomacy & bean statecraft. Coming in a future update!'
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

export const POWERUP_PATHS = {
  bean_frenzy: [
    {
      id: 'frenzy_chance',
      name: 'Golden Magnet',
      emoji: '🧲',
      tiers: [
        { cost: 1000000, desc: 'Golden Beans spawn every 50–100s.' },
        { cost: 25000000, desc: 'Golden Beans spawn every 40–80s.' },
        { cost: 500000000, desc: 'Golden Beans spawn every 30–60s.' }
      ]
    },
    {
      id: 'frenzy_duration',
      name: 'Extended Frenzy',
      emoji: '⏳',
      tiers: [
        { cost: 1500000, desc: 'Bean Frenzy lasts 14 seconds.' },
        { cost: 35000000, desc: 'Bean Frenzy lasts 18 seconds.' },
        { cost: 750000000, desc: 'Bean Frenzy lasts 24 seconds.' }
      ]
    },
    {
      id: 'frenzy_power',
      name: 'Frenzy Potency',
      emoji: '🔥',
      tiers: [
        { cost: 2000000, desc: 'Bean Frenzy gives 12x Beans.' },
        { cost: 50000000, desc: 'Bean Frenzy gives 25x Beans.' },
        { cost: 1000000000, desc: 'Bean Frenzy gives 50x Beans.' }
      ]
    }
  ],
  enter_glitch: [
    {
      id: 'glitch_chance',
      name: 'Glitch Frequency',
      emoji: '📡',
      tiers: [
        { cost: 25000000, desc: '1 in 1,800 chance per tick to trigger Enter Glitch.' },
        { cost: 400000000, desc: '1 in 1,200 chance per tick to trigger Enter Glitch.' },
        { cost: 5000000000, desc: '1 in 800 chance per tick to trigger Enter Glitch.' }
      ]
    },
    {
      id: 'glitch_duration',
      name: 'Glitch Stability',
      emoji: '♾️',
      tiers: [
        { cost: 35000000, desc: 'Enter Glitch lasts 14 seconds.' },
        { cost: 600000000, desc: 'Enter Glitch lasts 20 seconds.' },
        { cost: 25000000000, desc: 'PERMANENT Enter Glitch! Hold Enter anytime.' }
      ]
    },
    {
      id: 'glitch_power',
      name: 'Turbo Keypress',
      emoji: '⚡',
      tiers: [
        { cost: 50000000, desc: 'Holding Enter clicks 2x per tick.' },
        { cost: 800000000, desc: 'Holding Enter clicks 4x per tick.' },
        { cost: 10000000000, desc: 'Holding Enter clicks 8x per tick.' }
      ]
    }
  ],
  colin_mode: [
    {
      id: 'colin_chance',
      name: 'Cosmic Alignment',
      emoji: '🌠',
      tiers: [
        { cost: 500000000, desc: '1 in 250,000,000 chance per tick for Colin Mode.' },
        { cost: 10000000000, desc: '1 in 50,000,000 chance per tick for Colin Mode.' },
        { cost: 150000000000, desc: '1 in 10,000,000 chance per tick for Colin Mode.' }
      ]
    },
    {
      id: 'colin_duration',
      name: 'Colin Endurance',
      emoji: '⏱️',
      tiers: [
        { cost: 750000000, desc: 'Colin Mode lasts 14 seconds.' },
        { cost: 15000000000, desc: 'Colin Mode lasts 18 seconds.' },
        { cost: 200000000000, desc: 'Colin Mode lasts 25 seconds.' }
      ]
    },
    {
      id: 'colin_power',
      name: 'Colin Overdrive',
      emoji: '💥',
      tiers: [
        { cost: 1000000000, desc: 'Colin Mode gives 5,000,000x BPS & BPC.' },
        { cost: 25000000000, desc: 'Colin Mode gives 25,000,000x BPS & BPC.' },
        { cost: 500000000000, desc: 'Colin Mode gives 100,000,000x BPS & BPC.' }
      ]
    }
  ]
};
