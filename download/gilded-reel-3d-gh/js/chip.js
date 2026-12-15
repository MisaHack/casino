import { CHIP_LINES, CHIP_SR, SYMBOL_NAMES, SYMBOL_NAMES_SR } from './i18n.js';

const CHIP_MILESTONES = [10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000];
const CHIP_NOTABLE_STREAKS = [3, 5, 7, 10, 15, 20, 30];

/* Chip — the paperclip assistant. Comments on spins, streaks, the
   session bankroll and the machine's own trivia. */
export class ChipAssistant {
  constructor(ctx) {
    this.ctx = ctx;
    this.wrap = document.getElementById('assistantWrap');
    this.bubble = document.getElementById('assistantBubble');
    this.text = document.getElementById('bubbleText');
    this.close = document.getElementById('bubbleClose');
    this.figure = document.getElementById('assistantFigure');
    this.tab = document.getElementById('assistantTab');
    this.minimize = document.getElementById('assistantMinimize');
    this.pupils = [document.querySelector('#eyeL .pupil'), document.querySelector('#eyeR .pupil')];

    this.enabled = true;
    this.hideTimer = null;
    this.idleTimer = null;
    this.used = {};

    this.spinCount = 0;
    this.winStreak = 0;
    this.lossStreak = 0;
    this.sessionStart = 2000;
    this.milestonesShown = new Set();
    this.lowChipsWarned = false;

    this.bind();
    this.resetIdle();
    setTimeout(() => this.say('greet'), 900);

    setInterval(() => {
      if (!this.pupils[0] || !this.pupils[1]) return;
      const dx = (Math.random() * 6 - 3).toFixed(1);
      const dy = (Math.random() * 4 - 2).toFixed(1);
      this.pupils[0].style.transform = `translate(${dx}px, ${dy}px)`;
      this.pupils[1].style.transform = `translate(${dx}px, ${dy}px)`;
    }, 2200);
  }

  bind() {
    this.minimize.addEventListener('click', (e) => {
      e.stopPropagation();
      this.ctx.audio.click();
      this.enabled = false;
      this.wrap.style.display = 'none';
      this.tab.hidden = false;
    });
    this.tab.addEventListener('click', () => {
      this.ctx.audio.click();
      this.enabled = true;
      this.tab.hidden = true;
      this.wrap.style.display = '';
      this.say('greet');
    });
    this.close.addEventListener('click', () => this.bubble.classList.remove('show'));
    this.figure.addEventListener('click', () => {
      this.ctx.audio.click();
      this.say('poke');
    });

    ['click', 'keydown'].forEach((evt) => document.addEventListener(evt, () => this.resetIdle()));
  }

  resetIdle() {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      this.say('idle');
      this.resetIdle();
    }, 32000);
  }

  pickLine(category) {
    const lines = CHIP_LINES[category];
    if (!lines || !lines.length) return null;
    if (!this.used[category]) this.used[category] = [];
    let available = lines.map((_, i) => i).filter((i) => !this.used[category].includes(i));
    if (available.length === 0) {
      const lastIdx = this.used[category][this.used[category].length - 1];
      this.used[category] = [];
      available = lines.map((_, i) => i).filter((i) => i !== lastIdx || lines.length === 1);
    }
    const idx = available[Math.floor(Math.random() * available.length)];
    this.used[category].push(idx);
    return lines[idx];
  }

  localizedSymbol(sym) {
    return this.ctx.locale() === 'sr' ? (SYMBOL_NAMES_SR[sym] || sym) : (SYMBOL_NAMES[sym] || sym);
  }

  show(text, mood) {
    if (!this.enabled || !text) return;
    this.text.textContent = text;
    this.bubble.classList.add('show');
    if (mood === 'excited') {
      this.figure.classList.remove('excited');
      void this.figure.offsetWidth;
      this.figure.classList.add('excited');
    }
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => this.bubble.classList.remove('show'), 5500);
  }

  say(category, mood, vars) {
    let text = null;
    if (this.ctx.locale() === 'sr' && CHIP_SR[category]) {
      const lines = CHIP_SR[category];
      text = lines[Math.floor(Math.random() * lines.length)];
    } else {
      text = this.pickLine(category);
    }
    if (!text) return;
    if (vars) {
      Object.keys(vars).forEach((key) => {
        text = text.split(`{${key}}`).join(vars[key]);
      });
    }
    this.show(text, mood);
  }

  /* called from the game loop */
  noteSpinStart() {
    this.spinCount++;
    this.say('spinStart');
  }

  takeMilestone() {
    if (CHIP_MILESTONES.includes(this.spinCount) && !this.milestonesShown.has(this.spinCount)) {
      this.milestonesShown.add(this.spinCount);
      this.say('milestone', null, { n: this.spinCount });
      return true;
    }
    return false;
  }

  commentary(result) {
    if (result.win === 0 && result.combo) {
      const notable = ['diamond', 'horseshoe', 'bar', 'bell'];
      for (const sym of notable) {
        if (result.combo.filter((s) => s === sym).length === 2) {
          this.say('nearMiss', null, { symbol: this.localizedSymbol(sym) });
          return true;
        }
      }
    }
    if (result.win > 0 && CHIP_NOTABLE_STREAKS.includes(this.winStreak)) {
      this.say('streakWin', 'excited', { n: this.winStreak });
      return true;
    }
    if (result.win === 0 && CHIP_NOTABLE_STREAKS.includes(this.lossStreak)) {
      this.say('streakLose', null, { n: this.lossStreak });
      return true;
    }
    if (Math.random() < 0.09) {
      const net = this.ctx.credits() - this.sessionStart;
      if (Math.abs(net) >= 100) {
        this.say(net > 0 ? 'netUp' : 'netDown', null, { amount: Math.abs(net) });
        return true;
      }
    }
    return false;
  }

  checkLowChips(bet) {
    const threshold = bet * 3;
    const credits = this.ctx.credits();
    if (credits > 0 && credits < threshold) {
      if (!this.lowChipsWarned) {
        this.lowChipsWarned = true;
        this.say('lowChips');
      }
    } else if (credits >= threshold * 2) {
      this.lowChipsWarned = false;
    }
  }

  resetSession() {
    this.sessionStart = 2000;
    this.winStreak = 0;
    this.lossStreak = 0;
    this.lowChipsWarned = false;
  }
}
