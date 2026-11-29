// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot, so the frame is what a short game really looks like and the
// same seed always gives the same frame.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const EMPTY = { move: 0, jump: false, down: false, jab: false, kick: false, special: false };

function stripEdges(intent) {
  return { move: intent.move, jump: false, down: intent.down, jab: false, kick: false, special: false };
}

/**
 * One fighter's decision for the next 0.3 s. `aggression` is the chance of
 * attacking (rather than guarding) when in range: 1 fights all-out, a lower
 * value still trades blows but loses the exchange, so the full-aggression
 * fighter takes the round. Because both sides keep attacking, the knockback
 * goes both ways and the duel stays near the centre of the stage.
 */
function autopilotDecision(state, idx, rng, aggression = 1) {
  const me = idx === 0 ? state.f1 : state.f2;
  const opp = idx === 0 ? state.f2 : state.f1;
  const dist = Math.abs(me.x - opp.x);
  const r = rng.next();
  const toward = me.x < opp.x ? 1 : -1;
  if (opp.state === 'attack' && dist < 170) {
    if (r < 0.4) return { move: 0, jump: false, down: true, jab: false, kick: false, special: false };
  }
  if (dist > 280) {
    if (me.meter >= 25 && r < 0.35) return { move: 0, jump: false, down: false, jab: false, kick: false, special: true };
    return { move: toward, jump: r < 0.1, down: false, jab: false, kick: false, special: false };
  }
  if (dist > 150) {
    if (r < 0.45) return { move: toward, jump: false, down: false, jab: false, kick: false, special: false };
    if (r < 0.75) return { move: 0, jump: false, down: false, jab: false, kick: true, special: false };
    return { move: 0, jump: false, down: false, jab: true, kick: false, special: false };
  }
  if (rng.next() < aggression) {
    const a = rng.next();
    if (a < 0.15 && me.meter >= 25) return { move: 0, jump: false, down: false, jab: false, kick: false, special: true };
    if (a < 0.55) return { move: 0, jump: false, down: false, jab: true, kick: false, special: false };
    return { move: 0, jump: false, down: false, jab: false, kick: true, special: false };
  }
  if (rng.next() < 0.5) return { move: 0, jump: false, down: true, jab: false, kick: false, special: false };
  return { move: 0, jump: false, down: false, jab: false, kick: false, special: false };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE };
  }
  const endScene = name === 'end';
  const limit = endScene ? 70 : 12;
  const rng = world.state.random;
  let d1 = EMPTY;
  let d2 = EMPTY;
  let next1 = 0;
  let next2 = 0;
  for (let i = 0; i < limit / STEP; i += 1) {
    const t = i * STEP;
    let fire1 = false;
    let fire2 = false;
    if (t >= next1) {
      d1 = autopilotDecision(world.state, 0, rng, 1);
      next1 = t + 0.3;
      fire1 = true;
    }
    if (t >= next2) {
      // End scene: Frost fights at 0.55 aggression — he still trades blows
      // (so the duel stays near the centre) but loses the exchange to Ember.
      d2 = autopilotDecision(world.state, 1, rng, endScene ? 0.55 : 1);
      next2 = t + 0.3;
      fire2 = true;
    }
    const in1 = fire1 ? d1 : stripEdges(d1);
    const in2 = fire2 ? d2 : stripEdges(d2);
    world.step(STEP, in1, in2);
    const phase = world.state.phase;
    if (endScene) {
      if (phase === 'roundEnd' || phase === 'matchEnd') {
        // Let the knockout fall finish and the banner stand before the frame.
        for (let j = 0; j < 60; j += 1) world.step(STEP, EMPTY, EMPTY);
        return { screen: SCREEN_OVER };
      }
    } else if (phase === 'fight' && (world.state.f1.hp + world.state.f2.hp) < 186) {
      // Wait until the fight has visibly worn both bars down, then let the
      // last hit read for a few more steps (spark, pose, hitstop).
      for (let j = 0; j < 12; j += 1) world.step(STEP, stripEdges(d1), stripEdges(d2));
      return { screen: SCREEN_PLAY };
    }
  }
  return { screen: endScene ? SCREEN_OVER : SCREEN_PLAY };
}
