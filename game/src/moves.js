// The three moves each fighter owns. Every number is in seconds, pixels or hit
// points, and every move is built to feel different: the jab is fast and short, the
// kick is slow, long and heavy, the special is a projectile that costs meter.
//   startup — frames before the hitbox appears
//   active  — how long the hitbox lives
//   recovery — frames after the hitbox before the fighter can act again
//   range   — how far in front of the fighter's centre the hitbox reaches
//   lunge   — forward slide during startup, so attacks close a small gap
export const MOVES = {
  jab: {
    name: 'jab',
    startup: 0.07, active: 0.06, recovery: 0.13,
    range: 102, damage: 5, chip: 1,
    hitstop: 0.045, knockback: 130, hitstun: 0.28, blockstun: 0.22,
    meterGain: 6, lunge: 55,
  },
  kick: {
    name: 'kick',
    startup: 0.13, active: 0.08, recovery: 0.21,
    range: 140, damage: 9, chip: 2,
    hitstop: 0.075, knockback: 290, hitstun: 0.42, blockstun: 0.32,
    meterGain: 8, lunge: 85,
  },
  special: {
    name: 'special',
    startup: 0.17, active: 0.05, recovery: 0.28,
    range: 0, damage: 7, chip: 1,
    hitstop: 0.05, knockback: 160, hitstun: 0.35, blockstun: 0.28,
    meterGain: 0, lunge: 0, cost: 25, cooldown: 1.1, speed: 560,
  },
};
