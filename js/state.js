import { BPS_JOHNS, MAX_JOHN_LEVEL } from './data/bpsJohns.js';
import { BPC_JOHNS } from './data/bpcJohns.js';

const SAVE_KEY = 'john_clicker_bean_empire_v3';
const LEGACY_SAVE_KEY = 'john_clicker_bean_empire_v2';

export function defaultState() {
  return {
    beans: 0,
    lifetimeBeans: 0,
    totalClicks: 0,
    playerName: 'Anonymous John',
    hasWon: false,
    bpsJohns: {},
    bpcJohns: {},
    achievements: [],
    unlockedSkills: [],
    skillUpgrades: {}
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        bpsJohns: parsed.bpsJohns || {},
        bpcJohns: parsed.bpcJohns || {},
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
        unlockedSkills: Array.isArray(parsed.unlockedSkills) ? parsed.unlockedSkills : [],
        skillUpgrades: parsed.skillUpgrades || {}
      };
    }
    const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      return {
        ...defaultState(),
        beans: legacy.beans || 0,
        lifetimeBeans: legacy.lifetimeBeans || 0,
        totalClicks: legacy.totalClicks || 0,
        playerName: legacy.playerName || 'Anonymous John',
        hasWon: false,
        bpsJohns: legacy.johns || {},
        bpcJohns: {},
        achievements: []
      };
    }
    return defaultState();
  } catch {
    return defaultState();
  }
}

export let state = loadState();
export let frenzyTimeLeft = 0;
export let colinModeTimeLeft = 0;
export let enterGlitchTimeLeft = 0;

export function hasSkill(skillId) {
  return Array.isArray(state.unlockedSkills) && state.unlockedSkills.includes(skillId);
}

export function getSkillLevel(pathId) {
  return (state.skillUpgrades && state.skillUpgrades[pathId]) || 0;
}

export function getFrenzySpawnRange() {
  const lv = getSkillLevel('frenzy_chance');
  const ranges = [
    [60000, 120000],
    [50000, 100000],
    [40000, 80000],
    [30000, 60000]
  ];
  return ranges[Math.min(lv, ranges.length - 1)];
}

export function getFrenzyDuration() {
  const lv = getSkillLevel('frenzy_duration');
  return [10, 14, 18, 24][Math.min(lv, 3)];
}

export function getFrenzyPower() {
  const lv = getSkillLevel('frenzy_power');
  return [7, 12, 25, 50][Math.min(lv, 3)];
}

export function getColinChanceDenom() {
  const lv = getSkillLevel('colin_chance');
  return [1000000000, 250000000, 50000000, 10000000][Math.min(lv, 3)];
}

export function getColinChance() {
  return 1 / getColinChanceDenom();
}

export function getColinDuration() {
  const lv = getSkillLevel('colin_duration');
  return [10, 14, 18, 25][Math.min(lv, 3)];
}

export function getColinPower() {
  const lv = getSkillLevel('colin_power');
  return [1000000, 5000000, 25000000, 100000000][Math.min(lv, 3)];
}

export function getEnterGlitchChanceDenom() {
  const lv = getSkillLevel('glitch_chance');
  return [2400, 1800, 1200, 800][Math.min(lv, 3)];
}

export function getEnterGlitchChance() {
  return 1 / getEnterGlitchChanceDenom();
}

export function isEnterGlitchPermanent() {
  return hasSkill('enter_glitch') && getSkillLevel('glitch_duration') >= 3;
}

export function isEnterGlitchActive() {
  return isEnterGlitchPermanent() || enterGlitchTimeLeft > 0;
}

export function getEnterGlitchDuration() {
  const lv = getSkillLevel('glitch_duration');
  return [10, 14, 20, 20][Math.min(lv, 3)];
}

export function getEnterGlitchClicksPerTick() {
  const lv = getSkillLevel('glitch_power');
  return [1, 2, 4, 8][Math.min(lv, 3)];
}

export function setFrenzyTimeLeft(seconds) {
  frenzyTimeLeft = Math.max(0, seconds);
}

export function setColinModeTimeLeft(seconds) {
  colinModeTimeLeft = Math.max(0, seconds);
}

export function setEnterGlitchTimeLeft(seconds) {
  enterGlitchTimeLeft = Math.max(0, seconds);
}

export function resetGameState() {
  state = defaultState();
  frenzyTimeLeft = 0;
  colinModeTimeLeft = 0;
  enterGlitchTimeLeft = 0;
  saveState();
}

export function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota issues
  }
}

export function formatNum(n) {
  if (n < 1000) return n % 1 === 0 ? n.toString() : n.toFixed(1);
  const units = ['', ' Thousand', ' Million', ' Billion', ' Trillion', ' Qa', ' Qi'];
  const tier = Math.min(Math.floor(Math.log10(Math.abs(n)) / 3), units.length - 1);
  const scaled = n / Math.pow(10, tier * 3);
  return (scaled >= 100 ? scaled.toFixed(0) : scaled.toFixed(2)) + units[tier];
}

export function getJohnCost(john, ownedMap) {
  const owned = ownedMap[john.id] || 0;
  return Math.floor(john.baseCost * Math.pow(1.22, owned));
}

export function getFrenzyMultiplier() {
  return frenzyTimeLeft > 0 ? getFrenzyPower() : 1;
}

export function getColinMultiplier() {
  return colinModeTimeLeft > 0 ? getColinPower() : 1;
}

export function getTotalBps() {
  let total = 0;
  BPS_JOHNS.forEach((j) => {
    const owned = Math.min(state.bpsJohns[j.id] || 0, MAX_JOHN_LEVEL);
    if (owned > 0) total += owned * j.baseBps;
  });
  return total * getFrenzyMultiplier() * getColinMultiplier();
}

export function getBeansPerClick() {
  let total = 1;
  BPC_JOHNS.forEach((j) => {
    const owned = Math.min(state.bpcJohns[j.id] || 0, MAX_JOHN_LEVEL);
    if (owned > 0) total += owned * j.baseBpc;
  });
  return total * getFrenzyMultiplier() * getColinMultiplier();
}
