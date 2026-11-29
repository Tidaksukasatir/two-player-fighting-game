// Ember Clash — the special move's projectile: a fireball or an ice shard that
// flies straight across the stage until it hits a fighter, another projectile,
// or the edge of the screen.
export function createProjectile(owner, x, y, vx, color, damage) {
  return { owner, x, y, vx, color, damage, w: 30, h: 20, alive: true, age: 0 };
}

export function projectileBox(p) {
  return { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
}

/** Move one projectile a step. Returns false when it has left the stage. */
export function stepProjectile(p, dt) {
  p.age += dt;
  p.x += p.vx * dt;
  if (p.x < -50 || p.x > 1330) {
    p.alive = false;
    return false;
  }
  return true;
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
