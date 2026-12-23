import { BPS_JOHNS, MAX_JOHN_LEVEL } from './data/bpsJohns.js';
import { BPC_JOHNS } from './data/bpcJohns.js';
import { getKissingerRarity, PACK_COST_SCALE } from './data/kissingers.js';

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
    skillUpgrades: {},
    kissingerCards: {
      common: 0,
      uncommon: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
      mythic: 0
    },
    equippedKissingers: {},
    kissingerPacksBought: {}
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
        skillUpgrades: parsed.skillUpgrades || {},
        kissingerCards: {
          common: 0,
          uncommon: 0,
          rare: 0,
          epic: 0,
          legendary: 0,
          mythic: 0,
          ...(parsed.kissingerCards || {})
        },
        equippedKissingers: parsed.equippedKissingers || {},
        kissingerPacksBought: parsed.kissingerPacksBought || {}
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
export let enterHoldSeconds = 0;
export const ENTER_OVERLOAD_CAP = 10;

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
    [56000, 112000],
    [52000, 104000],
    [48000, 96000],
    [44000, 88000],
    [40000, 80000],
    [36000, 72000],
    [32000, 64000],
    [28000, 56000],
    [24000, 48000],
    [20000, 40000]
  ];
  return ranges[Math.min(lv, ranges.length - 1)];
}

export function getFrenzyDuration() {
  const lv = getSkillLevel('frenzy_duration');
  const durations = [10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36];
  return durations[Math.min(lv, durations.length - 1)];
}

export function getFrenzyPower() {
  const lv = getSkillLevel('frenzy_power');
  const powers = [7, 10, 14, 18, 24, 30, 40, 55, 75, 100, 150];
  return powers[Math.min(lv, powers.length - 1)];
}

export function getColinChanceDenom() {
  const lv = getSkillLevel('colin_chance');
  const denoms = [
    1000000000,
    750000000,
    500000000,
    300000000,
    175000000,
    100000000,
    60000000,
    35000000,
    20000000,
    10000000,
    5000000
  ];
  return denoms[Math.min(lv, denoms.length - 1)];
}

export function getColinChance() {
  return 1 / getColinChanceDenom();
}

export function getColinDuration() {
  const lv = getSkillLevel('colin_duration');
  const durations = [10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36];
  return durations[Math.min(lv, durations.length - 1)];
}

export function getColinPower() {
  const lv = getSkillLevel('colin_power');
  const powers = [
    1000000,
    2000000,
    4000000,
    8000000,
    15000000,
    25000000,
    45000000,
    75000000,
    125000000,
    200000000,
    350000000
  ];
  return powers[Math.min(lv, powers.length - 1)];
}

export function getEnterGlitchChanceDenom() {
  const lv = getSkillLevel('glitch_chance');
  const denoms = [2400, 2100, 1850, 1600, 1350, 1150, 950, 800, 650, 500, 1];
  return denoms[Math.min(lv, denoms.length - 1)];
}

export function getEnterGlitchChance() {
  return 1 / getEnterGlitchChanceDenom();
}

export function isEnterGlitchPermanent() {
  return hasSkill('enter_glitch') && getSkillLevel('glitch_chance') >= 10;
}

export function isEnterGlitchActive() {
  return isEnterGlitchPermanent() || enterGlitchTimeLeft > 0;
}

export function getEnterGlitchDuration() {
  return 15;
}

export function hasEnterOverload() {
  return hasSkill('enter_glitch') && getSkillLevel('enter_overload') >= 1;
}

export function setEnterHoldSeconds(seconds) {
  enterHoldSeconds = Math.max(0, seconds);
}

export function getEnterOverloadMultiplier() {
  if (!hasEnterOverload() || enterHoldSeconds <= 0) return 1;
  return Math.min(ENTER_OVERLOAD_CAP, Math.pow(1.0414, enterHoldSeconds));
}

export function getEnterGlitchClicksPerTick() {
  const lv = getSkillLevel('glitch_power');
  const clicks = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20];
  return clicks[Math.min(lv, clicks.length - 1)];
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
  enterHoldSeconds = 0;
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

export function getKissingerPackCost(pack) {
  const bought = (state.kissingerPacksBought && state.kissingerPacksBought[pack.id]) || 0;
  const scale = pack.costScale || PACK_COST_SCALE;
  return Math.floor(pack.cost * Math.pow(scale, bought));
}

export function getMaxKissingerStack() {
  if (!hasSkill('henry_kissingers')) return 0;
  return 1 + Math.min(2, getSkillLevel('kissinger_stack'));
}

export function getEquippedKissingers(type, johnId) {
  if (!state.equippedKissingers) return [];
  const key = `${type}:${johnId}`;
  return Array.isArray(state.equippedKissingers[key]) ? state.equippedKissingers[key] : [];
}

export function getJohnKissingerMultiplier(type, johnId) {
  if (!hasSkill('henry_kissingers')) return 1;
  const equipped = getEquippedKissingers(type, johnId);
  if (equipped.length === 0) return 1;
  return equipped.reduce((sum, rarityId) => sum + getKissingerRarity(rarityId).multiplier, 0);
}

export function equipKissinger(type, johnId, rarityId) {
  if (!hasSkill('henry_kissingers')) return false;
  if (!state.kissingerCards || (state.kissingerCards[rarityId] || 0) <= 0) return false;
  if (!state.equippedKissingers) state.equippedKissingers = {};
  const key = `${type}:${johnId}`;
  const current = Array.isArray(state.equippedKissingers[key]) ? state.equippedKissingers[key] : [];
  if (current.length >= getMaxKissingerStack()) return false;

  state.kissingerCards[rarityId] -= 1;
  current.push(rarityId);
  state.equippedKissingers[key] = current;
  saveState();
  return true;
}

export function unequipKissinger(type, johnId, slotIndex) {
  if (!state.equippedKissingers) return false;
  const key = `${type}:${johnId}`;
  const current = Array.isArray(state.equippedKissingers[key]) ? state.equippedKissingers[key] : [];
  if (slotIndex < 0 || slotIndex >= current.length) return false;

  const [removed] = current.splice(slotIndex, 1);
  if (!state.kissingerCards) {
    state.kissingerCards = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 };
  }
  state.kissingerCards[removed] = (state.kissingerCards[removed] || 0) + 1;
  state.equippedKissingers[key] = current;
  saveState();
  return true;
}

export function getTotalBps() {
  let total = 0;
  BPS_JOHNS.forEach((j) => {
    const owned = Math.min(state.bpsJohns[j.id] || 0, MAX_JOHN_LEVEL);
    if (owned > 0) {
      total += owned * j.baseBps * getJohnKissingerMultiplier('bps', j.id);
    }
  });
  return total * getFrenzyMultiplier() * getColinMultiplier();
}

export function getBeansPerClick() {
  let total = 1;
  BPC_JOHNS.forEach((j) => {
    const owned = Math.min(state.bpcJohns[j.id] || 0, MAX_JOHN_LEVEL);
    if (owned > 0) {
      total += owned * j.baseBpc * getJohnKissingerMultiplier('bpc', j.id);
    }
  });
  return total * getFrenzyMultiplier() * getColinMultiplier();
}
