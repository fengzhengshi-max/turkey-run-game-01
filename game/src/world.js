// Gobble Escape — the road ahead. The world is a stream of things to
// jump, dodge, eat or hide in, spawned from the seeded RNG as the
// turkey runs. Stages change the mix: ovens only show up once you
// reach the barn, swinging knives once you reach the kitchen.
import { CFG } from './config.js';

export function stageFor(distance) {
  for (const s of CFG.stages) {
    if (distance >= s.from && distance < s.to) return s;
  }
  return CFG.stages[CFG.stages.length - 1];
}

export class World {
  constructor(rng) {
    this.rng = rng;
    this.items = []; // {kind, x, y, w, h, passed, eaten, swing, seed}
    this.nextSpawnX = 900;
    this.lastStage = null;
  }

  reset() {
    this.items = [];
    this.nextSpawnX = 900;
    this.lastStage = null;
  }

  // Move everything left by the distance the turkey ran this frame,
  // drop what scrolled off, and spawn the next stretch of road.
  update(scroll, distance) {
    for (const it of this.items) it.x -= scroll;
    this.items = this.items.filter((it) => it.x + it.w > -80);
    this.nextSpawnX -= scroll;
    const stage = stageFor(distance);
    if (stage !== this.lastStage) this.lastStage = stage;
    while (this.nextSpawnX < CFG.width + 500) {
      this.spawnOne(stage);
    }
  }

  spawnOne(stage) {
    const r = this.rng;
    const gap = r.range(stage.gapMin, stage.gapMax);
    const x = this.nextSpawnX + gap;
    const roll = r.next();
    let kind = 'bale';
    if (roll < stage.oven) kind = 'oven';
    else if (roll < stage.oven + stage.knife) kind = 'knife';
    else if (roll < stage.oven + stage.knife + stage.bale) kind = 'bale';
    else kind = 'corn';

    if (kind === 'oven') {
      this.items.push({ kind, x, y: CFG.groundY - 96, w: 84, h: 96, passed: false });
    } else if (kind === 'knife') {
      // A carving knife swinging from a hook: jump when the blade is up.
      this.items.push({ kind, x, y: 0, w: 26, h: 150, passed: false, swing: r.range(0, Math.PI * 2), seed: r.range(0.9, 1.3) });
    } else if (kind === 'bale') {
      this.items.push({ kind, x, y: CFG.groundY - 44, w: 58, h: 44, passed: false });
    } else {
      // A little trail of corn kernels, worth eating.
      const n = r.int(3, 5);
      for (let i = 0; i < n; i++) {
        this.items.push({ kind: 'corn', x: x + i * 34, y: CFG.groundY - 96 - (i % 2) * 26, w: 22, h: 22, eaten: false });
      }
    }

    // Haystacks are hide spots: duck inside one while the farmer is
    // close and he loses your trail.
    if (r.chance(stage.hay)) {
      this.items.push({ kind: 'haystack', x: x + r.range(120, 220), y: CFG.groundY - 74, w: 96, h: 74, passed: false });
    }
    this.nextSpawnX = x + 60;
  }

  // Blade tip of a swinging knife, for collision and drawing.
  knifeTip(it, time) {
    const angle = Math.sin(time * 2.2 * it.seed + it.swing) * 0.85;
    const len = 150;
    return {
      x: it.x + 13 + Math.sin(angle) * len,
      y: 60 + Math.cos(angle) * len,
      angle,
    };
  }
}
