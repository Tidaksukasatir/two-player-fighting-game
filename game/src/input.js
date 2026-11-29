// Ember Clash — keyboard input for two players on one keyboard. Keys are read
// every frame; an edge (a key pressed this frame) is reported once, then
// cleared, so a tap is one jump, one jab, one fireball. Holding a key never
// repeats an attack. A mouse click counts as confirm, so the title screen
// starts from a click as well as from Enter.
import { KEYS, CONFIRM_CODES, PAUSE_CODE } from './config.js';

export function createInput(canvas) {
  const down = new Set();
  const edges = new Set();

  function onKeyDown(e) {
    if (e.repeat) return;
    if (!down.has(e.code)) edges.add(e.code);
    down.add(e.code);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  }
  function onKeyUp(e) {
    down.delete(e.code);
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  if (canvas) canvas.addEventListener('pointerdown', () => edges.add('Enter'));

  function readPlayer(keys) {
    return {
      move: (down.has(keys.right) ? 1 : 0) - (down.has(keys.left) ? 1 : 0),
      jump: edges.has(keys.jump),
      down: down.has(keys.down),
      jab: edges.has(keys.jab),
      kick: edges.has(keys.kick),
      special: edges.has(keys.special),
    };
  }

  /** Read this frame's input for both players, then clear the edges. */
  return {
    take() {
      const out = {
        p1: readPlayer(KEYS.p1),
        p2: readPlayer(KEYS.p2),
        confirm: CONFIRM_CODES.some((c) => edges.has(c)),
        pause: edges.has(PAUSE_CODE),
      };
      edges.clear();
      return out;
    },
  };
}
