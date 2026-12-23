import { KISSINGER_RARITIES, KISSINGER_PACKS, rollKissingerPack, getKissingerRarity } from './data/kissingers.js';
import {
  state,
  hasSkill,
  saveState,
  formatNum,
  getMaxKissingerStack,
  getKissingerPackCost,
  getEquippedKissingers,
  getJohnKissingerMultiplier,
  equipKissinger,
  unequipKissinger
} from './state.js';
import { playBuySound } from './audio.js';

const mainGamePage = document.getElementById('main-game-page');
const kissingerPage = document.getElementById('kissinger-page');
const kissingerNavBtn = document.getElementById('kissinger-nav-btn');
const hkBackBtn = document.getElementById('hk-back-btn');
const hkBeanBalanceEl = document.getElementById('hk-bean-balance');
const hkPacksGridEl = document.getElementById('hk-packs-grid');
const hkCollectionGridEl = document.getElementById('hk-collection-grid');
const hkTotalCardsEl = document.getElementById('hk-total-cards');

const hkPackModal = document.getElementById('hk-pack-modal');
const hkModalTitle = document.getElementById('hk-modal-title');
const hkModalSubtitle = document.getElementById('hk-modal-subtitle');
const hkPullResults = document.getElementById('hk-pull-results');
const hkModalCloseBtn = document.getElementById('hk-modal-close-btn');

const hkEquipModal = document.getElementById('hk-equip-modal');
const hkEquipTitle = document.getElementById('hk-equip-title');
const hkEquipSubtitle = document.getElementById('hk-equip-subtitle');
const hkEquipSlotCount = document.getElementById('hk-equip-slot-count');
const hkEquipTotalMult = document.getElementById('hk-equip-total-mult');
const hkEquipSlots = document.getElementById('hk-equip-slots');
const hkEquipInventory = document.getElementById('hk-equip-inventory');
const hkEquipCloseBtn = document.getElementById('hk-equip-close-btn');

let isKissingerPageOpen = false;
let equipContext = null;

export function openKissingerPage() {
  if (!hasSkill('henry_kissingers')) return;
  isKissingerPageOpen = true;
  mainGamePage.classList.add('hidden');
  kissingerPage.classList.remove('hidden');
  renderKissingerStore();
  updateKissingerUI();
}

export function closeKissingerPage() {
  isKissingerPageOpen = false;
  kissingerPage.classList.add('hidden');
  mainGamePage.classList.remove('hidden');
}

function showPackRevealModal(pack, pulls) {
  hkModalTitle.textContent = `${pack.emoji} ${pack.name} Opened!`;
  hkModalSubtitle.textContent = `You pulled ${pack.cardCount} Henry Kissinger cards:`;
  hkPullResults.innerHTML = '';

  pulls.forEach((rarityId) => {
    const rarity = KISSINGER_RARITIES.find((r) => r.id === rarityId) || KISSINGER_RARITIES[0];
    const card = document.createElement('div');
    card.className = `hk-card bg-gradient-to-b ${rarity.bgGrad} flex flex-col`;
    card.style.setProperty('--hk-border', rarity.borderColor);
    card.innerHTML = `
      <div class="hk-card-img-wrap">
        <img src="${rarity.image}" alt="${rarity.name}" class="hk-card-img" loading="lazy" />
      </div>
      <div class="p-2 text-center">
        <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${rarity.badgeClass}">
          ${rarity.label}
        </span>
        <div class="font-display font-bold text-xs text-amber-50 mt-1 leading-tight">${rarity.name}</div>
      </div>
    `;
    hkPullResults.appendChild(card);
  });

  hkPackModal.classList.remove('hidden');
}

function buyPack(pack) {
  if (!hasSkill('henry_kissingers')) return;
  const cost = getKissingerPackCost(pack);
  if (state.beans < cost) return;

  state.beans -= cost;
  if (!state.kissingerPacksBought) state.kissingerPacksBought = {};
  state.kissingerPacksBought[pack.id] = (state.kissingerPacksBought[pack.id] || 0) + 1;

  if (!state.kissingerCards) {
    state.kissingerCards = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 };
  }

  const pulls = rollKissingerPack(pack);
  pulls.forEach((rarityId) => {
    state.kissingerCards[rarityId] = (state.kissingerCards[rarityId] || 0) + 1;
  });

  playBuySound();
  saveState();
  renderKissingerStore();
  updateKissingerUI();
  showPackRevealModal(pack, pulls);
}

export function renderKissingerStore() {
  // Render Packs
  hkPacksGridEl.innerHTML = '';
  KISSINGER_PACKS.forEach((pack) => {
    const cost = getKissingerPackCost(pack);
    const canAfford = state.beans >= cost;
    const card = document.createElement('div');
    card.className = 'bg-[#382116]/95 border-2 border-[#75482e] rounded-2xl p-4 shadow-xl flex flex-col justify-between gap-3';
    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between gap-2">
          <div class="w-11 h-11 rounded-xl flex items-center justify-center text-2xl border-2 border-amber-200/60 shadow-inner text-white" style="background:${pack.color}">
            ${pack.emoji}
          </div>
          <span class="px-2.5 py-1 rounded-full bg-[#26160f] border border-amber-700/50 text-xs font-extrabold text-amber-300">
            ${pack.cardCount} Cards
          </span>
        </div>
        <h4 class="font-display font-black text-lg text-amber-100 mt-3">${pack.name}</h4>
        <p class="text-xs text-amber-200/80 mt-1 leading-snug">${pack.desc}</p>
      </div>
      <button data-hk-pack="${pack.id}" ${canAfford ? '' : 'disabled'}
        class="w-full py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition shadow ${
          canAfford
            ? 'bg-amber-600 hover:bg-amber-500 text-white cursor-pointer'
            : 'bg-[#26160f] text-amber-200/40 border border-amber-900/40 cursor-not-allowed'
        }">
        Buy Pack • 🫘 ${formatNum(cost)}
      </button>
    `;
    const btn = card.querySelector('button');
    btn.addEventListener('click', () => buyPack(pack));
    hkPacksGridEl.appendChild(card);
  });

  // Render Collection Inventory
  hkCollectionGridEl.innerHTML = '';
  let totalCount = 0;
  KISSINGER_RARITIES.forEach((rarity) => {
    const owned = (state.kissingerCards && state.kissingerCards[rarity.id]) || 0;
    totalCount += owned;

    const card = document.createElement('div');
    card.className = `hk-card bg-gradient-to-b ${rarity.bgGrad} flex flex-col ${owned === 0 ? 'opacity-55 grayscale-[40%]' : ''}`;
    card.style.setProperty('--hk-border', rarity.borderColor);
    card.innerHTML = `
      <div class="hk-card-img-wrap relative">
        <img src="${rarity.image}" alt="${rarity.name}" class="hk-card-img" loading="lazy" />
        <span class="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/75 border border-white/20 text-xs font-black text-amber-200 shadow">
          x${formatNum(owned)}
        </span>
      </div>
      <div class="p-2.5 text-center">
        <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${rarity.badgeClass}">
          ${rarity.label} • ${rarity.multiplier}x
        </span>
        <div class="font-display font-bold text-xs text-amber-50 mt-1 leading-tight">${rarity.name}</div>
      </div>
    `;
    hkCollectionGridEl.appendChild(card);
  });

  hkTotalCardsEl.textContent = `${formatNum(totalCount)} Total Cards`;
}

export function updateKissingerUI() {
  const unlocked = hasSkill('henry_kissingers');
  kissingerNavBtn.classList.toggle('hidden', !unlocked);

  if (!unlocked && isKissingerPageOpen) {
    closeKissingerPage();
  }

  if (!isKissingerPageOpen) return;

  hkBeanBalanceEl.textContent = formatNum(Math.floor(state.beans));
  KISSINGER_PACKS.forEach((pack) => {
    const btn = document.querySelector(`[data-hk-pack="${pack.id}"]`);
    if (!btn) return;
    const cost = getKissingerPackCost(pack);
    const canAfford = state.beans >= cost;
    btn.disabled = !canAfford;
    btn.textContent = `Buy Pack • 🫘 ${formatNum(cost)}`;
    btn.className = `w-full py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition shadow ${
      canAfford
        ? 'bg-amber-600 hover:bg-amber-500 text-white cursor-pointer'
        : 'bg-[#26160f] text-amber-200/40 border border-amber-900/40 cursor-not-allowed'
    }`;
  });
}

export function openEquipModal(type, john, onChanged) {
  if (!hasSkill('henry_kissingers')) return;
  equipContext = { type, john, onChanged };
  renderEquipModal();
  hkEquipModal.classList.remove('hidden');
}

function renderEquipModal() {
  if (!equipContext) return;
  const { type, john, onChanged } = equipContext;
  const maxSlots = getMaxKissingerStack();
  const equipped = getEquippedKissingers(type, john.id);
  const totalMult = getJohnKissingerMultiplier(type, john.id);

  hkEquipTitle.textContent = `🕶️ Equip on ${john.name}`;
  hkEquipSubtitle.textContent = `Applying Kissingers multiplies this ${type.toUpperCase()} John's output. Click an equipped card to unequip it.`;
  hkEquipSlotCount.textContent = `${equipped.length}/${maxSlots}`;
  hkEquipTotalMult.textContent = `Total Boost: ${formatNum(totalMult)}x`;

  hkEquipSlots.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const slotEl = document.createElement('div');
    if (i >= maxSlots) {
      slotEl.className = 'rounded-2xl border-2 border-dashed border-amber-900/50 bg-[#1e100a]/60 p-3 flex flex-col items-center justify-center text-center min-h-[110px] opacity-55';
      slotEl.innerHTML = `
        <span class="text-xl">🔒</span>
        <span class="text-[10px] font-bold text-amber-200/70 mt-1">Upgrade Stacking in Skill Tree</span>
      `;
    } else if (i < equipped.length) {
      const rarity = getKissingerRarity(equipped[i]);
      slotEl.className = `hk-card bg-gradient-to-b ${rarity.bgGrad} cursor-pointer flex flex-col`;
      slotEl.style.setProperty('--hk-border', rarity.borderColor);
      slotEl.title = 'Click to unequip';
      slotEl.innerHTML = `
        <div class="hk-card-img-wrap">
          <img src="${rarity.image}" alt="${rarity.name}" class="hk-card-img" />
        </div>
        <div class="p-1.5 text-center">
          <span class="inline-block px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase ${rarity.badgeClass}">
            ${rarity.label} • ${rarity.multiplier}x
          </span>
          <div class="text-[9px] text-amber-100/80 mt-0.5">Click to Remove</div>
        </div>
      `;
      slotEl.addEventListener('click', () => {
        if (unequipKissinger(type, john.id, i)) {
          playBuySound();
          renderEquipModal();
          if (onChanged) onChanged();
        }
      });
    } else {
      slotEl.className = 'rounded-2xl border-2 border-dashed border-amber-500/50 bg-[#26160f]/80 p-3 flex flex-col items-center justify-center text-center min-h-[110px]';
      slotEl.innerHTML = `
        <span class="text-xl text-amber-300/70">➕</span>
        <span class="text-[10px] font-bold text-amber-200/70 mt-1">Empty Slot</span>
      `;
    }
    hkEquipSlots.appendChild(slotEl);
  }

  hkEquipInventory.innerHTML = '';
  const slotsFull = equipped.length >= maxSlots;
  KISSINGER_RARITIES.forEach((rarity) => {
    const owned = (state.kissingerCards && state.kissingerCards[rarity.id]) || 0;
    const canEquip = !slotsFull && owned > 0;
    const btn = document.createElement('button');
    btn.disabled = !canEquip;
    btn.className = `hk-card bg-gradient-to-b ${rarity.bgGrad} text-left flex flex-col ${
      canEquip ? 'cursor-pointer hover:brightness-110' : 'opacity-45 cursor-not-allowed grayscale-[40%]'
    }`;
    btn.style.setProperty('--hk-border', rarity.borderColor);
    btn.innerHTML = `
      <div class="hk-card-img-wrap relative">
        <img src="${rarity.image}" alt="${rarity.name}" class="hk-card-img" loading="lazy" />
        <span class="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-black/80 text-[10px] font-black text-amber-200">
          x${formatNum(owned)}
        </span>
      </div>
      <div class="p-2 text-center w-full">
        <span class="inline-block px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase ${rarity.badgeClass}">
          ${rarity.label} • ${rarity.multiplier}x
        </span>
      </div>
    `;
    btn.addEventListener('click', () => {
      if (equipKissinger(type, john.id, rarity.id)) {
        playBuySound();
        renderEquipModal();
        if (onChanged) onChanged();
      }
    });
    hkEquipInventory.appendChild(btn);
  });
}

kissingerNavBtn.addEventListener('click', () => {
  if (isKissingerPageOpen) {
    closeKissingerPage();
  } else {
    openKissingerPage();
  }
});

hkBackBtn.addEventListener('click', closeKissingerPage);
hkModalCloseBtn.addEventListener('click', () => hkPackModal.classList.add('hidden'));
hkEquipCloseBtn.addEventListener('click', () => {
  hkEquipModal.classList.add('hidden');
  equipContext = null;
});
