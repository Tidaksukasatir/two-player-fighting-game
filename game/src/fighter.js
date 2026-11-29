// Ember Clash — one fighter: its body, its state machine and its hitboxes.
// A fighter is a small state machine: idle, walk, jump, block, attack, hit,
// blockstun, ko, win. Attacks are data (moves.js); this file runs them, and the
// world resolves what they hit. Inputs arrive as one frame's intent:
//   { move (-1, 0 or 1, screen-relative), jump, down, jab, kick, special }
// where jump/jab/kick/special are edges (true only on the frame pressed).
import { FIGHTER, GROUND_Y } from './config.js';
import { MOVES } from './moves.js';

const BUFFER_WINDOW = 0.15;

/** A fighter's definition: its name and its colours. */
export function createFighter(def, x, facing) {
  const f = {
    def,
    x, y: GROUND_Y, vx: 0, vy: 0, facing,
    hp: FIGHTER.maxHp, meter: 0, ghostHp: FIGHTER.maxHp,
    state: 'idle', stateT: 0,
    attack: null, cooldown: 0, roundsWon: 0,
    buffer: null, onGround: true, fall: 0, flash: 0,
  };
  return f;
}

/** Reset a fighter for a new round (rounds won and meter carry as the match says). */
export function startRound(f, x, facing, keepMeter) {
  f.x = x;
  f.y = GROUND_Y;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.hp = FIGHTER.maxHp;
  f.ghostHp = FIGHTER.maxHp;
  if (!keepMeter) f.meter = 0;
  f.state = 'idle';
  f.stateT = 0;
  f.attack = null;
  f.cooldown = 0;
  f.buffer = null;
  f.onGround = true;
  f.fall = 0;
  f.flash = 0;
}

function startAttack(f, kind) {
  const move = MOVES[kind];
  if (kind === 'special') {
    f.meter -= move.cost;
    f.cooldown = move.cooldown;
  }
  f.attack = { move, t: 0, hasHit: false, fired: false };
  f.state = 'attack';
  f.stateT = 0;
  f.vx = 0;
}

/** The body box an attack or a projectile tests against. */
export function bodyBox(f) {
  const h = f.state === 'block' ? 150 : FIGHTER.height;
  return { x: f.x - FIGHTER.width / 2, y: f.y - h, w: FIGHTER.width, h };
}

/** The active hitbox of the fighter's attack, or null when it has none. */
export function attackHitbox(f) {
  if (f.state !== 'attack' || f.attack === null) return null;
  const { move, t } = f.attack;
  if (move.range === 0) return null;
  if (t < move.startup || t >= move.startup + move.active) return null;
  const front = f.x + f.facing * 8;
  return {
    x: f.facing === 1 ? front : front - move.range,
    y: f.y - 158,
    w: move.range,
    h: 118,
    move,
  };
}

/** True while the fighter is holding a guard that faces the attacker. */
export function isBlocking(f) {
  return f.state === 'block';
}

/**
 * Apply a landed move to this fighter. Returns true when it knocked them out.
 * `attackerFacing` is the direction the hit came from, for the knockback.
 */
export function applyHit(f, move, blocked, attackerFacing) {
  if (blocked) {
    f.hp = Math.max(0, f.hp - move.chip);
    f.state = 'blockstun';
    f.stateT = move.blockstun;
    f.vx = attackerFacing * 90;
    f.meter = Math.min(FIGHTER.maxMeter, f.meter + 3);
    f.flash = 0.05;
  } else {
    f.hp = Math.max(0, f.hp - move.damage);
    f.state = 'hit';
    f.stateT = move.hitstun;
    f.vx = attackerFacing * move.knockback;
    f.meter = Math.min(FIGHTER.maxMeter, f.meter + 4);
    f.flash = 0.09;
  }
  f.attack = null;
  if (f.hp <= 0) {
    f.state = 'ko';
    f.stateT = 0;
    f.fall = 0;
    return true;
  }
  return false;
}

/** Advance one fighter one fixed step. Returns { specialFired, landed }. */
export function updateFighter(f, intent, opp, dt) {
  const out = { specialFired: false, landed: false };
  if (f.cooldown > 0) f.cooldown -= dt;
  if (f.flash > 0) f.flash -= dt;
  if (f.buffer !== null) {
    f.buffer.t -= dt;
    if (f.buffer.t <= 0) f.buffer = null;
  }

  // Record this frame's attack edge so a press during recovery still comes out.
  if (intent.jab) f.buffer = { kind: 'jab', t: BUFFER_WINDOW };
  else if (intent.kick) f.buffer = { kind: 'kick', t: BUFFER_WINDOW };
  else if (intent.special) f.buffer = { kind: 'special', t: BUFFER_WINDOW };

  if (f.state === 'ko') {
    f.fall = Math.min(1, f.fall + dt / 0.45);
    f.vx *= 0.8;
    f.x += f.vx * dt;
    return out;
  }
  if (f.state === 'win') {
    f.vx = 0;
    return out;
  }

  // Face the opponent while standing and free.
  if (f.onGround && f.state !== 'attack' && f.state !== 'hit' && f.state !== 'blockstun') {
    f.facing = opp.x >= f.x ? 1 : -1;
  }

  if (f.state === 'hit' || f.state === 'blockstun') {
    f.stateT -= dt;
    f.x += f.vx * dt;
    f.vx *= 0.86;
    if (f.stateT <= 0) {
      f.state = 'idle';
      f.vx = 0;
    }
    return out;
  }

  if (f.state === 'attack') {
    const a = f.attack;
    a.t += dt;
    const { move } = a;
    if (a.t < move.startup) f.x += f.facing * move.lunge * (dt / Math.max(move.startup, 0.01));
    if (move.name === 'special' && !a.fired && a.t >= move.startup) {
      a.fired = true;
      out.specialFired = true;
    }
    if (a.t >= move.startup + move.active + move.recovery) {
      f.attack = null;
      f.state = 'idle';
    }
    return out;
  }

  const away = intent.move !== 0 && intent.move !== f.facing;
  const wantBlock = f.onGround && (intent.down || away);
  if (f.state === 'block') {
    if (!wantBlock) f.state = 'idle';
    return out;
  }
  if (wantBlock) {
    f.state = 'block';
    f.vx = 0;
    return out;
  }

  // Free and standing: spend a buffered attack, jump, or walk.
  if (f.buffer !== null && f.onGround) {
    const kind = f.buffer.kind;
    if (kind !== 'special' || (f.meter >= MOVES.special.cost && f.cooldown <= 0)) {
      f.buffer = null;
      startAttack(f, kind);
      return out;
    }
    if (kind === 'special') f.buffer = null;
  }
  if (intent.jump && f.onGround) {
    f.vy = FIGHTER.jumpVel;
    f.onGround = false;
    f.state = 'jump';
    return out;
  }
  if (f.onGround) {
    f.vx = intent.move * FIGHTER.walkSpeed;
    f.x += f.vx * dt;
    f.state = intent.move !== 0 ? 'walk' : 'idle';
  } else {
    f.vx = intent.move * FIGHTER.walkSpeed * 0.85;
    f.x += f.vx * dt;
  }

  if (!f.onGround) {
    f.vy += FIGHTER.gravity * dt;
    f.y += f.vy * dt;
    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      f.vy = 0;
      f.onGround = true;
      f.state = 'idle';
      out.landed = true;
    }
  }
  return out;
}
