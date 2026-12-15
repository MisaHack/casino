import * as THREE from '../vendor/three.module.js';
import { SlotScene } from './scene.js';
import { AudioEngine } from './audio.js';
import { ChipAssistant } from './chip.js';
import { LOCALES } from './i18n.js';
import { loadSymbolImages, symbolSVG } from './symbols.js';

/* ------------------------------------------------------------------
   PAR sheet — per-reel weighted virtual reels (32 stops each).
   ------------------------------------------------------------------ */
const REEL_WEIGHTS = [
  { cherry: 8, bell: 6, bar: 5, diamond: 4, horseshoe: 3, seven: 2, star: 2, bonus: 2 },
  { cherry: 9, bell: 6, bar: 5, diamond: 4, horseshoe: 3, seven: 1, star: 2, bonus: 2 },
  { cherry: 10, bell: 7, bar: 5, diamond: 4, horseshoe: 2, seven: 1, star: 1, bonus: 2 }
];
const REEL_TOTAL = 32;
const ALL_SYMBOLS = ['cherry', 'bell', 'bar', 'diamond', 'horseshoe', 'seven', 'star', 'bonus'];

const PAY = { cherry: 3, bell: 7, bar: 13, diamond: 25, horseshoe: 50, seven: 150 };
const SUPER_WILD_PAY = 350;
const TWO_SEVEN_PAY = 5;
const TWO_CHERRY_PAY = 1;
const FREE_SPINS_2 = 5;
const FREE_SPINS_3 = 12;
const FREE_SPINS_3_MULT = 2;
const BET_LEVELS = [10, 25, 50, 100, 250];

/* ---------------- state ---------------- */
let credits = 2000;
let betIndex = 1;
let busy = false;
let pendingWin = 0;
let freeSpins = { remaining: 0, multiplier: 1, active: false };
let currentLocale = localStorage.getItem('gildedReelLocale') || 'en';
if (!LOCALES[currentLocale]) currentLocale = 'en';

const audio = new AudioEngine();
let scene = null;
let chip = null;

/* ---------------- i18n ---------------- */
function t(key, ...args) {
  const v = LOCALES[currentLocale][key];
  return typeof v === 'function' ? v(...args) : (v ?? LOCALES.en[key] ?? key);
}

function updateLocalizedStatic() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  });
  const fine = document.getElementById('finePrint');
  if (fine) fine.innerHTML = `${t('anyTwoCherries')}<br>${t('mathLine')}<br>${t('demoLine')}`;
  document.documentElement.lang = currentLocale === 'sr' ? 'sr' : 'en';
  document.title = t('pageTitle');
  document.getElementById('langEn')?.classList.toggle('active', currentLocale === 'en');
  document.getElementById('langSr')?.classList.toggle('active', currentLocale === 'sr');
  renderBet();
  updateFreeSpinsBadge();
  updateGambleText();
  renderPaytable();
  updateSoundLabel();
}

function setLocale(lang) {
  if (!LOCALES[lang]) return;
  currentLocale = lang;
  localStorage.setItem('gildedReelLocale', lang);
  updateLocalizedStatic();
}

/* ---------------- DOM ---------------- */
const creditsDisplay = document.getElementById('creditsDisplay');
const betValueEl = document.getElementById('betValue');
const betMinus = document.getElementById('betMinus');
const betPlus = document.getElementById('betPlus');
const spinBtn = document.getElementById('spinBtn');
const winBanner = document.getElementById('winBanner');
const freeSpinsBadge = document.getElementById('freeSpinsBadge');
const reloadBtn = document.getElementById('reloadBtn');
const paytableEl = document.getElementById('paytable');
const soundToggle = document.getElementById('soundToggle');
const soundIcon = document.getElementById('soundIcon');
const volumeSlider = document.getElementById('volumeSlider');
const gamblePanel = document.getElementById('gamblePanel');
const gamblePrompt = document.getElementById('gamblePrompt');
const collectBtn = document.getElementById('collectBtn');
const gambleBtn = document.getElementById('gambleBtn');
const gambleCards = document.getElementById('gambleCards');
const gambleCard = document.getElementById('gambleCard');
const pickRed = document.getElementById('pickRed');
const pickBlack = document.getElementById('pickBlack');
const flashEl = document.getElementById('flash');

const ICON_ON = `<path d="M3 9v6h4l5 5V4L7 9H3z" fill="#F0D879"/><path d="M16 8a5 5 0 010 8" stroke="#F0D879" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M18.5 5.5a9 9 0 010 13" stroke="#F0D879" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"/>`;
const ICON_OFF = `<path d="M3 9v6h4l5 5V4L7 9H3z" fill="#F0D879"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" stroke="#F0D879" stroke-width="2" stroke-linecap="round"/>`;

function renderCredits() {
  creditsDisplay.textContent = String(Math.max(0, Math.round(credits))).padStart(5, '0');
}
function renderBet() {
  if (betValueEl) betValueEl.textContent = BET_LEVELS[betIndex];
}
function currentBet() {
  return BET_LEVELS[betIndex];
}
function animateCredits(from, to, duration) {
  const start = performance.now();
  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const val = from + (to - from) * p;
    creditsDisplay.textContent = String(Math.max(0, Math.round(val))).padStart(5, '0');
    if (p < 1) requestAnimationFrame(frame);
    else credits = to;
  }
  requestAnimationFrame(frame);
}

function refreshControls() {
  betMinus.disabled = betIndex === 0 || busy;
  betPlus.disabled = betIndex === BET_LEVELS.length - 1 || busy;
  const canAfford = credits >= currentBet();
  spinBtn.disabled = busy || !canAfford;
  reloadBtn.hidden = credits >= BET_LEVELS[0] || busy;
}

/* ---------------- paytable ---------------- */
function addPayChip(id, label) {
  const chipEl = document.createElement('div');
  chipEl.className = 'pay-chip';
  chipEl.innerHTML = symbolSVG(id) + `<span>${label}</span>`;
  paytableEl.appendChild(chipEl);
}
function renderPaytable() {
  if (!paytableEl) return;
  paytableEl.innerHTML = '';
  Object.keys(PAY).forEach((id) => addPayChip(id, `×${PAY[id]}`));
  addPayChip('star', `${t('wild')} ×${SUPER_WILD_PAY}`);
  addPayChip('bonus', t('scatter'));
}

/* ---------------- reel math ---------------- */
function weightedReelPick(reelIndex) {
  const table = REEL_WEIGHTS[reelIndex];
  let r = Math.random() * REEL_TOTAL;
  for (const sym of ALL_SYMBOLS) {
    const w = table[sym] || 0;
    if (r < w) return sym;
    r -= w;
  }
  return 'cherry';
}

function evaluateSpin(combo, bet) {
  const nb = combo.filter((s) => s === 'bonus').length;
  const nw = combo.filter((s) => s === 'star').length;

  if (nb === 3) return { type: 'bonus3', win: 0, freeSpins: FREE_SPINS_3, multiplier: FREE_SPINS_3_MULT, winningReels: [0, 1, 2], combo };
  if (nb === 2) {
    const idxs = [0, 1, 2].filter((i) => combo[i] === 'bonus');
    return { type: 'bonus2', win: 0, freeSpins: FREE_SPINS_2, multiplier: 1, winningReels: idxs, combo };
  }
  if (nw === 3) return { type: 'superwild', win: bet * SUPER_WILD_PAY, jackpot: true, winningReels: [0, 1, 2], combo };

  const nonWild = combo.filter((s) => s !== 'star');
  if (nw > 0 && nonWild.length && !nonWild.includes('bonus') && new Set(nonWild).size === 1) {
    const sym = nonWild[0];
    return { type: 'match', win: bet * PAY[sym], jackpot: sym === 'seven', winningReels: [0, 1, 2], combo };
  }
  if (nw === 0 && new Set(combo).size === 1 && PAY[combo[0]] !== undefined) {
    const sym = combo[0];
    return { type: 'match', win: bet * PAY[sym], jackpot: sym === 'seven', winningReels: [0, 1, 2], combo };
  }
  if (nw === 0 && combo.filter((s) => s === 'seven').length === 2) {
    const idxs = [0, 1, 2].filter((i) => combo[i] === 'seven');
    return { type: 'twoseven', win: bet * TWO_SEVEN_PAY, winningReels: idxs, combo };
  }
  if (combo.filter((s) => s === 'cherry').length === 2) {
    const idxs = [0, 1, 2].filter((i) => combo[i] === 'cherry');
    return { type: 'twocherry', win: bet * TWO_CHERRY_PAY, winningReels: idxs, combo };
  }
  return { type: 'none', win: 0, winningReels: [], combo };
}

function getSpinDurations(results, fast) {
  const normal = fast ? [650, 820, 980] : [950, 1200, 1450];
  const winningPairSymbols = new Set(['seven', 'cherry']);

  const isPayingTriple = results[0] === results[1] &&
    results[1] === results[2] &&
    winningPairSymbols.has(results[0]);
  if (isPayingTriple) return fast ? [800, 1750, 3000] : [1050, 2300, 3000];

  const pair01 = results[0] === results[1] && winningPairSymbols.has(results[0]);
  const pair02 = results[0] === results[2] && winningPairSymbols.has(results[0]);
  const pair12 = results[1] === results[2] && winningPairSymbols.has(results[1]);

  if (!pair01 && !pair02 && !pair12) return normal;
  if (pair01) return fast ? [700, 1100, 2300] : [950, 1250, 2750];
  if (pair02) return fast ? [700, 2300, 1100] : [950, 2750, 1250];
  return fast ? [2300, 700, 1100] : [2750, 950, 1250];
}

/* ---------------- spin flow ---------------- */
async function doSpin(bet, deduct, fast) {
  hideWinBanner();
  if (deduct) {
    const newCredits = credits - bet;
    animateCredits(credits, newCredits, 300);
    credits = newCredits;
    refreshControls();
  }

  const results = [0, 1, 2].map((i) => weightedReelPick(i));
  const durations = getSpinDurations(results, fast);

  audio.startWhir();
  await scene.spinReels(results, durations);
  audio.stopWhir();

  return evaluateSpin(results, bet);
}

async function spin() {
  if (busy) return;
  if (credits < currentBet()) return;
  busy = true;
  refreshControls();
  chip.noteSpinStart();
  const bet = currentBet();
  const result = await doSpin(bet, true, false);
  await handleResult(result, bet);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function handleResult(result, bet) {
  const milestoneHit = chip.takeMilestone();

  if (result.type === 'bonus2' || result.type === 'bonus3') {
    chip.winStreak = 0;
    chip.lossStreak = 0;
    const big = result.type === 'bonus3';
    showWinBanner(big ? t('megaBonusBanner', result.freeSpins, result.multiplier) : t('bonusBanner', result.freeSpins), big);
    audio.bonusTrigger();
    if (big) { scene.pulseJackpot(); flashJackpot(); }
    if (milestoneHit) await sleep(1200);
    chip.say(big ? 'megaBonus' : 'bonus', 'excited');
    await sleep(700);
    await runFreeSpins(result.freeSpins, result.multiplier, bet);
    return;
  }

  if (result.win > 0) {
    chip.winStreak++;
    chip.lossStreak = 0;
    scene.pulseWin(result.jackpot ? 1.6 : Math.min(1.4, 0.5 + result.win / (bet * 40)));
    if (result.jackpot) {
      showWinBanner(t('jackpotBanner', result.win), true);
      audio.jackpot();
      scene.pulseJackpot();
      scene.burstCoins(40);
      flashJackpot();
      if (milestoneHit) await sleep(1200);
      chip.say(result.type === 'superwild' ? 'superWild' : 'jackpot', 'excited');
      await sleep(1400);
    } else {
      showWinBanner(t('winBanner', result.win), false);
      audio.win();
      scene.burstCoins(Math.min(30, 8 + Math.round(result.win / (bet * 2))));
      if (milestoneHit) {
        // milestone line already shown
      } else if (!chip.commentary(result)) {
        chip.say(result.win >= bet * 15 ? 'winBig' : 'winSmall');
      }
      await sleep(700);
    }
    offerGamble(result.win);
    return;
  }

  chip.winStreak = 0;
  chip.lossStreak++;
  if (!milestoneHit && !chip.commentary(result)) chip.say('noWin');
  chip.checkLowChips(currentBet());
  busy = false;
  refreshControls();
}

async function runFreeSpins(count, multiplier, bet) {
  freeSpins = { remaining: count, multiplier, active: true };
  let total = 0;
  updateFreeSpinsBadge();
  while (freeSpins.remaining > 0) {
    await sleep(450);
    freeSpins.remaining--;
    updateFreeSpinsBadge();
    const result = await doSpin(bet, false, true);
    if (result.type === 'bonus2' || result.type === 'bonus3') {
      freeSpins.remaining += result.freeSpins;
      freeSpins.multiplier = Math.max(freeSpins.multiplier, result.multiplier);
      showWinBanner(t('retriggerBanner', result.freeSpins), true);
      audio.retrigger();
      scene.pulseWin(1.2);
      chip.say('retrigger', 'excited');
      updateFreeSpinsBadge();
      await sleep(500);
      continue;
    }
    if (result.win > 0) {
      const paid = result.win * freeSpins.multiplier;
      total += paid;
      showWinBanner(t('winBanner', paid), result.jackpot);
      if (result.jackpot) { audio.jackpot(); scene.pulseJackpot(); scene.burstCoins(30); flashJackpot(); } else { audio.win(); scene.pulseWin(1); }
      await sleep(500);
    }
  }
  freeSpins.active = false;
  updateFreeSpinsBadge();
  if (total > 0) {
    showWinBanner(t('freeSpinsTotal', total), false);
    offerGamble(total);
  } else {
    hideWinBanner();
    chip.checkLowChips(currentBet());
    busy = false;
    refreshControls();
  }
}

/* ---------------- banner / flash ---------------- */
function showWinBanner(text, jackpot) {
  winBanner.textContent = text;
  winBanner.classList.toggle('jackpot', !!jackpot);
  winBanner.classList.add('show');
}
function hideWinBanner() {
  winBanner.classList.remove('show', 'jackpot');
}
function flashJackpot() {
  flashEl.classList.remove('on');
  void flashEl.offsetWidth;
  flashEl.classList.add('on');
  setTimeout(() => flashEl.classList.remove('on'), 950);
  spawnSparks();
}
function spawnSparks() {
  const count = 26;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 180;
    s.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    s.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    s.style.left = `${window.innerWidth / 2}px`;
    s.style.top = `${window.innerHeight / 2}px`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 950);
  }
}

/* ---------------- gamble ---------------- */
function updateFreeSpinsBadge() {
  if (!freeSpinsBadge) return;
  if (freeSpins.active) {
    freeSpinsBadge.hidden = false;
    freeSpinsBadge.textContent = t('freeBadge', freeSpins.remaining, freeSpins.multiplier);
  } else {
    freeSpinsBadge.hidden = true;
  }
}

function updateGambleText() {
  if (!gamblePanel || gamblePanel.hidden) return;
  collectBtn.textContent = t('collectBtn', pendingWin);
  gamblePrompt.textContent = t('collectPrompt', pendingWin);
}

function offerGamble(amount) {
  pendingWin = amount;
  busy = true;
  refreshControls();
  gamblePanel.hidden = false;
  gambleCards.hidden = true;
  collectBtn.hidden = false;
  gambleBtn.hidden = false;
  collectBtn.textContent = t('collectBtn', amount);
  gamblePrompt.textContent = t('collectPrompt', amount);
  chip.say('gambleOffered');
}

function resolveGamble(amountToCredit) {
  gamblePanel.hidden = true;
  pendingWin = 0;
  if (amountToCredit > 0) audio.coinCollect();
  animateCredits(credits, credits + amountToCredit, 500);
  credits += amountToCredit;
  busy = false;
  chip.checkLowChips(currentBet());
  refreshControls();
}

function pickColor(color) {
  audio.cardFlip();
  pickRed.disabled = true;
  pickBlack.disabled = true;
  const outcome = Math.random() < 0.5 ? 'red' : 'black';
  setTimeout(() => {
    gambleCard.textContent = outcome === 'red' ? '♦' : '♠';
    gambleCard.classList.add(outcome);
    setTimeout(() => {
      pickRed.disabled = false;
      pickBlack.disabled = false;
      if (outcome === color) {
        audio.gambleWin();
        chip.say('gambleWin', 'excited');
        pendingWin *= 2;
        gambleCards.hidden = true;
        collectBtn.hidden = false;
        gambleBtn.hidden = false;
        collectBtn.textContent = t('collectBtn', pendingWin);
        gamblePrompt.textContent = t('doubledPrompt', pendingWin);
      } else {
        audio.gambleLose();
        chip.say('gambleLose');
        gamblePrompt.textContent = t('gambleGone');
        setTimeout(() => resolveGamble(0), 850);
      }
    }, 500);
  }, 250);
}

/* ---------------- sound UI ---------------- */
function updateSoundLabel() {
  soundToggle.setAttribute('aria-label', t(audio.enabled ? 'muteSound' : 'unmuteSound'));
  soundToggle.setAttribute('title', t(audio.enabled ? 'muteSound' : 'unmuteSound'));
  soundIcon.innerHTML = audio.enabled ? ICON_ON : ICON_OFF;
}

/* ---------------- wiring ---------------- */
betMinus.addEventListener('click', () => {
  if (betIndex > 0 && !busy) {
    audio.betDecrease();
    betIndex--;
    renderBet();
    refreshControls();
    if (betIndex === 0) chip.say('betMin');
  }
});
betPlus.addEventListener('click', () => {
  if (betIndex < BET_LEVELS.length - 1 && !busy) {
    audio.betIncrease();
    betIndex++;
    renderBet();
    refreshControls();
    if (betIndex === BET_LEVELS.length - 1) chip.say('betMax');
  }
});
reloadBtn.addEventListener('click', () => {
  if (busy) return;
  audio.coinCollect();
  chip.say('reload');
  chip.resetSession();
  animateCredits(credits, 2000, 500);
  credits = 2000;
  setTimeout(refreshControls, 520);
});
collectBtn.addEventListener('click', () => resolveGamble(pendingWin));
gambleBtn.addEventListener('click', () => {
  audio.click();
  collectBtn.hidden = true;
  gambleBtn.hidden = true;
  gambleCards.hidden = false;
  gambleCard.textContent = '?';
  gambleCard.className = 'gamble-card';
  gamblePrompt.textContent = t('gamblePrompt', pendingWin);
});
pickRed.addEventListener('click', () => pickColor('red'));
pickBlack.addEventListener('click', () => pickColor('black'));

spinBtn.addEventListener('click', () => { audio.click(); spin(); });

soundToggle.addEventListener('click', () => {
  audio.setEnabled(!audio.enabled);
  updateSoundLabel();
});
volumeSlider?.addEventListener('input', () => audio.setVolume(volumeSlider.value));
volumeSlider?.addEventListener('change', () => audio.setVolume(volumeSlider.value, true));
volumeSlider.value = String(audio.volume);

document.getElementById('langEn')?.addEventListener('click', () => setLocale('en'));
document.getElementById('langSr')?.addEventListener('click', () => setLocale('sr'));

/* ---------------- boot ---------------- */
async function boot() {
  const images = await loadSymbolImages();

  scene = new SlotScene(document.getElementById('scene'), {
    onReelStop: (i) => audio.reelStop(i),
    onLeverPull: () => {
      if (busy || credits < currentBet()) return;
      audio.leverPull();
      scene.pullLever();
      spin();
    }
  });
  await scene.init(images);
  scene.setReelsAtRest([0, 1, 2].map(() => ALL_SYMBOLS[Math.floor(Math.random() * ALL_SYMBOLS.length)]));
  window.__scene = scene; // debug handle

  chip = new ChipAssistant({
    t,
    audio,
    locale: () => currentLocale,
    credits: () => credits
  });

  renderCredits();
  renderBet();
  renderPaytable();
  updateLocalizedStatic();
  refreshControls();
}

boot();
