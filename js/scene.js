import * as THREE from '../vendor/three.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildReelTextures, REEL_CELLS } from './symbols.js';

/* Geometry constants (world units). */
const ARC_DEG = 110;
const REEL_R = 0.82;
const REEL_W = 1.12;
const VISIBLE_CELLS = 1.43;         // cell ≈ 1.101 world: one symbol nearly fills the window height
const REPEAT_X = VISIBLE_CELLS / REEL_CELLS;
const SPACING = 1.2;
const WINDOW_W = 3.55;
const WINDOW_H = 1.26;
const WIN_Y = 2.45;                 // window centre height
const PLATE_Z = 0.8;
const BODY_TOP = 3.97;
const BROW_R = 0.24;

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/* --- reel spin motion profile --------------------------------------
   A C1-continuous piecewise profile: quick acceleration, constant
   cruise, then an easeOut brake that lands with zero velocity. The
   reel overshoots the stop by OVERSHOOT (in strip-offset units) and
   a damped spring settles it back — the classic mechanical "clunk". */
const SPIN_TA = 0.16;                 // fraction of brake time spent accelerating
const SPIN_TC = 0.58;                 // fraction where the cruise ends
const SPIN_CRUISE = 1.5625;           // slope s.t. accel/cruise/decel join smoothly
const OVERSHOOT = 0.023;              // ~0.28 cell past the stop
const SETTLE = 0.34;                  // seconds of spring-back
const ANTICIPATION_MS = 2100;         // durations above this glow with tension

function spinProfile(t) {
  if (t < SPIN_TA) {
    return SPIN_CRUISE * t * t / (2 * SPIN_TA);
  }
  if (t < SPIN_TC) {
    return SPIN_CRUISE * SPIN_TA / 2 + SPIN_CRUISE * (t - SPIN_TA);
  }
  const v2 = SPIN_CRUISE * (SPIN_TC - SPIN_TA / 2);
  const u = (t - SPIN_TC) / (1 - SPIN_TC);
  return v2 + (1 - v2) * easeOutCubic(u);
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function woodTexture() {
  const t = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#31200f';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y = Math.random() * h;
      const shade = 22 + Math.random() * 58;
      ctx.strokeStyle = `rgba(${shade | 0},${(shade * 0.6) | 0},${(shade * 0.32) | 0},${0.16 + Math.random() * 0.32})`;
      ctx.lineWidth = 0.6 + Math.random() * 2.8;
      ctx.beginPath();
      const phase = Math.random() * 10;
      for (let x = 0; x <= w; x += 16) {
        const yy = y + Math.sin(x * 0.018 + phase) * 4 + Math.sin(x * 0.09 + phase) * 1.4;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 46; i++) {
      const y = Math.random() * h;
      ctx.strokeStyle = `rgba(240,216,121,${0.03 + Math.random() * 0.05})`;
      ctx.lineWidth = 0.8 + Math.random() * 1.6;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const yy = y + Math.sin(x * 0.02 + i) * 3;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.6, 1.6);
  return t;
}

function feltTexture() {
  const t = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0a2a20';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const v = Math.random();
      ctx.fillStyle = v > 0.5 ? 'rgba(24,88,68,0.5)' : 'rgba(4,24,18,0.5)';
      ctx.fillRect(x, y, 1, 1);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

function radialShadowTexture() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,0.8)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.38)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function lightPoolTexture() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,190,110,0.5)');
    g.addColorStop(0.45, 'rgba(214,140,64,0.18)');
    g.addColorStop(1, 'rgba(160,90,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function backdropTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.44, 30, w / 2, h * 0.5, w * 0.62);
    g.addColorStop(0, '#3d2410');
    g.addColorStop(0.35, '#1c1008');
    g.addColorStop(0.7, '#0c0704');
    g.addColorStop(1, '#040201');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = `rgba(255,205,130,${Math.random() * 0.045})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
    }
  });
}

function marqueeTexture() {
  return canvasTexture(1024, 168, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#31200f');
    bg.addColorStop(0.5, '#1c1008');
    bg.addColorStop(1, '#0e0703');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const brass = ctx.createLinearGradient(0, 18, 0, 112);
    brass.addColorStop(0, '#FFF4CB');
    brass.addColorStop(0.4, '#F2D272');
    brass.addColorStop(0.68, '#C9A227');
    brass.addColorStop(1, '#7c5f14');
    ctx.fillStyle = brass;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '400 76px "Abril Fatface", Georgia, serif';
    ctx.shadowColor = 'rgba(255,214,120,0.55)';
    ctx.shadowBlur = 26;
    ctx.fillText('THE GILDED REEL', w / 2, 64);
    ctx.shadowBlur = 0;

    ctx.font = '600 19px "Inter", Arial, sans-serif';
    ctx.fillStyle = 'rgba(243,233,210,0.7)';
    ctx.fillText('M I Š A   L I H V A R Č E K   ·   C A S I N O', w / 2, 132);
  });
}

function plateTexture() {
  return canvasTexture(512, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#F6E49B');
    g.addColorStop(0.5, '#C9A227');
    g.addColorStop(1, '#7c5f14');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(30,20,13,0.85)';
    ctx.font = '700 24px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EST. 1895 · LIBERTY LINE', w / 2, h / 2 + 1);
  });
}

function sheenTexture() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,255,255,0.5)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.06)');
    g.addColorStop(0.55, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function softDotTexture() {
  return canvasTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export class SlotScene {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.onReelStop = opts.onReelStop || (() => {});
    this.onLeverPull = opts.onLeverPull || (() => {});

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050302);
    this.scene.fog = new THREE.FogExp2(0x050302, 0.03);

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
    this.camera.position.set(0.55, 2.6, 7.4);
    this.camTarget = new THREE.Vector3(0, 2.25, 0);

    this.clock = new THREE.Clock();
    this.time = 0;
    this.reels = [];
    this.stopFlash = [0, 0, 0];
    this.coins = [];
    this.bulbs = [];
    this.dust = null;
    this.bokeh = null;
    this.winPulse = 0;
    this.jackpotPulse = 0;
    this.pointerNDC = new THREE.Vector2(0, 0);
    this.pointerSmooth = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.leverMeshes = [];
    this.leverAnim = null;

    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
    window.addEventListener('resize', this.resize);
    this.bindPointer();
  }

  async init(images) {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromEquirectangular(this.makeEnvironment()).texture;
    this.scene.environmentIntensity = 0.35;
    pmrem.dispose();

    this.buildLights();
    this.buildBackdrop();
    this.buildFloor();
    this.buildCabinet();
    this.buildReels(images);
    this.buildLever();
    this.buildCoins();
    this.buildGlow();
    this.buildBulbs();
    this.buildParticles();
    this.buildLightShaft();

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.28, 0.4, 1.0);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    try { await document.fonts.ready; } catch (e) { /* fonts unavailable */ }
    this.resize();
    this.renderer.setAnimationLoop(this.tick);
    return this;
  }

  makeEnvironment() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#9c7440');
    g.addColorStop(0.32, '#462e18');
    g.addColorStop(0.5, '#1a1008');
    g.addColorStop(0.62, '#0b0704');
    g.addColorStop(1, '#050302');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    const blob = (x, y, r, a) => {
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(255,214,140,${a})`);
      rg.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    blob(120, 92, 95, 1.0);
    blob(392, 86, 75, 0.85);
    blob(256, 58, 130, 0.4);
    blob(20, 140, 60, 0.3);
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  buildLights() {
    this.scene.add(new THREE.HemisphereLight(0xffdfae, 0x0e0805, 0.3));

    const key = new THREE.SpotLight(0xfff0dc, 120, 0, 0.55, 0.6, 1.5);
    key.position.set(3.2, 7.4, 5.4);
    key.target.position.set(0, 2.2, 0);
    this.scene.add(key, key.target);

    const fill = new THREE.PointLight(0xff9f58, 22, 18, 2);
    fill.position.set(-4.6, 3.2, 3.8);
    this.scene.add(fill);

    const rim = new THREE.PointLight(0xffc986, 22, 14, 2);
    rim.position.set(4.6, 4.0, -1.8);
    this.scene.add(rim);

    this.reelLight = new THREE.PointLight(0xffeed2, 3.6, 6, 2);
    this.reelLight.position.set(0, WIN_Y + 0.4, 2.0);
    this.scene.add(this.reelLight);

    this.winLight = new THREE.PointLight(0xffc24d, 0, 8, 2);
    this.winLight.position.set(0, WIN_Y, 1.7);
    this.scene.add(this.winLight);

    this.marqueeLight = new THREE.PointLight(0xffcf8a, 2.4, 7, 2);
    this.marqueeLight.position.set(0, 3.55, 1.6);
    this.scene.add(this.marqueeLight);
  }

  buildBackdrop() {
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 16),
      new THREE.MeshBasicMaterial({ map: backdropTexture(), fog: false })
    );
    backdrop.position.set(0, 5.2, -6.5);
    this.scene.add(backdrop);
  }

  buildFloor() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 64),
      new THREE.MeshStandardMaterial({
        color: 0x2a211a, roughness: 0.34, metalness: 0.55, envMapIntensity: 0.85
      })
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 8.5),
      new THREE.MeshBasicMaterial({
        map: lightPoolTexture(), transparent: true, opacity: 0.85,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.012, 1.1);
    this.scene.add(pool);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 6.4),
      new THREE.MeshBasicMaterial({ map: radialShadowTexture(), transparent: true, depthWrite: false, opacity: 0.85 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.02, 0.5);
    this.scene.add(shadow);

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xC9A227, metalness: 0.95, roughness: 0.3, envMapIntensity: 1.2 });
    [[3.7, 0.028], [4.8, 0.02]].forEach(([r, tube]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 120), brassMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      this.scene.add(ring);
    });
  }

  buildCabinet() {
    const wood = new THREE.MeshPhysicalMaterial({
      map: woodTexture(), color: 0x8f6d4e, roughness: 0.46, metalness: 0.06,
      clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.5
    });
    const brass = new THREE.MeshStandardMaterial({ color: 0xD4AC2B, metalness: 0.95, roughness: 0.28, envMapIntensity: 0.9 });
    const brassDark = new THREE.MeshStandardMaterial({ color: 0x8A6C1C, metalness: 0.9, roughness: 0.4, envMapIntensity: 0.7 });
    const felt = new THREE.MeshStandardMaterial({ map: feltTexture(), color: 0x2e5c4c, roughness: 0.95, metalness: 0 });
    this.mats = { wood, brass, brassDark, felt };

    const g = new THREE.Group();
    this.cabinet = g;

    /* ---- pedestal ---- */
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.62, 1.75), wood);
    base.position.set(0, 0.31, 0);
    g.add(base);
    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(4.82, 0.07, 1.87), brassDark);
    baseTrim.position.set(0, 0.6, 0);
    g.add(baseTrim);
    const baseSkirt = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.16, 1.95), wood);
    baseSkirt.position.set(0, 0.1, 0);
    g.add(baseSkirt);
    [[-2.1, -0.6], [2.1, -0.6], [-2.1, 0.6], [2.1, 0.6]].forEach(([x, z]) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.4), brassDark);
      foot.position.set(x, 0.05, z);
      g.add(foot);
    });

    /* ---- body ---- */
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.0, 3.35, 1.6), wood);
    body.position.set(0, 2.295, 0);
    g.add(body);

    /* side brass columns */
    [-2.28, 2.28].forEach((x) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.1), brassDark);
      col.position.set(x, 2.35, PLATE_Z + 0.12);
      g.add(col);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), brass);
      cap.position.set(x, 3.95, PLATE_Z + 0.12);
      g.add(cap);
      const capB = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), brass);
      capB.position.set(x, 0.82, PLATE_Z + 0.12);
      g.add(capB);
    });

    /* ---- front plate with the reel window cut out ---- */
    const shape = new THREE.Shape();
    shape.moveTo(-2.5, -1.52);
    shape.lineTo(2.5, -1.52);
    shape.lineTo(2.5, 1.52);
    shape.lineTo(-2.5, 1.52);
    shape.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-WINDOW_W / 2, -WINDOW_H / 2);
    hole.lineTo(WINDOW_W / 2, -WINDOW_H / 2);
    hole.lineTo(WINDOW_W / 2, WINDOW_H / 2);
    hole.lineTo(-WINDOW_W / 2, WINDOW_H / 2);
    hole.closePath();
    shape.holes.push(hole);

    const plateGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.12, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.03, bevelSegments: 2
    });
    plateGeo.computeVertexNormals();
    const plate = new THREE.Mesh(plateGeo, wood);
    plate.position.set(0, WIN_Y, PLATE_Z);
    g.add(plate);

    /* ---- brass bezel ---- */
    const bezel = 0.085;
    const bezelZ = PLATE_Z + 0.15;
    const addBar = (w, h, x, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), brass);
      m.position.set(x, y, bezelZ);
      g.add(m);
    };
    addBar(WINDOW_W + bezel * 2, bezel, 0, WIN_Y + WINDOW_H / 2 + bezel / 2);
    addBar(WINDOW_W + bezel * 2, bezel, 0, WIN_Y - WINDOW_H / 2 - bezel / 2);
    addBar(bezel, WINDOW_H, -WINDOW_W / 2 - bezel / 2, WIN_Y);
    addBar(bezel, WINDOW_H, WINDOW_W / 2 + bezel / 2, WIN_Y);

    /* second decorative frame line */
    const line = 0.022;
    const lineZ = PLATE_Z + 0.152;
    const addLine = (w, h, x, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), brassDark);
      m.position.set(x, y, lineZ);
      g.add(m);
    };
    addLine(WINDOW_W + 0.62, line, 0, WIN_Y + WINDOW_H / 2 + 0.3);
    addLine(WINDOW_W + 0.62, line, 0, WIN_Y - WINDOW_H / 2 - 0.3);
    addLine(line, WINDOW_H + 0.6, -WINDOW_W / 2 - 0.3, WIN_Y);
    addLine(line, WINDOW_H + 0.6, WINDOW_W / 2 + 0.3, WIN_Y);

    /* rosettes flanking the window */
    [-2.05, 2.05].forEach((x) => {
      const rosette = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 10, 36), brass);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), brassDark);
      rosette.add(ring, core);
      rosette.position.set(x, WIN_Y, PLATE_Z + 0.16);
      g.add(rosette);
    });

    /* corner rivets */
    const rivetGeo = new THREE.SphereGeometry(0.055, 16, 12);
    [[-2.34, 0.95], [2.34, 0.95], [-2.34, 3.9], [2.34, 3.9]].forEach(([x, y]) => {
      const r = new THREE.Mesh(rivetGeo, brass);
      r.position.set(x, y, PLATE_Z + 0.14);
      g.add(r);
    });

    /* ---- felt recess behind the reels ---- */
    const feltPanel = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW_W + 0.1, WINDOW_H + 0.1),
      new THREE.MeshStandardMaterial({ color: 0x101b16, roughness: 1, metalness: 0 }));
    feltPanel.position.set(0, WIN_Y, 0.42);   // must stay BEHIND the drum face (min z ≈ 0.49 at the arc ends),
                                              // otherwise it occludes the outer arc and clips symbols vertically
    g.add(feltPanel);

    /* ---- marquee ---- */
    const marqueeFrame = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.9, 0.1), brassDark);
    marqueeFrame.position.set(0, 3.55, PLATE_Z + 0.11);
    g.add(marqueeFrame);

    const marqueeTex = marqueeTexture();
    const marqueeMat = new THREE.MeshStandardMaterial({
      map: marqueeTex, emissive: 0xffe9b8, emissiveMap: marqueeTex,
      emissiveIntensity: 0.3, roughness: 0.5, metalness: 0.1
    });
    const marquee = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 0.72), marqueeMat);
    marquee.position.set(0, 3.55, PLATE_Z + 0.17);
    g.add(marquee);
    this.marqueeMat = marqueeMat;

    /* ---- maker plate ---- */
    const plateMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.235),
      new THREE.MeshStandardMaterial({ map: plateTexture(), metalness: 0.65, roughness: 0.38, envMapIntensity: 1.1 })
    );
    plateMesh.position.set(0, 1.15, PLATE_Z + 0.16);
    g.add(plateMesh);

    /* ---- curved brow / crown ---- */
    const brow = new THREE.Mesh(
      new THREE.CylinderGeometry(BROW_R, BROW_R, 5.2, 40, 1, true, -Math.PI / 2, Math.PI),
      wood
    );
    brow.rotation.z = Math.PI / 2;
    brow.position.set(0, BODY_TOP, PLATE_Z - 0.02);
    g.add(brow);

    const browTrim = new THREE.Mesh(
      new THREE.CylinderGeometry(BROW_R + 0.012, BROW_R + 0.012, 5.24, 40, 1, true, -Math.PI / 2, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x5a4514, metalness: 0.85, roughness: 0.55, envMapIntensity: 0.5 })
    );
    browTrim.rotation.z = Math.PI / 2;
    browTrim.position.set(0, BODY_TOP, PLATE_Z - 0.02);
    g.add(browTrim);

    [-2.6, 2.6].forEach((x) => {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), brassDark);
      finial.position.set(x, BODY_TOP + BROW_R - 0.04, PLATE_Z - 0.02 + BROW_R);
      g.add(finial);
    });

    /* ---- coin tray ---- */
    const tray = new THREE.Group();
    const trayBase = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.5), brassDark);
    trayBase.position.set(0, 0.12, 0);
    const trayLip = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.09), brass);
    trayLip.position.set(0, 0.19, 0.25);
    const trayBack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 0.09), brass);
    trayBack.position.set(0, 0.2, -0.25);
    tray.add(trayBase, trayLip, trayBack);
    tray.position.set(0, 0.78, PLATE_Z + 0.3);
    g.add(tray);

    this.scene.add(g);
  }

  buildReels(images) {
    this.reelGroup = new THREE.Group();
    this.scene.add(this.reelGroup);

    const reelGeo = new THREE.CylinderGeometry(
      REEL_R, REEL_R, REEL_W, 64, 1, true, -THREE.MathUtils.degToRad(ARC_DEG / 2), THREE.MathUtils.degToRad(ARC_DEG)
    );

    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * SPACING;
      const { order, sharp, blur } = buildReelTextures(images, i);
      sharp.repeat.x = REPEAT_X;
      blur.repeat.x = REPEAT_X;
      sharp.needsUpdate = true;
      blur.needsUpdate = true;

      const mat = new THREE.MeshPhysicalMaterial({
        map: sharp, roughness: 0.42, metalness: 0.08, envMapIntensity: 0.55,
        clearcoat: 0.55, clearcoatRoughness: 0.35
      });
      const drum = new THREE.Mesh(reelGeo, mat);
      drum.rotation.z = Math.PI / 2;
      // drums sit proud of the body front (z=0.8): the whole visible arc face
      // (z 0.83–1.18) stays in front of it, so nothing clips the symbols
      drum.position.set(x, WIN_Y, 0.36);

      const capMat = new THREE.MeshStandardMaterial({ color: 0x0d0906, roughness: 0.9, metalness: 0.1 });
      const capGeo = new THREE.CircleGeometry(REEL_R, 48);
      const capL = new THREE.Mesh(capGeo, capMat);
      capL.rotation.y = Math.PI / 2;
      capL.position.set(x - REEL_W / 2, WIN_Y, 0.36);
      const capR = new THREE.Mesh(capGeo, capMat);
      capR.rotation.y = -Math.PI / 2;
      capR.position.set(x + REEL_W / 2, WIN_Y, 0.36);

      const housing = new THREE.Mesh(
        new THREE.BoxGeometry(REEL_W + 0.16, WINDOW_H + 0.4, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x040201, roughness: 0.98 })
      );
      housing.position.set(x, WIN_Y, -0.5);

      this.reelGroup.add(drum, capL, capR, housing);

      // per-reel additive glow used for anticipation tension + stop flash
      const rGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(SPACING - 0.18, WINDOW_H),
        new THREE.MeshBasicMaterial({
          color: 0xffca6a, transparent: true, opacity: 0,
          blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      rGlow.position.set(x, WIN_Y, 1.205);   // in front of the drum bulge (max z ≈ 1.18)
      this.reelGroup.add(rGlow);

      const reel = { drum, mat, sharp, blur, order, offset: 0, prevOffset: 0, blurred: false, spin: null, glow: rGlow };
      this.reels.push(reel);

      if (i < 2) {
        const div = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, WINDOW_H + 0.06, 0.5),
          new THREE.MeshStandardMaterial({ color: 0x9a7a20, metalness: 0.92, roughness: 0.3, envMapIntensity: 1.2 })
        );
        div.position.set(x + SPACING / 2, WIN_Y, 0.34);
        this.reelGroup.add(div);
      }
    }

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(WINDOW_W, WINDOW_H),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff, transparent: true, opacity: 0.04,
        roughness: 0.22, metalness: 0, envMapIntensity: 0.5, depthWrite: false
      })
    );
    glass.position.set(0, WIN_Y, 1.22);
    this.reelGroup.add(glass);

    const sheen = new THREE.Mesh(
      new THREE.PlaneGeometry(WINDOW_W, WINDOW_H),
      new THREE.MeshBasicMaterial({
        map: sheenTexture(), transparent: true, opacity: 0.1,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    sheen.position.set(0, WIN_Y, 1.23);
    this.reelGroup.add(sheen);

    const shadeTex = canvasTexture(8, 256, (ctx, w, h) => {
      // Gentle vignette only — must NOT darken the symbol band, which
      // reads as the symbols being squashed/clipped vertically.
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(0,0,0,0.42)');
      g.addColorStop(0.08, 'rgba(0,0,0,0.10)');
      g.addColorStop(0.2, 'rgba(0,0,0,0.02)');
      g.addColorStop(0.5, 'rgba(0,0,0,0)');
      g.addColorStop(0.8, 'rgba(0,0,0,0.02)');
      g.addColorStop(0.92, 'rgba(0,0,0,0.10)');
      g.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const shade = new THREE.Mesh(
      new THREE.PlaneGeometry(WINDOW_W, WINDOW_H),
      new THREE.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false })
    );
    shade.position.set(0, WIN_Y, 1.21);
    this.reelGroup.add(shade);
  }

  buildLever() {
    const { brass, brassDark } = this.mats;
    const g = new THREE.Group();
    g.position.set(2.85, 2.25, 0.1);

    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.5), brassDark);
    bracket.position.set(0, 0, 0);
    const bracketPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.58), brass);
    bracketPlate.position.set(0, -0.3, 0);
    g.add(bracket, bracketPlate);

    const arm = new THREE.Group();
    arm.position.set(0, 0.18, 0);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.16, 18), brass);
    rod.position.set(0, 0.58, 0);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.1, 18), brass);
    collar.position.set(0, 1.1, 0);
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.175, 28, 22),
      new THREE.MeshPhysicalMaterial({
        color: 0xB43546, roughness: 0.22, metalness: 0.2,
        clearcoat: 1, clearcoatRoughness: 0.15,
        emissive: 0x48101c, emissiveIntensity: 0.85, envMapIntensity: 1.4
      })
    );
    knob.position.set(0, 1.25, 0);
    arm.add(rod, collar, knob);
    g.add(arm);

    this.scene.add(g);
    this.leverGroup = g;
    this.leverArm = arm;
    this.leverMeshes = [rod, knob, bracket];
    this.leverKnob = knob;
  }

  buildCoins() {
    const geo = new THREE.CylinderGeometry(0.085, 0.085, 0.022, 20);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xF2D272, metalness: 0.95, roughness: 0.2,
      emissive: 0x33230a, emissiveIntensity: 0.55, envMapIntensity: 1.5
    });
    this.coinGeo = geo;
    this.coinMat = mat;
    for (let i = 0; i < 70; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      m.userData = { v: new THREE.Vector3(), spin: new THREE.Vector3(), life: 0, maxLife: 1 };
      this.scene.add(m);
      this.coins.push(m);
    }
  }

  buildGlow() {
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(WINDOW_W, WINDOW_H),
      new THREE.MeshBasicMaterial({
        color: 0xE8A33D, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    glow.position.set(0, WIN_Y, 1.2);
    this.reelGroup.add(glow);
    this.glow = glow;
  }

  buildBulbs() {
    const bulbMat = () => new THREE.MeshStandardMaterial({
      color: 0x201206, emissive: 0xffcf7a, emissiveIntensity: 1.6, roughness: 0.4, metalness: 0
    });
    const bulbGeo = new THREE.SphereGeometry(0.045, 12, 10);
    const z = PLATE_Z + 0.2;
    const positions = [];
    // two rows above and below the marquee
    for (let i = 0; i < 11; i++) {
      const x = -2.1 + (i / 10) * 4.2;
      positions.push([x, 4.06, z], [x, 3.04, z]);
    }
    // sides of the marquee
    positions.push([-2.28, 3.3, z], [-2.28, 3.8, z], [2.28, 3.3, z], [2.28, 3.8, z]);
    // along the window bezel
    for (let i = 0; i < 7; i++) {
      const x = -1.6 + (i / 6) * 3.2;
      positions.push([x, WIN_Y + WINDOW_H / 2 + 0.17, PLATE_Z + 0.19]);
      positions.push([x, WIN_Y - WINDOW_H / 2 - 0.17, PLATE_Z + 0.19]);
    }

    positions.forEach(([x, y, zz], i) => {
      const b = new THREE.Mesh(bulbGeo, bulbMat());
      b.position.set(x, y, zz);
      b.userData.index = i;
      this.scene.add(b);
      this.bulbs.push(b);
    });
  }

  buildParticles() {
    // floating dust in the spotlight
    const N = 240;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 1] = Math.random() * 6.2 + 0.3;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 5.4 + 0.8;
      seed[i] = Math.random() * 100;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dustSeed = seed;
    this.dust = new THREE.Points(geo, new THREE.PointsMaterial({
      map: softDotTexture(), color: 0xffd9a0, size: 0.055, transparent: true, opacity: 0.35,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    }));
    this.scene.add(this.dust);

    // distant warm bokeh
    const M = 34;
    const bpos = new Float32Array(M * 3);
    const bcol = new Float32Array(M * 3);
    const palette = [0xffb45e, 0xff8a4a, 0xe8543a, 0xd4ac2b, 0xffe2a0];
    for (let i = 0; i < M; i++) {
      bpos[i * 3] = (Math.random() - 0.5) * 17;
      bpos[i * 3 + 1] = Math.random() * 6.5 + 0.6;
      bpos[i * 3 + 2] = -2.6 - Math.random() * 2.6;
      const c = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
      bcol[i * 3] = c.r; bcol[i * 3 + 1] = c.g; bcol[i * 3 + 2] = c.b;
    }
    const bgeo = new THREE.BufferGeometry();
    bgeo.setAttribute('position', new THREE.BufferAttribute(bpos, 3));
    bgeo.setAttribute('color', new THREE.BufferAttribute(bcol, 3));
    this.bokeh = new THREE.Points(bgeo, new THREE.PointsMaterial({
      map: softDotTexture(), vertexColors: true, size: 0.7, transparent: true, opacity: 0.08,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false
    }));
    this.scene.add(this.bokeh);
  }

  buildLightShaft() {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(2.0, 6.4, 40, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffd9a0, transparent: true, opacity: 0.014,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false
      })
    );
    cone.position.set(0, 4.35, 1.3);
    this.scene.add(cone);
    this.shaft = cone;
  }

  /* ---------------- public API ---------------- */

  landingOffset(index, symbol) {
    const order = this.reels[index].order;
    const idxs = order.map((s, i) => (s === symbol ? i : -1)).filter((i) => i >= 0);
    const k = idxs[Math.floor(Math.random() * idxs.length)];
    return (k + 0.5) / order.length - 0.5 * REPEAT_X;
  }

  setReelsAtRest(symbols) {
    symbols.forEach((sym, i) => {
      const r = this.reels[i];
      r.offset = this.landingOffset(i, sym);
      r.spin = null;
      r.prevOffset = r.offset;
      r.sharp.offset.x = r.offset;
      r.blur.offset.x = r.offset;
    });
  }

  spinReels(targets, durations) {
    const now = this.time;
    const jobs = targets.map((sym, i) => {
      const r = this.reels[i];
      const target = this.landingOffset(i, sym);
      const from = r.offset;
      const delta = ((target - from) % 1 + 1) % 1;
      const turns = Math.max(3, Math.round((durations[i] - 320) / 320));
      const dist = turns + delta;
      const t1 = Math.max(0.25, durations[i] / 1000 - SETTLE);
      r.spin = {
        from, dist, over: OVERSHOOT, t1, t2: SETTLE, start: now,
        anticipation: durations[i] >= ANTICIPATION_MS
      };
      return new Promise((resolve) => { r.resolve = resolve; });
    });
    return Promise.all(jobs);
  }

  pullLever() {
    this.leverAnim = { start: this.time, duration: 0.95 };
  }

  burstCoins(count = 26) {
    let spawned = 0;
    for (const coin of this.coins) {
      if (spawned >= count) break;
      if (coin.visible) continue;
      coin.visible = true;
      coin.position.set((Math.random() - 0.5) * 2.6, WIN_Y + (Math.random() - 0.5) * 0.5, 1.25);
      coin.userData.v.set(
        (Math.random() - 0.5) * 2.6,
        1.6 + Math.random() * 2.8,
        1.5 + Math.random() * 2.2
      );
      coin.userData.spin.set(Math.random() * 8, Math.random() * 8, Math.random() * 8);
      coin.userData.life = 0;
      coin.userData.maxLife = 1.1 + Math.random() * 0.7;
      coin.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      spawned++;
    }
  }

  pulseWin(strength = 1) {
    this.winPulse = Math.max(this.winPulse, strength);
  }

  pulseJackpot() {
    this.jackpotPulse = 1;
    this.winPulse = Math.max(this.winPulse, 1.6);
  }

  /* ---------------- internals ---------------- */

  bindPointer() {
    const el = this.renderer.domElement;
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      this.pointerNDC.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.updateCursor(e);
    });

    el.addEventListener('pointerdown', (e) => {
      this.updateCursor(e);
      if (this.hoverLever) this.onLeverPull();
    });
  }

  updateCursor(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.raycaster.setFromCamera(new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    ), this.camera);
    const hits = this.raycaster.intersectObjects(this.leverMeshes, false);
    this.hoverLever = hits.length > 0;
    this.renderer.domElement.style.cursor = this.hoverLever ? 'pointer' : 'grab';
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
    this.camera.aspect = w / h;

    const fov = THREE.MathUtils.degToRad(this.camera.fov);
    const halfW = 3.2;
    const halfH = 2.62;
    const distW = halfW / (Math.tan(fov / 2) * this.camera.aspect);
    const distH = halfH / Math.tan(fov / 2);
    const dist = Math.min(14.5, Math.max(6.9, distW, distH));
    this.camera.position.set(0.55, 2.6, dist);
    this.baseCamZ = dist;
    this.camTarget.set(0, this.camera.aspect < 0.95 ? 2.4 : 2.25, 0);
    this.camera.lookAt(this.camTarget);
    this.camera.updateProjectionMatrix();
  }

  updateReels(dt) {
    const now = this.time;
    this.reels.forEach((r, i) => {
      if (r.spin) {
        const s = r.spin;
        const elapsed = now - s.start;
        if (elapsed <= s.t1) {
          // accelerate → cruise → brake, landing OVERSHOOT past the stop
          const t = Math.min(1, Math.max(0, elapsed / s.t1));
          r.offset = s.from + (s.dist + s.over) * spinProfile(t);
        } else if (elapsed <= s.t1 + s.t2) {
          // damped spring settling back onto the payline
          const u = (elapsed - s.t1) / s.t2;
          const wobble = s.over * Math.exp(-4.5 * u) * Math.cos(u * Math.PI * 2.2) * (1 - u * u);
          r.offset = s.from + s.dist + wobble;
        } else {
          r.offset = ((s.from + s.dist) % 1 + 1) % 1;
          r.prevOffset = r.offset;
          r.spin = null;
          this.stopFlash[i] = 1;
          const resolve = r.resolve;
          r.resolve = null;
          this.onReelStop(i);
          if (resolve) resolve();
        }
      }

      const speed = Math.abs(r.offset - r.prevOffset) / Math.max(dt, 0.001);
      r.prevOffset = r.offset;
      const wantBlur = speed > 1.2;
      if (wantBlur !== r.blurred) {
        r.blurred = wantBlur;
        r.mat.map = wantBlur ? r.blur : r.sharp;
      }
      r.sharp.offset.x = r.offset;
      r.blur.offset.x = r.offset;

      // anticipation tension glow while the reel is being held back,
      // plus a warm golden flash the moment it snaps into place
      let glowOp = 0;
      if (r.spin && r.spin.anticipation) {
        glowOp = 0.11 + Math.sin(this.time * 9) * 0.05;
      }
      glowOp = Math.max(glowOp, this.stopFlash[i] * 0.3);
      r.glow.material.opacity = glowOp;
      this.stopFlash[i] = Math.max(0, this.stopFlash[i] - dt * 2.6);
    });
  }

  updateLever() {
    if (!this.leverAnim) return;
    const t = (this.time - this.leverAnim.start) / this.leverAnim.duration;
    if (t >= 1) {
      this.leverArm.rotation.x = 0;
      this.leverAnim = null;
      return;
    }
    let a;
    if (t < 0.28) a = easeOutCubic(t / 0.28) * 1.15;
    else a = 1.15 * (1 - easeInOut((t - 0.28) / 0.72));
    this.leverArm.rotation.x = a;
  }

  updateCoins(dt) {
    for (const c of this.coins) {
      if (!c.visible) continue;
      const u = c.userData;
      u.life += dt;
      if (u.life >= u.maxLife) {
        c.visible = false;
        continue;
      }
      u.v.y -= 7.5 * dt;
      c.position.addScaledVector(u.v, dt);
      c.rotation.x += u.spin.x * dt;
      c.rotation.y += u.spin.y * dt;
      c.rotation.z += u.spin.z * dt;
      if (c.position.y < 0.07) {
        c.position.y = 0.07;
        u.v.y = Math.abs(u.v.y) * 0.35;
        u.v.x *= 0.6;
        u.v.z *= 0.6;
      }
      const fade = 1 - Math.pow(u.life / u.maxLife, 3);
      c.scale.setScalar(Math.max(0.001, fade));
    }
  }

  updateBulbs() {
    const t = this.time;
    this.bulbs.forEach((b) => {
      const i = b.userData.index;
      const chase = Math.pow(Math.max(0, Math.sin(t * 3.4 - i * 0.42)), 6);
      const flicker = 0.82 + Math.sin(t * 11 + i * 2.1) * 0.1;
      b.material.emissiveIntensity = (0.55 + chase * 2.2) * flicker + this.jackpotPulse * 2.4;
    });
  }

  updateParticles(dt) {
    if (this.dust) {
      const pos = this.dust.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * (0.08 + (this.dustSeed[i] % 1) * 0.12);
        let x = pos.getX(i) + Math.sin(this.time * 0.5 + this.dustSeed[i]) * dt * 0.06;
        if (y > 6.6) y = 0.3;
        if (x > 5.6) x = -5.6;
        if (x < -5.6) x = 5.6;
        pos.setX(i, x);
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
    if (this.bokeh) {
      this.bokeh.material.opacity = 0.06 + Math.sin(this.time * 0.7) * 0.02;
      this.bokeh.rotation.z = Math.sin(this.time * 0.05) * 0.02;
    }
    if (this.shaft) {
      this.shaft.material.opacity = 0.012 + Math.sin(this.time * 1.3) * 0.004 + this.jackpotPulse * 0.05;
    }
  }

  updateLights(dt) {
    this.winPulse = Math.max(0, this.winPulse - dt * 1.8);
    this.jackpotPulse = Math.max(0, this.jackpotPulse - dt * 0.9);

    const pulse = this.winPulse;
    this.winLight.intensity = pulse * 55;
    this.glow.material.opacity = pulse * 0.3;
    this.marqueeLight.intensity = 3.4 + Math.sin(this.time * 2.1) * 0.6 + this.jackpotPulse * 14;

    // subtle breathing on the knob so it always reads as "pull me"
    this.leverKnob.material.emissiveIntensity = 0.7 + Math.sin(this.time * 2.4) * 0.25;

    // gentle idle sway + pointer parallax
    const px = this.pointerSmooth.x;
    const py = this.pointerSmooth.y;
    this.pointerSmooth.x += (this.pointerNDC.x - this.pointerSmooth.x) * 0.06;
    this.pointerSmooth.y += (this.pointerNDC.y - this.pointerSmooth.y) * 0.06;
    const swayX = Math.sin(this.time * 0.28) * 0.14;
    const targetX = px * 0.7 + swayX;
    const targetY = 2.6 + py * 0.34;
    this.camera.position.x += (targetX - this.camera.position.x) * 0.045;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.045;
    this.camera.lookAt(this.camTarget);
  }

  tick() {
    const dt = Math.min(0.05, this.clock.getDelta());
    this.time += dt;
    this.updateReels(dt);
    this.updateLever();
    this.updateCoins(dt);
    this.updateBulbs();
    this.updateParticles(dt);
    this.updateLights(dt);
    this.composer.render();
  }
}
