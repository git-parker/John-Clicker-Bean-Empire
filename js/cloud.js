import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, onSnapshot, collection } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

import { state, saveState, formatNum, getTotalBps } from './state.js';
import { playBuySound } from './audio.js';
import { showToast } from './effects.js';

const appId = typeof __app_id !== 'undefined' ? __app_id : 'john-clicker-bean-empire';
const LOCAL_LB_KEY = 'john_clicker_leaderboard_v1';
const LOCAL_UID_KEY = 'john_clicker_local_uid_v1';

// Optional: paste a Firebase web config object here to enable cross-device cloud sync.

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDBskYtFrIGsQyZXDwCr6qJcItGMr9SiJY",
  authDomain: "johnclickerbe.firebaseapp.com",
  projectId: "johnclickerbe",
  storageBucket: "johnclickerbe.firebasestorage.app",
  messagingSenderId: "710910744163",
  appId: "1:710910744163:web:2e2abc2997af31c50b4a56",
  measurementId: "G-Y6WWPKG2MJ"
};


const DEFAULT_RIVALS = [

];

let db = null;
let auth = null;
let currentUser = null;
let leaderboardData = [];
let leaderboardUnsub = null;
let onLeaderboardUpdate = null;
let cloudMode = false;

export function getLeaderboardData() {
  return leaderboardData;
}

export function getCurrentUser() {
  return currentUser;
}

export function isCloudLeaderboard() {
  return cloudMode;
}

export function setOnLeaderboardUpdate(cb) {
  onLeaderboardUpdate = cb;
}

function getOrCreateLocalUid() {
  let uid = localStorage.getItem(LOCAL_UID_KEY);
  if (!uid) {
    uid = 'local_' + Math.random().toString(36).slice(2, 11);
    localStorage.setItem(LOCAL_UID_KEY, uid);
  }
  return uid;
}

function loadLocalLeaderboard() {
  try {
    const raw = localStorage.getItem(LOCAL_LB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback to defaults
  }
  const seeded = DEFAULT_RIVALS.map((r) => ({ ...r, updatedAt: Date.now() }));
  saveLocalLeaderboard(seeded);
  return seeded;
}

function saveLocalLeaderboard(rows) {
  try {
    localStorage.setItem(LOCAL_LB_KEY, JSON.stringify(rows));
  } catch {
    // ignore storage quota errors
  }
}

function initLocalLeaderboard() {
  cloudMode = false;
  currentUser = { uid: getOrCreateLocalUid() };
  leaderboardData = loadLocalLeaderboard().sort((a, b) => (b.lifetimeBeans || 0) - (a.lifetimeBeans || 0));
  if (onLeaderboardUpdate) onLeaderboardUpdate();
}

export async function initCloud() {
  try {
    const configObj =
      typeof __firebase_config !== 'undefined'
        ? JSON.parse(__firebase_config)
        : FIREBASE_CONFIG;

    if (!configObj) {
      initLocalLeaderboard();
      return;
    }

    const app = initializeApp(configObj);
    db = getFirestore(app);
    auth = getAuth(app);

    if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
      const cred = await signInWithCustomToken(auth, __initial_auth_token);
      currentUser = cred.user;
    } else {
      const cred = await signInAnonymously(auth);
      currentUser = cred.user;
    }

    cloudMode = true;
    subscribeLeaderboard();
  } catch (err) {
    console.warn('Cloud leaderboard unavailable, using local leaderboard:', err);
    initLocalLeaderboard();
  }
}

function subscribeLeaderboard() {
  if (!db || !currentUser) return;
  const lbCol = collection(db, 'artifacts', appId, 'public', 'data', 'leaderboard');
  if (leaderboardUnsub) leaderboardUnsub();
  leaderboardUnsub = onSnapshot(
    lbCol,
    (snapshot) => {
      const rows = [];
      snapshot.forEach((docSnap) => {
        rows.push({ id: docSnap.id, ...docSnap.data() });
      });
      rows.sort((a, b) => (b.lifetimeBeans || 0) - (a.lifetimeBeans || 0));
      leaderboardData = rows;
      if (onLeaderboardUpdate) onLeaderboardUpdate();
    },
    (err) => {
      console.warn('Leaderboard snapshot error:', err);
    }
  );
}

export async function submitLeaderboardScore() {
  const nameInput = document.getElementById('lb-player-name');
  const cleanName = (nameInput ? nameInput.value.trim() : state.playerName || 'Anonymous John').slice(0, 24) || 'Anonymous John';
  state.playerName = cleanName;
  saveState();

  const payload = {
    name: cleanName,
    beans: Math.floor(state.beans),
    lifetimeBeans: Math.floor(state.lifetimeBeans),
    bps: Math.floor(getTotalBps()),
    updatedAt: Date.now()
  };

  if (cloudMode && db && currentUser) {
    try {
      const entryRef = doc(db, 'artifacts', appId, 'public', 'data', 'leaderboard', currentUser.uid);
      await setDoc(entryRef, payload);
      playBuySound();
      showToast('Score Submitted!', `${cleanName} posted ${formatNum(payload.lifetimeBeans)} lifetime beans!`);
      return;
    } catch {
      showToast('Upload Failed', 'Could not update cloud leaderboard right now.');
      return;
    }
  }

  // Local leaderboard fallback
  if (!currentUser) currentUser = { uid: getOrCreateLocalUid() };
  const rows = loadLocalLeaderboard();
  const idx = rows.findIndex((r) => r.id === currentUser.uid);
  const entry = { id: currentUser.uid, ...payload };
  if (idx >= 0) {
    rows[idx] = entry;
  } else {
    rows.push(entry);
  }
  rows.sort((a, b) => (b.lifetimeBeans || 0) - (a.lifetimeBeans || 0));
  leaderboardData = rows;
  saveLocalLeaderboard(rows);
  if (onLeaderboardUpdate) onLeaderboardUpdate();
  playBuySound();
  showToast('Score Submitted!', `${cleanName} ranked on the leaderboard with ${formatNum(payload.lifetimeBeans)} beans!`);
}
