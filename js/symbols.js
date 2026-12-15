import * as THREE from '../vendor/three.module.js';

export const SYMBOL_IDS = ['cherry', 'bell', 'bar', 'diamond', 'horseshoe', 'seven', 'star', 'bonus'];

/* ------------------------------------------------------------------
   Symbol artwork — hand-drawn vector art with layered gradients,
   gloss highlights and gold embossing. Used both for the 3D reel
   strip textures and the HUD paytable.
   ------------------------------------------------------------------ */
export function symbolSVG(id) {
  switch (id) {
    case 'cherry':
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs>
<radialGradient id="cg1" cx="34%" cy="28%" r="80%">
<stop offset="0%" stop-color="#ff8a8f"/><stop offset="30%" stop-color="#e03348"/><stop offset="70%" stop-color="#93142c"/><stop offset="100%" stop-color="#55071b"/>
</radialGradient>
<radialGradient id="cg2" cx="36%" cy="30%" r="80%">
<stop offset="0%" stop-color="#ff7079"/><stop offset="32%" stop-color="#cf2340"/><stop offset="72%" stop-color="#84102a"/><stop offset="100%" stop-color="#4c0618"/>
</radialGradient>
<linearGradient id="cgS" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#b4d471"/><stop offset="100%" stop-color="#4a7c2f"/>
</linearGradient>
</defs>
<path d="M53 10 C51 24 46 33 40 42" stroke="#2f5424" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M53 10 C57 22 62 31 68 40" stroke="#2f5424" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M53 10 C51 24 46 33 40 42" stroke="url(#cgS)" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M53 10 C57 22 62 31 68 40" stroke="url(#cgS)" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M53 9 C60 3 71 5 77 12 C69 19 58 18 53 9 Z" fill="url(#cgS)" stroke="#2f5424" stroke-width="1.6"/>
<path d="M55 11 C60 8 67 8 72 11" stroke="#e6f2b8" stroke-width="1.4" fill="none" opacity=".8"/>
<circle cx="39" cy="63" r="20" fill="url(#cg1)" stroke="#3a0812" stroke-width="2"/>
<ellipse cx="32" cy="55" rx="7" ry="4.5" fill="#ffffff" opacity="0.5" transform="rotate(-24 32 55)"/>
<circle cx="69" cy="61" r="20" fill="url(#cg2)" stroke="#3a0812" stroke-width="2"/>
<ellipse cx="62" cy="53" rx="6.5" ry="4" fill="#ffffff" opacity="0.45" transform="rotate(-24 62 53)"/>
<path d="M26 45 l1.7 4 4 1.7 -4 1.7 -1.7 4 -1.7 -4 -4 -1.7 4 -1.7 z" fill="#ffffff" opacity=".85"/>
</svg>`;
    case 'bell':
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#fff7d6"/><stop offset="30%" stop-color="#f4dc8a"/><stop offset="62%" stop-color="#d4ac2b"/><stop offset="100%" stop-color="#8a6c1c"/>
</linearGradient>
<linearGradient id="bg2" x1="0" y1="0" x2="1" y2="0">
<stop offset="0%" stop-color="rgba(255,255,255,0.7)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/>
</linearGradient>
</defs>
<circle cx="50" cy="13" r="5.5" fill="none" stroke="#8a6c1c" stroke-width="4"/>
<circle cx="50" cy="13" r="5.5" fill="none" stroke="#fff3c4" stroke-width="1.4"/>
<path d="M50 17 C33 17 28 34 28 46 L28 72 L16 82 L84 82 L72 72 L72 46 C72 34 67 17 50 17 Z" fill="url(#bg1)" stroke="#6b5211" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M38 24 C33 30 31 38 31 46 L31 66" stroke="#fffbe8" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".75"/>
<path d="M62 25 C66 30 68 38 68 46 L68 64" stroke="#8a6c1c" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/>
<ellipse cx="47" cy="46" rx="8" ry="19" fill="url(#bg2)" opacity=".4"/>
<path d="M16 82 L84 82 L86 88 L14 88 Z" fill="#a8841e" stroke="#6b5211" stroke-width="1.5"/>
<circle cx="50" cy="92" r="5.5" fill="#c9a227" stroke="#6b5211" stroke-width="1.5"/>
<path d="M71 32 l1.6 3.8 3.8 1.6 -3.8 1.6 -1.6 3.8 -1.6 -3.8 -3.8 -1.6 3.8 -1.6 z" fill="#fffbe0" opacity=".9"/>
</svg>`;
    case 'bar':
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="brg" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#fff3c4"/><stop offset="45%" stop-color="#e7c65e"/><stop offset="100%" stop-color="#96741c"/>
</linearGradient>
<linearGradient id="brt" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#fffbe0"/><stop offset="55%" stop-color="#f2d272"/><stop offset="100%" stop-color="#c9a227"/>
</linearGradient>
</defs>
<rect x="7" y="29" width="86" height="42" rx="9" fill="url(#brg)" stroke="#5f4a10" stroke-width="2.5"/>
<rect x="12.5" y="34.5" width="75" height="31" rx="5.5" fill="#140b06"/>
<rect x="12.5" y="34.5" width="75" height="10" rx="5.5" fill="#ffffff" opacity=".08"/>
<text x="50" y="58" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="23" letter-spacing="4" fill="url(#brt)" stroke="#5f4a10" stroke-width="0.7">BAR</text>
<circle cx="17" cy="39" r="2.2" fill="#e7c65e" stroke="#5f4a10" stroke-width="0.8"/>
<circle cx="83" cy="39" r="2.2" fill="#e7c65e" stroke="#5f4a10" stroke-width="0.8"/>
<circle cx="17" cy="61" r="2.2" fill="#e7c65e" stroke="#5f4a10" stroke-width="0.8"/>
<circle cx="83" cy="61" r="2.2" fill="#e7c65e" stroke="#5f4a10" stroke-width="0.8"/>
</svg>`;
    case 'diamond':
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs>
<radialGradient id="dg1" cx="50%" cy="30%" r="85%">
<stop offset="0%" stop-color="#d9fff0"/><stop offset="35%" stop-color="#5fcf9e"/><stop offset="75%" stop-color="#1f7a5c"/><stop offset="100%" stop-color="#0b3d2c"/>
</radialGradient>
</defs>
<polygon points="50,8 82,42 50,92 18,42" fill="url(#dg1)" stroke="#0b3d2c" stroke-width="2"/>
<polygon points="50,8 66,42 50,42" fill="#eafff6" opacity=".5"/>
<polygon points="50,8 34,42 50,42" fill="#8fe3c0" opacity=".45"/>
<polygon points="34,42 50,8 18,42" fill="#3fae83" opacity=".5"/>
<polygon points="66,42 50,8 82,42" fill="#2e9b74" opacity=".5"/>
<polygon points="18,42 50,42 50,92" fill="#0e5540" opacity=".55"/>
<polygon points="82,42 50,42 50,92" fill="#0a3f2f" opacity=".6"/>
<line x1="18" y1="42" x2="82" y2="42" stroke="#eafff6" stroke-width="1.4" opacity=".7"/>
<line x1="50" y1="8" x2="50" y2="92" stroke="#0b3d2c" stroke-width="1" opacity=".45"/>
<polygon points="50,8 82,42 50,92 18,42" fill="none" stroke="#f0d879" stroke-width="2.6"/>
<path d="M30 30 l1.8 4.2 4.2 1.8 -4.2 1.8 -1.8 4.2 -1.8 -4.2 -4.2 -1.8 4.2 -1.8 z" fill="#ffffff" opacity=".9"/>
<path d="M64 56 l1.3 3 3 1.3 -3 1.3 -1.3 3 -1.3 -3 -3 -1.3 3 -1.3 z" fill="#ffffff" opacity=".7"/>
</svg>`;
    case 'horseshoe':
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="hg1" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#fff3c4"/><stop offset="40%" stop-color="#e7c65e"/><stop offset="100%" stop-color="#96741c"/>
</linearGradient>
<radialGradient id="hg2" cx="35%" cy="30%" r="80%">
<stop offset="0%" stop-color="#e7c65e"/><stop offset="100%" stop-color="#7a5e14"/>
</radialGradient>
</defs>
<path d="M27 38 A23 23 0 1 1 73 38 L73 70" fill="none" stroke="#5f4a10" stroke-width="17" stroke-linecap="round"/>
<path d="M27 38 A23 23 0 1 1 73 38 L73 70" fill="none" stroke="url(#hg1)" stroke-width="13" stroke-linecap="round"/>
<path d="M29 36 A21 21 0 1 1 71 36" fill="none" stroke="#fffbe0" stroke-width="3.5" opacity=".55"/>
<rect x="19" y="68" width="16" height="9" rx="3" fill="url(#hg1)" stroke="#5f4a10" stroke-width="1.6"/>
<rect x="65" y="68" width="16" height="9" rx="3" fill="url(#hg1)" stroke="#5f4a10" stroke-width="1.6"/>
<circle cx="27" cy="46" r="3" fill="url(#hg2)" stroke="#5f4a10" stroke-width="1"/>
<circle cx="27" cy="58" r="3" fill="url(#hg2)" stroke="#5f4a10" stroke-width="1"/>
<circle cx="35" cy="19" r="3" fill="url(#hg2)" stroke="#5f4a10" stroke-width="1"/>
<circle cx="50" cy="14" r="3" fill="url(#hg2)" stroke="#5f4a10" stroke-width="1"/>
<circle cx="65" cy="19" r="3" fill="url(#hg2)" stroke="#5f4a10" stroke-width="1"/>
<circle cx="73" cy="46" r="3" fill="url(#hg2)" stroke="#5f4a10" stroke-width="1"/>
<circle cx="73" cy="58" r="3" fill="url(#hg2)" stroke="#5f4a10" stroke-width="1"/>
</svg>`;
    case 'seven':
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="s7g" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#ff6a5e"/><stop offset="45%" stop-color="#d92b3f"/><stop offset="100%" stop-color="#8f1428"/>
</linearGradient>
</defs>
<text x="50" y="78" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="76" fill="#3a0511" opacity=".5" transform="translate(3,3.5)">7</text>
<text x="50" y="78" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="76" fill="url(#s7g)" stroke="#f6dd8e" stroke-width="2.4" paint-order="stroke">7</text>
<path d="M22 26 l2 4.8 4.8 2 -4.8 2 -2 4.8 -2 -4.8 -4.8 -2 4.8 -2 z" fill="#f6dd8e"/>
<path d="M78 58 l1.6 3.8 3.8 1.6 -3.8 1.6 -1.6 3.8 -1.6 -3.8 -3.8 -1.6 3.8 -1.6 z" fill="#f6dd8e"/>
</svg>`;
    case 'star':
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs>
<radialGradient id="stg" cx="50%" cy="35%" r="80%">
<stop offset="0%" stop-color="#fffbe0"/><stop offset="45%" stop-color="#f6dd8e"/><stop offset="100%" stop-color="#c9a227"/>
</radialGradient>
</defs>
<polygon points="50.0,13.0 59.6,41.3 89.5,41.7 65.7,59.4 74.3,88.0 50.0,70.6 25.7,88.0 34.3,59.4 10.5,41.7 40.4,41.3" fill="url(#stg)" stroke="#8a6c1c" stroke-width="2.6" stroke-linejoin="round"/>
<polygon points="50.0,13.0 59.6,41.3 50,55 40.4,41.3" fill="#ffffff" opacity=".35"/>
<path d="M74 26 l1.7 4 4 1.7 -4 1.7 -1.7 4 -1.7 -4 -4 -1.7 4 -1.7 z" fill="#fffbe0" opacity=".9"/>
<path d="M24 66 l1.3 3.1 3.1 1.3 -3.1 1.3 -1.3 3.1 -1.3 -3.1 -3.1 -1.3 3.1 -1.3 z" fill="#fffbe0" opacity=".8"/>
</svg>`;
    case 'bonus': {
      let ticks = '';
      let beads = '';
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * 2 * Math.PI;
        const c = Math.cos(ang), s = Math.sin(ang);
        ticks += `<line x1="${(50 + 30 * c).toFixed(1)}" y1="${(50 + 30 * s).toFixed(1)}" x2="${(50 + 36 * c).toFixed(1)}" y2="${(50 + 36 * s).toFixed(1)}" stroke="#8a6c1c" stroke-width="3" stroke-linecap="round"/>`;
        beads += `<circle cx="${(50 + 41.5 * c).toFixed(1)}" cy="${(50 + 41.5 * s).toFixed(1)}" r="2.4" fill="#e7c65e" stroke="#5f4a10" stroke-width="0.8"/>`;
      }
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs>
<radialGradient id="bo1" cx="50%" cy="42%" r="70%">
<stop offset="0%" stop-color="#3aa17c"/><stop offset="60%" stop-color="#0e4a37"/><stop offset="100%" stop-color="#062a1e"/>
</radialGradient>
<linearGradient id="bo2" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#fff3c4"/><stop offset="50%" stop-color="#e7c65e"/><stop offset="100%" stop-color="#96741c"/>
</linearGradient>
<radialGradient id="bo3" cx="50%" cy="35%" r="80%">
<stop offset="0%" stop-color="#d9fff0"/><stop offset="55%" stop-color="#3fae83"/><stop offset="100%" stop-color="#0b3d2c"/>
</radialGradient>
</defs>
${ticks}
${beads}
<circle cx="50" cy="50" r="28" fill="url(#bo2)" stroke="#5f4a10" stroke-width="2"/>
<circle cx="50" cy="50" r="20" fill="url(#bo1)" stroke="#f0d879" stroke-width="1.6"/>
<polygon points="50,34 61,50 50,66 39,50" fill="url(#bo3)" stroke="#eafff6" stroke-width="1"/>
<polygon points="50,34 61,50 50,50" fill="#eafff6" opacity=".45"/>
</svg>`;
    }
  }
  return '';
}

export function loadSymbolImages() {
  return Promise.all(SYMBOL_IDS.map((id) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve([id, img]);
    img.onerror = () => reject(new Error('symbol failed to load: ' + id));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(symbolSVG(id));
  }))).then((entries) => Object.fromEntries(entries));
}

/* ------------------------------------------------------------------
   Reel strip textures.
   The strip is wrapped around a curved drum face: the canvas x axis
   runs around the drum (vertically on screen), the canvas y axis runs
   across the reel width (horizontally on screen). Symbols are drawn
   rotated 90° so they stand upright on the drum.
   ------------------------------------------------------------------ */
export const REEL_CELLS = 12;
const CELL_W = 256;   // canvas px per cell — maps around the drum (vertical on screen)
const CELL_H = 204;   // canvas px — maps across the reel width (horizontal on screen)

/* World-space sizes mirrored from scene.js so symbols render square:
   a cell spans CELL_V_WORLD along the drum travel and REEL_W_WORLD
   across the reel, so a square drawing must be non-uniform in canvas
   space to appear undistorted on the curved face. */
const CELL_V_WORLD = 1.101;   // scene.js: (REEL_R * arcRad) / VISIBLE_CELLS  (1.4312 / 1.30)
const REEL_W_WORLD = 1.12;    // scene.js: REEL_W
const SYMBOL_WORLD = 1.0;     // on-screen square size in world units (91% of the cell)
const SYM_PX_X = SYMBOL_WORLD * (CELL_W / CELL_V_WORLD); // canvas-x (travel) extent
const SYM_PX_Y = SYMBOL_WORLD * (CELL_H / REEL_W_WORLD); // canvas-y (across) extent

// Decorative strip order per reel. Odds are decided by the weighted
// pick in game.js; the strip only supplies somewhere to land.
const STRIPS = [
  ['cherry', 'bell', 'cherry', 'bar', 'diamond', 'cherry', 'horseshoe', 'bell', 'seven', 'star', 'bonus', 'bar'],
  ['bell', 'cherry', 'bar', 'cherry', 'horseshoe', 'diamond', 'bell', 'cherry', 'star', 'seven', 'bar', 'bonus'],
  ['cherry', 'bar', 'bell', 'diamond', 'cherry', 'star', 'bell', 'horseshoe', 'cherry', 'bonus', 'seven', 'bar']
];

export function reelStrip(index) {
  return STRIPS[index % STRIPS.length];
}

/* Deep oxblood velvet cell with a candle-glow behind the symbol. */
function paintCellBase(ctx, k, withGlow) {
  const x0 = k * CELL_W;

  // velvet vertical shading (baked drum curvature across the reel width)
  const bg = ctx.createLinearGradient(0, 0, 0, CELL_H);
  bg.addColorStop(0, '#1c060b');
  bg.addColorStop(0.14, '#431420');
  bg.addColorStop(0.42, '#5c1d2b');
  bg.addColorStop(0.58, '#5c1d2b');
  bg.addColorStop(0.86, '#431420');
  bg.addColorStop(1, '#1c060b');
  ctx.fillStyle = bg;
  ctx.fillRect(x0, 0, CELL_W, CELL_H);

  if (withGlow) {
    const cx = x0 + CELL_W / 2;
    const cy = CELL_H / 2;
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, CELL_H * 0.62);
    glow.addColorStop(0, 'rgba(255,208,140,0.34)');
    glow.addColorStop(0.55, 'rgba(214,140,64,0.10)');
    glow.addColorStop(1, 'rgba(214,140,64,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x0, 0, CELL_W, CELL_H);
  }
}

/* Ornate gold frame + corner studs around one cell. */
function paintCellFrame(ctx, k) {
  const x0 = k * CELL_W;
  const inset = 7;
  const w = CELL_W - inset * 2;
  const h = CELL_H - inset * 2;

  const gold = ctx.createLinearGradient(x0, 0, x0 + CELL_W, CELL_H);
  gold.addColorStop(0, 'rgba(246,221,142,0.9)');
  gold.addColorStop(0.5, 'rgba(201,162,39,0.75)');
  gold.addColorStop(1, 'rgba(150,116,28,0.9)');
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
    ctx.strokeRect(x0 + inset, inset, w, h);

  ctx.strokeStyle = 'rgba(255,247,214,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x0 + inset + 3.5, inset + 3.5, w - 7, h - 7);

  // corner studs
  ctx.fillStyle = '#e7c65e';
  ctx.strokeStyle = 'rgba(60,42,10,0.9)';
  ctx.lineWidth = 1;
  [[x0 + inset, inset], [x0 + inset + w, inset], [x0 + inset, inset + h], [x0 + inset + w, inset + h]]
    .forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
}

function paintStrip(images, order, blur) {
  const canvas = document.createElement('canvas');
  canvas.width = CELL_W * order.length;
  canvas.height = CELL_H;
  const ctx = canvas.getContext('2d');

  order.forEach((id, k) => paintCellBase(ctx, k, !blur));

  // velvet weave noise across the whole strip
  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * CELL_H;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,190,150,0.05)';
    ctx.fillRect(x, y, 1 + Math.random() * 1.6, 1);
  }

  order.forEach((id, k) => {
    const img = images[id];
    const cx = k * CELL_W + CELL_W / 2;
    const cy = CELL_H / 2;

    if (blur) {
      // Motion smear along the travel direction (canvas x).
      for (let o = -64; o <= 64; o += 8) {
        ctx.save();
        ctx.globalAlpha = 0.075;
        ctx.translate(cx + o, cy);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(img, -SYM_PX_Y / 2, -SYM_PX_X / 2, SYM_PX_Y, SYM_PX_X);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -SYM_PX_Y / 2, -SYM_PX_X / 2, SYM_PX_Y, SYM_PX_X);
      ctx.restore();
      // horizontal speed lines
      ctx.strokeStyle = 'rgba(255,214,150,0.10)';
      for (let l = 0; l < 7; l++) {
        const y = 14 + Math.random() * (CELL_H - 28);
        const len = 46 + Math.random() * 110;
        const lx = k * CELL_W + Math.random() * (CELL_W - len);
        ctx.lineWidth = 1 + Math.random() * 1.6;
        ctx.beginPath();
        ctx.moveTo(lx, y);
        ctx.lineTo(lx + len, y);
        ctx.stroke();
      }
      // dim the smear so speed reads as darkness, not glare
      ctx.fillStyle = 'rgba(16,4,8,0.30)';
      ctx.fillRect(k * CELL_W, 0, CELL_W, CELL_H);
      paintCellFrame(ctx, k);
    } else {
      paintCellFrame(ctx, k);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 2);
      // soft drop shadow so the art sits on the velvet
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = 4;
      // aspect-corrected rect: square in world space on the drum face
      ctx.drawImage(img, -SYM_PX_Y / 2, -SYM_PX_X / 2, SYM_PX_Y, SYM_PX_X);
      ctx.restore();
    }

    if (!blur) {
      // Ornamental divider between symbols (runs across the reel width).
      const gx = k * CELL_W;
      const grad = ctx.createLinearGradient(0, 0, 0, CELL_H);
      grad.addColorStop(0, 'rgba(150,116,28,0.15)');
      grad.addColorStop(0.5, 'rgba(246,221,142,0.55)');
      grad.addColorStop(1, 'rgba(150,116,28,0.15)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(gx, 4);
      ctx.lineTo(gx, CELL_H - 4);
      ctx.stroke();

      // diamond ornament at the divider centre
      ctx.save();
      ctx.translate(gx, CELL_H / 2);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#e7c65e';
      ctx.strokeStyle = 'rgba(60,42,10,0.85)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(-3.6, -3.6, 7.2, 7.2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  });

  // top glass sheen sweeping across the strip
  const sheen = ctx.createLinearGradient(0, 0, 0, CELL_H);
  sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, canvas.width, CELL_H);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

export function buildReelTextures(images, index) {
  const order = reelStrip(index);
  return {
    order,
    sharp: paintStrip(images, order, false),
    blur: paintStrip(images, order, true)
  };
}

/* Small helper used by the HUD paytable chips. */
export function paytableIcon(id) {
  return symbolSVG(id);
}
