// Ember Clash — the numbers every other file agrees on.
// One logical stage: 1280 by 720, the ground line at y = 620, gravity and speeds in
// pixels and seconds. Rounds are best of 3 with a 60-second clock.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;
export const STEP = 1 / 60;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;

export const FIGHTER = {
  width: 84,
  height: 182,
  walkSpeed: 270,
  jumpVel: -800,
  gravity: 2300,
  maxHp: 100,
  maxMeter: 100,
  /** Half the distance the two fighters are kept apart when their bodies meet. */
  pushHalf: 42,
};

export const COLORS = {
  ember: {
    name: 'EMBER',
    body: '#e8452c',
    dark: '#a8231a',
    light: '#ff9a3c',
    accent: '#ffd23c',
    meter: '#ff7a2c',
    bar: '#ff5a2c',
    projectile: '#ff8a2c',
  },
  frost: {
    name: 'FROST',
    body: '#2fa8d8',
    dark: '#176a96',
    light: '#9be8ff',
    accent: '#e8fbff',
    meter: '#38c8f0',
    bar: '#2fb8e8',
    projectile: '#6fd8ff',
  },
};

/** Keyboard layout. P1 fights on the left of the keyboard, P2 on the right. */
export const KEYS = {
  p1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', down: 'KeyS',
    jab: 'KeyF', kick: 'KeyG', special: 'KeyH',
  },
  p2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', down: 'ArrowDown',
    jab: 'KeyK', kick: 'KeyL', special: 'Semicolon',
  },
};

export const CONFIRM_CODES = ['Enter', 'Space', 'NumpadEnter'];
export const PAUSE_CODE = 'KeyP';
export const BEST_KEY = 'ember-clash-best';
