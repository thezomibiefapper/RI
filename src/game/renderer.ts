import { BIOMES, type BiomePalette } from './biomes';
import { drawCrimsonSkyBackdrop, drawSpringAutumnCicada } from './drawUtils';
import { drawHeroSilhouette, getHeroPalette } from './cutscenes';
import type { RitualSpot } from './level1';
import type {
  Afterimage,
  AmbushZone,
  Checkpoint,
  Enemy,
  FloatingText,
  Hazard,
  HeroForm,
  NpcEntity,
  Particle,
  Pickup,
  Platform,
  Player,
  PlotArchetype,
  Projectile,
  Prop,
  RibbonNode,
  RiverState,
  SkySeal,
  SlashArc,
  Updraft,
  WaterZone,
  WorldPrompt,
} from './types';

export interface RenderWorldState {
  time: number;
  cameraX: number;
  cameraY: number;
  shakeX: number;
  shakeY: number;
  lightning: number;
  player: Player;
  heroForm?: HeroForm;
  archetype?: PlotArchetype;
  platforms: Platform[];
  updrafts: Updraft[];
  hazards: Hazard[];
  waterZones?: WaterZone[];
  props: Prop[];
  pickups: Pickup[];
  checkpoints: Checkpoint[];
  prompts: WorldPrompt[];
  ambushes: AmbushZone[];
  npcs?: NpcEntity[];
  ritualSpot?: RitualSpot;
  exitX?: number;
  enemies: Enemy[];
  projectiles: Projectile[];
  skySeals: SkySeal[];
  particles: Particle[];
  slashArcs: SlashArc[];
  afterimages: Afterimage[];
  floatingTexts: FloatingText[];
  screenFlash: { color: string; alpha: number };
  palette?: BiomePalette;
}

export function renderTitleScene(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  const lightning = Math.max(0, Math.pow(Math.sin(time * 0.9 + 0.4), 30));
  drawCrimsonSkyBackdrop(ctx, w, h, time * 18, time, lightning, 75, 1.32);

  ctx.save();
  ctx.translate(w * 0.69, h * 0.3);
  ctx.rotate(time * 0.08);
  ctx.strokeStyle = 'rgba(245, 208, 122, 0.14)';
  ctx.lineWidth = 2;
  ctx.setLineDash([28, 18]);
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.29, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(-time * 0.14);
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.12)';
  ctx.setLineDash([12, 24]);
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.28 + Math.sin(time * 1.4) * 0.08;
  drawSpringAutumnCicada(
    ctx,
    w * 0.72 + Math.sin(time * 0.9) * 18,
    h * 0.26 + Math.cos(time * 1.1) * 10,
    0.72,
    time * 9,
    0.9,
    -0.18
  );
  ctx.restore();

  const cliffX = w * 0.72;
  const cliffY = h * 0.79;
  ctx.fillStyle = '#090305';
  ctx.beginPath();
  ctx.moveTo(cliffX - 180, h + 10);
  ctx.lineTo(cliffX - 105, cliffY + 26);
  ctx.lineTo(cliffX - 55, cliffY);
  ctx.lineTo(w + 20, cliffY - 12);
  ctx.lineTo(w + 20, h + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e03e2d';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  drawHeroSilhouette(ctx, cliffX + 12, cliffY - 2, 1.85, time, {
    facing: -1,
    cicadaGlow: 0.42 + Math.sin(time * 3) * 0.12,
    rimColor: '#ff6448',
    windDir: 1,
    form: 'demon_ch1',
  });

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 214, 198, 0.18)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let i = 0; i < 65; i++) {
    const rx = ((i * 197 + time * -210) % (w + 220) + (w + 220)) % (w + 220) - 110;
    const ry = ((i * 131 + time * 760) % (h + 100) + (h + 100)) % (h + 100) - 50;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8, ry + 26);
  }
  ctx.stroke();
  ctx.restore();

  const scrim = ctx.createLinearGradient(0, 0, w * 0.62, 0);
  scrim.addColorStop(0, 'rgba(8, 3, 5, 0.78)');
  scrim.addColorStop(0.65, 'rgba(8, 3, 5, 0.32)');
  scrim.addColorStop(1, 'rgba(8, 3, 5, 0)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);
}

export function renderGameWorld(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderWorldState) {
  const palette = s.palette ?? BIOMES.crimson_dusk;
  const heroForm = s.heroForm ?? 'demon_ch1';
  drawCrimsonSkyBackdrop(ctx, w, h, s.cameraX, s.time, s.lightning, 0, 1, palette);

  ctx.save();
  ctx.translate(Math.round(-s.cameraX + s.shakeX), Math.round(-s.cameraY + s.shakeY));

  const viewMinX = s.cameraX - 240;
  const viewMaxX = s.cameraX + w + 240;

  // 0. Cobblebot-Caper-inspired architectural & xianxia midground scenery
  drawSceneryBackdrop(ctx, viewMinX, viewMaxX, s.time, palette, s.archetype ?? 'siege_boss');

  // 1. Spirit-wind updrafts (behind platforms & actors)
  for (const u of s.updrafts) {
    if (u.x + u.w < viewMinX || u.x > viewMaxX) continue;
    drawUpdraft(ctx, u, s.time);
  }

  // 2. Platforms
  for (const p of s.platforms) {
    if (p.x + p.w < viewMinX || p.x > viewMaxX) continue;
    if (p.kind === 'crumble' && p.crumbleState === 'gone') {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 185, 80, 0.22)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4);
      ctx.restore();
      continue;
    }
    drawPlatform(ctx, p, s.time, palette.groundHighlight);
  }

  // 3. Corrosive formation pools
  for (const hz of s.hazards) {
    if (hz.x + hz.w < viewMinX || hz.x > viewMaxX) continue;
    drawHazard(ctx, hz, s.time);
  }

  // 4. Ritual / Awakening / Refinement spot & Peaceful Exit Arch
  if (s.ritualSpot && s.ritualSpot.x > viewMinX - 100 && s.ritualSpot.x < viewMaxX + 100) {
    drawRitualSpot(ctx, s.ritualSpot, s.time);
  }
  if (typeof s.exitX === 'number' && s.exitX > viewMinX - 120 && s.exitX < viewMaxX + 120) {
    drawExitArch(ctx, s.exitX, s.time, palette.groundHighlight);
  }

  // 5. Checkpoints
  for (const cp of s.checkpoints) {
    if (cp.x < viewMinX || cp.x > viewMaxX) continue;
    drawCheckpoint(ctx, cp, s.time);
  }

  // 6. Destructible & interactable props
  for (const pr of s.props) {
    if (pr.broken || pr.x + pr.w < viewMinX || pr.x > viewMaxX) continue;
    drawProp(ctx, pr, s.time);
  }

  // 7. Pickups
  for (const pk of s.pickups) {
    if (pk.collected || pk.x < viewMinX || pk.x > viewMaxX) continue;
    drawPickup(ctx, pk, s.time);
  }

  // 8. Interactive NPCs (standing in world with breathing idles & role titles)
  if (s.npcs) {
    for (const npc of s.npcs) {
      if (npc.x + npc.w < viewMinX || npc.x > viewMaxX) continue;
      drawNpc(ctx, npc, s.time);
    }
  }

  // 9. Diegetic world prompts (over NPCs/Rituals/Props/Exits)
  for (const wp of s.prompts) {
    const dist = Math.abs(wp.x - (s.player.x + s.player.w * 0.5));
    if (dist > 460) continue;
    const alpha = Math.max(0, Math.min(1, 1 - (dist - 180) / 280));
    drawWorldPrompt(ctx, wp, alpha, s.time);
  }

  // 10. Boss falling Sky-Seal telegraphs & pillars
  for (const seal of s.skySeals) {
    drawSkySeal(ctx, seal);
  }

  // 11. Dash afterimages (~148px height matching hero)
  const heroPal = getHeroPalette(heroForm);
  for (const ai of s.afterimages) {
    const a = (ai.life / ai.maxLife) * 0.42;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(ai.x, ai.y);
    ctx.scale(ai.facing, 1);
    ctx.fillStyle = heroPal.robeMain;
    ctx.strokeStyle = heroPal.robeTrim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ai.ducking) {
      ctx.roundRect(-24, -80, 48, 80, 12);
    } else {
      ctx.roundRect(-24, -142, 48, 142, 12);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 12. Enemies
  for (const e of s.enemies) {
    if (e.state === 'dead') continue;
    if (e.x + e.w < viewMinX - 80 || e.x > viewMaxX + 80) continue;
    drawEnemy(ctx, e, s.time);
  }

  // 13. Player (Fang Yuan — ~148px tall cel-shaded hero)
  drawPlayer(ctx, s.player, s.time, heroForm);

  // 13.5 Translucent Spirit Spring water overlay (so player physically wades inside it)
  if (s.waterZones) {
    for (const wz of s.waterZones) {
      if (wz.x + wz.w < viewMinX || wz.x > viewMaxX) continue;
      drawWaterZone(ctx, wz, s.time);
    }
  }

  // 14. Slash smear arcs
  for (const arc of s.slashArcs) {
    drawSlashArc(ctx, arc);
  }

  // 15. Projectiles
  for (const proj of s.projectiles) {
    drawProjectile(ctx, proj);
  }

  // 16. Active ambush golden ward barrier columns
  for (const amb of s.ambushes) {
    if (!amb.active) continue;
    drawAmbushBarrier(ctx, amb.minX, s.time);
    drawAmbushBarrier(ctx, amb.maxX, s.time);
  }

  // 17. Particles
  for (const pt of s.particles) {
    drawParticle(ctx, pt);
  }

  // 18. Floating combat texts
  for (const ft of s.floatingTexts) {
    const a = Math.min(1, (ft.life / ft.maxLife) * 1.6);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `800 ${Math.round(16 * ft.scale)}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(8, 3, 5, 0.9)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();

  if (s.screenFlash.alpha > 0.01) {
    ctx.save();
    ctx.fillStyle = s.screenFlash.color;
    ctx.globalAlpha = s.screenFlash.alpha;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8, 2, 5, 0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Renders architectural street-level & mountain-sect midground backdrops behind the playable ground (y = 540),
 * taking inspiration from Batman: The Cobblebot Caper's warm lit windows, trees, and structural depth.
 */
function drawSceneryBackdrop(
  ctx: CanvasRenderingContext2D,
  viewMinX: number,
  viewMaxX: number,
  time: number,
  palette: BiomePalette,
  archetype: PlotArchetype
) {
  const step = 420;
  const startCell = Math.floor(viewMinX / step) - 1;
  const endCell = Math.ceil(viewMaxX / step) + 1;
  const groundY = 540;

  for (let cell = startCell; cell <= endCell; cell++) {
    if (cell < 0) continue;
    const bx = cell * step + 60;
    const variant = Math.abs(cell * 17 + 3) % 4;

    if (archetype === 'awakening_trial') {
      // Underground Rainbow Stalactite Cave & Luminous Hope Gu Grotto
      ctx.save();
      ctx.translate(bx, 0);
      const cavColors = ['rgba(52,211,153,0.16)', 'rgba(56,189,248,0.15)', 'rgba(244,114,182,0.14)', 'rgba(251,191,36,0.15)'];
      const col = cavColors[variant % cavColors.length];
      const topG = ctx.createRadialGradient(140, 60, 12, 140, 180, 240);
      topG.addColorStop(0, col);
      topG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topG;
      ctx.fillRect(-60, 0, 420, 440);

      // Hanging crystal stalactites
      ctx.fillStyle = '#0e161b';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      for (let st = 0; st < 3; st++) {
        const sx = 35 + st * 105;
        const sh = 110 + ((variant * 31 + st * 47) % 85);
        ctx.beginPath();
        ctx.moveTo(sx - 24, 0);
        ctx.lineTo(sx, sh);
        ctx.lineTo(sx + 24, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else if (archetype === 'hub_scheme' || archetype === 'refinement_ritual') {
      // Gu Yue Village timber diaojiaolou halls with arched/lattice glowing orange windows!
      if (variant !== 3) {
        const bw = 270;
        const bh = 250 + (variant % 2) * 38;
        ctx.save();
        ctx.translate(bx, groundY);
        ctx.fillStyle = '#181012';
        ctx.strokeStyle = '#070305';
        ctx.lineWidth = 3;
        ctx.fillRect(0, -bh, bw, bh);
        ctx.strokeRect(0, -bh, bw, bh);

        // Timber beams
        ctx.fillStyle = '#2b1918';
        ctx.fillRect(0, -bh + 95, bw, 12);
        ctx.fillRect(14, -bh, 12, bh);
        ctx.fillRect(bw - 26, -bh, 12, bh);

        // Curved tiled roof overhang
        ctx.fillStyle = '#120a0d';
        ctx.beginPath();
        ctx.moveTo(-26, -bh + 6);
        ctx.quadraticCurveTo(bw * 0.5, -bh - 52, bw + 26, -bh + 6);
        ctx.lineTo(bw + 10, -bh + 18);
        ctx.lineTo(-10, -bh + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm lit arched windows (homage to Cobblebot Caper screenshot 1!)
        for (let wi = 0; wi < 3; wi++) {
          const wx = 44 + wi * 76;
          const wy = -bh + 124;
          const lit = (cell + wi) % 2 === 0;
          ctx.fillStyle = lit ? '#ea580c' : '#261414';
          ctx.strokeStyle = '#090405';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(wx, wy, 42, 74, [21, 21, 3, 3]);
          ctx.fill();
          ctx.stroke();
          if (lit) {
            const wg = ctx.createRadialGradient(wx + 21, wy + 34, 4, wx + 21, wy + 34, 65);
            wg.addColorStop(0, 'rgba(251, 146, 60, 0.36)');
            wg.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = wg;
            ctx.fillRect(wx - 24, wy - 20, 90, 110);
          }
          // Lattice mullions
          ctx.strokeStyle = '#1b0d0e';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx + 21, wy);
          ctx.lineTo(wx + 21, wy + 74);
          ctx.moveTo(wx, wy + 38);
          ctx.lineTo(wx + 42, wy + 38);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        drawBackdropTree(ctx, bx + 110, groundY, time, palette.groundHighlight);
      }
    } else if (archetype === 'caravan_gamble' || archetype === 'academy_duel') {
      // Caravan tents / Rock gambling stalls / Arena banners
      ctx.save();
      ctx.translate(bx, groundY);
      if (variant % 2 === 0) {
        // Ornate canvas tent / pavilion stall
        ctx.fillStyle = '#291518';
        ctx.strokeStyle = '#070305';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(24, -155);
        ctx.lineTo(130, -210);
        ctx.lineTo(236, -155);
        ctx.lineTo(250, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#b45309';
        ctx.fillRect(24, -158, 212, 16);
        ctx.strokeRect(24, -158, 212, 16);
      } else {
        // Tall swaying arena banner pole
        const sway = Math.sin(time * 2.8 + cell) * 10;
        ctx.fillStyle = '#1c1210';
        ctx.fillRect(110, -260, 10, 260);
        ctx.fillStyle = '#991b1b';
        ctx.strokeStyle = '#070305';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(120, -250);
        ctx.quadraticCurveTo(175 + sway, -210, 162 + sway, -110);
        ctx.lineTo(120, -130);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else if (archetype === 'wilderness_hunt' || archetype === 'beast_tide') {
      // Tall swaying bamboo stalks & gnarled trees
      ctx.save();
      ctx.translate(bx, groundY);
      if (variant % 2 === 0) {
        for (let b = 0; b < 5; b++) {
          const sx = 40 + b * 46;
          const bh = 220 + ((b * 41) % 90);
          const sway = Math.sin(time * 1.8 + b + cell) * 9;
          ctx.strokeStyle = '#142620';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.quadraticCurveTo(sx + sway * 0.5, -bh * 0.5, sx + sway, -bh);
          ctx.stroke();
        }
      } else {
        drawBackdropTree(ctx, bx + 120, groundY, time, palette.groundHighlight);
      }
      ctx.restore();
    } else {
      // Crimson / Abyss / Refining caverns & towering sect spires
      ctx.save();
      ctx.translate(bx, groundY);
      const h1 = 230 + variant * 44;
      ctx.fillStyle = '#12080c';
      ctx.strokeStyle = '#070305';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(54, -h1);
      ctx.lineTo(135, -h1 - 28);
      ctx.lineTo(205, -h1 + 14);
      ctx.lineTo(235, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing slit window or crystal vein
      ctx.fillStyle = palette.groundHighlight;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(118, -h1 + 45, 16, 72);
      ctx.restore();
    }
  }
}

function drawBackdropTree(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, rimColor: string) {
  const sway = Math.sin(time * 1.3 + x * 0.02) * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#160d10';
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-10, -145);
  ctx.lineTo(-56 + sway, -225);
  ctx.lineTo(-42 + sway, -236);
  ctx.lineTo(0, -165);
  ctx.lineTo(48 + sway, -242);
  ctx.lineTo(62 + sway, -230);
  ctx.lineTo(12, -145);
  ctx.lineTo(22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = rimColor;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -145);
  ctx.lineTo(-56 + sway, -225);
  ctx.stroke();
  ctx.restore();
}

function drawPlatform(ctx: CanvasRenderingContext2D, p: Platform, time: number, rimColor = '#e54d3a') {
  ctx.save();
  let ox = 0;
  let oy = 0;
  if (p.kind === 'crumble' && p.crumbleState === 'shaking') {
    ox = Math.sin(time * 62) * 3.5;
    oy = Math.cos(time * 54) * 1.8;
  }
  ctx.translate(p.x + ox, p.y + oy);

  if (p.kind === 'cliff') {
    if (p.hasPine && p.w >= 480) {
      drawGnarledPine(ctx, 52, 0, 0.92);
    }
    const g = ctx.createLinearGradient(0, 0, 0, p.h);
    g.addColorStop(0, '#221217');
    g.addColorStop(0.2, '#14080b');
    g.addColorStop(1, '#080204');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(p.w, 0);
    ctx.lineTo(p.w - 8, 56);
    ctx.lineTo(p.w + 4, 145);
    ctx.lineTo(p.w - 22, p.h);
    ctx.lineTo(18, p.h);
    ctx.lineTo(-4, 140);
    ctx.lineTo(6, 52);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(130, 32, 42, 0.16)';
    for (let x = 20; x < p.w - 40; x += 92) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 48, 0);
      ctx.lineTo(x + 28, 38 + ((x * 7) % 24));
      ctx.lineTo(x - 6, 26);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = '#050102';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#281720';
    ctx.fillRect(0, 0, p.w, 12);
    ctx.fillStyle = rimColor;
    ctx.fillRect(0, 0, p.w, 3.5);
  } else if (p.kind === 'pagoda') {
    ctx.fillStyle = '#1b0d13';
    ctx.beginPath();
    ctx.moveTo(-18, p.h * 0.55);
    ctx.quadraticCurveTo(8, 2, 24, 0);
    ctx.lineTo(p.w - 24, 0);
    ctx.quadraticCurveTo(p.w - 8, 2, p.w + 18, p.h * 0.55);
    ctx.lineTo(p.w - 8, p.h);
    ctx.lineTo(8, p.h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#7f1d22';
    ctx.fillRect(14, p.h - 10, p.w - 28, 8);
    ctx.strokeStyle = p.oneWay ? '#f59e0b' : '#f25742';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-16, p.h * 0.52);
    ctx.quadraticCurveTo(8, 1, 24, 0);
    ctx.lineTo(p.w - 24, 0);
    ctx.quadraticCurveTo(p.w - 8, 1, p.w + 16, p.h * 0.52);
    ctx.stroke();

    if (p.hasLanterns) {
      drawHangingLantern(ctx, 2, p.h - 2, time);
      drawHangingLantern(ctx, p.w - 2, p.h - 2, time + 1.4);
    }
  } else if (p.kind === 'bridge') {
    ctx.fillStyle = '#180d12';
    ctx.fillRect(0, 0, p.w, p.h);
    ctx.strokeStyle = '#341b24';
    ctx.lineWidth = 2;
    for (let x = 0; x < p.w; x += 68) {
      ctx.strokeRect(x, 0, 68, 22);
    }
    ctx.fillStyle = 'rgba(42, 22, 30, 0.78)';
    for (let x = 24; x < p.w - 20; x += 110) {
      ctx.fillRect(x, -26, 12, 26);
      ctx.fillRect(x - 3, -30, 18, 6);
    }
    ctx.fillRect(24, -14, p.w - 48, 4);
    ctx.fillStyle = rimColor;
    ctx.fillRect(0, 0, p.w, 4);
  } else if (p.kind === 'pillar') {
    ctx.fillStyle = '#1c1016';
    ctx.fillRect(4, 0, p.w - 8, p.h);
    ctx.fillStyle = '#2d1822';
    ctx.fillRect(-4, 0, p.w + 8, 14);
    ctx.fillStyle = p.oneWay ? '#f2b857' : '#e0583c';
    ctx.fillRect(-4, 0, p.w + 8, 3.5);
  } else if (p.kind === 'crumble') {
    const isShaking = p.crumbleState === 'shaking';
    ctx.fillStyle = isShaking ? '#3b1e16' : '#261419';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(p.w, 0);
    ctx.lineTo(p.w - 10, p.h);
    ctx.lineTo(p.w * 0.52, p.h - 6);
    ctx.lineTo(14, p.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isShaking ? '#fef08a' : '#f59e0b';
    ctx.lineWidth = isShaking ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.moveTo(p.w * 0.28, 2);
    ctx.lineTo(p.w * 0.36, 16);
    ctx.lineTo(p.w * 0.25, p.h - 4);
    ctx.moveTo(p.w * 0.68, 2);
    ctx.lineTo(p.w * 0.6, 18);
    ctx.lineTo(p.w * 0.72, p.h - 4);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 0, p.w, 3.5);
  }

  if (p.hasLanterns && (p.kind === 'cliff' || p.kind === 'bridge') && p.w >= 400) {
    drawLanternPost(ctx, p.w - 34, 0, time + p.x * 0.01);
  }
  ctx.restore();
}

function drawGnarledPine(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#0d0407';
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-22, -62, -6, -124);
  ctx.quadraticCurveTo(18, -142, 62, -148);
  ctx.lineTo(58, -138);
  ctx.quadraticCurveTo(14, -128, 6, -110);
  ctx.quadraticCurveTo(-2, -55, 10, 0);
  ctx.closePath();
  ctx.fill();
  const pads = [
    [-26, -126, 48, 14],
    [16, -148, 56, 16],
    [66, -142, 46, 14],
    [42, -108, 42, 12],
  ];
  for (const [px, py, pw, ph] of pads) {
    ctx.beginPath();
    ctx.ellipse(px, py, pw * 0.5, ph * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHangingLantern(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const sway = Math.sin(time * 3.1) * 0.22;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.strokeStyle = '#090305';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 14);
  ctx.stroke();

  const glow = ctx.createRadialGradient(0, 24, 2, 0, 24, 28);
  glow.addColorStop(0, 'rgba(255, 180, 72, 0.55)');
  glow.addColorStop(1, 'rgba(255, 80, 32, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 24, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.ellipse(0, 24, 7.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(0, 24, 3.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14080a';
  ctx.fillRect(-5, 13, 10, 3);
  ctx.fillRect(-4, 33, 8, 2.5);
  ctx.restore();
}

function drawLanternPost(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#14080b';
  ctx.fillRect(-3, -98, 6, 98);
  ctx.fillRect(-3, -98, -22, 4);
  drawHangingLantern(ctx, -20, -94, time);
  ctx.restore();
}

function drawUpdraft(ctx: CanvasRenderingContext2D, u: Updraft, time: number) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, u.y + u.h, 0, u.y);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0.18)');
  grad.addColorStop(0.6, 'rgba(110, 231, 183, 0.09)');
  grad.addColorStop(1, 'rgba(110, 231, 183, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(u.x, u.y, u.w, u.h);

  ctx.strokeStyle = 'rgba(167, 243, 208, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const t = (time * 1.45 + i * 0.21) % 1;
    const rx = u.x + 18 + ((i * 29) % Math.max(20, u.w - 36)) + Math.sin(t * Math.PI * 3 + i) * 10;
    const ry = u.y + u.h - t * u.h;
    ctx.globalAlpha = Math.sin(t * Math.PI) * 0.72;
    ctx.beginPath();
    ctx.moveTo(rx, ry + 26);
    ctx.quadraticCurveTo(rx + 8, ry + 12, rx, ry - 18);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHazard(ctx: CanvasRenderingContext2D, hz: Hazard, time: number) {
  ctx.save();
  const pulse = 0.75 + Math.sin(time * 7 + hz.phase) * 0.25;
  const g = ctx.createLinearGradient(0, hz.y + 10, 0, hz.y - 26);
  g.addColorStop(0, `rgba(245, 158, 11, ${0.85 * pulse})`);
  g.addColorStop(0.45, `rgba(220, 38, 38, ${0.42 * pulse})`);
  g.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(hz.x, hz.y - 26, hz.w, 36);

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(hz.x, hz.y + 2, hz.w, 5);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  for (let x = hz.x + 8; x < hz.x + hz.w - 4; x += 16) {
    const sh = 10 + Math.abs(Math.sin(time * 9 + x * 0.2)) * 12;
    ctx.beginPath();
    ctx.moveTo(x - 5, hz.y + 4);
    ctx.lineTo(x, hz.y - sh);
    ctx.lineTo(x + 5, hz.y + 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRitualSpot(ctx: CanvasRenderingContext2D, spot: RitualSpot, time: number) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  const pulse = 0.8 + Math.sin(time * 4) * 0.2;

  if (spot.kind === 'awakening_walk') {
    // Spirit Spring luminous emerald-jade pool & stone bridge
    const g = ctx.createRadialGradient(0, -18, 6, 0, -18, 86 * pulse);
    g.addColorStop(0, 'rgba(110, 231, 183, 0.72)');
    g.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -18, 86 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#065f46';
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -4, 62, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#a7f3d0';
    ctx.beginPath();
    ctx.arc(0, -42 + Math.sin(time * 3) * 5, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (spot.kind === 'rock_dissection') {
    // Gambling Den Wooden Table with Purple-Gold Fossil Stones
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#070305';
    ctx.lineWidth = 3;
    ctx.fillRect(-46, -42, 92, 12);
    ctx.strokeRect(-46, -42, 92, 12);
    ctx.fillRect(-38, -30, 10, 30);
    ctx.fillRect(28, -30, 10, 30);

    ctx.fillStyle = '#6b21a8';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-14, -56, 16, 0, Math.PI * 2);
    ctx.arc(16, -54, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Bronze Gu Refinement Cauldron
    const glow = ctx.createRadialGradient(0, -68, 4, 0, -68, 72 * pulse);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.72)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -68, 72 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#070305';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-28, -56, 56, 44, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-16, -78, 32, 8);
    ctx.strokeRect(-16, -78, 32, 8);
    ctx.fillRect(-20, -12, 8, 12);
    ctx.fillRect(12, -12, 8, 12);
  }
  ctx.restore();
}

function drawExitArch(ctx: CanvasRenderingContext2D, exitX: number, time: number, rimColor: string) {
  ctx.save();
  ctx.translate(exitX, 540);
  const pulse = 0.75 + Math.sin(time * 3.5) * 0.25;

  // Stone Xianxia archway / moon gate
  ctx.fillStyle = '#1c1218';
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 3;
  ctx.fillRect(-52, -196, 18, 196);
  ctx.strokeRect(-52, -196, 18, 196);
  ctx.fillRect(34, -196, 18, 196);
  ctx.strokeRect(34, -196, 18, 196);

  ctx.fillStyle = '#7f1d22';
  ctx.beginPath();
  ctx.moveTo(-76, -194);
  ctx.quadraticCurveTo(0, -228, 76, -194);
  ctx.lineTo(64, -174);
  ctx.lineTo(-64, -174);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const portalG = ctx.createRadialGradient(0, -96, 6, 0, -96, 68);
  portalG.addColorStop(0, `rgba(254, 240, 138, ${0.55 * pulse})`);
  portalG.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = portalG;
  ctx.beginPath();
  ctx.arc(0, -96, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -96, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCheckpoint(ctx: CanvasRenderingContext2D, cp: Checkpoint, time: number) {
  ctx.save();
  ctx.translate(cp.x, cp.y);
  ctx.fillStyle = '#25161e';
  ctx.strokeStyle = '#090305';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(-14, -44);
  ctx.lineTo(-26, -62);
  ctx.lineTo(26, -62);
  ctx.lineTo(14, -44);
  ctx.lineTo(20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (cp.activated) {
    const fl = 0.88 + Math.sin(time * 12) * 0.14;
    const glow = ctx.createRadialGradient(0, -78, 4, 0, -78, 72 * fl);
    glow.addColorStop(0, 'rgba(167, 243, 208, 0.85)');
    glow.addColorStop(0.4, 'rgba(16, 185, 129, 0.42)');
    glow.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -78, 72 * fl, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(-16, -62);
    ctx.quadraticCurveTo(-8, -98 * fl, 0, -112 * fl);
    ctx.quadraticCurveTo(10, -96 * fl, 16, -62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ecfdf5';
    ctx.beginPath();
    ctx.moveTo(-8, -62);
    ctx.quadraticCurveTo(0, -88 * fl, 0, -94 * fl);
    ctx.quadraticCurveTo(4, -84 * fl, 8, -62);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(220, 68, 52, 0.35)';
    ctx.fillRect(-16, -64, 32, 4);
  }
  ctx.restore();
}

function drawProp(ctx: CanvasRenderingContext2D, pr: Prop, time: number) {
  ctx.save();
  ctx.translate(pr.x + pr.w * 0.5, pr.y + pr.h);
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.4;

  if (pr.kind === 'urn' || pr.kind === 'winejar') {
    const isWine = pr.kind === 'winejar';
    ctx.fillStyle = isWine ? '#78350f' : '#4a1d24';
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.quadraticCurveTo(-22, -24, -15, -44);
    ctx.lineTo(-18, -54);
    ctx.lineTo(18, -54);
    ctx.lineTo(15, -44);
    ctx.quadraticCurveTo(22, -24, 13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isWine ? '#dc2626' : '#fbbf24';
    ctx.fillRect(-7, -38, 14, 18);
  } else if (pr.kind === 'boulder') {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(-28, -28);
    ctx.lineTo(-10, -48);
    ctx.lineTo(18, -44);
    ctx.lineTo(28, -16);
    ctx.lineTo(22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Fracture lines showing White Boar smashable stone
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -36);
    ctx.lineTo(2, -20);
    ctx.lineTo(14, -26);
    ctx.stroke();
  } else if (pr.kind === 'gamble_rock') {
    const pulse = 0.8 + Math.sin(time * 4 + pr.x) * 0.2;
    ctx.fillStyle = '#581c87';
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-24, -26);
    ctx.lineTo(-4, -46);
    ctx.lineTo(20, -38);
    ctx.lineTo(24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = `rgba(251, 191, 36, ${pulse})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-16, -16);
    ctx.lineTo(18, -28);
    ctx.stroke();
  } else if (pr.kind === 'hope_orb') {
    const bob = Math.sin(time * 4.4 + pr.x) * 5;
    const g = ctx.createRadialGradient(0, -30 + bob, 2, 0, -30 + bob, 26);
    g.addColorStop(0, 'rgba(110, 231, 183, 0.9)');
    g.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -30 + bob, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(0, -30 + bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pr.kind === 'story_clue') {
    const pulse = 0.78 + Math.sin(time * 3.8 + pr.x) * 0.22;
    const g = ctx.createRadialGradient(0, -34, 4, 0, -34, 42);
    g.addColorStop(0, `rgba(251, 191, 36, ${0.42 * pulse})`);
    g.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -34, 42, 0, Math.PI * 2);
    ctx.fill();
    // Wooden lectern / pedestal with golden glowing scroll
    ctx.fillStyle = '#2b1912';
    ctx.fillRect(-16, -24, 32, 24);
    ctx.strokeRect(-16, -24, 32, 24);
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -48, 28, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#92400e';
    ctx.beginPath();
    ctx.moveTo(-8, -40);
    ctx.lineTo(8, -40);
    ctx.moveTo(-8, -33);
    ctx.lineTo(6, -33);
    ctx.stroke();
  } else if (pr.kind === 'herb') {
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(-8, -16, 9, 14, -0.4, 0, Math.PI * 2);
    ctx.ellipse(8, -16, 9, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -28, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    const pulse = 0.7 + Math.sin(time * 5 + pr.x) * 0.25;
    ctx.fillStyle = '#241218';
    ctx.fillRect(-12, -10, 24, 10);
    ctx.fillStyle = `rgba(255, 196, 86, ${0.85 * pulse})`;
    ctx.fillRect(-10, -40, 20, 30);
    ctx.strokeRect(-10, -40, 20, 30);
    ctx.fillStyle = '#7f1d22';
    ctx.beginPath();
    ctx.moveTo(-17, -40);
    ctx.lineTo(0, -54);
    ctx.lineTo(17, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawNpc(ctx: CanvasRenderingContext2D, npc: NpcEntity, time: number) {
  const cx = npc.x + npc.w * 0.5;
  const by = npc.y + npc.h;
  const breathe = Math.sin(time * 2.6 + npc.x * 0.02) * 1.4;
  const blink = ((time * 0.8 + npc.x * 0.01) % 4.5) < 0.14;

  let robeMain = '#1e3a5f';
  let robeTrim = '#93c5fd';
  let hairColor = '#0b0c10';
  let beard = false;
  if (npc.style === 'elder_brown') {
    robeMain = '#573b26';
    robeTrim = '#fbbf24';
    hairColor = '#cbd5e1';
    beard = true;
  } else if (npc.style === 'elder_gold') {
    robeMain = '#92400e';
    robeTrim = '#fde68a';
    hairColor = '#e2e8f0';
    beard = true;
  } else if (npc.style === 'maid_teal') {
    robeMain = '#134e4a';
    robeTrim = '#5eead4';
  } else if (npc.style === 'clan_leader') {
    robeMain = '#4c1d24';
    robeTrim = '#f59e0b';
    beard = true;
  } else if (npc.style === 'merchant_amber') {
    robeMain = '#78350f';
    robeTrim = '#fb923c';
  }

  ctx.save();
  ctx.translate(cx, by);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(npc.facing, 1);
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.6;

  // Boots/trousers
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-15, -52, 12, 52);
  ctx.strokeRect(-15, -52, 12, 52);
  ctx.fillRect(3, -52, 12, 52);
  ctx.strokeRect(3, -52, 12, 52);

  // Robe
  ctx.fillStyle = robeMain;
  ctx.beginPath();
  ctx.moveTo(-21, -110 + breathe);
  ctx.lineTo(21, -110 + breathe);
  ctx.lineTo(24, -18);
  ctx.lineTo(-24, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = robeTrim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, -110 + breathe);
  ctx.lineTo(8, -78 + breathe);
  ctx.stroke();

  // Head
  const headY = -128 + breathe;
  ctx.fillStyle = '#e7d4c4';
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair / Topknot
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.arc(0, headY - 6, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-5, headY - 24, 10, 8);

  if (beard) {
    ctx.beginPath();
    ctx.moveTo(-7, headY + 8);
    ctx.lineTo(0, headY + 30);
    ctx.lineTo(7, headY + 8);
    ctx.closePath();
    ctx.fill();
  }

  // Eye
  ctx.fillStyle = '#070305';
  ctx.fillRect(3, headY - 2, 6, blink ? 1.5 : 3);
  ctx.restore();

  // Floating clean Name + Role badge above NPC (well above world [E] prompt)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '700 12px "Cinzel", Georgia, serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(7, 3, 5, 0.94)';
  ctx.strokeText(npc.name, cx, npc.y - 54);
  ctx.fillStyle = npc.talked ? '#a7f3d0' : '#fde68a';
  ctx.fillText(npc.name, cx, npc.y - 54);

  if (npc.role) {
    ctx.font = '600 10px "Inter", sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(7, 3, 5, 0.92)';
    ctx.strokeText(npc.role, cx, npc.y - 39);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(npc.role, cx, npc.y - 39);
  }
  ctx.restore();
}

function drawWaterZone(ctx: CanvasRenderingContext2D, wz: WaterZone, time: number) {
  ctx.save();
  const g = ctx.createLinearGradient(0, wz.y, 0, wz.y + wz.h);
  g.addColorStop(0, 'rgba(52, 211, 153, 0.34)');
  g.addColorStop(0.35, 'rgba(16, 185, 129, 0.48)');
  g.addColorStop(1, 'rgba(6, 78, 59, 0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(wz.x, wz.y, wz.w, wz.h);

  // Shimmering animated water crest
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = wz.x; x <= wz.x + wz.w; x += 22) {
    const wy = wz.y + Math.sin(x * 0.035 + time * 4.2) * 3.5;
    if (x === wz.x) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  // Rising Hope Gu firefly motes + step distance markers
  for (let i = 0; i < 14; i++) {
    const mx = wz.x + ((i * 73 + time * 18) % wz.w);
    const my = wz.y + 44 - ((time * 28 + i * 19) % 70);
    ctx.fillStyle = 'rgba(167, 243, 208, 0.7)';
    ctx.beginPath();
    ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (wz.maxSteps) {
    ctx.font = '700 10px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    for (const s of [9, 18, 27]) {
      const sx = wz.x + (s / wz.maxSteps) * (wz.w - 40) + 20;
      ctx.fillStyle = 'rgba(209, 250, 229, 0.72)';
      ctx.fillText(`STEP ${s}`, sx, wz.y - 10);
    }
  }
  ctx.restore();
}

function drawPickup(ctx: CanvasRenderingContext2D, pk: Pickup, time: number) {
  const by = pk.y + Math.sin(time * 4.2 + pk.bobPhase) * 6;
  ctx.save();
  ctx.translate(pk.x, by);

  if (pk.kind === 'blade') {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    g.addColorStop(0, 'rgba(248, 113, 113, 0.72)');
    g.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(time * 3.2 + pk.bobPhase);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#fff1f2';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 11, -Math.PI * 0.72, Math.PI * 0.72);
    ctx.arc(4, 0, 8, Math.PI * 0.62, -Math.PI * 0.62, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pk.kind === 'heal') {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    g.addColorStop(0, 'rgba(110, 231, 183, 0.85)');
    g.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1.8, -5.5, 3.6, 11);
    ctx.fillRect(-5.5, -1.8, 11, 3.6);
  } else if (pk.kind === 'essence') {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    g.addColorStop(0, 'rgba(253, 224, 71, 0.8)');
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(9, 0);
    ctx.lineTo(0, 11);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.rotate(Math.sin(time * 2.5 + pk.bobPhase) * 0.25);
    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(10, -5);
    ctx.lineTo(10, 5);
    ctx.lineTo(0, 13);
    ctx.lineTo(-10, 5);
    ctx.lineTo(-10, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawWorldPrompt(ctx: CanvasRenderingContext2D, wp: WorldPrompt, alpha: number, time: number) {
  ctx.save();
  ctx.globalAlpha = alpha * (0.82 + Math.sin(time * 4) * 0.14);
  const y = wp.y + Math.sin(time * 3) * 4;
  ctx.font = '700 12px "Inter", sans-serif';
  const kw = ctx.measureText(wp.keyLabel).width + 18;
  ctx.fillStyle = 'rgba(14, 7, 10, 0.88)';
  ctx.strokeStyle = 'rgba(242, 193, 90, 0.82)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(wp.x - kw * 0.5, y - 14, kw, 24, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(wp.keyLabel, wp.x, y - 2);

  ctx.font = '700 11px "Cinzel", serif';
  ctx.fillStyle = 'rgba(255, 240, 220, 0.94)';
  ctx.fillText(wp.actionLabel, wp.x, y + 20);
  ctx.restore();
}

function drawAmbushBarrier(ctx: CanvasRenderingContext2D, x: number, time: number) {
  ctx.save();
  const pulse = 0.72 + Math.sin(time * 10) * 0.25;
  const g = ctx.createLinearGradient(x - 16, 0, x + 16, 0);
  g.addColorStop(0, 'rgba(245, 158, 11, 0)');
  g.addColorStop(0.5, `rgba(251, 191, 36, ${0.65 * pulse})`);
  g.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 16, 120, 32, 460);

  ctx.strokeStyle = `rgba(255, 247, 214, ${0.85 * pulse})`;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([18, 12]);
  ctx.lineDashOffset = -time * 75;
  ctx.beginPath();
  ctx.moveTo(x, 120);
  ctx.lineTo(x, 580);
  ctx.stroke();
  ctx.restore();
}

function drawSkySeal(ctx: CanvasRenderingContext2D, seal: SkySeal) {
  ctx.save();
  if (!seal.erupted) {
    const p = 1 - seal.timer / seal.telegraph;
    ctx.fillStyle = `rgba(245, 158, 11, ${0.14 + p * 0.34})`;
    ctx.fillRect(seal.x - seal.w * 0.5, seal.y - 420, seal.w, 420);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2 + p * 2.5;
    ctx.beginPath();
    ctx.ellipse(seal.x, seal.y - 2, seal.w * 0.55 * (1.2 - p * 0.3), 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 250, 210, ${0.4 + p * 0.6})`;
    ctx.beginPath();
    ctx.moveTo(seal.x, seal.y - 460);
    ctx.lineTo(seal.x, seal.y);
    ctx.stroke();
  } else {
    const a = Math.max(0, seal.timer / 0.28);
    const g = ctx.createLinearGradient(seal.x - seal.w * 0.65, 0, seal.x + seal.w * 0.65, 0);
    g.addColorStop(0, 'rgba(245, 158, 11, 0)');
    g.addColorStop(0.28, `rgba(251, 191, 36, ${0.88 * a})`);
    g.addColorStop(0.5, `rgba(255, 255, 240, ${0.98 * a})`);
    g.addColorStop(0.72, `rgba(251, 191, 36, ${0.88 * a})`);
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(seal.x - seal.w * 0.65, seal.y - 520, seal.w * 1.3, 520);
  }
  ctx.restore();
}

function drawRibbon(ctx: CanvasRenderingContext2D, nodes: RibbonNode[], baseWidth: number, color: string, rim?: string) {
  if (nodes.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < nodes.length - 1; i++) {
    const t = 1 - i / (nodes.length - 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, baseWidth * t);
    ctx.beginPath();
    ctx.moveTo(nodes[i].x, nodes[i].y);
    ctx.lineTo(nodes[i + 1].x, nodes[i + 1].y);
    ctx.stroke();
  }
  if (rim) {
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws ~148px cel-shaded Fang Yuan matching Batman: The Cobblebot Caper's crisp scale,
 * thick black ink outlines, distinct robes, idle breathing/blink, and era-accurate forms.
 */
function drawPlayer(ctx: CanvasRenderingContext2D, p: Player, time: number, heroForm: HeroForm) {
  if (p.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0 && p.action !== 'dash') {
    return;
  }

  const pal = getHeroPalette(heroForm);
  const cx = p.x + p.w * 0.5;
  const by = p.y + p.h;
  const running = p.grounded && Math.abs(p.vx) > 35 && !p.ducking;
  const idle = p.grounded && Math.abs(p.vx) <= 35 && p.action === 'none' && !p.ducking;
  const runCycle = p.animTime * 13;
  const breathe = idle ? Math.sin(time * 2.8) * 2.1 : Math.sin(time * 4.2) * 1.4;
  const idleShift = idle ? Math.sin(time * 1.4) * 1.6 : 0;
  const blink = ((time * 0.72 + 0.3) % 4.1) < 0.14;
  const flash = p.hurtFlash > 0;

  // Flowing hair & waist sash ribbons (zero giant bat-wings!)
  const hairWidth = heroForm === 'youth_gu_yue' ? 8 : 13;
  drawRibbon(ctx, p.hairNodes, hairWidth, pal.hair);
  if (heroForm !== 'youth_gu_yue') {
    drawRibbon(ctx, p.capeNodesL, 14, pal.cloakColor, '#070305');
  }
  drawRibbon(ctx, p.sashNodes, 7, pal.sashColor);

  ctx.save();
  ctx.translate(cx + idleShift, by);
  ctx.scale(p.facing, 1);

  if (p.grounded) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 2, p.ducking ? 34 : 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Blood-Sea Tempest [Q] glowing emerald-gold wind aura (not bat wings)
  if (p.action === 'tempest') {
    const tAlpha = Math.max(0, p.actionTimer / Math.max(0.01, p.actionDuration));
    ctx.save();
    ctx.globalAlpha = tAlpha * 0.85;
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -80, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -80, 88, time * 5, time * 5 + Math.PI * 1.4);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle emerald wind gust ring beneath feet when gliding
  if (p.gliding) {
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.65)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -14, 34 + Math.sin(time * 12) * 5, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dynamic body lean
  if (p.action === 'dash') ctx.rotate(0.24);
  else if (p.action === 'kick') ctx.rotate(-0.14);
  else if (p.action === 'airkick') ctx.rotate(0.32);
  else if (p.action === 'punch3') ctx.rotate(0.18);
  else if (running) ctx.rotate(0.1);
  else if (p.gliding) ctx.rotate(0.14);

  // Proportional height rig (~148 standing, ~80 ducking so top stays below y = 456)
  const scaleY = p.ducking ? 0.56 : 1;
  ctx.scale(p.ducking ? 1.08 : 1, scaleY);

  const hipY = -58 + breathe * 0.4;
  const shoulderY = -112 + breathe;

  // Back arm
  ctx.fillStyle = flash ? '#ffffff' : pal.robeShadow;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.6;
  const backSwing = running ? Math.sin(runCycle) * 18 : idle ? Math.sin(time * 2.2) * 2 : -8;
  ctx.beginPath();
  ctx.moveTo(-14, shoulderY + 6);
  ctx.lineTo(-22 + backSwing, shoulderY + 34);
  ctx.lineTo(-14 + backSwing, shoulderY + 38);
  ctx.lineTo(-6, shoulderY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Legs & boots
  ctx.strokeStyle = '#070305';
  ctx.fillStyle = flash ? '#ffffff' : pal.trousers;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (p.action === 'kick' || p.action === 'airkick') {
    // Support leg
    ctx.beginPath();
    ctx.roundRect(-14, hipY, 15, 58, 6);
    ctx.fill();
    ctx.stroke();
    // Extended sweeping leg
    ctx.save();
    ctx.translate(4, hipY + 8);
    ctx.rotate(p.action === 'airkick' ? 0.2 : -0.15);
    ctx.fillStyle = flash ? '#ffffff' : pal.robeMain;
    ctx.beginPath();
    ctx.roundRect(0, -8, 62, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.boots;
    ctx.beginPath();
    ctx.roundRect(48, -9, 20, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (running) {
    const s1 = Math.sin(runCycle);
    const s2 = -s1;
    // Back leg
    ctx.beginPath();
    ctx.moveTo(-8, hipY);
    ctx.lineTo(-8 + s2 * 24, -22);
    ctx.lineTo(-10 + s2 * 28, -2);
    ctx.lineTo(4 + s2 * 28, -2);
    ctx.lineTo(6 + s2 * 24, -24);
    ctx.lineTo(6, hipY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Front leg
    ctx.beginPath();
    ctx.moveTo(-6, hipY);
    ctx.lineTo(-6 + s1 * 24, -22);
    ctx.lineTo(-8 + s1 * 28, -2);
    ctx.lineTo(8 + s1 * 28, -2);
    ctx.lineTo(8 + s1 * 24, -24);
    ctx.lineTo(8, hipY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (!p.grounded) {
    ctx.beginPath();
    ctx.roundRect(-22, hipY, 15, 42, 6);
    ctx.roundRect(4, hipY - 6, 16, 36, 6);
    ctx.fill();
    ctx.stroke();
  } else {
    // Grounded martial stance
    ctx.beginPath();
    ctx.moveTo(-14, hipY);
    ctx.lineTo(-22, -10);
    ctx.lineTo(-8, -10);
    ctx.lineTo(-1, hipY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, hipY);
    ctx.lineTo(10, -10);
    ctx.lineTo(24, -10);
    ctx.lineTo(16, hipY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.boots;
    ctx.beginPath();
    ctx.roundRect(-24, -12, 18, 12, 3);
    ctx.roundRect(9, -12, 19, 12, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Lower martial robe skirt panels
  ctx.fillStyle = flash ? '#ffe4e6' : pal.robeShadow;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-20, hipY - 4);
  ctx.lineTo(-26, hipY + 34);
  ctx.lineTo(-4, hipY + 26);
  ctx.lineTo(12, hipY + 32);
  ctx.lineTo(23, hipY + 28);
  ctx.lineTo(18, hipY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Extra spectral zombie arms
  if (heroForm === 'immortal_zombie') {
    ctx.fillStyle = pal.skinShadow;
    for (let a = 0; a < 3; a++) {
      const ay = shoulderY + 6 + a * 16;
      const wv = Math.sin(time * 4 + a) * 4;
      ctx.beginPath();
      ctx.moveTo(-18, ay);
      ctx.lineTo(-42, ay - 10 + wv);
      ctx.lineTo(-38, ay - 2 + wv);
      ctx.lineTo(-16, ay + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Torso: traditional jiaoling youren cross-collar Hanfu
  ctx.fillStyle = flash ? '#ffffff' : pal.robeMain;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-21, shoulderY);
  ctx.lineTo(-10, shoulderY - 8);
  ctx.lineTo(10, shoulderY - 8);
  ctx.lineTo(21, shoulderY + 2);
  ctx.lineTo(18, hipY + 4);
  ctx.lineTo(-19, hipY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lapel trim & waist sash
  ctx.strokeStyle = pal.robeTrim;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-9, shoulderY - 7);
  ctx.lineTo(8, hipY - 18);
  ctx.moveTo(9, shoulderY - 7);
  ctx.lineTo(-2, shoulderY + 18);
  ctx.stroke();

  if (heroForm === 'wolf_king') {
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#070305';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, shoulderY, 23, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = pal.sashColor;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.2;
  ctx.fillRect(-18, hipY - 6, 36, 9);
  ctx.strokeRect(-18, hipY - 6, 36, 9);

  // Subtle emerald aperture shimmer when Tempest charged
  if (p.essence >= p.maxEssence && heroForm !== 'demon_ch1') {
    const pulse = 0.45 + Math.sin(time * 9) * 0.35;
    ctx.fillStyle = `rgba(110, 231, 183, ${pulse})`;
    ctx.beginPath();
    ctx.arc(0, hipY - 16, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front striking arm
  ctx.fillStyle = flash ? '#ffffff' : pal.robeMain;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.6;
  if (p.action === 'punch1' || p.action === 'punch2' || p.action === 'punch3' || p.action === 'throw') {
    const reach = p.action === 'punch3' ? 56 : p.action === 'punch2' ? 48 : 42;
    const py = p.action === 'punch2' ? shoulderY - 4 : shoulderY + 10;
    ctx.beginPath();
    ctx.roundRect(4, py - 6, reach, 13, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.skin;
    ctx.beginPath();
    ctx.arc(reach + 4, py, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (p.action === 'punch3') {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
      ctx.beginPath();
      ctx.arc(reach + 8, py, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const swing = running ? -Math.sin(runCycle) * 18 : idle ? Math.sin(time * 2.8) * 2 : 6;
    ctx.beginPath();
    ctx.moveTo(10, shoulderY + 6);
    ctx.lineTo(18 + swing, shoulderY + 34);
    ctx.lineTo(10 + swing, shoulderY + 38);
    ctx.lineTo(4, shoulderY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.skin;
    ctx.beginPath();
    ctx.arc(14 + swing, shoulderY + 38, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head & jawline (~26px head matching 148px heroic proportion)
  const headY = shoulderY - 20;
  ctx.fillStyle = flash ? '#ffffff' : pal.skin;
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-11, headY - 12);
  ctx.lineTo(11, headY - 12);
  ctx.lineTo(13, headY + 2);
  ctx.lineTo(3, headY + 14);
  ctx.lineTo(-10, headY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hair crown + bangs
  ctx.fillStyle = pal.hair;
  ctx.beginPath();
  ctx.moveTo(-13, headY + 2);
  ctx.lineTo(-13, headY - 16);
  ctx.lineTo(4, headY - 20);
  ctx.lineTo(14, headY - 9);
  ctx.lineTo(7, headY - 6);
  ctx.lineTo(1, headY - 1);
  ctx.lineTo(-7, headY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (heroForm !== 'youth_gu_yue') {
    ctx.beginPath();
    ctx.arc(-2, headY - 22, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cold piercing eye with realistic blink
  ctx.fillStyle = '#070305';
  if (blink) {
    ctx.fillRect(2, headY - 1, 7.5, 1.5);
  } else {
    ctx.fillRect(2, headY - 3, 8, 3.2);
    ctx.fillStyle = pal.eyeGlow;
    ctx.fillRect(5.5, headY - 2.3, 2.5, 2);
  }

  ctx.restore();
}

/**
 * Draws large (~145-162px humanoids, ~96-108px beasts, ~218px bosses) cel-shaded enemies
 * with thick black ink outlines and colored attire matching Batman: The Cobblebot Caper.
 */
function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const cx = e.x + e.w * 0.5;
  const by = e.y + e.h;
  const flash = e.hurtFlash > 0;
  const isBoss = e.kind === 'boss';
  const breathe = Math.sin(time * 3 + e.id) * 2;
  const blink = ((time * 0.7 + e.id * 0.37) % 4.4) < 0.14;

  ctx.save();
  ctx.translate(cx, by);

  ctx.fillStyle = 'rgba(0,0,0,0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 2, isBoss ? 52 : e.kind === 'boar' || e.kind === 'wolf' ? 40 : 26, isBoss ? 10 : 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(e.facing, 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#070305';
  ctx.lineWidth = 2.8;

  if (e.kind === 'boar') {
    // Fierce Black Boar / Wild Boar beast (~108px high, wide snout & curved tusks)
    const charge = e.state === 'chase' || e.state === 'attack' ? Math.sin(e.animTime * 16) * 8 : 0;
    ctx.fillStyle = flash ? '#ffffff' : '#2c2220';
    ctx.beginPath();
    ctx.ellipse(-4, -52 + breathe, 42, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bristled spine ridge
    ctx.fillStyle = '#141010';
    ctx.beginPath();
    ctx.moveTo(-36, -74);
    ctx.lineTo(-18, -94);
    ctx.lineTo(0, -84);
    ctx.lineTo(16, -92);
    ctx.lineTo(28, -72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Legs
    ctx.fillStyle = '#1f1715';
    ctx.fillRect(-30 + charge, -28, 12, 28);
    ctx.strokeRect(-30 + charge, -28, 12, 28);
    ctx.fillRect(14 - charge, -28, 12, 28);
    ctx.strokeRect(14 - charge, -28, 12, 28);

    // Head + tusks
    ctx.fillStyle = flash ? '#ffffff' : '#3a2b28';
    ctx.beginPath();
    ctx.arc(30, -52 + breathe, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(40, -44);
    ctx.quadraticCurveTo(58, -48, 52, -68);
    ctx.lineTo(44, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(36, -58, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'wolf') {
    // Lightning / Blood-Pup Wolf (~96px tall, agile quadruped)
    const stride = e.state === 'chase' || e.state === 'leap' ? Math.sin(e.animTime * 18) * 12 : 0;
    ctx.fillStyle = flash ? '#ffffff' : '#334155';
    ctx.beginPath();
    ctx.ellipse(-4, -46 + breathe, 38, 20, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tail
    ctx.beginPath();
    ctx.moveTo(-36, -50);
    ctx.quadraticCurveTo(-56, -68, -50, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Legs
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-26 + stride, -32, 10, 32);
    ctx.strokeRect(-26 + stride, -32, 10, 32);
    ctx.fillRect(14 - stride, -32, 10, 32);
    ctx.strokeRect(14 - stride, -32, 10, 32);

    // Wolf head & pointed ears
    ctx.fillStyle = flash ? '#ffffff' : '#475569';
    ctx.beginPath();
    ctx.moveTo(16, -64);
    ctx.lineTo(24, -84);
    ctx.lineTo(34, -64);
    ctx.lineTo(48, -54);
    ctx.lineTo(46, -44);
    ctx.lineTo(20, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(32, -58, 6, 3);
  } else if (e.kind === 'boss') {
    // Towering ~218px Grand Elder / Arc Boss
    ctx.save();
    ctx.translate(0, -148 + breathe);
    ctx.rotate(time * (e.phase === 2 ? 1.8 : 0.55));
    ctx.strokeStyle = e.phase === 2 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(245, 185, 62, 0.42)';
    ctx.lineWidth = e.phase === 2 ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const cw = Math.sin(time * 4.5) * 12;
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(-28, -168);
    ctx.quadraticCurveTo(-72, -102 + cw, -84, -8 + cw);
    ctx.lineTo(-20, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = flash ? '#ffffff' : '#ede3cf';
    ctx.beginPath();
    ctx.moveTo(-36, -168 + breathe);
    ctx.lineTo(36, -168 + breathe);
    ctx.lineTo(34, 0);
    ctx.lineTo(-34, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d97706';
    ctx.fillRect(-35, -92 + breathe, 70, 14);
    ctx.strokeRect(-35, -92 + breathe, 70, 14);

    // Head + beard + crown
    ctx.fillStyle = '#e4cfbd';
    ctx.beginPath();
    ctx.arc(0, -188 + breathe, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-13, -176 + breathe);
    ctx.lineTo(0, -124 + breathe);
    ctx.lineTo(13, -176 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-14, -202 + breathe);
    ctx.lineTo(-16, -220 + breathe);
    ctx.lineTo(0, -226 + breathe);
    ctx.lineTo(16, -220 + breathe);
    ctx.lineTo(14, -202 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Halberd
    const wind = e.state === 'windup';
    const atk = e.state === 'attack';
    ctx.save();
    ctx.translate(18, -124 + breathe);
    if (wind) ctx.rotate(-2.1);
    else if (atk) ctx.rotate(0.55);
    else ctx.rotate(-0.45);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(134, 0);
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#070305';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(156, 0);
    ctx.lineTo(118, -16);
    ctx.lineTo(108, 0);
    ctx.lineTo(98, 32);
    ctx.quadraticCurveTo(128, 18, 156, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    // Humanoid enemies (~144–162px tall!)
    const isShield = e.kind === 'shield' || e.kind === 'guard';
    const isAcolyte = e.kind === 'acolyte';
    const isWarden = e.kind === 'warden' || e.kind === 'assassin';
    const isPuppet = e.kind === 'puppet';
    const stride = e.state === 'patrol' || e.state === 'chase' ? Math.sin(e.animTime * 11) * 16 : 0;

    let bodyColor = '#d6cfc4';
    let trimColor = '#334155';
    let hairColor = '#0f172a';
    if (e.kind === 'shield') {
      bodyColor = '#573619';
      trimColor = '#f59e0b';
    } else if (e.kind === 'guard') {
      bodyColor = '#1e3a5f';
      trimColor = '#93c5fd';
    } else if (isAcolyte) {
      bodyColor = '#134e4a';
      trimColor = '#fbbf24';
    } else if (e.kind === 'warden') {
      bodyColor = '#0f2d34';
      trimColor = '#5eead4';
    } else if (e.kind === 'assassin') {
      bodyColor = '#1f1628';
      trimColor = '#e11d48';
    } else if (isPuppet) {
      bodyColor = '#4a3423';
      trimColor = '#a855f7';
    }

    const hipY = -56;
    const shY = isShield ? -118 : -110;
    const hY = isShield ? -138 : -130;

    // Legs
    ctx.fillStyle = '#141821';
    ctx.beginPath();
    ctx.roundRect(-14 + stride * 0.5, hipY, 13, 56, 4);
    ctx.roundRect(2 - stride * 0.5, hipY, 13, 56, 4);
    ctx.fill();
    ctx.stroke();

    // Torso tunic
    ctx.fillStyle = flash ? '#ffffff' : bodyColor;
    const tw = isShield ? 24 : 18;
    ctx.beginPath();
    ctx.moveTo(-tw, shY + breathe);
    ctx.lineTo(tw, shY + breathe);
    ctx.lineTo(tw - 2, hipY + 12);
    ctx.lineTo(-tw + 2, hipY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = trimColor;
    ctx.fillRect(-tw + 2, hipY - 4, (tw - 2) * 2, 8);

    // Head
    ctx.fillStyle = isPuppet ? '#a88f75' : '#e6d3c1';
    ctx.beginPath();
    ctx.arc(0, hY + breathe, isShield ? 15 : 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isAcolyte) {
      ctx.fillStyle = '#f5f0e1';
      ctx.beginPath();
      ctx.moveTo(-16, hY + 2 + breathe);
      ctx.lineTo(0, hY - 26 + breathe);
      ctx.lineTo(16, hY + 2 + breathe);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.arc(0, hY - 5 + breathe, isShield ? 15 : 13, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-4, hY - 22 + breathe, 8, 7);
    }

    // Eye
    ctx.fillStyle = '#070305';
    ctx.fillRect(3, hY - 2 + breathe, 6, blink ? 1.5 : 3);

    // Weapons / Shield
    const wind = e.state === 'windup';
    const atk = e.state === 'attack';
    if (isShield && e.shielded && e.state !== 'guardBreak') {
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(16, shY - 6, 18, 96, 5);
      ctx.fill();
      ctx.stroke();
    } else if (isAcolyte) {
      for (let i = 0; i < 2; i++) {
        const a = time * (wind ? 10 : 3.2) + i * Math.PI;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(Math.cos(a) * 28 - 4, -84 + Math.sin(a) * 14, 8, 16);
      }
    } else if (isWarden) {
      ctx.fillStyle = wind ? '#fef08a' : e.kind === 'assassin' ? '#f43f5e' : '#14b8a6';
      ctx.beginPath();
      ctx.moveTo(14, -88 + breathe);
      ctx.arc(14, -88 + breathe, 24, -1.0, 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = wind ? '#fef08a' : '#e2e8f0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(10, -86 + breathe);
      if (wind) ctx.lineTo(-14, -138);
      else if (atk) ctx.lineTo(66, -80);
      else ctx.lineTo(44, -98);
      ctx.stroke();
    }
  }

  // Telegraph glint star
  if (e.state === 'windup') {
    const gy = isBoss ? -192 : e.kind === 'boar' || e.kind === 'wolf' ? -88 : -144;
    const gx = isBoss ? 24 : 20;
    const sr = 9 + Math.sin(time * 28) * 3;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(gx, gy - sr * 1.6);
    ctx.lineTo(gx + sr * 0.4, gy - sr * 0.4);
    ctx.lineTo(gx + sr * 1.6, gy);
    ctx.lineTo(gx + sr * 0.4, gy + sr * 0.4);
    ctx.lineTo(gx, gy + sr * 1.6);
    ctx.lineTo(gx - sr * 0.4, gy + sr * 0.4);
    ctx.lineTo(gx - sr * 1.6, gy);
    ctx.lineTo(gx - sr * 0.4, gy - sr * 0.4);
    ctx.closePath();
    ctx.fill();
  }

  if (e.state === 'guardBreak') {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -e.h - 16, 22, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

  if (!isBoss && e.hp < e.maxHp) {
    const bw = 54;
    const bh = 6;
    const bx = cx - bw * 0.5;
    const barY = e.y - 18;
    ctx.fillStyle = 'rgba(8, 3, 5, 0.85)';
    ctx.fillRect(bx - 1, barY - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx, barY, bw * Math.max(0, e.hp / e.maxHp), bh);
  }
}

function drawSlashArc(ctx: CanvasRenderingContext2D, arc: SlashArc) {
  const a = arc.life / arc.maxLife;
  ctx.save();
  ctx.translate(arc.x, arc.y);
  ctx.scale(arc.facing, 1);
  ctx.globalAlpha = a;
  ctx.lineCap = 'round';
  ctx.strokeStyle = arc.color;
  ctx.lineWidth = arc.thickness * a;
  ctx.beginPath();
  ctx.arc(0, 0, arc.radius, arc.startAngle, arc.endAngle);
  ctx.stroke();

  ctx.strokeStyle = arc.coreColor;
  ctx.lineWidth = arc.thickness * 0.42 * a;
  ctx.beginPath();
  ctx.arc(0, 0, arc.radius + 2, arc.startAngle + 0.12, arc.endAngle - 0.12);
  ctx.stroke();
  ctx.restore();
}

function drawProjectile(ctx: CanvasRenderingContext2D, proj: Projectile) {
  ctx.save();
  ctx.translate(proj.x, proj.y);
  ctx.rotate(proj.angle);

  if (proj.kind === 'moonblade') {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#fff1f2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, proj.r + 3, -Math.PI * 0.78, Math.PI * 0.78);
    ctx.arc(5, 0, proj.r - 1, Math.PI * 0.65, -Math.PI * 0.65, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'bolt') {
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-4, -7);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-4, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'fan') {
    ctx.fillStyle = '#14b8a6';
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 15, -1.1, 1.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'wave') {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(16, 20);
    ctx.quadraticCurveTo(22, -24, -4, -36);
    ctx.quadraticCurveTo(-18, -8, -12, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-16, -3.5, 32, 7);
  }
  ctx.restore();
}

function drawParticle(ctx: CanvasRenderingContext2D, pt: Particle) {
  const t = Math.max(0, pt.life / pt.maxLife);
  ctx.save();
  ctx.globalAlpha = pt.alpha * t;
  ctx.translate(pt.x, pt.y);
  ctx.rotate(pt.angle);
  if (pt.shape === 'ring') {
    ctx.strokeStyle = pt.color;
    ctx.lineWidth = 4 * t;
    ctx.beginPath();
    ctx.arc(0, 0, pt.size * (1 + (1 - t) * 2.2), 0, Math.PI * 2);
    ctx.stroke();
  } else if (pt.shape === 'spark') {
    ctx.fillStyle = pt.color;
    ctx.fillRect(-pt.size * 1.8, -pt.size * 0.35, pt.size * 3.6, pt.size * 0.7);
  } else if (pt.shape === 'shard') {
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.moveTo(0, -pt.size);
    ctx.lineTo(pt.size * 0.8, pt.size * 0.4);
    ctx.lineTo(-pt.size * 0.7, pt.size * 0.8);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(0, 0, pt.size * t, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderRiverOfTime(ctx: CanvasRenderingContext2D, w: number, h: number, r: RiverState, time: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#041214');
  bg.addColorStop(0.32, '#093033');
  bg.addColorStop(0.5, '#0f5249');
  bg.addColorStop(0.68, '#093033');
  bg.addColorStop(1, '#041012');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  for (let i = 0; i < 14; i++) {
    const baseY = 95 + (i / 13) * (h - 190);
    const speed = 380 + (i % 5) * 140;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(253, 224, 71, 0.28)' : 'rgba(110, 231, 183, 0.34)';
    ctx.lineWidth = 3 + (i % 4) * 2.4;
    ctx.beginPath();
    for (let x = 0; x <= w + 60; x += 60) {
      const wy = baseY + Math.sin((x + time * speed) * 0.008 + i) * 18;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(w * 0.78, h * 0.5);
  ctx.rotate(-time * 0.75);
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.14)';
  ctx.lineWidth = 3;
  ctx.setLineDash([45, 28]);
  ctx.beginPath();
  ctx.arc(0, 0, 290, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  for (const g of r.gates) {
    if (g.passed) continue;
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.strokeStyle = '#fde68a';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 22;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, g.r * 0.38, g.r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(254, 243, 199, 0.14)';
    ctx.fill();
    ctx.restore();
  }

  for (const ob of r.obstacles) {
    if (ob.hit) continue;
    ctx.save();
    ctx.translate(ob.x, ob.y);
    ctx.rotate(ob.angle);
    ctx.shadowColor = '#dc2626';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -ob.r);
    ctx.lineTo(ob.r * 0.78, -ob.r * 0.25);
    ctx.lineTo(ob.r * 0.52, ob.r * 0.85);
    ctx.lineTo(-ob.r * 0.68, ob.r * 0.52);
    ctx.lineTo(-ob.r * 0.85, -ob.r * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const px = 220;
  const py = r.playerY;
  ctx.save();
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.68)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const tx = px - i * 16;
    const ty = py - 8 + Math.sin(time * 14 - i * 0.55) * (6 + i * 0.7);
    if (i === 0) ctx.moveTo(tx, ty);
    else ctx.lineTo(tx, ty);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.68)';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const tx = px - i * 16;
    const ty = py + 8 + Math.cos(time * 14 - i * 0.55) * (6 + i * 0.7);
    if (i === 0) ctx.moveTo(tx, ty);
    else ctx.lineTo(tx, ty);
  }
  ctx.stroke();
  ctx.restore();

  if (r.invuln <= 0 || Math.floor(time * 18) % 2 === 0) {
    const tilt = Math.PI * 0.5 + Math.max(-0.4, Math.min(0.4, r.playerVy * 0.0009));
    drawSpringAutumnCicada(ctx, px, py, 0.52, r.wingPhase, 1.25, tilt);
  }

  const endFade = Math.max(0, (r.elapsed - (r.duration - 1.2)) / 1.2);
  const flashA = Math.min(1, r.flash + endFade);
  if (flashA > 0.01) {
    ctx.fillStyle = `rgba(236, 253, 245, ${flashA})`;
    ctx.fillRect(0, 0, w, h);
  }
}
