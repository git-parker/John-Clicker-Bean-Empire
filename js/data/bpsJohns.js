export const MAX_JOHN_LEVEL = 30;

export const BPS_START_COST = 100;
export const BPS_COST_SCALE = 4;
export const BPS_START_RATE = 3;
export const BPS_RATE_SCALE = 3;

const RAW_BPS_JOHNS = [
  { id: 'celestrial', name: 'Celestrial John', emoji: '🌌', color: '#312e81', desc: 'Draws bean energy straight from the cosmos.' },
  { id: 'gray', name: 'John The Gray', emoji: '🧙‍♂️', color: '#475569', desc: 'The only John with a dedicated movie.' },
  { id: 'mouse', name: 'Mouse John', emoji: '🐭', color: '#78716c', desc: 'Tiny paws, surprisingly huge bean harvests.' },
  { id: 'mason', name: 'Mason John Lukasik', emoji: '🧱', color: '#9a3412', desc: 'Also known as Masonthefatguy.' },
  { id: 'english_note', name: 'John The English Note', emoji: '📝', color: '#1e3a8a', desc: 'Writes A+ essays exclusively about legumes.' },
  { id: 'pork', name: 'John Pork', emoji: '🐷', color: '#be185d', desc: 'Is calling... answer for bonus beans.' },
  { id: 'cena', name: 'John Cena', emoji: '👀', color: '#ca8a04', desc: "You can't see the beans, but they're there." },
  { id: 'muir', name: 'John Muir', emoji: '🌲', color: '#15803d', desc: 'Preserves wild, free-range bean valleys.' },
  { id: 'grind', name: 'John Grind', emoji: '⚙️', color: '#3f3f46', desc: 'Never sleeps. Only grinds beans 24/7.' },
  { id: 'cardinal', name: 'John The Cardinal', emoji: '🐦', color: '#b91c1c', desc: 'Soars above the fields dropping rare beans.' },
  { id: 'ajohn', name: 'AJohn', emoji: '🅰️', color: '#6d28d9', desc: 'The primordial alphabetized bean entity.' },
  { id: 'emotional', name: 'John The Emotional Speaker', emoji: '🎤', color: '#0e7490', desc: 'A wonderful man with wonderful beans.' },
  { id: 'green', name: 'John The Green', emoji: '🍀', color: '#166534', desc: 'Grows lush emerald beanstalks overnight.' },
  { id: 'lebron', name: 'John Lebron', emoji: '🏀', color: '#7e22ce', desc: 'Dunks millions of beans from downtown.' },
  { id: 'ball', name: 'John Ball', emoji: '🔮', color: '#0f766e', desc: 'A perfectly spherical rolling mass of beans.' },
  { id: 'girl_john', name: 'Girl John', emoji: '💖', color: '#db2777', desc: 'The only girl John.' },
  { id: 'john_the_relig', name: 'John the Relig', emoji: '🕊️', color: '#a78bfa', desc: 'A divine presence in the Bean Empire.' },
  { id: 'my_bean_john', name: 'My Bean John', emoji: '🫘', color: '#92400e', desc: 'Protects the bean king.' },
  { id: 'john_jiggs', name: 'John Jigg$', emoji: '💰', color: '#eab308', desc: 'Created the saying "100 IQ Play".' },
  { id: 'john_the_wanderer', name: 'John the Wanderer', emoji: '🧭', color: '#0d9488', desc: 'Shapeshifting messenger that once game Caleb a letter.' },
];

export const BPS_JOHNS = RAW_BPS_JOHNS.map((john, index) => ({
  ...john,
  baseCost: Math.round(BPS_START_COST * Math.pow(BPS_COST_SCALE, index)),
  baseBps: Math.round(BPS_START_RATE * Math.pow(BPS_RATE_SCALE, index))
}));
