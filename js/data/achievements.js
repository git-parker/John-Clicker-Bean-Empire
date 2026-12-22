import { BPS_JOHNS, MAX_JOHN_LEVEL } from './bpsJohns.js';
import { BPC_JOHNS } from './bpcJohns.js';

export const ACHIEVEMENTS = [
  { id: 'first_bean', name: 'First Bean', desc: 'Harvest your very first bean.', check: (s) => s.lifetimeBeans >= 1 },
  { id: 'century', name: 'Bean Counter', desc: 'Amass 100 lifetime beans.', check: (s) => s.lifetimeBeans >= 100 },
  { id: 'thousand', name: 'Legume Baron', desc: 'Amass 1,000 lifetime beans.', check: (s) => s.lifetimeBeans >= 1000 },
  { id: 'hundred_k', name: 'Roast Master', desc: 'Amass 100,000 lifetime beans.', check: (s) => s.lifetimeBeans >= 100000 },
  { id: 'million', name: 'Bean Millionaire', desc: 'Reach 1,000,000 lifetime beans.', check: (s) => s.lifetimeBeans >= 1000000 },
  { id: 'billion', name: 'Bean Billionaire', desc: 'Reach 1,000,000,000 lifetime beans.', check: (s) => s.lifetimeBeans >= 1000000000 },
  { id: 'clicks_100', name: 'Powell Enthusiast', desc: 'Click John A. Powell 100 times.', check: (s) => s.totalClicks >= 100 },
  {
    id: 'first_max',
    name: 'Level 30 Legend',
    desc: 'Max out any John to Level 30.',
    check: (s) => [...Object.values(s.bpsJohns), ...Object.values(s.bpcJohns)].some((lv) => lv >= MAX_JOHN_LEVEL)
  },
  {
    id: 'council_bps',
    name: 'Full BPS Council',
    desc: 'Hire at least 1 of every BPS John.',
    check: (s) => BPS_JOHNS.every((j) => (s.bpsJohns[j.id] || 0) >= 1)
  },
  {
    id: 'council_bpc',
    name: 'Full BPC Council',
    desc: 'Hire at least 1 of every BPC John.',
    check: (s) => BPC_JOHNS.every((j) => (s.bpcJohns[j.id] || 0) >= 1)
  },
  {
    id: 'empire_complete',
    name: 'Supreme Bean Emperor',
    desc: 'Max out all 32 Johns to Level 30!',
    check: (s) =>
      BPS_JOHNS.every((j) => (s.bpsJohns[j.id] || 0) >= MAX_JOHN_LEVEL) &&
      BPC_JOHNS.every((j) => (s.bpcJohns[j.id] || 0) >= MAX_JOHN_LEVEL)
  }
];
