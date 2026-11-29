// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between three screens: title, play and
// paused; a match that ends shows its winner until Enter starts a new one.
// An attack edge is spent on the first step of its frame only, so a tap is one
// move even when a slow frame runs several steps.
//
// ?seed=N fixes the autopilot's decisions. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createWorld,
  EVENT_BLOCK,
  EVENT_FIGHT,
  EVENT_HIT,
  EVENT_KO,
  EVENT_PROJECTILE,
} from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function stripEdges(intent) {
  return { move: intent.move, jump: false, down: intent.down, jab: false, kick: false, special: false };
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world.state.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  let announcedEnd = false;

  function announce(message) {
    status.textContent = message;
  }

  function playEvents(events) {
    if (events & EVENT_KO) audio.play('ko');
    else if (events & EVENT_HIT) audio.play('jab');
    if (events & EVENT_BLOCK) audio.play('block');
    if (events & EVENT_PROJECTILE) audio.play('special');
    if (events & EVENT_FIGHT) audio.play('fight');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const inputState = input.take();
    if (inputState.confirm || inputState.pause) audio.ensure();
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    if (screen === SCREEN_TITLE) {
      if (inputState.confirm) {
        world.reset();
        screen = SCREEN_PLAY;
        announcedEnd = false;
        announce('Round 1. Fight!');
      }
    } else if (screen === SCREEN_PAUSED) {
      if (inputState.pause || inputState.confirm) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    } else if (screen === SCREEN_OVER) {
      if (inputState.confirm) {
        world.reset();
        screen = SCREEN_PLAY;
        announcedEnd = false;
        announce('Round 1. Fight!');
      }
    } else if (inputState.pause) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else {
      let first = true;
      while (accumulator >= STEP) {
        const stepInput = first
          ? inputState
          : { p1: stripEdges(inputState.p1), p2: stripEdges(inputState.p2) };
        const events = world.step(STEP, stepInput.p1, stepInput.p2);
        playEvents(events);
        first = false;
        accumulator -= STEP;
        if (world.state.phase === 'roundEnd' && !announcedEnd) {
          announcedEnd = true;
          const w = world.state.winner;
          if (world.state.banner === 'K.O.!') announce(`Knockout. ${w === 0 ? 'Ember' : 'Frost'} takes the round.`);
          else if (world.state.banner === 'DRAW') announce('Draw. The round is replayed.');
          else announce(`${w === 0 ? 'Ember' : 'Frost'} takes the round on time.`);
        }
        if (world.state.phase === 'intro') announcedEnd = false;
        if (world.state.phase === 'matchEnd') {
          screen = SCREEN_OVER;
          announce(`${world.state.winner === 0 ? 'Ember' : 'Frost'} wins the match. Press Enter to fight again.`);
          break;
        }
      }
    }
    renderer.draw(world.state, screen, world.state.time);
  }

  // Leaving the tab pauses a running game rather than letting the clock run out unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Ember Clash. Player one: A D W S F G H. Player two: arrow keys K L semicolon. Press Enter to fight.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
