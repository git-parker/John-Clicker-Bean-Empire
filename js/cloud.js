import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, onSnapshot, collection } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

import { state, saveState, formatNum, getTotalBps } from './state.js';
import { playBuySound } from './audio.js';
import { showToast } from './effects.js';

const appId = typeof __app_id !== 'undefined' ? __app_id : 'john-clicker-bean-empire';
let db = null;
let auth = null;
let currentUser = null;
let leaderboardData = [];
let leaderboardUnsub = null;
let onLeaderboardUpdate = null;

export function getLeaderboardData() {
  return leaderboardData;
}

export function getCurrentUser() {
  return currentUser;
}

export function setOnLeaderboardUpdate(cb) {
  onLeaderboardUpdate = cb;
}

export async function initCloud() {
  try {
    if (typeof __firebase_config === 'undefined') return;
    const firebaseConfig = JSON.parse(__firebase_config);
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);

    if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
      const cred = await signInWithCustomToken(auth, __initial_auth_token);
      currentUser = cred.user;
    } else {
      const cred = await signInAnonymously(auth);
      currentUser = cred.user;
    }

    subscribeLeaderboard();
  } catch (err) {
    console.warn('Cloud leaderboard unavailable:', err);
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
  if (!db || !currentUser) {
    showToast('Offline Mode', 'Online leaderboard is currently unavailable.');
    return;
  }
  const nameInput = document.getElementById('lb-player-name');
  const cleanName = (nameInput ? nameInput.value.trim() : state.playerName || 'Anonymous John').slice(0, 24) || 'Anonymous John';
  state.playerName = cleanName;
  saveState();

  try {
    const entryRef = doc(db, 'artifacts', appId, 'public', 'data', 'leaderboard', currentUser.uid);
    await setDoc(entryRef, {
      name: cleanName,
      beans: Math.floor(state.beans),
      lifetimeBeans: Math.floor(state.lifetimeBeans),
      bps: Math.floor(getTotalBps()),
      updatedAt: Date.now()
    });
    playBuySound();
    showToast('Score Submitted!', `${cleanName} posted ${formatNum(Math.floor(state.lifetimeBeans))} lifetime beans!`);
  } catch {
    showToast('Upload Failed', 'Could not update leaderboard right now.');
  }
}
