import { formatNum } from './state.js';

export function spawnClickEffects(x, y, amount) {
  const floater = document.createElement('div');
  floater.className = 'float-text text-xl sm:text-2xl';
  floater.style.left = `${x}px`;
  floater.style.top = `${y}px`;
  floater.textContent = `+${formatNum(amount)}`;
  document.body.appendChild(floater);
  setTimeout(() => floater.remove(), 950);

  const count = Math.min(6, Math.max(3, Math.floor(Math.log10(amount + 1) * 2)));
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'bean-particle text-lg';
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5 - 0.25);
    const dist = 55 + Math.random() * 55;
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist - 20}px`);
    p.style.setProperty('--rot', `${(Math.random() - 0.5) * 360}deg`);
    p.innerHTML = `<svg viewBox="0 0 24 24" class="w-4 h-4"><ellipse cx="12" cy="12" rx="8" ry="5" fill="#d97706" stroke="#451a03" stroke-width="1.5"/></svg>`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 750);
  }
}

export function showToast(title, desc) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast-anim bg-gradient-to-r from-[#fef3c7] to-[#fde68a] text-[#2c1a12] px-4 py-3 rounded-2xl shadow-2xl border-2 border-[#b45309] max-w-xs';
  toast.innerHTML = `
    <div class="text-[10px] uppercase tracking-wider font-extrabold text-[#92400e]">🏆 Achievement Unlocked!</div>
    <div class="font-display font-black text-base leading-tight">${title}</div>
    <div class="text-xs text-[#573019]">${desc}</div>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 400);
  }, 3600);
}
