/**
 * Shared high-craft 2D Canvas drawing helpers used across the live title screen,
 * side-scrolling action world, animated cutscenes, and River of Time finale.
 */

import { BIOMES, type BiomePalette } from './biomes';

export function drawCrimsonSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cameraX: number,
  time: number,
  lightningAlpha = 0,
  moonOffsetX = 0,
  moonScale = 1,
  palette: BiomePalette = BIOMES.crimson_dusk
) {
  // Dramatic atmospheric multi-stop vertical sky gradient driven by chapter biome
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.28, palette.skyMid1);
  sky.addColorStop(0.58, palette.skyMid2);
  sky.addColorStop(0.82, palette.skyLow);
  sky.addColorStop(1, palette.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Subtle radial glow behind the colossal moon
  const moonX = w * 0.68 - cameraX * 0.025 + moonOffsetX;
  const moonY = h * 0.29;
  const moonR = Math.min(w, h) * 0.19 * moonScale;

  const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 2.9);
  halo.addColorStop(0, palette.moonHalo);
  halo.addColorStop(0.5, palette.mistMid);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Sweeping upper ink clouds behind moon
  ctx.save();
  ctx.fillStyle = palette.cloudFill;
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 390 - time * (10 + i * 2) - cameraX * 0.04) % (w + 520)) + (w + 520);
    const wrappedX = (cx % (w + 520)) - 260;
    const cy = 65 + (i % 3) * 62;
    ctx.globalAlpha = 0.72;
    drawStylizedCloud(ctx, wrappedX, cy, 240 + (i % 2) * 110, 26 + (i % 3) * 8);
  }
  ctx.restore();

  // Giant stylized moon
  ctx.save();
  const moonGrad = ctx.createRadialGradient(
    moonX - moonR * 0.2,
    moonY - moonR * 0.2,
    moonR * 0.1,
    moonX,
    moonY,
    moonR
  );
  moonGrad.addColorStop(0, palette.moonCore);
  moonGrad.addColorStop(0.55, palette.moonMid);
  moonGrad.addColorStop(0.88, palette.moonRim);
  moonGrad.addColorStop(1, palette.skyLow);
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle graphic moon craters / ink mottling
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.09)';
  ctx.beginPath();
  ctx.arc(moonX + moonR * 0.28, moonY - moonR * 0.14, moonR * 0.34, 0, Math.PI * 2);
  ctx.arc(moonX - moonR * 0.32, moonY + moonR * 0.25, moonR * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bold ink cloud ribbon slicing across the moon
  ctx.save();
  ctx.fillStyle = palette.cloudFill;
  const sliceX = ((time * -14 - cameraX * 0.05) % (w + 600) + (w + 600)) % (w + 600) - 300;
  drawStylizedCloud(ctx, sliceX, moonY + moonR * 0.26, 360, 22);
  drawStylizedCloud(ctx, moonX - moonR * 0.8 + Math.sin(time * 0.22) * 28, moonY - moonR * 0.32, 220, 14);
  ctx.restore();

  // Far parallax mountain range (layer 1)
  drawMountainLayer(ctx, w, h, cameraX * 0.08, h * 0.62, 185, 290, palette.mtnFarFill, palette.mtnFarRim, 11, false, time);

  // Mid-far mist veil
  const mist1 = ctx.createLinearGradient(0, h * 0.56, 0, h * 0.82);
  mist1.addColorStop(0, 'rgba(0, 0, 0, 0)');
  mist1.addColorStop(1, palette.mistMid);
  ctx.fillStyle = mist1;
  ctx.fillRect(0, h * 0.56, w, h * 0.26);

  // Mid mountain spires with distant silhouetted pagodas & banners (layer 2)
  drawMountainLayer(ctx, w, h, cameraX * 0.16, h * 0.7, 175, 240, palette.mtnMidFill, palette.mtnMidRim, 27, true, time);

  // Near jagged dark cliffs (layer 3)
  drawMountainLayer(ctx, w, h, cameraX * 0.28, h * 0.8, 125, 210, palette.mtnNearFill, palette.mtnNearRim, 43, false, time);

  // Lower sea of mist (creates crisp depth under platforms & chasms)
  const mist2 = ctx.createLinearGradient(0, h * 0.72, 0, h);
  mist2.addColorStop(0, 'rgba(0, 0, 0, 0)');
  mist2.addColorStop(0.6, palette.mistLow);
  mist2.addColorStop(1, palette.skyTop);
  ctx.fillStyle = mist2;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  // Biome-driven atmospheric weather particles (embers, rain, snow, storm sparks)
  ctx.save();
  if (palette.weather === 'rain') {
    ctx.strokeStyle = palette.particlePrimary;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 65; i++) {
      const rx = ((i * 197 + time * -180 - cameraX * 0.35) % (w + 220) + (w + 220)) % (w + 220) - 110;
      const ry = ((i * 131 + time * 720) % (h + 100) + (h + 100)) % (h + 100) - 50;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 26);
    }
    ctx.stroke();
  } else if (palette.weather === 'snow') {
    for (let i = 0; i < 52; i++) {
      const seed = i * 71.3;
      const sx = ((seed * 23 - time * (55 + (i % 4) * 18) - cameraX * 0.28 + Math.sin(time * 2 + seed) * 24) % (w + 80) + (w + 80)) % (w + 80) - 40;
      const sy = ((seed * 13 + time * (75 + (i % 3) * 28)) % (h + 60) + (h + 60)) % (h + 60) - 30;
      ctx.globalAlpha = 0.45 + (i % 4) * 0.14;
      ctx.fillStyle = i % 3 === 0 ? palette.particleSecondary : palette.particlePrimary;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const count = palette.weather === 'sparks' ? 38 : 28;
    for (let i = 0; i < count; i++) {
      const seed = i * 97.3;
      const ex = ((seed * 17 - time * (palette.weather === 'sparks' ? 95 : 42 + (i % 5) * 18) - cameraX * (0.25 + (i % 3) * 0.1)) % (w + 100) + (w + 100)) % (w + 100) - 50;
      const ey = ((seed * 11 - time * (palette.weather === 'sparks' ? 46 : 16 + (i % 4) * 9) + Math.sin(time * 2 + seed) * 18) % h + h) % h;
      const sz = 1.4 + (i % 3) * 1.1;
      ctx.globalAlpha = 0.35 + 0.48 * Math.abs(Math.sin(time * 2.5 + seed));
      ctx.fillStyle = i % 3 === 0 ? palette.particlePrimary : palette.particleSecondary;
      ctx.beginPath();
      ctx.arc(ex, ey, sz, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Occasional dramatic storm lightning flash
  if (lightningAlpha > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 240, 224, ${lightningAlpha * 0.28})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

function drawStylizedCloud(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y);
  ctx.lineTo(x - w * 0.28, y - h * 0.55);
  ctx.lineTo(x - w * 0.08, y - h * 0.25);
  ctx.lineTo(x + w * 0.12, y - h * 0.9);
  ctx.lineTo(x + w * 0.34, y - h * 0.3);
  ctx.lineTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.24, y + h * 0.28);
  ctx.lineTo(x - w * 0.22, y + h * 0.22);
  ctx.closePath();
  ctx.fill();
}

function drawMountainLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scrollX: number,
  baseY: number,
  amp: number,
  step: number,
  fill: string,
  rim: string,
  seed: number,
  withDecor: boolean,
  time: number
) {
  const startIdx = Math.floor(scrollX / step) - 2;
  const endIdx = startIdx + Math.ceil(w / step) + 5;

  const peakAt = (idx: number) => {
    const hash = Math.abs(Math.sin(idx * 127.1 + seed * 311.7) * 43758.5453) % 1;
    const sharp = Math.pow(hash, 1.35);
    return baseY - sharp * amp;
  };

  ctx.beginPath();
  ctx.moveTo((startIdx) * step - scrollX, h + 10);
  const pts: Array<{ x: number; y: number; idx: number }> = [];
  for (let i = startIdx; i <= endIdx; i++) {
    const px = i * step - scrollX;
    const py = peakAt(i);
    // Angular jagged shoulder points for crisp graphic novel xianxia silhouette
    const midX = px + step * 0.48;
    const midY = (py + peakAt(i + 1)) * 0.5 + 32 + ((i * 19) & 15);
    ctx.lineTo(px, py);
    ctx.lineTo(midX, midY);
    pts.push({ x: px, y: py, idx: i });
  }
  ctx.lineTo((endIdx + 1) * step - scrollX, h + 10);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  // Sharp crimson top-rim outline
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (i === 0) ctx.moveTo(p.x, p.y);
    else {
      const prev = pts[i - 1];
      const midX = prev.x + step * 0.48;
      const midY = (prev.y + p.y) * 0.5 + 32 + ((prev.idx * 19) & 15);
      ctx.lineTo(midX, midY);
      ctx.lineTo(p.x, p.y);
    }
  }
  ctx.stroke();

  if (withDecor) {
    ctx.fillStyle = fill;
    for (const p of pts) {
      if (p.y < baseY - amp * 0.55) {
        if (Math.abs(p.idx) % 3 === 0) {
          drawDistantPagoda(ctx, p.x, p.y + 4, 0.75);
        } else if (Math.abs(p.idx) % 3 === 1) {
          drawDistantBanner(ctx, p.x, p.y + 2, time + p.idx);
        }
      }
    }
  }
}

function drawDistantPagoda(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  for (let tier = 0; tier < 3; tier++) {
    const tw = 34 - tier * 7;
    const ty = -tier * 18;
    ctx.fillStyle = '#140307';
    ctx.fillRect(-tw * 0.36, ty - 14, tw * 0.72, 16);
    // Curved upturned eaves
    ctx.beginPath();
    ctx.moveTo(-tw * 0.68, ty - 10);
    ctx.lineTo(-tw * 0.42, ty - 17);
    ctx.lineTo(tw * 0.42, ty - 17);
    ctx.lineTo(tw * 0.68, ty - 10);
    ctx.lineTo(tw * 0.5, ty - 8);
    ctx.lineTo(-tw * 0.5, ty - 8);
    ctx.closePath();
    ctx.fill();
    // Tiny warm lantern window dot
    ctx.fillStyle = 'rgba(255, 194, 92, 0.75)';
    ctx.fillRect(-2, ty - 9, 4, 5);
  }
  // Spire
  ctx.fillStyle = '#140307';
  ctx.fillRect(-1.5, -68, 3, 18);
  ctx.restore();
}

function drawDistantBanner(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#120307';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -34);
  ctx.stroke();

  const wave = Math.sin(t * 5.2) * 5;
  ctx.fillStyle = 'rgba(180, 32, 36, 0.75)';
  ctx.beginPath();
  ctx.moveTo(0, -33);
  ctx.lineTo(-18, -28 + wave);
  ctx.lineTo(-24, -19 + wave * 0.7);
  ctx.lineTo(0, -18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the iconic Spring Autumn Cicada: weathered dark driftwood body with
 * translucent luminous veined emerald-spring (left) and golden-autumn (right) wings.
 * `orient`: 'up' (for cutscene emblem) or 'left' / 'right' (for River of Time flight).
 */
export function drawSpringAutumnCicada(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  wingPhase: number,
  glowIntensity = 1,
  rotation = 0
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  // Outer dual emerald-gold aura
  const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 145);
  aura.addColorStop(0, `rgba(215, 255, 224, ${0.42 * glowIntensity})`);
  aura.addColorStop(0.42, `rgba(28, 198, 134, ${0.26 * glowIntensity})`);
  aura.addColorStop(0.75, `rgba(245, 182, 58, ${0.14 * glowIntensity})`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 145, 0, Math.PI * 2);
  ctx.fill();

  const flap = Math.sin(wingPhase);
  const spreadL = -0.34 - flap * 0.42;
  const spreadR = 0.34 + flap * 0.42;

  const drawWing = (side: -1 | 1, angle: number, primary: string, edge: string, core: string) => {
    ctx.save();
    ctx.translate(side * 12, -14);
    ctx.rotate(angle);
    ctx.scale(side, 0.86 + Math.cos(wingPhase) * 0.14);

    // Main leaf-shaped forewing
    const grad = ctx.createLinearGradient(0, 0, 118, -32);
    grad.addColorStop(0, core);
    grad.addColorStop(0.45, primary);
    grad.addColorStop(1, edge);

    ctx.shadowColor = edge;
    ctx.shadowBlur = 22 * glowIntensity;
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.86;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(26, -42, 78, -56, 128, -38);
    ctx.bezierCurveTo(110, 4, 68, 28, 16, 18);
    ctx.closePath();
    ctx.fill();

    // Crisp rim outline
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#fff9e6';
    ctx.stroke();

    // Delicate glowing leaf veins
    ctx.shadowBlur = 8;
    ctx.strokeStyle = 'rgba(255, 252, 232, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -2);
    ctx.quadraticCurveTo(58, -22, 118, -34);
    ctx.stroke();

    ctx.lineWidth = 1.0;
    for (let v = 1; v <= 5; v++) {
      const t = v / 6;
      const vx = 4 + t * 108;
      const vy = -2 - t * 28 - Math.sin(t * Math.PI) * 8;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx + 16, vy - 18 * (1 - t * 0.5));
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx + 14, vy + 18 * (1 - t * 0.5));
      ctx.stroke();
    }

    // Smaller hindwing
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(4, 10);
    ctx.bezierCurveTo(32, 6, 62, 18, 76, 36);
    ctx.bezierCurveTo(46, 46, 18, 36, 2, 20);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = edge;
    ctx.stroke();

    ctx.restore();
  };

  // Left Wing: Fresh Spring Emerald
  drawWing(-1, spreadL, 'rgba(16, 185, 129, 0.82)', '#6ee7b7', 'rgba(220, 255, 238, 0.92)');
  // Right Wing: Late Autumn Gold
  drawWing(1, spreadR, 'rgba(245, 158, 11, 0.85)', '#fde68a', 'rgba(255, 248, 214, 0.92)');

  // Tiny legs
  ctx.strokeStyle = '#1b110b';
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 3; i++) {
    const ly = -16 + i * 16;
    ctx.beginPath();
    ctx.moveTo(-12, ly);
    ctx.lineTo(-26, ly + 8);
    ctx.lineTo(-22, ly + 18);
    ctx.moveTo(12, ly);
    ctx.lineTo(26, ly + 8);
    ctx.lineTo(22, ly + 18);
    ctx.stroke();
  }

  // Weathered dark driftwood carapace body
  const bodyGrad = ctx.createLinearGradient(-18, -42, 18, 56);
  bodyGrad.addColorStop(0, '#5c422c');
  bodyGrad.addColorStop(0.5, '#3b2819');
  bodyGrad.addColorStop(1, '#1d120a');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#0c0704';
  ctx.lineWidth = 2.8;

  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.bezierCurveTo(20, -42, 22, -16, 19, 8);
  ctx.bezierCurveTo(16, 32, 8, 50, 0, 58);
  ctx.bezierCurveTo(-8, 50, -16, 32, -19, 8);
  ctx.bezierCurveTo(-22, -16, -20, -42, 0, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Segmented bark ridges on abdomen
  ctx.strokeStyle = '#8b6848';
  ctx.lineWidth = 1.6;
  for (let s = 0; s < 5; s++) {
    const sy = 4 + s * 9.5;
    const sw = 16 - s * 2.6;
    ctx.beginPath();
    ctx.moveTo(-sw, sy - 2);
    ctx.quadraticCurveTo(0, sy + 5, sw, sy - 2);
    ctx.stroke();
  }

  // Thorax V-crest highlight
  ctx.strokeStyle = '#a8835e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, -24);
  ctx.lineTo(0, -4);
  ctx.lineTo(11, -24);
  ctx.stroke();

  // Obsidian glossy eyes with emerald/gold glint
  ctx.fillStyle = '#090708';
  ctx.strokeStyle = '#d6b488';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-13, -32, 7.5, 6, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(13, -32, 7.5, 6, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a7f3d0';
  ctx.beginPath();
  ctx.arc(-15, -34, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(15, -34, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
