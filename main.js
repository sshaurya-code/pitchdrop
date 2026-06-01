/* PitchDrop — main.js  (~5KB, zero dependencies) */
'use strict';

// ── Countdown to World Cup Final ──────────────────────
const TARGET = new Date('2026-07-19T20:00:00Z');
const cdD = document.getElementById('cd-d');
const cdH = document.getElementById('cd-h');
const cdM = document.getElementById('cd-m');
const cdS = document.getElementById('cd-s');
const pad = n => String(Math.floor(n)).padStart(2, '0');

function tickCountdown() {
  const diff = TARGET - Date.now();
  if (diff <= 0 || !cdD) return;
  cdD.textContent = pad(diff / 86400000);
  cdH.textContent = pad((diff % 86400000) / 3600000);
  cdM.textContent = pad((diff % 3600000) / 60000);
  cdS.textContent = pad((diff % 60000) / 1000);
}
setInterval(tickCountdown, 1000);
tickCountdown();

// ── Flash-sale timer (resets at midnight) ─────────────
const flashEl = document.getElementById('flash-timer');
function tickFlash() {
  if (!flashEl) return;
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight - now;
  flashEl.textContent = `${pad(diff/3600000)}:${pad((diff%3600000)/60000)}:${pad((diff%60000)/1000)}`;
}
setInterval(tickFlash, 1000);
tickFlash();

// ── Viewing-count drift ───────────────────────────────
let views = 3 + Math.floor(Math.random() * 4);
const tickerViewEl = document.getElementById('ticker-viewing');
function driftViews() {
  views = Math.max(1, Math.min(14, views + (Math.floor(Math.random() * 3) - 1)));
  if (tickerViewEl) tickerViewEl.textContent = `${views} PEOPLE VIEWING NOW`;
  setTimeout(driftViews, 4000 + Math.random() * 2500);
}
setTimeout(driftViews, 4000);

// ── Toast notifications ───────────────────────────────
const TOASTS = [
  ['London',     'Brazil Home Jersey'],
  ['New York',   'FIFA 2026 Match Ball'],
  ['São Paulo',  'France Away Jersey'],
  ['Tokyo',      'Pro Shin Guard Set'],
  ['Paris',      'Argentina Third Kit'],
  ['Manchester', 'WC 2026 Poster Pack'],
  ['Sydney',     'Pro GK Gloves'],
  ['Dubai',      'England Home Jersey'],
];
let toastIdx = 0;
const toastContainer = document.getElementById('toasts');

function showToast([city, product]) {
  if (!toastContainer) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill="#fff" stroke="#00FF87" stroke-width="4"/>
      <polygon points="60,22 70,44 95,44 75,59 83,82 60,67 37,82 45,59 25,44 50,44" fill="#00FF87"/>
    </svg>
    <span>Someone in <strong>${city}</strong> just bought <strong>${product}</strong></span>`;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.classList.add('toast-out');
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }, 4200);
}

function scheduleToast() {
  setTimeout(() => {
    showToast(TOASTS[toastIdx++ % TOASTS.length]);
    scheduleToast();
  }, 7000 + Math.random() * 6000);
}
setTimeout(scheduleToast, 4500);

// ── Cart ──────────────────────────────────────────────
const stock = {};
document.querySelectorAll('.btn-cart').forEach(btn => {
  stock[btn.dataset.product] = parseInt(btn.dataset.stock, 10) || 10;
});

let cartQty = 0;
const cartCountEl  = document.getElementById('cart-count');
const cartBarEl    = document.getElementById('cart-bar');
const barCountEl   = document.getElementById('bar-count');
const cartBtnEl    = document.getElementById('cart-btn');

function updateCartUI() {
  if (cartCountEl) cartCountEl.textContent = cartQty;
  if (barCountEl)  barCountEl.textContent  = cartQty;
  if (cartBtnEl)   cartBtnEl.setAttribute('aria-label', `Open cart, ${cartQty} item${cartQty !== 1 ? 's' : ''}`);
  if (cartBarEl) {
    if (cartQty > 0) {
      cartBarEl.removeAttribute('hidden');
      cartBarEl.style.visibility = '';
    }
  }
}

document.querySelectorAll('.btn-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.product;
    if (stock[id] > 1) {
      stock[id]--;
      const badge = btn.closest('.product-card, .acc-card')?.querySelector('.badge-red');
      if (badge && badge.textContent.includes('left')) {
        badge.textContent = `Only ${stock[id]} left`;
      }
    }
    cartQty++;
    updateCartUI();

    const orig = btn.textContent;
    btn.textContent = 'ADDED ✓';
    btn.style.cssText = 'background:var(--green);color:#020203;border-color:var(--green)';
    setTimeout(() => { btn.textContent = orig; btn.style.cssText = ''; }, 1800);
  });
});

// ── Email form ────────────────────────────────────────
const emailForm = document.getElementById('email-form');
const emailMsg  = document.getElementById('email-msg');
if (emailForm) {
  emailForm.addEventListener('submit', e => {
    e.preventDefault();
    if (emailMsg) emailMsg.textContent = "You're in! Exclusive drops incoming.";
    emailForm.querySelector('input').value = '';
  });
}

// ── Scroll reveal (IntersectionObserver) ─────────────
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger cards inside a container
      const delay = entry.target.classList.contains('reveal-card')
        ? (Array.from(entry.target.parentElement?.children || []).indexOf(entry.target)) * 70
        : 0;
      setTimeout(() => entry.target.classList.add('in-view'), delay);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal, .reveal-card').forEach(el => revealObs.observe(el));

// ── Navbar shadow on scroll ───────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (!navbar) return;
  navbar.style.boxShadow = window.scrollY > 10
    ? '0 2px 20px rgba(0,0,0,0.5)'
    : '';
}, { passive: true });
