export const BPC_START_COST = 15;
export const BPC_COST_SCALE = 5;
export const BPC_START_RATE = 1;
export const BPC_RATE_SCALE = 3;

const RAW_BPC_JOHNS = [
  { id: 'yesno', name: 'John Yesno', emoji: '❓', color: '#475569', desc: "Maybe a bean. It's either a yes or a no." },
  { id: 'doe', name: 'John Doe', emoji: '🕵️', color: '#334155', desc: 'Mystery identity, unmistakable click power.' },
  { id: 'lewis', name: 'John Lewis', emoji: '🛍️', color: '#0369a1', desc: 'Delivers premium beans on every click.' },
  { id: 'pick', name: 'John The Pick', emoji: '👨🏻‍🦲', color: '#78350f', desc: 'Just a John with his pick.' },
  { id: 'squirm', name: 'John The Squirm', emoji: '🪨', color: '#9d174d', desc: 'Now forever stuck as a cobblestone block.' },
  { id: 'goer', name: 'John The Goer', emoji: '🏃', color: '#c2410c', desc: 'Once betrayed a cassete.' },
  { id: 'purfviolet', name: 'John The Purfviolet', emoji: '💜', color: '#6d28d9', desc: 'Member of the Johns of the Colors.' },
  { id: 'wick', name: 'John Wick', emoji: '🕶️', color: '#18181b', desc: 'Something about a dog.' },
  { id: 'judge', name: 'Judge John', emoji: '⚖️', color: '#7f1d1d', desc: 'Sentences every click to heavy bean payout.' },
  { id: 'speakman', name: 'John Speakman', emoji: '🗣️', color: '#0f766e', desc: 'Commands beans to multiply on voice alone.' },
  { id: 'big_johnstice', name: 'Big Johnstice', emoji: '🛡️', color: '#1e3a8a', desc: 'Brings colossal justice to every bean click.' },
  { id: 'johnler', name: 'The Johnler', emoji: '🃏', color: '#581c87', desc: 'Why so beanless? Chaos boosts your clicks.' },
  { id: 'emotional_quote', name: 'Emotional Quote John', emoji: '💬', color: '#0e7490', desc: 'Every click hits right in the feelings.' },
  { id: 'little_john', name: 'Little John', emoji: '🏹', color: '#166534', desc: "Every Little John, the first one's F." },
  { id: 'henry_todd', name: 'Henry John Todd', emoji: '🎩', color: '#713f12', desc: 'Distinguished gentleman of click mastery.' },
  { id: 'powells_dad', name: "John A Powell's Dad", emoji: '👑', color: '#92400e', desc: 'Father of the one and only.' },
  { id: 'gribble', name: 'John Gribble', emoji: '✌️', color: '#007A33', desc: 'Just a gribble, who gribbles the beans.' },
  { id: 'john_rod', name: 'John Rod', emoji: '🎣', color: '#16a34a', desc: 'Rod guy from an anime.' },
  { id: 'john_fischer', name: 'John Fischer', emoji: '👑', color: '#b45309', desc: 'Emailed me so I put him in the game.' },
  { id: 'john_the_blue', name: 'John the Blue', emoji: '🔵', color: '#2563eb', desc: 'He created everything blue.' },
  { id: 'john_1000', name: 'John 1000', emoji: '💯', color: '#64748b', desc: 'The 1000th slide of Everything Ever.' },
];

export const BPC_JOHNS = RAW_BPC_JOHNS.map((john, index) => ({
  ...john,
  baseCost: Math.round(BPC_START_COST * Math.pow(BPC_COST_SCALE, index)),
  baseBpc: Math.round(BPC_START_RATE * Math.pow(BPC_RATE_SCALE, index))
}));
