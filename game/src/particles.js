// Ember Clash — hit sparks, landing dust and knockout bursts. Particles are
// pure feedback: they never change the rules, only how a hit reads.
export function createParticles() {
  return {
    list: [],
    spark(x, y, color, n = 12) {
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const sp = 180 + Math.random() * 380;
        this.list.push({
          type: 'spark', x, y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
          life: 0.22 + Math.random() * 0.18, maxLife: 0.4,
          size: 2 + Math.random() * 2.5, color,
        });
      }
    },
    dust(x, y, n = 6) {
      for (let i = 0; i < n; i += 1) {
        this.list.push({
          type: 'dust', x: x + (Math.random() - 0.5) * 40, y: y - Math.random() * 6,
          vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 50,
          life: 0.4 + Math.random() * 0.3, maxLife: 0.7,
          size: 4 + Math.random() * 5, color: '#b8a88e',
        });
      }
    },
    burst(x, y, color, n = 26) {
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const sp = 120 + Math.random() * 520;
        this.list.push({
          type: 'spark', x, y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
          life: 0.4 + Math.random() * 0.4, maxLife: 0.8,
          size: 2.5 + Math.random() * 3.5, color,
        });
      }
      this.list.push({ type: 'ring', x, y, vx: 0, vy: 0, life: 0.45, maxLife: 0.45, size: 10, color });
    },
    update(dt) {
      for (const p of this.list) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.type === 'spark') p.vy += 900 * dt;
        if (p.type === 'dust') { p.vy -= 30 * dt; p.size += 12 * dt; }
        if (p.type === 'ring') p.size += 620 * dt;
      }
      this.list = this.list.filter((p) => p.life > 0);
    },
    draw(ctx) {
      for (const p of this.list) {
        const a = Math.max(0, p.life / p.maxLife);
        if (p.type === 'ring') {
          ctx.globalAlpha = a;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.type === 'dust') {
          ctx.globalAlpha = a * 0.45;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}
