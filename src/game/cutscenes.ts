import { BIOMES, type BiomePalette } from './biomes';
import { drawCrimsonSkyBackdrop, drawSpringAutumnCicada } from './drawUtils';
import type { CutsceneId, HeroForm } from './types';

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutCubic(t: number) {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

interface HeroPalette {
  robeMain: string;
  robeShadow: string;
  robeTrim: string;
  cloakColor: string;
  sashColor: string;
  skin: string;
  skinShadow: string;
  hair: string;
  eyeGlow: string;
  trousers: string;
  boots: string;
}

export function getHeroPalette(form: HeroForm = 'demon_ch1'): HeroPalette {
  switch (form) {
    case 'youth_gu_yue':
      return {
        robeMain: '#1e3a5f',
        robeShadow: '#132640',
        robeTrim: '#93c5fd',
        cloakColor: '#162c47',
        sashColor: '#1e293b',
        skin: '#e7d5c6',
        skinShadow: '#c9b09c',
        hair: '#0b0c10',
        eyeGlow: '#0f172a',
        trousers: '#161b26',
        boots: '#0e1118',
      };
    case 'wanderer_south':
      return {
        robeMain: '#28363c',
        robeShadow: '#192327',
        robeTrim: '#78948e',
        cloakColor: '#2d241e',
        sashColor: '#7c2d12',
        skin: '#decbb9',
        skinShadow: '#bfa58f',
        hair: '#0a0a0d',
        eyeGlow: '#1f2937',
        trousers: '#1a1e22',
        boots: '#110d0b',
      };
    case 'wolf_king':
      return {
        robeMain: '#253244',
        robeShadow: '#161e2b',
        robeTrim: '#cbd5e1',
        cloakColor: '#475569',
        sashColor: '#b45309',
        skin: '#dfccb8',
        skinShadow: '#bfa48e',
        hair: '#0b0d12',
        eyeGlow: '#38bdf8',
        trousers: '#1c2430',
        boots: '#291c14',
      };
    case 'immortal_zombie':
      return {
        robeMain: '#262b33',
        robeShadow: '#14171c',
        robeTrim: '#6ee7b7',
        cloakColor: '#1a1e24',
        sashColor: '#065f46',
        skin: '#869099',
        skinShadow: '#5e666e',
        hair: '#090b0e',
        eyeGlow: '#34d399',
        trousers: '#171a20',
        boots: '#0d0f14',
      };
    case 'sovereign_venerable':
      return {
        robeMain: '#e2e8f0',
        robeShadow: '#cbd5e1',
        robeTrim: '#dc2626',
        cloakColor: '#181c24',
        sashColor: '#b91c1c',
        skin: '#ebdcd0',
        skinShadow: '#cbb3a0',
        hair: '#09090c',
        eyeGlow: '#0a0a0c',
        trousers: '#1e293b',
        boots: '#0f172a',
      };
    case 'demon_ch1':
    default:
      return {
        robeMain: '#192b28',
        robeShadow: '#0f1c1a',
        robeTrim: '#b91c1c',
        cloakColor: '#172220',
        sashColor: '#991b1b',
        skin: '#e0cfc1',
        skinShadow: '#bfa694',
        hair: '#080608',
        eyeGlow: '#f87171',
        trousers: '#15181c',
        boots: '#0b090c',
      };
  }
}

/**
 * Draws cel-shaded Fang Yuan for cutscenes & title backdrop with bold dark ink outlines
 * and era-accurate robes, hair, and facial profile (zero shadow-blob look).
 */
export function drawHeroSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  opts?: {
    facing?: 1 | -1;
    cicadaGlow?: number;
    cracks?: number;
    tiltBack?: number;
    rimColor?: string;
    windDir?: -1 | 1;
    form?: HeroForm;
  }
) {
  const facing = opts?.facing ?? 1;
  const cicadaGlow = opts?.cicadaGlow ?? 0;
  const cracks = opts?.cracks ?? 0;
  const tiltBack = opts?.tiltBack ?? 0;
  const form = opts?.form ?? 'demon_ch1';
  const pal = getHeroPalette(form);
  const rim = opts?.rimColor ?? pal.robeTrim;
  const wind = opts?.windDir ?? -1;
  const breathe = Math.sin(time * 2.8) * 1.4;
  const blink = ((time * 0.75 + 0.4) % 4.3) < 0.14;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  ctx.rotate(tiltBack * -0.2);

  // Outer flowing coat/robe tails
  const coatLen = form === 'youth_gu_yue' ? 42 : 76;
  for (let t = 0; t < 2; t++) {
    const ph = time * (4.8 + t * 1.1) + t * 1.2;
    const wv = Math.sin(ph) * (8 + t * 3);
    ctx.fillStyle = t === 0 ? pal.cloakColor : pal.robeShadow;
    ctx.strokeStyle = '#070305';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, -104 + breathe);
    ctx.quadraticCurveTo(wind * facing * coatLen * 0.52, -90 + t * 10 + wv, wind * facing * coatLen, -48 + t * 16 + wv);
    ctx.lineTo(wind * facing * (coatLen - 16), -26 + t * 14 + wv * 0.7);
    ctx.quadraticCurveTo(wind * facing * coatLen * 0.35, -52 + t * 8, -8, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Long black hair strands trailing behind head (shorter neat hair for Ch 2–100 youth)
  const strandCount = form === 'youth_gu_yue' ? 3 : 5;
  const hairBaseLen = form === 'youth_gu_yue' ? 24 : 58;
  for (let i = 0; i < strandCount; i++) {
    const ph = time * (5.8 + i * 0.7) + i * 0.85;
    const hLen = hairBaseLen + i * 9;
    const wv = Math.sin(ph) * (6 + i * 2);
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = '#040203';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5, -138 + i * 3 + breathe);
    ctx.quadraticCurveTo(wind * facing * hLen * 0.5, -142 + i * 4 + wv, wind * facing * hLen, -124 + i * 9 + wv);
    ctx.lineTo(wind * facing * (hLen - 10), -118 + i * 9 + wv * 0.8);
    ctx.quadraticCurveTo(wind * facing * hLen * 0.4, -131 + i * 4 + wv * 0.5, -2, -129 + i * 3 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Extra spectral arms for Immortal Zombie form
  if (form === 'immortal_zombie') {
    ctx.save();
    ctx.strokeStyle = '#070305';
    ctx.fillStyle = pal.skinShadow;
    ctx.lineWidth = 2;
    for (let a = 0; a < 3; a++) {
      const ay = -106 + a * 16 + breathe;
      const wave = Math.sin(time * 3.4 + a) * 5;
      ctx.beginPath();
      ctx.moveTo(-16, ay);
      ctx.lineTo(-42 - a * 5, ay - 14 + wave);
      ctx.lineTo(-38 - a * 4, ay - 5 + wave);
      ctx.lineTo(-14, ay + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Planted martial legs & boots
  ctx.fillStyle = pal.trousers;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-15, -56);
  ctx.lineTo(-24, -10);
  ctx.lineTo(-9, -10);
  ctx.lineTo(-2, -52);
  ctx.lineTo(8, -52);
  ctx.lineTo(15, -10);
  ctx.lineTo(29, -10);
  ctx.lineTo(18, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = pal.boots;
  ctx.beginPath();
  ctx.roundRect(-26, -12, 19, 12, 3);
  ctx.roundRect(13, -12, 20, 12, 3);
  ctx.fill();
  ctx.stroke();

  // Flowing lower robe panels
  const skirtSway = Math.sin(time * 4.2) * 5;
  ctx.fillStyle = pal.robeShadow;
  ctx.beginPath();
  ctx.moveTo(-18, -64 + breathe * 0.4);
  ctx.lineTo(-25 + skirtSway * 0.5, -14);
  ctx.lineTo(-4, -22);
  ctx.lineTo(12, -16);
  ctx.lineTo(22 + skirtSway * 0.4, -18);
  ctx.lineTo(17, -64 + breathe * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Torso: jiaoling youren cross-collar Hanfu
  ctx.fillStyle = pal.robeMain;
  ctx.beginPath();
  ctx.moveTo(-21, -114 + breathe);
  ctx.lineTo(-10, -124 + breathe);
  ctx.lineTo(11, -124 + breathe);
  ctx.lineTo(22, -112 + breathe);
  ctx.lineTo(17, -62 + breathe * 0.4);
  ctx.lineTo(-18, -62 + breathe * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cross-collar inner lapel & trim
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-9, -122 + breathe);
  ctx.lineTo(7, -86 + breathe * 0.6);
  ctx.moveTo(9, -122 + breathe);
  ctx.lineTo(-2, -98 + breathe * 0.8);
  ctx.stroke();

  // Wolf-fur collar for Wolf King form
  if (form === 'wolf_king') {
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#070305';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -116 + breathe, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Waist sash & jade pouch
  ctx.fillStyle = pal.sashColor;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.2;
  ctx.fillRect(-17, -69 + breathe * 0.4, 34, 9);
  ctx.strokeRect(-17, -69 + breathe * 0.4, 34, 9);

  // Tattered red ribbon tail for Ch 1 / Sovereign
  if (form === 'demon_ch1' || form === 'sovereign_venerable') {
    const sashWave = Math.sin(time * 7) * 9;
    ctx.fillStyle = pal.sashColor;
    ctx.beginPath();
    ctx.moveTo(-12, -62);
    ctx.quadraticCurveTo(wind * facing * 28, -48 + sashWave, wind * facing * 52, -26 + sashWave);
    ctx.lineTo(wind * facing * 46, -20 + sashWave);
    ctx.quadraticCurveTo(wind * facing * 22, -40 + sashWave * 0.6, -7, -59);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Front arm resting ready
  ctx.fillStyle = pal.robeMain;
  ctx.beginPath();
  ctx.moveTo(14, -108 + breathe);
  ctx.lineTo(25, -80 + breathe);
  ctx.lineTo(18, -76 + breathe);
  ctx.lineTo(10, -100 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pal.skin;
  ctx.beginPath();
  ctx.arc(22, -76 + breathe, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cel-shaded head & sharp jawline
  const headY = -138 + breathe;
  ctx.fillStyle = pal.skin;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-11, headY - 11);
  ctx.lineTo(11, headY - 11);
  ctx.lineTo(13, headY + 2);
  ctx.lineTo(3, headY + 14);
  ctx.lineTo(-10, headY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hair crown + swept bangs
  ctx.fillStyle = pal.hair;
  ctx.beginPath();
  ctx.moveTo(-13, headY + 2);
  ctx.lineTo(-13, headY - 15);
  ctx.lineTo(4, headY - 19);
  ctx.lineTo(14, headY - 9);
  ctx.lineTo(8, headY - 6);
  ctx.lineTo(2, headY - 1);
  ctx.lineTo(-6, headY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Topknot for adult/Sovereign forms
  if (form !== 'youth_gu_yue') {
    ctx.beginPath();
    ctx.arc(-2, headY - 21, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Calm dark abyssal eye with realistic blink
  ctx.fillStyle = '#070305';
  if (blink) {
    ctx.fillRect(2, headY - 1, 7, 1.5);
  } else {
    ctx.fillRect(2, headY - 2.5, 7.5, 3);
    ctx.fillStyle = cicadaGlow > 0.35 ? '#6ee7b7' : pal.eyeGlow;
    ctx.fillRect(5.5, headY - 2, 2.5, 2);
  }

  // Spring Autumn Cicada chest glow
  if (cicadaGlow > 0.01) {
    const pulse = 0.85 + Math.sin(time * 12) * 0.15;
    const g = ctx.createRadialGradient(2, -92, 2, 2, -92, 62 * cicadaGlow * pulse);
    g.addColorStop(0, 'rgba(255, 255, 240, 0.96)');
    g.addColorStop(0.28, `rgba(52, 211, 153, ${0.86 * cicadaGlow})`);
    g.addColorStop(0.6, `rgba(245, 178, 52, ${0.42 * cicadaGlow})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(2, -92, 62 * cicadaGlow * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luminous spider-web cracks across chest when self-detonating
  if (cracks > 0.02) {
    ctx.save();
    ctx.strokeStyle = cracks > 0.55 ? '#ffffff' : '#6ee7b7';
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25;
      const r1 = 10 + cracks * 22;
      const r2 = 18 + cracks * 52;
      ctx.beginPath();
      ctx.moveTo(2, -92);
      ctx.lineTo(2 + Math.cos(a) * r1, -92 + Math.sin(a) * r1);
      ctx.lineTo(2 + Math.cos(a + 0.18) * r2, -92 + Math.sin(a + 0.18) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawElderSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  kneeling = false
) {
  ctx.save();
  ctx.translate(x, y + (kneeling ? 36 * scale : 0));
  ctx.scale(scale, scale);

  // Glowing golden halo wheel behind righteous elder/foe
  ctx.save();
  ctx.translate(0, -110);
  ctx.rotate(time * (kneeling ? 0.15 : 0.65));
  ctx.strokeStyle = kneeling ? 'rgba(242, 193, 90, 0.25)' : 'rgba(245, 200, 92, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 68, Math.sin(a) * 68);
    ctx.lineTo(Math.cos(a) * 102, Math.sin(a) * 102);
    ctx.stroke();
  }
  ctx.restore();

  // Flowing cloak
  const sway = Math.sin(time * 4.5) * 12;
  ctx.fillStyle = '#4c2b12';
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-28, -126);
  ctx.quadraticCurveTo(58, -95 + sway, 92, -28 + sway * 1.1);
  ctx.lineTo(36, 0);
  ctx.lineTo(-22, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armored ivory-and-gold robes
  ctx.fillStyle = '#ede3cf';
  ctx.beginPath();
  ctx.moveTo(-34, -122);
  ctx.lineTo(0, -138);
  ctx.lineTo(36, -120);
  ctx.lineTo(28, kneeling ? -26 : 0);
  ctx.lineTo(-30, kneeling ? -26 : 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d97706';
  ctx.fillRect(-30, -68, 60, 12);
  ctx.strokeRect(-30, -68, 60, 12);

  // Head & silver beard
  ctx.fillStyle = '#dfcbb8';
  ctx.beginPath();
  ctx.arc(0, -152, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-12, -142);
  ctx.quadraticCurveTo(0, -98, 12, -142);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e5b344';
  ctx.beginPath();
  ctx.moveTo(-12, -164);
  ctx.lineTo(-16, -184);
  ctx.lineTo(-4, -174);
  ctx.lineTo(0, -188);
  ctx.lineTo(5, -174);
  ctx.lineTo(15, -184);
  ctx.lineTo(12, -164);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dragon-Halberd
  ctx.strokeStyle = '#f5d061';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-46, kneeling ? -24 : 2);
  ctx.lineTo(-46, -218);
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-46, -242);
  ctx.lineTo(-34, -206);
  ctx.lineTo(-46, -196);
  ctx.lineTo(-76, -184);
  ctx.quadraticCurveTo(-60, -212, -46, -242);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawRivalCultivator(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  rimColor: string
) {
  const breathe = Math.sin(time * 3.1) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(-scale, scale);

  // Legs
  ctx.fillStyle = '#18222e';
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, -56);
  ctx.lineTo(-20, 0);
  ctx.lineTo(-6, 0);
  ctx.lineTo(0, -52);
  ctx.lineTo(12, 0);
  ctx.lineTo(25, 0);
  ctx.lineTo(18, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sect tunic
  ctx.fillStyle = '#18373e';
  ctx.beginPath();
  ctx.moveTo(-21, -112 + breathe);
  ctx.lineTo(21, -110 + breathe);
  ctx.lineTo(24, -44 + breathe * 0.5);
  ctx.lineTo(-22, -44 + breathe * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, -110 + breathe);
  ctx.lineTo(8, -78 + breathe);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#e8d6c5';
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(1, -130 + breathe, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0d131a';
  ctx.beginPath();
  ctx.arc(0, -136 + breathe, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-5, -153 + breathe, 10, 9);

  // Ready blade
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, -84 + breathe);
  ctx.lineTo(54, -108 + breathe);
  ctx.stroke();
  ctx.restore();
}

function drawGoldenChain(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number,
  alpha = 1
) {
  const p = clamp(progress, 0, 1);
  if (p <= 0) return;
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#fbbf24';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 14;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  const dx = ex - x1;
  const dy = ey - y1;
  const dist = Math.hypot(dx, dy);
  const steps = Math.floor(dist / 22);
  const ang = Math.atan2(dy, dx);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#fff7d6';
  for (let i = 1; i <= steps; i++) {
    const t = i / Math.max(1, steps);
    const lx = x1 + dx * t;
    const ly = y1 + dy * t;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, i % 2 === 0 ? 4.5 : 2.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawRain(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, color: string, count: number, slant = -140, speed = 820) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const seed = i * 53.7;
    const rx = ((seed * 31 + time * slant) % (w + 260) + (w + 260)) % (w + 260) - 130;
    const ry = ((seed * 19 + time * speed) % (h + 100) + (h + 100)) % (h + 100) - 50;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + slant * 0.032, ry + speed * 0.032);
  }
  ctx.stroke();
  ctx.restore();
}

export function renderCutscene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  id: CutsceneId,
  lineIndex: number,
  lineTime: number,
  sceneTime: number,
  promptCharge: number,
  palette: BiomePalette = BIOMES.crimson_dusk,
  heroForm: HeroForm = 'demon_ch1'
) {
  const focusY = h * 0.44;
  const lightning =
    id === 'intro_standoff' || id === 'boss_summit' || id === 'climax_cicada'
      ? Math.max(0, Math.pow(Math.sin(sceneTime * 1.9 + 1.1), 24))
      : 0;

  if (id === 'intro_standoff') {
    const zoom = 1 + easeOutCubic(lineTime * 0.35) * 0.06 + lineIndex * 0.025;
    ctx.save();
    ctx.translate(w * 0.5, focusY);
    ctx.scale(zoom, zoom);
    ctx.translate(-w * 0.5, -focusY);

    drawCrimsonSkyBackdrop(ctx, w, h, sceneTime * 22 + lineIndex * 80, sceneTime, lightning, -40, 1.2);

    const spireCoords = [
      { x: w * 0.14, y: h * 0.54, s: 0.72 },
      { x: w * 0.27, y: h * 0.47, s: 0.55 },
      { x: w * 0.76, y: h * 0.46, s: 0.58 },
      { x: w * 0.88, y: h * 0.53, s: 0.78 },
    ];
    for (const sp of spireCoords) {
      ctx.fillStyle = '#0c0306';
      ctx.beginPath();
      ctx.moveTo(sp.x - 56 * sp.s, h);
      ctx.lineTo(sp.x - 16 * sp.s, sp.y);
      ctx.lineTo(sp.x + 18 * sp.s, sp.y + 8);
      ctx.lineTo(sp.x + 62 * sp.s, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(sp.x - 4 * sp.s, sp.y - 28 * sp.s, 9 * sp.s, 28 * sp.s);
      const bv = Math.sin(sceneTime * 6 + sp.x) * 6;
      ctx.fillStyle = 'rgba(225, 168, 62, 0.72)';
      ctx.beginPath();
      ctx.moveTo(sp.x + 8 * sp.s, sp.y - 44 * sp.s);
      ctx.lineTo(sp.x - 24 * sp.s, sp.y - 36 * sp.s + bv);
      ctx.lineTo(sp.x + 8 * sp.s, sp.y - 24 * sp.s);
      ctx.closePath();
      ctx.fill();
    }

    const cliffY = h * 0.62;
    ctx.fillStyle = '#090305';
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - 240, h);
    ctx.lineTo(w * 0.5 - 120, cliffY + 12);
    ctx.lineTo(w * 0.5 - 55, cliffY);
    ctx.lineTo(w * 0.5 + 88, cliffY - 6);
    ctx.lineTo(w * 0.5 + 150, cliffY + 24);
    ctx.lineTo(w * 0.5 + 260, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d9382e';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const glow = lineIndex >= 2 ? 0.55 + Math.sin(sceneTime * 5) * 0.2 : 0.14;
    drawHeroSilhouette(ctx, w * 0.5, cliffY - 2, 1.38, sceneTime, {
      facing: 1,
      cicadaGlow: glow,
      rimColor: '#ff5d47',
      form: 'demon_ch1',
    });

    if (lineIndex === 2) {
      const a = Math.sin(clamp(lineTime / 0.8, 0, 1) * Math.PI * 0.5) * 0.68;
      ctx.save();
      ctx.globalAlpha = a;
      drawSpringAutumnCicada(ctx, w * 0.5, cliffY - 140, 1.15, sceneTime * 11, 0.9);
      ctx.restore();
    }

    drawRain(ctx, w, h, sceneTime, 'rgba(255, 212, 198, 0.24)', 95, -240, 880);
    ctx.restore();
  } else if (id === 'mid_vanguard') {
    drawCrimsonSkyBackdrop(ctx, w, h, 2200 + sceneTime * 12, sceneTime, 0, 20, 1.0);

    const floorY = h * 0.63;
    ctx.fillStyle = '#0e0609';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = '#54c4be';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();

    drawHeroSilhouette(ctx, w * 0.29, floorY, 1.25, sceneTime, { facing: 1, form: heroForm });
    const dropY = lineIndex === 0 ? (1 - easeOutCubic(lineTime * 1.8)) * -220 : Math.sin(sceneTime * 4) * 3;
    drawRivalCultivator(ctx, w * 0.71, floorY + dropY, 1.25, sceneTime, '#5eead4');
  } else if (id === 'boss_summit') {
    drawCrimsonSkyBackdrop(ctx, w, h, 5600, sceneTime, lightning, -120, 1.38);

    const floorY = h * 0.64;
    ctx.fillStyle = '#0b0406';
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w * 0.84, floorY - 4);
    ctx.lineTo(w * 0.92, floorY + 26);
    ctx.lineTo(w * 0.96, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    if (lineIndex >= 2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 145, 0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.53, 0);
      ctx.lineTo(w * 0.47, floorY);
      ctx.stroke();
      ctx.restore();
    }

    drawHeroSilhouette(ctx, w * 0.32, floorY, 1.32, sceneTime, {
      facing: 1,
      cicadaGlow: 0.28 + lineIndex * 0.08,
      form: 'demon_ch1',
    });
    drawElderSilhouette(ctx, w * 0.68, floorY, 1.36, sceneTime, false);
    drawRain(ctx, w, h, sceneTime, 'rgba(255, 220, 180, 0.22)', 80, -200, 840);
  } else if (id === 'climax_cicada') {
    const isDetonated = lineIndex >= 3;
    const isVortex = lineIndex >= 4;

    if (!isDetonated) {
      const shake = lineIndex === 2 ? 3 + promptCharge * 11 : lineIndex === 1 ? 1.8 : 0.8;
      const sx = Math.sin(sceneTime * 54) * shake;
      const sy = Math.cos(sceneTime * 47) * shake;
      ctx.save();
      ctx.translate(sx, sy);

      drawCrimsonSkyBackdrop(ctx, w, h, 5900, sceneTime, lightning + promptCharge * 0.65, -80, 1.45);

      const floorY = h * 0.64;
      ctx.fillStyle = '#090305';
      ctx.fillRect(0, floorY, w, h - floorY);

      if (lineIndex === 0) {
        drawElderSilhouette(ctx, w * 0.2, floorY, 1.05, sceneTime, true);
      }

      const scale = lineIndex === 0 ? 1.35 : 1.72 + promptCharge * 0.22;
      const heroY = lineIndex === 0 ? floorY : h * 0.68;
      const glow = lineIndex === 0 ? 0.35 : lineIndex === 1 ? 0.72 : 0.9 + promptCharge * 1.4;
      const cracks = lineIndex === 0 ? 0 : lineIndex === 1 ? 0.35 : 0.45 + promptCharge * 0.9;
      drawHeroSilhouette(ctx, w * 0.5, heroY, scale, sceneTime, {
        facing: 1,
        cicadaGlow: glow,
        cracks,
        tiltBack: lineIndex >= 1 ? 0.65 + promptCharge * 0.5 : 0,
        rimColor: lineIndex >= 1 ? '#6ee7b7' : '#ff5b45',
        form: 'demon_ch1',
      });

      const chainP = lineIndex === 0 ? easeOutCubic(lineTime * 1.3) : 1;
      const chainAlpha = 1 - promptCharge * 0.5;
      drawGoldenChain(ctx, 0, h * 0.12, w * 0.46, heroY - 95 * scale * 0.85, chainP, chainAlpha);
      drawGoldenChain(ctx, w, h * 0.14, w * 0.54, heroY - 95 * scale * 0.85, chainP, chainAlpha);
      drawGoldenChain(ctx, w * 0.06, h * 0.48, w * 0.45, heroY - 68 * scale * 0.85, chainP * 0.95, chainAlpha);
      drawGoldenChain(ctx, w * 0.94, h * 0.46, w * 0.55, heroY - 68 * scale * 0.85, chainP * 0.95, chainAlpha);

      if (lineIndex === 2 && promptCharge > 0.02) {
        const cx = w * 0.5;
        const cy = heroY - 88 * scale;
        ctx.save();
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2 + sceneTime * 2.2;
          const dist = ((1 - ((sceneTime * 1.9 + i * 0.17) % 1)) * 420) * (0.4 + promptCharge * 0.6);
          ctx.strokeStyle = i % 2 === 0 ? '#6ee7b7' : '#fde68a';
          ctx.lineWidth = 2.5 + promptCharge * 3;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist);
          ctx.lineTo(cx + Math.cos(a) * (dist + 68), cy + Math.sin(a) * (dist + 68));
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();

      if (promptCharge > 0.55) {
        const fa = (promptCharge - 0.55) / 0.45;
        ctx.fillStyle = `rgba(225, 255, 238, ${fa * 0.82})`;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      const bg = ctx.createRadialGradient(w * 0.5, focusY, 30, w * 0.5, focusY, Math.max(w, h) * 0.78);
      if (isVortex) {
        bg.addColorStop(0, '#ecfdf5');
        bg.addColorStop(0.22, '#10b981');
        bg.addColorStop(0.55, '#0f3d3e');
        bg.addColorStop(1, '#061214');
      } else {
        bg.addColorStop(0, '#fef9c3');
        bg.addColorStop(0.25, '#059669');
        bg.addColorStop(0.58, '#2b0912');
        bg.addColorStop(1, '#0a0306');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.5, focusY);
      for (let r = 0; r < 7; r++) {
        ctx.save();
        ctx.rotate(sceneTime * (r % 2 === 0 ? -0.9 : 1.15) * (isVortex ? 2.1 : 1) + r);
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(110, 231, 183, 0.52)' : 'rgba(253, 224, 71, 0.45)';
        ctx.lineWidth = 2.5 + (r % 3);
        ctx.setLineDash([42 + r * 14, 24 + r * 8]);
        ctx.beginPath();
        ctx.arc(0, 0, 95 + r * 58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      const cicadaScale = isVortex
        ? Math.max(0.45, 1.85 - lineTime * 0.25)
        : 0.6 + easeOutCubic(lineTime * 1.1) * 1.25;
      const hoverY = focusY + Math.sin(sceneTime * 4.2) * 12;
      drawSpringAutumnCicada(ctx, w * 0.5, hoverY, cicadaScale, sceneTime * 15, 1.35, Math.sin(sceneTime * 2.1) * 0.06);

      if (lineIndex === 3 && lineTime < 0.75) {
        ctx.fillStyle = `rgba(240, 255, 245, ${(1 - lineTime / 0.75) * 0.92})`;
        ctx.fillRect(0, 0, w, h);
      }
    }
  } else if (id === 'epilogue_awakening') {
    // 15-year-old Fang Yuan waking beside Qing Mao Mountain timber window
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#09111c');
    bg.addColorStop(0.55, '#0f1f2d');
    bg.addColorStop(1, '#121820');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const winW = Math.min(460, w * 0.42);
    const winH = Math.min(310, h * 0.44);
    const winX = w * 0.52;
    const winY = h * 0.14;

    const nightSky = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    nightSky.addColorStop(0, '#13283d');
    nightSky.addColorStop(0.6, '#1f4558');
    nightSky.addColorStop(1, '#2b6166');
    ctx.fillStyle = nightSky;
    ctx.fillRect(winX, winY, winW, winH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(winX, winY, winW, winH);
    ctx.clip();

    const moonG = ctx.createRadialGradient(winX + winW * 0.72, winY + winH * 0.28, 6, winX + winW * 0.72, winY + winH * 0.28, 120);
    moonG.addColorStop(0, 'rgba(220, 246, 255, 0.85)');
    moonG.addColorStop(0.3, 'rgba(130, 200, 218, 0.28)');
    moonG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moonG;
    ctx.fillRect(winX, winY, winW, winH);

    ctx.strokeStyle = 'rgba(8, 22, 28, 0.78)';
    for (let b = 0; b < 5; b++) {
      const bx = winX + 45 + b * (winW * 0.21);
      const sway = Math.sin(sceneTime * 1.4 + b) * 10;
      ctx.lineWidth = 6 - (b % 2) * 2;
      ctx.beginPath();
      ctx.moveTo(bx, winY + winH + 10);
      ctx.quadraticCurveTo(bx + sway * 0.5, winY + winH * 0.5, bx + sway, winY - 10);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(winX - 40, winY - 40);
    drawRain(ctx, winW + 120, winH + 120, sceneTime, 'rgba(204, 240, 255, 0.42)', 85, -60, 560);
    ctx.restore();
    ctx.restore();

    ctx.strokeStyle = '#1c1310';
    ctx.lineWidth = 10;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.lineWidth = 4;
    for (let c = 1; c < 4; c++) {
      ctx.beginPath();
      ctx.moveTo(winX + (winW / 4) * c, winY);
      ctx.lineTo(winX + (winW / 4) * c, winY + winH);
      ctx.stroke();
    }
    for (let r = 1; r < 3; r++) {
      ctx.beginPath();
      ctx.moveTo(winX, winY + (winH / 3) * r);
      ctx.lineTo(winX + winW, winY + (winH / 3) * r);
      ctx.stroke();
    }

    const deskY = h * 0.62;
    ctx.fillStyle = '#1b120e';
    ctx.fillRect(0, deskY, w, h - deskY);

    const lampX = w * 0.24;
    const lampY = deskY - 22;
    const flicker = 0.9 + Math.sin(sceneTime * 9.5) * 0.08 + Math.cos(sceneTime * 17) * 0.04;
    const lampGlow = ctx.createRadialGradient(lampX, lampY - 24, 4, lampX, lampY - 24, 240 * flicker);
    lampGlow.addColorStop(0, 'rgba(255, 224, 145, 0.72)');
    lampGlow.addColorStop(0.32, 'rgba(245, 158, 66, 0.26)');
    lampGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#332219';
    ctx.beginPath();
    ctx.ellipse(lampX, lampY + 14, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(lampX - 10, lampY - 4, 20, 18);
    ctx.fillStyle = '#ffedd5';
    ctx.beginPath();
    ctx.moveTo(lampX, lampY - 38 * flicker);
    ctx.quadraticCurveTo(lampX + 11, lampY - 14, lampX, lampY - 4);
    ctx.quadraticCurveTo(lampX - 11, lampY - 14, lampX, lampY - 38 * flicker);
    ctx.fill();

    // 15-year-old Fang Yuan standing beside the bed in blue-slate youth robes
    drawHeroSilhouette(ctx, w * 0.42, deskY + 4, 1.15, sceneTime, {
      facing: -1,
      cicadaGlow: lineIndex >= 3 ? 0.42 : 0.08,
      rimColor: '#93c5fd',
      form: 'youth_gu_yue',
      windDir: 1,
    });

    if (lineIndex === 0 && lineTime < 1.8) {
      const open = easeOutCubic(lineTime / 1.8);
      const lidH = (1 - open) * h * 0.52;
      ctx.fillStyle = '#040609';
      ctx.fillRect(0, 0, w, lidH);
      ctx.fillRect(0, h - lidH, w, lidH);
    }
  } else if (
    id === 'chapter_intro' ||
    id === 'chapter_mid' ||
    id === 'chapter_boss' ||
    id === 'chapter_outro'
  ) {
    const zoom = 1 + easeOutCubic(lineTime * 0.35) * 0.045 + lineIndex * 0.02;
    ctx.save();
    ctx.translate(w * 0.5, focusY);
    ctx.scale(zoom, zoom);
    ctx.translate(-w * 0.5, -focusY);

    drawCrimsonSkyBackdrop(
      ctx,
      w,
      h,
      sceneTime * 20 + lineIndex * 70,
      sceneTime,
      Math.max(0, Math.pow(Math.sin(sceneTime * (palette.lightningFreq + 0.5) + 0.8), 26)),
      id === 'chapter_boss' ? -70 : 30,
      id === 'chapter_outro' ? 1.3 : 1.12,
      palette
    );

    ctx.save();
    ctx.translate(w * 0.5, h * 0.36);
    ctx.rotate(sceneTime * (id === 'chapter_boss' ? 0.35 : 0.14));
    ctx.strokeStyle = palette.groundHighlight;
    ctx.globalAlpha = id === 'chapter_outro' ? 0.35 : 0.18;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([28, 16]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const floorY = h * 0.64;
    ctx.fillStyle = palette.mtnNearFill;
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = palette.groundHighlight;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();

    if (id === 'chapter_intro') {
      drawHeroSilhouette(ctx, w * 0.5, floorY, 1.38, sceneTime, {
        facing: 1,
        cicadaGlow: 0.28 + Math.sin(sceneTime * 4) * 0.08,
        rimColor: palette.heroRim,
        form: heroForm,
      });
    } else if (id === 'chapter_mid') {
      drawHeroSilhouette(ctx, w * 0.3, floorY, 1.24, sceneTime, {
        facing: 1,
        rimColor: palette.heroRim,
        form: heroForm,
      });
      drawRivalCultivator(ctx, w * 0.7, floorY, 1.24, sceneTime, palette.groundHighlight);
    } else if (id === 'chapter_boss') {
      drawHeroSilhouette(ctx, w * 0.32, floorY, 1.32, sceneTime, {
        facing: 1,
        cicadaGlow: 0.35,
        rimColor: palette.heroRim,
        form: heroForm,
      });
      drawElderSilhouette(ctx, w * 0.68, floorY, 1.34, sceneTime, false);
    } else {
      drawHeroSilhouette(ctx, w * 0.5, floorY, 1.3, sceneTime, {
        facing: 1,
        cicadaGlow: 0.55,
        rimColor: '#6ee7b7',
        form: heroForm,
      });
      ctx.save();
      ctx.globalAlpha = 0.58 + Math.sin(sceneTime * 3) * 0.14;
      drawSpringAutumnCicada(ctx, w * 0.5, h * 0.3, 0.92, sceneTime * 10, 1.15);
      ctx.restore();
    }
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(6, 3, 5, 0.92)';
  ctx.fillRect(0, 0, w, 46);
  const topEdge = ctx.createLinearGradient(0, 46, 0, 74);
  topEdge.addColorStop(0, 'rgba(6, 3, 5, 0.7)');
  topEdge.addColorStop(1, 'rgba(6, 3, 5, 0)');
  ctx.fillStyle = topEdge;
  ctx.fillRect(0, 46, w, 28);

  const botEdge = ctx.createLinearGradient(0, h - 220, 0, h);
  botEdge.addColorStop(0, 'rgba(6, 3, 5, 0)');
  botEdge.addColorStop(1, 'rgba(6, 3, 5, 0.94)');
  ctx.fillStyle = botEdge;
  ctx.fillRect(0, h - 220, w, 220);
}
