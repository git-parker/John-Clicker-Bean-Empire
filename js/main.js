import {
  state,
  frenzyTimeLeft,
  colinModeTimeLeft,
  enterGlitchTimeLeft,
  enterHoldSeconds,
  hasSkill,
  formatNum,
  getFrenzySpawnRange,
  getFrenzyDuration,
  getFrenzyPower,
  getColinChance,
  getColinDuration,
  getColinPower,
  getEnterGlitchChance,
  getEnterGlitchDuration,
  isEnterGlitchPermanent,
  isEnterGlitchActive,
  getEnterGlitchClicksPerTick,
  getEnterOverloadMultiplier,
  setFrenzyTimeLeft,
  setColinModeTimeLeft,
  setEnterGlitchTimeLeft,
  setEnterHoldSeconds,
  resetGameState,
  saveState,
  getTotalBps,
  getBeansPerClick
} from './state.js';
import { toggleMuted, playClickSound, playBuySound } from './audio.js';
import { spawnClickEffects, showToast } from './effects.js';
import { initCloud, setOnLeaderboardUpdate } from './cloud.js';
import {
  renderShop,
  updateUI,
  setActiveTab,
  getActiveTab,
  checkAchievements,
  setOnSkillUnlocked
} from './ui.js';

let autoSaveEnabled = true;
let enterHeld = false;
let goldenBeanScheduled = false;

const STORAGE_VERSION = "3";

if (localStorage.getItem("storageVersion") !== STORAGE_VERSION) {
    localStorage.clear();
    localStorage.setItem("storageVersion", STORAGE_VERSION);
}

// Victory Modal Buttons
document.getElementById('victory-continue-btn').addEventListener('click', () => {
  document.getElementById('victory-modal').classList.add('hidden');
});

//document.getElementById('victory-reset-btn').addEventListener('click', () => {
//  document.getElementById('victory-modal').classList.add('hidden');
//  resetGameState();
//  renderShop();
//  updateUI();
//  showToast('New Game', 'Fresh pot of beans! Click John A. Powell to begin.');
//});

// Central Clicker
const powellBtn = document.getElementById('powell-btn');

function triggerPowellClick(clientX, clientY, clickCount = 1, overloadMult = 1) {
  const gained = Math.floor(getBeansPerClick() * clickCount * overloadMult);
  state.beans += gained;
  state.lifetimeBeans += gained;
  state.totalClicks += clickCount;

  playClickSound();
  const rect = powellBtn.getBoundingClientRect();
  const x = clientX || rect.left + rect.width / 2;
  const y = clientY || rect.top + rect.height / 2;
  spawnClickEffects(x, y, gained);

  powellBtn.classList.remove('clicked');
  void powellBtn.offsetWidth;
  powellBtn.classList.add('clicked');
  setTimeout(() => powellBtn.classList.remove('clicked'), 100);

  checkAchievements();
  updateUI();
}

powellBtn.addEventListener('click', (e) => {
  // Ignore keyboard-triggered clicks when Enter Glitch is not active
  if (e.detail === 0 && !isEnterGlitchActive()) return;
  triggerPowellClick(e.clientX, e.clientY);
  powellBtn.blur();
});

powellBtn.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && !isEnterGlitchActive()) {
    e.preventDefault();
  }
});

// Enter Glitch Key Tracking (active during Enter Glitch power-up or when Permanent)
window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if (e.key === 'Enter' && isEnterGlitchActive()) {
    e.preventDefault();
    enterHeld = true;
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') {
    enterHeld = false;
    setEnterHoldSeconds(0);
  }
});

window.addEventListener('blur', () => {
  enterHeld = false;
  setEnterHoldSeconds(0);
});

// Shop Tabs
document.getElementById('tab-bps').addEventListener('click', () => setActiveTab('bps'));
document.getElementById('tab-bpc').addEventListener('click', () => setActiveTab('bpc'));
document.getElementById('tab-skills').addEventListener('click', () => setActiveTab('skills'));
document.getElementById('tab-leaderboard').addEventListener('click', () => setActiveTab('leaderboard'));

// Mute Toggle
document.getElementById('mute-btn').addEventListener('click', () => {
  const muted = toggleMuted();
  document.getElementById('mute-icon').textContent = muted ? '🔇' : '🔊';
  document.getElementById('mute-label').textContent = muted ? 'Muted' : 'Sound On';
});

// Manual Save Button
const saveLabel = document.getElementById('save-label');
document.getElementById('save-btn').addEventListener('click', () => {
  saveState();
  saveLabel.textContent = 'Saved!';
  showToast('Game Saved', 'Your Bean Empire progress has been saved.');
  setTimeout(() => {
    saveLabel.textContent = 'Save';
  }, 1500);
});

// Auto-Save Toggle
const autoSaveDot = document.getElementById('autosave-dot');
const autoSaveLabel = document.getElementById('autosave-label');
document.getElementById('autosave-btn').addEventListener('click', () => {
  autoSaveEnabled = !autoSaveEnabled;
  autoSaveDot.className = autoSaveEnabled ? 'w-2 h-2 rounded-full bg-emerald-400' : 'w-2 h-2 rounded-full bg-red-400';
  autoSaveLabel.textContent = autoSaveEnabled ? 'Auto-Save: On' : 'Auto-Save: Off';
  showToast('Auto-Save', autoSaveEnabled ? 'Auto-save enabled (every 5s).' : 'Auto-save paused.');
});

// Reset Save (two-click confirmation)
const resetBtn = document.getElementById('reset-btn');
let resetArmed = false;
resetBtn.addEventListener('click', () => {
  if (!resetArmed) {
    resetArmed = true;
    resetBtn.textContent = 'Sure?';
    setTimeout(() => {
      resetArmed = false;
      resetBtn.textContent = 'Reset';
    }, 3000);
    return;
  }
  resetGameState();
  resetArmed = false;
  resetBtn.textContent = 'Reset';
  renderShop();
  updateUI();
  showToast('Save Reset', 'Fresh pot of beans! Click John A. Powell to begin.');
});

// Golden Bean Random Event (requires Bean Frenzy skill)
const goldenBeanEl = document.getElementById('golden-bean');

function scheduleGoldenBean() {
  if (!hasSkill('bean_frenzy')) {
    goldenBeanScheduled = false;
    return;
  }
  goldenBeanScheduled = true;
  const [minDelay, maxDelay] = getFrenzySpawnRange();
  const delay = minDelay + Math.random() * (maxDelay - minDelay);
  setTimeout(() => {
    if (!goldenBeanEl || !hasSkill('bean_frenzy')) {
      goldenBeanScheduled = false;
      return;
    }
    const maxX = Math.max(20, window.innerWidth - 90);
    const maxY = Math.max(80, window.innerHeight - 110);
    goldenBeanEl.style.left = `${Math.floor(20 + Math.random() * maxX)}px`;
    goldenBeanEl.style.top = `${Math.floor(80 + Math.random() * maxY)}px`;
    goldenBeanEl.classList.remove('hidden');

    setTimeout(() => {
      goldenBeanEl.classList.add('hidden');
      scheduleGoldenBean();
    }, 10000);
  }, delay);
}

if (goldenBeanEl) {
  goldenBeanEl.addEventListener('click', () => {
    goldenBeanEl.classList.add('hidden');
    if (!hasSkill('bean_frenzy')) return;
    const dur = getFrenzyDuration();
    setFrenzyTimeLeft(dur);
    playBuySound();
    showToast('Golden Bean Frenzy!', `${getFrenzyPower()}x Beans for ${dur} seconds!`);
    updateUI();
  });
}

setOnSkillUnlocked((skillId) => {
  if (skillId === 'bean_frenzy' && !goldenBeanScheduled) {
    scheduleGoldenBean();
  }
});

// Main Game Loop (10 ticks per second)
let lastTick = performance.now();
function gameLoop() {
  const now = performance.now();
  const dt = (now - lastTick) / 1000;
  lastTick = now;

  if (frenzyTimeLeft > 0) {
    setFrenzyTimeLeft(frenzyTimeLeft - dt);
  }
  if (colinModeTimeLeft > 0) {
    setColinModeTimeLeft(colinModeTimeLeft - dt);
  }
  if (enterGlitchTimeLeft > 0) {
    setEnterGlitchTimeLeft(enterGlitchTimeLeft - dt);
  }

  if (isEnterGlitchActive()) {
    if (enterHeld) {
      setEnterHoldSeconds(enterHoldSeconds + dt);
      triggerPowellClick(null, null, getEnterGlitchClicksPerTick(), getEnterOverloadMultiplier());
    }
  } else {
    enterHeld = false;
    setEnterHoldSeconds(0);
  }

  // Random proc for Colin Mode
  if (hasSkill('colin_mode') && colinModeTimeLeft <= 0 && Math.random() < getColinChance()) {
    const dur = getColinDuration();
    setColinModeTimeLeft(dur);
    playBuySound();
    showToast('🌀 COLIN MODE!', `${formatNum(getColinPower())}x BPS & BPC for ${dur} seconds!`);
  }

  // Random proc for Enter Glitch (skipped if Permanent Enter Glitch is unlocked)
  if (hasSkill('enter_glitch') && !isEnterGlitchPermanent() && enterGlitchTimeLeft <= 0 && Math.random() < getEnterGlitchChance()) {
    const dur = getEnterGlitchDuration();
    setEnterGlitchTimeLeft(dur);
    playBuySound();
    showToast('⌨️ ENTER GLITCH!', `Hold ENTER for ${dur} seconds to rapid-click!`);
  }

  const bps = getTotalBps();
  if (bps > 0) {
    const gain = bps * dt;
    state.beans += gain;
    state.lifetimeBeans += gain;
  }

  checkAchievements();
  updateUI();
}

setOnLeaderboardUpdate(() => {
  if (getActiveTab() === 'leaderboard') renderShop();
});

window.addEventListener('load', () => {
  initCloud();
  renderShop();
  updateUI();
  setInterval(gameLoop, 100);
  setInterval(() => {
    if (autoSaveEnabled) saveState();
  }, 5000);
  scheduleGoldenBean();
});
