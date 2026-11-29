// Ember Clash — the match: two fighters, rounds, the clock, hitstop, and the
// rules that turn an attack into damage. The world owns the fighters, the
// projectiles and the particles, and advances them all one fixed step at a
// time. It returns an event bitmask each step so the shell can play sounds
// and announce what happened.
import { FIGHTER, GROUND_Y, ROUND_TIME, ROUNDS_TO_WIN, VIEW_W } from './config.js';
import { MOVES } from './moves.js';
import { applyHit, attackHitbox, bodyBox, createFighter, startRound, updateFighter } from './fighter.js';
import { boxesOverlap, createProjectile, projectileBox, stepProjectile } from './projectiles.js';
import { createParticles } from './particles.js';
import { COLORS } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_BLOCK = 2;
export const EVENT_KO = 4;
export const EVENT_FIGHT = 8;
export const EVENT_PROJECTILE = 16;
export const EVENT_JUMP = 32;
export const EVENT_LAND = 64;

const EMPTY = { move: 0, jump: false, down: false, jab: false, kick: false, special: false };

export function createWorld(random) {
  const world = {
    random,
    particles: createParticles(),
    f1: createFighter({ name: 'EMBER', colors: COLORS.ember }, 380, 1),
    f2: createFighter({ name: 'FROST', colors: COLORS.frost }, 900, -1),
    projectiles: [],
    round: 1,
    timer: ROUND_TIME,
    phase: 'intro',
    phaseT: 0,
    hitstop: 0,
    shake: 0,
    banner: 'ROUND 1',
    winner: null,
    time: 0,
  };

  function resetPositions() {
    startRound(world.f1, 380, 1, false);
    startRound(world.f2, 900, -1, false);
    world.projectiles = [];
    world.timer = ROUND_TIME;
    world.hitstop = 0;
    world.shake = 0;
  }

  function resetMatch() {
    world.f1.roundsWon = 0;
    world.f2.roundsWon = 0;
    world.round = 1;
    world.winner = null;
    resetPositions();
    world.phase = 'intro';
    world.phaseT = 0;
    world.banner = 'ROUND 1';
  }

  /** End the current round. winnerIdx is 0, 1, or null for a draw. */
  function endRound(winnerIdx, byKo) {
    world.phase = 'roundEnd';
    world.phaseT = 0;
    world.projectiles = [];
    if (winnerIdx === null) {
      world.banner = 'DRAW';
      world.winner = null;
    } else {
      if (byKo) world.banner = 'K.O.!';
      else world.banner = 'TIME UP';
      world.winner = winnerIdx;
      const winner = winnerIdx === 0 ? world.f1 : world.f2;
      winner.roundsWon += 1;
      winner.state = 'win';
      winner.vx = 0;
    }
  }

  function resolveAttack(att, def, attIdx) {
    const hb = attackHitbox(att);
    if (hb === null || att.attack === null || att.attack.hasHit) return 0;
    if (!boxesOverlap(hb, bodyBox(def))) return 0;
    att.attack.hasHit = true;
    const move = hb.move;
    const attackerOnRight = att.x > def.x;
    const defFacesAttacker = (def.facing === 1) === attackerOnRight;
    const blocked = def.state === 'block' && defFacesAttacker;
    const hx = def.x - def.facing * 30;
    const hy = def.y - 125;
    if (blocked) {
      applyHit(def, move, true, att.facing);
      att.meter = Math.min(FIGHTER.maxMeter, att.meter + move.meterGain);
      world.particles.spark(hx, hy, '#cfe8ff', 7);
      world.hitstop = 0.03;
      return EVENT_BLOCK;
    }
    const ko = applyHit(def, move, false, att.facing);
    att.meter = Math.min(FIGHTER.maxMeter, att.meter + move.meterGain);
    world.particles.spark(hx, hy, att.def.colors.accent, move.name === 'kick' ? 16 : 11);
    world.particles.spark(hx, hy, '#ffffff', 5);
    world.shake = move.name === 'kick' ? 7 : 3;
    world.hitstop = move.hitstop;
    if (ko) {
      world.particles.burst(def.x, def.y - 110, att.def.colors.accent, 26);
      world.shake = 12;
      endRound(attIdx, true);
      return EVENT_HIT | EVENT_KO;
    }
    return EVENT_HIT;
  }

  function resolveProjectile(p) {
    const def = p.owner === 0 ? world.f2 : world.f1;
    if (def.state === 'ko') return 0;
    if (!boxesOverlap(projectileBox(p), bodyBox(def))) return 0;
    p.alive = false;
    const move = MOVES.special;
    const attackerOnRight = (p.owner === 0 ? world.f1 : world.f2).x > def.x;
    const defFacesAttacker = (def.facing === 1) === attackerOnRight;
    const blocked = def.state === 'block' && defFacesAttacker;
    const hx = def.x - def.facing * 30;
    const hy = def.y - 125;
    if (blocked) {
      applyHit(def, move, true, p.vx > 0 ? 1 : -1);
      world.particles.spark(hx, hy, '#cfe8ff', 7);
      world.hitstop = 0.03;
      return EVENT_BLOCK | EVENT_PROJECTILE;
    }
    const ko = applyHit(def, move, false, p.vx > 0 ? 1 : -1);
    world.particles.spark(hx, hy, p.color, 13);
    world.particles.spark(hx, hy, '#ffffff', 5);
    world.shake = 5;
    world.hitstop = move.hitstop;
    if (ko) {
      world.particles.burst(def.x, def.y - 110, p.color, 26);
      world.shake = 12;
      endRound(p.owner, true);
      return EVENT_HIT | EVENT_KO | EVENT_PROJECTILE;
    }
    return EVENT_HIT | EVENT_PROJECTILE;
  }

  function step(dt, in1, in2) {
    let events = 0;
    world.time += dt;
    world.particles.update(dt);
    if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);
    if (world.hitstop > 0) {
      world.hitstop -= dt;
      return events;
    }

    if (world.phase === 'intro') {
      world.phaseT += dt;
      updateFighter(world.f1, EMPTY, world.f2, dt);
      updateFighter(world.f2, EMPTY, world.f1, dt);
      if (world.phaseT < 1.0) world.banner = `ROUND ${world.round}`;
      else world.banner = 'FIGHT!';
      if (world.phaseT >= 1.5) {
        world.phase = 'fight';
        world.phaseT = 0;
        world.banner = null;
        events |= EVENT_FIGHT;
      }
      return events;
    }

    if (world.phase === 'roundEnd') {
      world.phaseT += dt;
      updateFighter(world.f1, EMPTY, world.f2, dt);
      updateFighter(world.f2, EMPTY, world.f1, dt);
      if (world.phaseT >= 2.6) {
        if (world.winner !== null) {
          const w = world.winner === 0 ? world.f1 : world.f2;
          if (w.roundsWon >= ROUNDS_TO_WIN) {
            world.phase = 'matchEnd';
            world.phaseT = 0;
            world.banner = `${w.def.name} WINS THE MATCH`;
            return events;
          }
          world.round += 1;
        }
        resetPositions();
        world.phase = 'intro';
        world.phaseT = 0;
        world.banner = `ROUND ${world.round}`;
      }
      return events;
    }

    if (world.phase === 'matchEnd') return events;

    // phase === 'fight'
    world.timer -= dt;
    if (world.timer <= 0) {
      world.timer = 0;
      if (world.f1.hp === world.f2.hp) endRound(null, false);
      else endRound(world.f1.hp > world.f2.hp ? 0 : 1, false);
      return events;
    }

    const prevState1 = world.f1.state;
    const prevState2 = world.f2.state;
    const r1 = updateFighter(world.f1, in1, world.f2, dt);
    const r2 = updateFighter(world.f2, in2, world.f1, dt);
    if (world.f1.state === 'jump' && prevState1 !== 'jump') events |= EVENT_JUMP;
    if (world.f2.state === 'jump' && prevState2 !== 'jump') events |= EVENT_JUMP;
    if (r1.landed) { world.particles.dust(world.f1.x, GROUND_Y, 6); events |= EVENT_LAND; }
    if (r2.landed) { world.particles.dust(world.f2.x, GROUND_Y, 6); events |= EVENT_LAND; }

    // Spawn projectiles whose special just fired.
    for (const [f, idx] of [[world.f1, 0], [world.f2, 1]]) {
      const r = idx === 0 ? r1 : r2;
      if (r.specialFired) {
        const c = f.def.colors;
        world.projectiles.push(createProjectile(
          idx, f.x + f.facing * 62, f.y - 132, f.facing * MOVES.special.speed, c.projectile, MOVES.special.damage,
        ));
        events |= EVENT_PROJECTILE;
      }
    }

    // Keep the fighters from walking through each other.
    const dx = world.f2.x - world.f1.x;
    if (world.f1.state !== 'ko' && world.f2.state !== 'ko' && Math.abs(dx) < FIGHTER.pushHalf * 2) {
      const push = (FIGHTER.pushHalf * 2 - Math.abs(dx)) / 2;
      const dir = dx >= 0 ? 1 : -1;
      world.f1.x -= dir * push;
      world.f2.x += dir * push;
    }
    for (const f of [world.f1, world.f2]) f.x = Math.max(50, Math.min(VIEW_W - 50, f.x));

    // Attacks land.
    events |= resolveAttack(world.f1, world.f2, 0);
    if (world.phase === 'fight') events |= resolveAttack(world.f2, world.f1, 1);

    // Projectiles fly and land.
    for (const p of world.projectiles) {
      if (!p.alive) continue;
      stepProjectile(p, dt);
      if (!p.alive) continue;
      if (world.phase !== 'fight') break;
      events |= resolveProjectile(p);
      if (!p.alive) continue;
    }
    // Projectile clashes: two shards that meet cancel each other out.
    for (let i = 0; i < world.projectiles.length; i += 1) {
      for (let j = i + 1; j < world.projectiles.length; j += 1) {
        const a = world.projectiles[i];
        const b = world.projectiles[j];
        if (a.alive && b.alive && a.owner !== b.owner && boxesOverlap(projectileBox(a), projectileBox(b))) {
          a.alive = false;
          b.alive = false;
          world.particles.spark((a.x + b.x) / 2, (a.y + b.y) / 2, '#ffffff', 10);
        }
      }
    }
    world.projectiles = world.projectiles.filter((p) => p.alive);

    // The ghost health bar trails the real one.
    for (const f of [world.f1, world.f2]) {
      if (f.ghostHp > f.hp) f.ghostHp = Math.max(f.hp, f.ghostHp - dt * 26);
      else f.ghostHp = f.hp;
    }
    return events;
  }

  return { state: world, reset: resetMatch, step };
}
