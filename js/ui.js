import { BPS_JOHNS, MAX_JOHN_LEVEL } from './data/bpsJohns.js';
import { BPC_JOHNS } from './data/bpcJohns.js';
import { ACHIEVEMENTS } from './data/achievements.js';
import { SKILL_TREE, POWERUP_PATHS } from './data/skills.js';
import {
  state,
  frenzyTimeLeft,
  colinModeTimeLeft,
  enterGlitchTimeLeft,
  hasSkill,
  getSkillLevel,
  getFrenzySpawnRange,
  getFrenzyDuration,
  getFrenzyPower,
  getColinChanceDenom,
  getColinDuration,
  getColinPower,
  getEnterGlitchChanceDenom,
  getEnterGlitchDuration,
  getEnterGlitchClicksPerTick,
  isEnterGlitchPermanent,
  isEnterGlitchActive,
  hasEnterOverload,
  getEnterOverloadMultiplier,
  ENTER_OVERLOAD_CAP,
  getMaxKissingerStack,
  getEquippedKissingers,
  getJohnKissingerMultiplier,
  saveState,
  formatNum,
  getJohnCost,
  getTotalBps,
  getBeansPerClick
} from './state.js';
import { playBuySound } from './audio.js';
import { showToast } from './effects.js';
import { submitLeaderboardScore, getLeaderboardData, getCurrentUser, isCloudLeaderboard } from './cloud.js';
import { updateKissingerUI, openKissingerPage, openEquipModal } from './kissinger.js';

let activeTab = 'bps';
let onSkillUnlockedCallback = null;

export function setOnSkillUnlocked(cb) {
  onSkillUnlockedCallback = cb;
}

const beanCountEl = document.getElementById('bean-count');
const bpsEl = document.getElementById('bps-display');
const bpcEl = document.getElementById('bpc-display');
const statClicksEl = document.getElementById('stat-clicks');
const statJohnsEl = document.getElementById('stat-johns');
const statLifetimeEl = document.getElementById('stat-lifetime');
const shopListEl = document.getElementById('shop-list');
const bpcBadgeEl = document.getElementById('bpc-badge');
const activePowerupsBarEl = document.getElementById('active-powerups-bar');
const frenzyBannerEl = document.getElementById('frenzy-banner');
const colinBannerEl = document.getElementById('colin-banner');
const enterGlitchBannerEl = document.getElementById('enter-glitch-banner');
const powellHaloEl = document.getElementById('powell-halo');

const tabBps = document.getElementById('tab-bps');
const tabBpc = document.getElementById('tab-bpc');
const tabSkills = document.getElementById('tab-skills');
const tabLeaderboard = document.getElementById('tab-leaderboard');

export function getActiveTab() {
  return activeTab;
}

export function setActiveTab(tab) {
  activeTab = tab;
  const activeCls = 'py-2.5 rounded-2xl font-display font-bold text-xs sm:text-sm transition bg-amber-600 text-white shadow';
  const inactiveCls = 'py-2.5 rounded-2xl font-display font-bold text-xs sm:text-sm transition text-amber-200 hover:bg-[#3d2518]';
  tabBps.className = tab === 'bps' ? activeCls : inactiveCls;
  tabBpc.className = (tab === 'bpc' ? activeCls : inactiveCls) + ' relative';
  tabSkills.className = tab === 'skills' ? activeCls : inactiveCls;
  tabLeaderboard.className = tab === 'leaderboard' ? activeCls : inactiveCls;
  renderShop();
  updateUI();
}

export function checkVictory() {
  if (state.hasWon) return;
  const allMaxed =
    BPS_JOHNS.every((j) => (state.bpsJohns[j.id] || 0) >= MAX_JOHN_LEVEL) &&
    BPC_JOHNS.every((j) => (state.bpcJohns[j.id] || 0) >= MAX_JOHN_LEVEL);

  if (allMaxed) {
    state.hasWon = true;
    saveState();
    document.getElementById('vic-clicks').textContent = formatNum(state.totalClicks);
    document.getElementById('vic-lifetime').textContent = formatNum(Math.floor(state.lifetimeBeans));
    document.getElementById('vic-bps').textContent = formatNum(getTotalBps());
    document.getElementById('victory-modal').classList.remove('hidden');
  }
}

export function checkAchievements() {
  ACHIEVEMENTS.forEach((a) => {
    if (!state.achievements.includes(a.id) && a.check(state)) {
      state.achievements.push(a.id);
      showToast(a.name, a.desc);
      saveState();
    }
  });
  checkVictory();
}

export function updateUI() {
  beanCountEl.textContent = formatNum(Math.floor(state.beans));
  bpsEl.textContent = formatNum(getTotalBps());
  bpcEl.textContent = formatNum(getBeansPerClick());
  statClicksEl.textContent = formatNum(state.totalClicks);
  const totalBpsJohns = Object.values(state.bpsJohns).reduce((a, b) => a + b, 0);
  const totalBpcJohns = Object.values(state.bpcJohns).reduce((a, b) => a + b, 0);
  statJohnsEl.textContent = formatNum(totalBpsJohns + totalBpcJohns);
  statLifetimeEl.textContent = formatNum(Math.floor(state.lifetimeBeans));

  if (frenzyTimeLeft > 0) {
    frenzyBannerEl.classList.remove('hidden');
    frenzyBannerEl.textContent = `GOLDEN BEAN FRENZY! ${getFrenzyPower()}x BEANS (${Math.ceil(frenzyTimeLeft)}s)`;
  } else {
    frenzyBannerEl.classList.add('hidden');
  }

  if (colinModeTimeLeft > 0) {
    colinBannerEl.classList.remove('hidden');
    colinBannerEl.textContent = `🌀 COLIN MODE! ${formatNum(getColinPower())}x BPS & BPC (${Math.ceil(colinModeTimeLeft)}s)`;
  } else {
    colinBannerEl.classList.add('hidden');
  }

  if (isEnterGlitchActive()) {
    enterGlitchBannerEl.classList.remove('hidden');
    const overloadMult = getEnterOverloadMultiplier();
    const overloadTxt = overloadMult > 1 ? ` • 🔥 ${overloadMult.toFixed(1)}x OVERLOAD` : '';
    if (isEnterGlitchPermanent()) {
      enterGlitchBannerEl.textContent = `⌨️ ENTER GLITCH: PERMANENT! Hold ENTER to click${overloadTxt}`;
    } else {
      enterGlitchBannerEl.textContent = `⌨️ ENTER GLITCH! Hold ENTER to click (${Math.ceil(enterGlitchTimeLeft)}s)${overloadTxt}`;
    }
  } else {
    enterGlitchBannerEl.classList.add('hidden');
  }

  const anyPowerupActive = frenzyTimeLeft > 0 || colinModeTimeLeft > 0 || isEnterGlitchActive();
  if (activePowerupsBarEl) {
    activePowerupsBarEl.classList.toggle('hidden', !anyPowerupActive);
  }

  if (frenzyTimeLeft > 0) {
    powellHaloEl.classList.add('frenzy');
  } else if (colinModeTimeLeft > 0) {
    powellHaloEl.classList.add('frenzy');
  } else {
    powellHaloEl.classList.remove('frenzy');
  }

  updateKissingerUI();

  const hasAffordableBpc =
    activeTab !== 'bpc' &&
    BPC_JOHNS.some((j) => {
      const owned = state.bpcJohns[j.id] || 0;
      return owned < MAX_JOHN_LEVEL && state.beans >= getJohnCost(j, state.bpcJohns);
    });
  bpcBadgeEl.classList.toggle('hidden', !hasAffordableBpc);

  if (activeTab === 'bps' || activeTab === 'bpc') {
    const list = activeTab === 'bps' ? BPS_JOHNS : BPC_JOHNS;
    const ownedMap = activeTab === 'bps' ? state.bpsJohns : state.bpcJohns;
    document.querySelectorAll('[data-john-id]').forEach((btn) => {
      const id = btn.getAttribute('data-john-id');
      const john = list.find((j) => j.id === id);
      if (!john) return;
      const owned = ownedMap[john.id] || 0;
      const isMaxed = owned >= MAX_JOHN_LEVEL;
      const cost = getJohnCost(john, ownedMap);
      const canAfford = !isMaxed && state.beans >= cost;
      btn.disabled = !canAfford;
      btn.classList.toggle('opacity-55', !canAfford && !isMaxed);
      btn.classList.toggle('cursor-not-allowed', !canAfford);
      btn.classList.toggle('hover:border-amber-400', canAfford);
    });
  } else if (activeTab === 'skills') {
    document.querySelectorAll('[data-skill-id]').forEach((btn) => {
      const id = btn.getAttribute('data-skill-id');
      const skill = SKILL_TREE.find((s) => s.id === id);
      if (!skill || skill.comingSoon) return;
      const unlocked = hasSkill(skill.id);
      const parentOk = !skill.parent || hasSkill(skill.parent);
      const canAfford = !unlocked && parentOk && state.beans >= skill.cost;
      btn.disabled = !canAfford;
      btn.classList.toggle('opacity-55', !canAfford && !unlocked);
      btn.classList.toggle('cursor-not-allowed', !canAfford);
      btn.classList.toggle('hover:border-amber-400', canAfford);
    });

    document.querySelectorAll('[data-path-id]').forEach((btn) => {
      const pathId = btn.getAttribute('data-path-id');
      const parentId = btn.getAttribute('data-parent-id');
      const path = (POWERUP_PATHS[parentId] || []).find((p) => p.id === pathId);
      if (!path) return;
      const lv = getSkillLevel(pathId);
      const isMaxed = lv >= path.tiers.length;
      const parentOk = hasSkill(parentId);
      const nextTier = path.tiers[lv];
      const canAfford = !isMaxed && parentOk && state.beans >= nextTier.cost;
      btn.disabled = !canAfford;
      btn.classList.toggle('opacity-55', !canAfford && !isMaxed);
      btn.classList.toggle('cursor-not-allowed', !canAfford);
      btn.classList.toggle('hover:border-amber-400', canAfford);
    });
  }
}

function renderJohnCards(list, ownedMap, rateLabel, rateKey) {
  const type = activeTab === 'bps' ? 'bps' : 'bpc';
  const hkUnlocked = hasSkill('henry_kissingers');
  const maxSlots = getMaxKissingerStack();

  list.forEach((john) => {
    const owned = ownedMap[john.id] || 0;
    const isMaxed = owned >= MAX_JOHN_LEVEL;
    const pct = Math.min(100, (owned / MAX_JOHN_LEVEL) * 100);
    const cost = getJohnCost(john, ownedMap);
    const equipped = getEquippedKissingers(type, john.id);
    const mult = getJohnKissingerMultiplier(type, john.id);
    const effectiveRate = john[rateKey] * mult;
    const canAfford = !isMaxed && state.beans >= cost;

    const wrapper = document.createElement('div');
    wrapper.className = 'flex items-stretch gap-2';

    const card = document.createElement('button');
    card.setAttribute('data-john-id', john.id);
    card.disabled = !canAfford;
    card.className = `flex-1 min-w-0 text-left flex items-center gap-3 p-3 rounded-2xl border-2 transition-all bg-[#fdf6ec] text-[#2c1a12] shadow-md ${
      isMaxed
        ? 'border-emerald-600 bg-gradient-to-r from-[#fef9c3] to-[#ecfdf5] cursor-not-allowed'
        : canAfford
          ? 'border-[#c89f6d] hover:border-amber-400 active:scale-[0.98]'
          : 'border-[#8f6c47] opacity-55 cursor-not-allowed'
    }`;
    card.innerHTML = `
      <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 border-2 border-amber-200 shadow-inner text-white" style="background:${john.color}">
        ${john.emoji}
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-display font-black text-sm sm:text-base text-[#3a1f12] truncate">${john.name}</h3>
          ${
            isMaxed
              ? '<span class="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black tracking-wider shrink-0">MAXED</span>'
              : `<span class="text-xs font-extrabold text-[#8c5530] shrink-0">Lv. ${owned}/${MAX_JOHN_LEVEL}</span>`
          }
        </div>
        <p class="text-[11px] text-[#6b442a] leading-tight truncate">${john.desc}</p>
        <div class="w-full h-1.5 bg-[#e2ccb0] rounded-full overflow-hidden mt-1.5">
          <div class="h-full rounded-full transition-all duration-300 ${isMaxed ? 'bg-emerald-500' : 'bg-amber-600'}" style="width:${pct}%"></div>
        </div>
        <div class="flex items-center justify-between mt-1.5 text-xs font-bold gap-2">
          <span class="${isMaxed ? 'text-emerald-700' : 'text-[#b45309]'}">${isMaxed ? 'Max Level Reached' : '🫘 ' + formatNum(cost)}</span>
          <span class="text-[#15803d] truncate">+${formatNum(effectiveRate)}${rateLabel}${mult > 1 ? ` (${formatNum(mult)}x)` : ''}</span>
        </div>
      </div>
    `;
    card.addEventListener('click', () => {
      const currentLv = ownedMap[john.id] || 0;
      if (currentLv >= MAX_JOHN_LEVEL) return;
      const currentCost = getJohnCost(john, ownedMap);
      if (state.beans >= currentCost) {
        state.beans -= currentCost;
        ownedMap[john.id] = currentLv + 1;
        playBuySound();
        checkAchievements();
        renderShop();
        updateUI();
        saveState();
      }
    });
    wrapper.appendChild(card);

    if (hkUnlocked) {
      const equipBtn = document.createElement('button');
      equipBtn.type = 'button';
      equipBtn.title = 'Equip Henry Kissinger Cards';
      equipBtn.className = `px-2.5 rounded-2xl border-2 flex flex-col items-center justify-center shrink-0 transition shadow-md ${
        equipped.length > 0
          ? 'bg-gradient-to-b from-amber-500 to-amber-700 border-amber-300 text-white hover:brightness-110'
          : 'bg-[#2b1810] border-amber-700/60 text-amber-200 hover:border-amber-400 hover:bg-[#3d2518]'
      }`;
      equipBtn.innerHTML = `
        <span class="text-[10px] font-black mt-1">${equipped.length}/${maxSlots}</span>
        ${mult > 1 ? `<span class="text-[9px] font-extrabold text-amber-100">${formatNum(mult)}x</span>` : ''}
      `;
      equipBtn.addEventListener('click', () => {
        openEquipModal(type, john, () => {
          renderShop();
          updateUI();
        });
      });
      wrapper.appendChild(equipBtn);
    }

    shopListEl.appendChild(wrapper);
  });
}

function renderLeaderboard() {
  const leaderboardData = getLeaderboardData();
  const currentUser = getCurrentUser();
  const modeLabel = isCloudLeaderboard() ? '🌐 Live Cloud' : '🏆 Local Ranks';

  const panel = document.createElement('div');
  panel.className = 'space-y-3';
  panel.innerHTML = `
    <div class="bg-[#fdf6ec] text-[#2c1a12] p-3.5 rounded-2xl border-2 border-[#c89f6d] shadow-md">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-display font-black text-base text-[#3a1f12]">Bean Empire Leaderboard</h3>
        <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-400 text-[10px] font-bold text-[#784726]">${modeLabel}</span>
      </div>
      <p class="text-[11px] text-[#6b442a] mt-0.5">Post your Lifetime Beans & BPS to compete with other Johns.</p>
      <div class="flex gap-2 mt-2.5">
        <input id="lb-player-name" type="text" maxlength="24" value="${(state.playerName || 'Anonymous John').replace(/"/g, '&quot;')}"
          placeholder="Your Player Name"
          class="flex-1 min-w-0 px-3 py-2 rounded-xl border-2 border-[#c89f6d] bg-white text-sm font-semibold text-[#2c1a12] focus:outline-none focus:border-amber-500"/>
        <button id="lb-submit-btn" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow transition shrink-0">
          Submit
        </button>
      </div>
    </div>
    <div id="lb-rows" class="space-y-2"></div>
  `;
  shopListEl.appendChild(panel);

  document.getElementById('lb-submit-btn').addEventListener('click', submitLeaderboardScore);
  document.getElementById('lb-player-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitLeaderboardScore();
    }
  });

  const rowsContainer = document.getElementById('lb-rows');
  if (leaderboardData.length === 0) {
    rowsContainer.innerHTML = `
      <div class="text-center py-8 text-amber-200/75 text-xs">
        No scores yet — be the first John on the board!
      </div>
    `;
    return;
  }

  leaderboardData.slice(0, 25).forEach((entry, idx) => {
    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
    const isMe = currentUser && entry.id === currentUser.uid;
    const row = document.createElement('div');
    row.className = `flex items-center justify-between gap-2 p-2.5 rounded-2xl border ${
      isMe ? 'bg-amber-100 border-amber-500 text-[#2c1a12]' : 'bg-[#2b1810]/90 border-amber-800/40 text-amber-100'
    }`;
    row.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="font-display font-black text-base w-7 text-center shrink-0">${medal}</span>
        <div class="min-w-0">
          <div class="font-bold text-sm truncate">${entry.name || 'Anonymous John'} ${isMe ? '(You)' : ''}</div>
          <div class="text-[10px] ${isMe ? 'text-[#784726]' : 'text-amber-300/75'}">${formatNum(entry.bps || 0)} BPS</div>
        </div>
      </div>
      <div class="text-right shrink-0">
        <div class="font-display font-black text-sm ${isMe ? 'text-[#b45309]' : 'text-amber-300'}">${formatNum(entry.lifetimeBeans || 0)}</div>
        <div class="text-[9px] uppercase tracking-wider opacity-75">Lifetime Beans</div>
      </div>
    `;
    rowsContainer.appendChild(row);
  });
}

function createSkillCard(skill) {
  const unlocked = hasSkill(skill.id);
  const parentOk = !skill.parent || hasSkill(skill.parent);
  const canAfford = !skill.comingSoon && !unlocked && parentOk && state.beans >= skill.cost;

  const isKissingerUnlocked = skill.id === 'henry_kissingers' && unlocked;

  const card = document.createElement('button');
  card.setAttribute('data-skill-id', skill.id);
  card.disabled = isKissingerUnlocked ? false : !canAfford;

  let stateClasses = 'border-[#8f6c47] bg-[#fdf6ec] text-[#2c1a12] opacity-55 cursor-not-allowed';
  if (skill.comingSoon) {
    stateClasses = 'skill-node-coming-soon cursor-not-allowed opacity-80';
  } else if (isKissingerUnlocked) {
    stateClasses = 'skill-node-unlocked text-[#2c1a12] hover:border-amber-400 cursor-pointer';
  } else if (unlocked) {
    stateClasses = 'skill-node-unlocked text-[#2c1a12] cursor-default';
  } else if (canAfford) {
    stateClasses = 'border-[#c89f6d] bg-[#fdf6ec] text-[#2c1a12] hover:border-amber-400 active:scale-[0.98]';
  }

  card.className = `w-full text-left flex items-center gap-3 p-3 rounded-2xl border-2 transition-all shadow-md ${stateClasses}`;

  let statusBadge = '';
  if (skill.comingSoon) {
    statusBadge = '<span class="px-2 py-0.5 rounded-full bg-amber-900/80 text-amber-200 text-[10px] font-extrabold tracking-wider shrink-0">COMING SOON</span>';
  } else if (isKissingerUnlocked) {
    statusBadge = '<span class="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-black tracking-wider shrink-0">OPEN SHOP →</span>';
  } else if (unlocked) {
    statusBadge = '<span class="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black tracking-wider shrink-0">UNLOCKED</span>';
  } else if (!parentOk) {
    statusBadge = '<span class="px-2 py-0.5 rounded-full bg-stone-600 text-stone-100 text-[10px] font-bold tracking-wider shrink-0">LOCKED</span>';
  } else {
    statusBadge = `<span class="text-xs font-extrabold text-[#b45309] shrink-0">🫘 ${formatNum(skill.cost)}</span>`;
  }

  card.innerHTML = `
    <div class="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 border-2 ${
      skill.comingSoon ? 'border-amber-700/50 bg-[#3a2217]' : 'border-amber-300 bg-amber-900/90 text-white'
    } shadow-inner">
      ${skill.emoji}
    </div>
    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-display font-black text-sm sm:text-base truncate">${skill.name}</h3>
        ${statusBadge}
      </div>
      <p class="text-[11px] ${skill.comingSoon ? 'text-amber-200/75' : 'text-[#6b442a]'} leading-snug mt-0.5">${skill.desc}</p>
    </div>
  `;

  if (isKissingerUnlocked) {
    card.addEventListener('click', () => openKissingerPage());
  } else if (!skill.comingSoon && !unlocked) {
    card.addEventListener('click', () => {
      if (hasSkill(skill.id)) return;
      if (skill.parent && !hasSkill(skill.parent)) return;
      if (state.beans < skill.cost) return;

      state.beans -= skill.cost;
      state.unlockedSkills.push(skill.id);
      playBuySound();
      showToast('Skill Unlocked!', `${skill.emoji} ${skill.name} is now active!`);
      saveState();
      if (onSkillUnlockedCallback) onSkillUnlockedCallback(skill.id);
      renderShop();
      updateUI();
    });
  }

  return card;
}

function createPathCard(parentId, path) {
  const lv = getSkillLevel(path.id);
  const maxLv = path.tiers.length;
  const isMaxed = lv >= maxLv;
  const parentOk = hasSkill(parentId);
  const displayTier = isMaxed ? path.tiers[maxLv - 1] : path.tiers[lv];
  const canAfford = !isMaxed && parentOk && state.beans >= displayTier.cost;
  const pct = Math.min(100, (lv / maxLv) * 100);

  const card = document.createElement('button');
  card.setAttribute('data-path-id', path.id);
  card.setAttribute('data-parent-id', parentId);
  card.disabled = !canAfford;
  card.className = `w-full text-left flex items-center gap-2.5 p-2.5 rounded-xl border-2 transition-all shadow ${
    isMaxed
      ? 'skill-node-unlocked text-[#2c1a12] cursor-default'
      : canAfford
        ? 'border-[#c89f6d] bg-[#fdf6ec] text-[#2c1a12] hover:border-amber-400 active:scale-[0.98]'
        : 'border-[#8f6c47] bg-[#fdf6ec] text-[#2c1a12] opacity-55 cursor-not-allowed'
  }`;

  const badge = isMaxed
    ? '<span class="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black tracking-wider shrink-0">MAXED</span>'
    : !parentOk
      ? '<span class="px-2 py-0.5 rounded-full bg-stone-600 text-stone-100 text-[10px] font-bold tracking-wider shrink-0">LOCKED</span>'
      : `<span class="text-xs font-extrabold text-[#b45309] shrink-0">🫘 ${formatNum(displayTier.cost)}</span>`;

  card.innerHTML = `
    <div class="w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 border border-amber-300 bg-amber-900/90 text-white">
      ${path.emoji}
    </div>
    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between gap-2">
        <span class="font-display font-bold text-xs sm:text-sm truncate">${path.name} <span class="text-[10px] text-[#8c5530]">(${lv}/${maxLv})</span></span>
        ${badge}
      </div>
      <p class="text-[11px] text-[#6b442a] leading-snug mt-0.5">${displayTier.desc}</p>
      <div class="w-full h-1 bg-[#e2ccb0] rounded-full overflow-hidden mt-1">
        <div class="h-full rounded-full transition-all duration-300 ${isMaxed ? 'bg-emerald-500' : 'bg-amber-600'}" style="width:${pct}%"></div>
      </div>
    </div>
  `;

  if (!isMaxed) {
    card.addEventListener('click', () => {
      const currentLv = getSkillLevel(path.id);
      if (currentLv >= maxLv || !hasSkill(parentId)) return;
      const tier = path.tiers[currentLv];
      if (state.beans < tier.cost) return;

      state.beans -= tier.cost;
      if (!state.skillUpgrades) state.skillUpgrades = {};
      state.skillUpgrades[path.id] = currentLv + 1;
      playBuySound();
      showToast('Skill Upgraded!', `${path.emoji} ${path.name} Tier ${currentLv + 1}/${maxLv}`);
      saveState();
      if (onSkillUnlockedCallback) onSkillUnlockedCallback(path.id);
      renderShop();
      updateUI();
    });
  }

  return card;
}

function renderPowerUpStatsCard() {
  const [fMin, fMax] = getFrenzySpawnRange();
  const fUnlocked = hasSkill('bean_frenzy');
  const eUnlocked = hasSkill('enter_glitch');
  const cUnlocked = hasSkill('colin_mode');

  const card = document.createElement('div');
  card.className = 'bg-[#2b1810]/95 border border-amber-600/40 rounded-2xl p-3 space-y-2';
  card.innerHTML = `
    <div class="flex items-center justify-between">
      <h4 class="font-display font-bold text-xs uppercase tracking-wider text-amber-300">📊 Current Power-Up Stats</h4>
      <span class="text-[10px] text-amber-200/60">10 ticks/sec</span>
    </div>
    <div class="grid grid-cols-1 gap-1.5 text-[11px]">
      <div class="flex items-center justify-between bg-[#1e100a]/80 rounded-xl px-2.5 py-1.5 border border-amber-900/40 ${fUnlocked ? 'text-amber-100' : 'text-amber-200/45'}">
        <span class="font-bold">🫘 Bean Frenzy</span>
        <span>${fUnlocked ? `${Math.round(fMin / 1000)}–${Math.round(fMax / 1000)}s • ${getFrenzyDuration()}s • ${getFrenzyPower()}x` : 'Locked'}</span>
      </div>
      <div class="flex items-center justify-between bg-[#1e100a]/80 rounded-xl px-2.5 py-1.5 border border-amber-900/40 ${eUnlocked ? 'text-emerald-200' : 'text-amber-200/45'}">
        <span class="font-bold">⌨️ Enter Glitch</span>
        <span>${
          eUnlocked
            ? `${isEnterGlitchPermanent() ? '∞ Permanent' : `1/${getEnterGlitchChanceDenom().toLocaleString()} • ${getEnterGlitchDuration()}s`} • ${getEnterGlitchClicksPerTick()}x/tick${hasEnterOverload() ? ` • 🌋≤${ENTER_OVERLOAD_CAP}x` : ''}`
            : 'Locked'
        }</span>
      </div>
      <div class="flex items-center justify-between bg-[#1e100a]/80 rounded-xl px-2.5 py-1.5 border border-amber-900/40 ${cUnlocked ? 'text-purple-200' : 'text-amber-200/45'}">
        <span class="font-bold">🌀 Colin Mode</span>
        <span>${
          cUnlocked
            ? `1/${getColinChanceDenom().toLocaleString()} • ${getColinDuration()}s • ${formatNum(getColinPower())}x`
            : 'Locked'
        }</span>
      </div>
    </div>
  `;
  return card;
}

function renderSkillTree() {
  const header = document.createElement('div');
  header.className = 'bg-[#26160f]/90 border border-amber-700/40 rounded-2xl p-3 text-center';
  header.innerHTML = `
    <h3 class="font-display font-black text-base text-amber-100">🌳 Bean Empire Skill Tree</h3>
    <p class="text-[11px] text-amber-300/80 mt-0.5">Unlock power-ups, then upgrade their Chance, Duration, or Power paths.</p>
  `;
  shopListEl.appendChild(header);
  shopListEl.appendChild(renderPowerUpStatsCard());

  const roots = SKILL_TREE.filter((s) => s.parent === null);
  roots.forEach((rootSkill) => {
    const group = document.createElement('div');
    group.className = 'space-y-2';
    group.appendChild(createSkillCard(rootSkill));

    const children = SKILL_TREE.filter((s) => s.parent === rootSkill.id);
    const rootPaths = POWERUP_PATHS[rootSkill.id] || [];

    if (children.length > 0 || rootPaths.length > 0) {
      const branch = document.createElement('div');
      branch.className = 'skill-branch space-y-2.5 pt-1';

      rootPaths.forEach((path) => {
        const subItem = document.createElement('div');
        subItem.className = 'skill-branch-item';
        subItem.appendChild(createPathCard(rootSkill.id, path));
        branch.appendChild(subItem);
      });

      children.forEach((child) => {
        const item = document.createElement('div');
        item.className = 'skill-branch-item space-y-2';
        item.appendChild(createSkillCard(child));

        const paths = POWERUP_PATHS[child.id];
        if (paths && paths.length > 0) {
          const subBranch = document.createElement('div');
          subBranch.className = 'skill-branch space-y-1.5 pt-0.5';
          paths.forEach((path) => {
            const subItem = document.createElement('div');
            subItem.className = 'skill-branch-item';
            subItem.appendChild(createPathCard(child.id, path));
            subBranch.appendChild(subItem);
          });
          item.appendChild(subBranch);
        }

        branch.appendChild(item);
      });
      group.appendChild(branch);
    }

    shopListEl.appendChild(group);
  });
}

export function renderShop() {
  shopListEl.innerHTML = '';

  if (activeTab === 'bps') {
    renderJohnCards(BPS_JOHNS, state.bpsJohns, '/s', 'baseBps');
  } else if (activeTab === 'bpc') {
    renderJohnCards(BPC_JOHNS, state.bpcJohns, '/click', 'baseBpc');
  } else if (activeTab === 'skills') {
    renderSkillTree();
  } else {
    renderLeaderboard();
  }
}
