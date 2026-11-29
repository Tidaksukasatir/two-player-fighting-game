// Ember Clash — everything the eye sees: the dusk arena, the two fighters in
// their poses, the projectiles and sparks, the health bars, the timer and the
// round banners. All art is drawn from code; the game loads no images.
import { FIGHTER, GROUND_Y, ROUND_TIME, VIEW_H, VIEW_W } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStage(ctx, time) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#160b2e');
  sky.addColorStop(0.45, '#3d1c4d');
  sky.addColorStop(0.75, '#8a3a2e');
  sky.addColorStop(1, '#c65a2e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 560);
  // Low sun.
  const sun = ctx.createRadialGradient(640, 470, 10, 640, 470, 190);
  sun.addColorStop(0, 'rgba(255, 190, 90, 0.95)');
  sun.addColorStop(0.45, 'rgba(255, 140, 60, 0.45)');
  sun.addColorStop(1, 'rgba(255, 140, 60, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(420, 250, 440, 340);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(640, 478, 62, 0, Math.PI * 2);
  ctx.fill();
  // Two ridges of mountains.
  ctx.fillStyle = '#2a1745';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  const peaks1 = [[0, 520], [140, 430], [260, 500], [420, 410], [560, 505], [720, 440], [880, 510], [1040, 420], [1180, 500], [1280, 460], [1280, 560]];
  for (const [x, y] of peaks1) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1030';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  const peaks2 = [[0, 540], [180, 480], [360, 535], [540, 470], [760, 540], [960, 485], [1140, 535], [1280, 495], [1280, 560]];
  for (const [x, y] of peaks2) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  // Arena floor.
  const floor = ctx.createLinearGradient(0, 556, 0, VIEW_H);
  floor.addColorStop(0, '#4a4360');
  floor.addColorStop(0.12, '#3a3348');
  floor.addColorStop(1, '#221d2e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 556, VIEW_W, VIEW_H - 556);
  ctx.fillStyle = '#5a5170';
  ctx.fillRect(0, 556, VIEW_W, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 2;
  for (let x = 80; x < VIEW_W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 566);
    ctx.lineTo(x - 30, VIEW_H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 648);
  ctx.lineTo(VIEW_W, 648);
  ctx.stroke();
  // Centre emblem: a thin ring on the floor, nothing more.
  ctx.save();
  ctx.translate(640, 648);
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = '#8a7a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawBrazier(ctx, 92, 556, 'fire', time);
  drawBrazier(ctx, 1188, 556, 'ice', time);
}

function drawBrazier(ctx, x, baseY, kind, time) {
  ctx.fillStyle = '#2e283e';
  ctx.beginPath();
  ctx.moveTo(x - 26, baseY);
  ctx.lineTo(x - 16, baseY - 58);
  ctx.lineTo(x + 16, baseY - 58);
  ctx.lineTo(x + 26, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a4360';
  ctx.fillRect(x - 30, baseY - 66, 60, 10);
  if (kind === 'fire') {
    const flick = Math.sin(time * 9 + x) * 3 + Math.sin(time * 17) * 2;
    ctx.fillStyle = '#ff7a2c';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 66);
    ctx.quadraticCurveTo(x - 16, baseY - 92 - flick, x, baseY - 112 - flick);
    ctx.quadraticCurveTo(x + 16, baseY - 92 - flick, x, baseY - 66);
    ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 66);
    ctx.quadraticCurveTo(x - 8, baseY - 84, x, baseY - 98 - flick * 0.5);
    ctx.quadraticCurveTo(x + 8, baseY - 84, x, baseY - 66);
    ctx.fill();
  } else {
    ctx.fillStyle = '#6fd8ff';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 66);
    ctx.lineTo(x - 12, baseY - 100);
    ctx.lineTo(x, baseY - 118);
    ctx.lineTo(x + 12, baseY - 100);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath();
    ctx.moveTo(x - 14, baseY - 66);
    ctx.lineTo(x - 20, baseY - 88);
    ctx.lineTo(x - 8, baseY - 92);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 14, baseY - 66);
    ctx.lineTo(x + 20, baseY - 88);
    ctx.lineTo(x + 8, baseY - 92);
    ctx.closePath();
    ctx.fill();
  }
}

/** Pose numbers for one fighter, from its state and attack clock. */
function poseOf(f) {
  const p = { crouch: 0, lean: 0, armExt: 0, legExt: 0, jump: 0, win: 0, fall: f.fall };
  if (f.state === 'block') { p.crouch = 1; p.lean = -0.08; }
  else if (f.state === 'hit') { p.lean = -0.16; }
  else if (f.state === 'walk') { p.lean = 0.07; }
  else if (f.state === 'jump') { p.jump = 1; }
  else if (f.state === 'win') { p.win = 1; p.lean = 0.05; }
  if (f.state === 'attack' && f.attack) {
    const { move, t } = f.attack;
    const total = move.startup + move.active + move.recovery;
    const ext = t < move.startup ? (t / move.startup) * 0.45
      : t < move.startup + move.active ? 1
      : 1 - ((t - move.startup - move.active) / move.recovery) * 0.8;
    if (move.name === 'jab') { p.armExt = ext; p.lean = 0.12 * ext; }
    else if (move.name === 'kick') { p.legExt = ext; p.lean = 0.1 * ext; }
    else if (move.name === 'special') { p.armExt = ext * 0.75; p.lean = 0.08 * ext; }
  }
  return p;
}

function drawFighter(ctx, f, time) {
  const c = f.def.colors;
  const p = poseOf(f);
  // Ground shadow: smaller and fainter the higher the jump.
  const airH = Math.max(0, GROUND_Y - f.y);
  ctx.save();
  ctx.globalAlpha = 0.35 * (1 - Math.min(0.6, airH / 300));
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 8, 52 - Math.min(18, airH / 12), 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  if (p.fall > 0) ctx.rotate(-p.fall * Math.PI * 0.5);
  const crouchDrop = p.crouch * 20;
  const bounce = p.win ? -Math.abs(Math.sin(time * 6)) * 6 : 0;
  ctx.translate(0, crouchDrop + bounce);
  ctx.rotate(p.lean);

  const hipY = -96;
  const shoulderY = -148;
  const headY = -166;
  const legColor = c.dark;
  const skinArm = c.body;

  // Back leg.
  ctx.strokeStyle = legColor;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (p.jump) { ctx.moveTo(0, hipY); ctx.lineTo(-16, -46); ctx.lineTo(-8, -22); }
  else { ctx.moveTo(0, hipY); ctx.lineTo(-20, -48); ctx.lineTo(-32, 0); }
  ctx.stroke();
  // Front leg (extends on a kick).
  ctx.beginPath();
  if (p.legExt > 0) {
    const fx = 28 + p.legExt * 96;
    const fy = -58 + p.legExt * 6;
    ctx.moveTo(0, hipY);
    ctx.lineTo(fx, fy);
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + 16, fy + 4);
  } else if (p.jump) {
    ctx.moveTo(0, hipY);
    ctx.lineTo(16, -48);
    ctx.lineTo(12, -24);
  } else {
    ctx.moveTo(0, hipY);
    ctx.lineTo(16, -50);
    ctx.lineTo(30, 0);
  }
  ctx.stroke();
  // Feet.
  ctx.fillStyle = c.dark;
  if (p.legExt > 0) {
    ctx.beginPath();
    ctx.ellipse(28 + p.legExt * 96 + 18, -54 + p.legExt * 6, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(-32, -2, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (p.legExt === 0) {
    ctx.beginPath();
    ctx.ellipse(30, -2, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Torso.
  ctx.fillStyle = c.body;
  ctx.beginPath();
  ctx.moveTo(-22, hipY + 4);
  ctx.quadraticCurveTo(-28, -122, -24, shoulderY);
  ctx.lineTo(24, shoulderY);
  ctx.quadraticCurveTo(28, -122, 22, hipY + 4);
  ctx.closePath();
  ctx.fill();
  // Belt and chest mark.
  ctx.fillStyle = c.accent;
  ctx.fillRect(-23, -104, 46, 8);
  ctx.beginPath();
  ctx.arc(4, -130, 6, 0, Math.PI * 2);
  ctx.fill();

  // Back arm (guard).
  ctx.strokeStyle = skinArm;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-2, shoulderY + 6);
  ctx.lineTo(-16, -118);
  ctx.lineTo(-6, -102);
  ctx.stroke();
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.arc(-6, -102, 8, 0, Math.PI * 2);
  ctx.fill();

  // Front arm: guard, punch, or thrust for a special.
  const fistX = p.win ? 6 : 28 + p.armExt * 74;
  const fistY = p.win ? -206 : -132 - p.armExt * 4;
  ctx.strokeStyle = skinArm;
  ctx.lineWidth = 12;
  ctx.beginPath();
  if (p.win) { ctx.moveTo(8, shoulderY + 4); ctx.lineTo(8, -176); ctx.lineTo(fistX, fistY); }
  else if (p.crouch) { ctx.moveTo(8, shoulderY + 4); ctx.lineTo(22, -128); ctx.lineTo(30, -138); }
  else { ctx.moveTo(8, shoulderY + 4); ctx.lineTo(fistX, fistY); }
  ctx.stroke();
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.arc(p.crouch ? 30 : fistX, p.crouch ? -138 : fistY, 9, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  ctx.fillStyle = c.body;
  ctx.beginPath();
  ctx.arc(8, headY, 21, 0, Math.PI * 2);
  ctx.fill();
  // Headband.
  ctx.fillStyle = c.accent;
  ctx.fillRect(-12, headY - 12, 42, 6);
  // Eye.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(16, headY - 2, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14101f';
  ctx.beginPath();
  ctx.arc(17.5, headY - 2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Crest: flame for Ember, ice spikes for Frost.
  if (f.def.name === 'EMBER') {
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(8, headY - 18);
    ctx.quadraticCurveTo(-6, headY - 34, 4, headY - 46);
    ctx.quadraticCurveTo(10, headY - 34, 20, headY - 40);
    ctx.quadraticCurveTo(26, headY - 28, 20, headY - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(8, headY - 18);
    ctx.quadraticCurveTo(2, headY - 30, 8, headY - 38);
    ctx.quadraticCurveTo(14, headY - 30, 16, headY - 18);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#e8fbff';
    for (const [dx, h] of [[-8, 22], [2, 30], [13, 22]]) {
      ctx.beginPath();
      ctx.moveTo(8 + dx - 5, headY - 16);
      ctx.lineTo(8 + dx, headY - 16 - h);
      ctx.lineTo(8 + dx + 5, headY - 16);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // Hit flash: a white sheet over the body for a frame or two.
  if (f.flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.6, f.flash * 7);
    ctx.fillStyle = '#ffffff';
    rr(ctx, f.x - 46, f.y - FIGHTER.height - 6, 92, FIGHTER.height + 6, 18);
    ctx.fill();
    ctx.restore();
  }
}

function drawProjectile(ctx, p, time) {
  const flick = 1 + Math.sin(time * 22 + p.x * 0.05) * 0.12;
  ctx.save();
  // Trail.
  for (let i = 3; i >= 1; i -= 1) {
    ctx.globalAlpha = 0.28 - i * 0.06;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x - Math.sign(p.vx) * i * 16, p.y, (10 - i * 2) * flick, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 18 * flick);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.4, p.color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 18 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBar(ctx, x, y, w, h, frac, ghostFrac, fill, ghost, fromRight) {
  ctx.fillStyle = '#0d0a1a';
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  ctx.fill();
  ctx.fillStyle = '#3a0f14';
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  const gx = fromRight ? x + w - ghostFrac * w : x;
  ctx.fillStyle = ghost;
  rr(ctx, gx, y, Math.max(0, ghostFrac * w), h, 4);
  ctx.fill();
  const fx = fromRight ? x + w - frac * w : x;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, fill);
  grad.addColorStop(1, fill);
  ctx.fillStyle = grad;
  rr(ctx, fx, y, Math.max(0, frac * w), h, 4);
  ctx.fill();
}

function drawHud(ctx, s) {
  const f1 = s.f1;
  const f2 = s.f2;
  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.font = '700 17px Arial, sans-serif';
  ctx.fillStyle = f1.def.colors.light;
  ctx.textAlign = 'left';
  ctx.fillText('P1 · EMBER', 40, 20);
  ctx.fillStyle = f2.def.colors.light;
  ctx.textAlign = 'right';
  ctx.fillText('FROST · P2', 1240, 20);
  // Health bars.
  drawBar(ctx, 40, 28, 520, 26, f1.hp / 100, f1.ghostHp / 100, '#ff5a2c', '#ffd9c9', false);
  drawBar(ctx, 720, 28, 520, 26, f2.hp / 100, f2.ghostHp / 100, '#2fb8e8', '#d5f2ff', true);
  // Round pips.
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.arc(48 + i * 22, 68, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < f1.roundsWon ? '#ffd23c' : '#241f30';
    ctx.fill();
    ctx.strokeStyle = '#8d84b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1232 - i * 22, 68, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < f2.roundsWon ? '#ffd23c' : '#241f30';
    ctx.fill();
    ctx.stroke();
  }
  // Meter bars.
  const m1 = f1.meter / 100;
  const m2 = f2.meter / 100;
  ctx.fillStyle = '#0d0a1a';
  rr(ctx, 96, 62, 264, 10, 5);
  ctx.fill();
  ctx.fillStyle = f1.def.colors.meter;
  rr(ctx, 96, 62, Math.max(0, m1 * 264), 10, 5);
  ctx.fill();
  ctx.fillStyle = '#0d0a1a';
  rr(ctx, 920, 62, 264, 10, 5);
  ctx.fill();
  ctx.fillStyle = f2.def.colors.meter;
  rr(ctx, 920 + (1 - m2) * 264, 62, Math.max(0, m2 * 264), 10, 5);
  ctx.fill();
  if (f1.meter >= 25) {
    ctx.font = '700 11px Arial, sans-serif';
    ctx.fillStyle = '#ffd23c';
    ctx.textAlign = 'left';
    ctx.fillText('SPECIAL READY [H]', 368, 71);
  }
  if (f2.meter >= 25) {
    ctx.font = '700 11px Arial, sans-serif';
    ctx.fillStyle = '#ffd23c';
    ctx.textAlign = 'right';
    ctx.fillText('[;] SPECIAL READY', 912, 71);
  }
  // Timer.
  ctx.fillStyle = '#0d0a1a';
  ctx.beginPath();
  ctx.arc(640, 42, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8d84b8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(s.timer))), 640, 51);
  ctx.font = '700 12px Arial, sans-serif';
  ctx.fillStyle = '#b8aee0';
  ctx.fillText(`ROUND ${s.round}`, 640, 88);
}

function drawBanner(ctx, text, sub, color, scale) {
  ctx.save();
  ctx.translate(640, 300);
  ctx.scale(scale, scale);
  ctx.font = '900 84px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#0d0a1a';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  if (sub) {
    ctx.font = '700 24px Arial, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 0, 52);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, 0, 52);
  }
  ctx.restore();
}

function drawTitle(ctx, s, time) {
  drawFighter(ctx, s.f1, time);
  drawFighter(ctx, s.f2, time);
  // Title: two words, one gap, never overlapping (right-aligned EMBER ends
  // before left-aligned CLASH begins).
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.font = '900 96px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ff5a2c';
  ctx.fillText('EMBER', 626, 210);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2fb8e8';
  ctx.fillText('CLASH', 654, 210);
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.font = '700 20px Arial, sans-serif';
  ctx.fillStyle = '#b8aee0';
  ctx.fillText('A  T W O - P L A Y E R  E L E M E N T A L  D U E L', 640, 252);
  // Controls, as two centred lines so the fighters stand fully visible.
  ctx.font = '700 17px Arial, sans-serif';
  ctx.fillStyle = '#ff9a3c';
  ctx.fillText('P1 EMBER —  A / D move · W jump · S block · F jab · G kick · H fireball', 640, 292);
  ctx.fillStyle = '#9be8ff';
  ctx.fillText('P2 FROST —  ← / → move · ↑ jump · ↓ block · K jab · L kick · ; ice shard', 640, 320);
  const blink = Math.sin(time * 4) > -0.2;
  if (blink) {
    ctx.font = '900 26px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('PRESS ENTER TO FIGHT', 640, 668);
  }
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = '#8d84b8';
  ctx.fillText('Best of 3 rounds · 60 seconds · First to 2 round wins', 640, 696);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen, time) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      ctx.save();
      if (state.shake > 0.3) {
        ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
      }
      drawStage(ctx, time);
      for (const p of state.projectiles) drawProjectile(ctx, p, time);
      drawFighter(ctx, state.f1, time);
      drawFighter(ctx, state.f2, time);
      state.particles.draw(ctx);
      ctx.restore();

      if (screen === SCREEN_TITLE) {
        drawHud(ctx, state);
        drawTitle(ctx, state, time);
        return;
      }
      drawHud(ctx, state);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(13,10,26,0.72)';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.textAlign = 'center';
        ctx.font = '900 64px "Arial Black", Arial, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('PAUSED', 640, 330);
        ctx.font = '700 22px Arial, sans-serif';
        ctx.fillStyle = '#b8aee0';
        ctx.fillText('Press P to resume', 640, 372);
        return;
      }
      if (state.phase === 'intro' && state.banner) {
        const pop = state.phaseT < 0.2 ? 0.7 + (state.phaseT / 0.2) * 0.3 : 1;
        const color = state.banner === 'FIGHT!' ? '#ffd23c' : '#ffffff';
        drawBanner(ctx, state.banner, null, color, pop);
      } else if (state.phase === 'roundEnd' && state.banner) {
        const pop = state.phaseT < 0.18 ? 0.6 + (state.phaseT / 0.18) * 0.4 : 1;
        const color = state.banner === 'K.O.!' ? '#ff3b30' : state.banner === 'DRAW' ? '#b8aee0' : '#ffffff';
        const sub = state.winner === null ? null : `${state.winner === 0 ? 'EMBER' : 'FROST'} takes the round`;
        drawBanner(ctx, state.banner, sub, color, pop);
      } else if (state.phase === 'matchEnd' && state.banner) {
        const winner = state.winner === 0 ? state.f1 : state.f2;
        drawBanner(ctx, `${winner.def.name} WINS!`, 'Press ENTER to fight again', winner.def.colors.light, 1);
      }
    },
  };
}
