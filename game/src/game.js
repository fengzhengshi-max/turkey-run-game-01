// Gobble Escape — the game itself: state machine (title / playing /
// caught / escaped / paused), the frame loop, collisions, scoring,
// the farmer chase, and the deterministic ?shot= modes the maker
// uses to photograph the game for its screenshots.
import { CFG } from './config.js';
import { makeRng } from './random.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { World, stageFor } from './world.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import {
  drawBackground,
  drawOven,
  drawKnife,
  drawBale,
  drawHaystack,
  drawCorn,
  drawHUD,
  drawTitle,
  drawEnd,
} from './render.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sounds = new SoundBank();
    this.input = new Input(canvas, () => this.sounds.unlock());
    this.rng = makeRng(20261128);
    this.world = new World(this.rng);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.state = 'title'; // title | playing | caught | escaped | paused
    this.score = 0;
    this.distance = 0;
    this.lives = CFG.startLives;
    this.cornEaten = 0;
    this.stage = stageFor(0);
    this.time = 0;
    this.best = 0;
    this.speed = CFG.baseSpeed;
    this.flashText = null; // {text, until} floating feedback
    this.hideUsed = false;
    this.lastFrame = 0;
    this.shotMode = null;
  }

  reset(seed) {
    this.rng = makeRng(seed ?? 20261128);
    this.world = new World(this.rng);
    this.turkey.reset();
    this.farmer.reset();
    this.score = 0;
    this.distance = 0;
    this.lives = CFG.startLives;
    this.cornEaten = 0;
    this.stage = stageFor(0);
    this.time = 0;
    this.speed = CFG.baseSpeed;
    this.flashText = null;
    this.hideUsed = false;
  }

  start() {
    this.reset();
    this.state = 'playing';
    this.sounds.gobble();
  }

  // ---- deterministic photo modes: ?shot=start|play|kitchen|end ----
  // Each one builds a fixed scene so a screenshot is the same every
  // run. The game still plays normally when no ?shot is given.
  applyShot(name, seed) {
    this.shotMode = name;
    const s = seed ?? 7;
    if (name === 'start') {
      this.reset(s);
      this.state = 'title';
      this.best = 2450;
    } else if (name === 'play') {
      this.reset(s);
      this.state = 'playing';
      this.distance = 412;
      this.score = 1980;
      this.cornEaten = 9;
      this.turkey.y = CFG.groundY - 90; // mid-jump over a bale
      this.turkey.vy = -260;
      this.turkey.onGround = false;
      this.farmer.gap = 96; // breathing down your neck
      // Stage the scene by hand: a bale under the jump, corn to eat,
      // an oven and a swinging knife ahead. Auto-spawn stays off-frame.
      this.world.nextSpawnX = 2000;
      this.world.update(0, this.distance);
      this.world.items.push(
        { kind: 'bale', x: 196, y: CFG.groundY - 44, w: 58, h: 44, passed: false },
        { kind: 'corn', x: 420, y: CFG.groundY - 96, w: 22, h: 22, eaten: false },
        { kind: 'corn', x: 454, y: CFG.groundY - 122, w: 22, h: 22, eaten: false },
        { kind: 'corn', x: 488, y: CFG.groundY - 96, w: 22, h: 22, eaten: false },
        { kind: 'oven', x: 640, y: CFG.groundY - 96, w: 84, h: 96, passed: false },
        { kind: 'knife', x: 740, y: 0, w: 26, h: 150, passed: false, swing: 0.6, seed: 1.1 },
      );
    } else if (name === 'kitchen') {
      this.reset(s + 3);
      this.state = 'playing';
      this.distance = 742;
      this.score = 3860;
      this.cornEaten = 21;
      this.lives = 2;
      this.stage = stageFor(this.distance);
      this.farmer.gap = 150;
      this.world.nextSpawnX = 2000;
      this.world.update(0, this.distance);
      this.world.items.push(
        { kind: 'corn', x: 300, y: CFG.groundY - 96, w: 22, h: 22, eaten: false },
        { kind: 'corn', x: 334, y: CFG.groundY - 122, w: 22, h: 22, eaten: false },
        { kind: 'oven', x: 470, y: CFG.groundY - 96, w: 84, h: 96, passed: false },
        { kind: 'knife', x: 700, y: 0, w: 26, h: 150, passed: false, swing: 0.4, seed: 1.0 },
        { kind: 'haystack', x: 800, y: CFG.groundY - 74, w: 96, h: 74, passed: false },
      );
    } else if (name === 'end') {
      this.reset(s);
      this.state = 'escaped';
      this.distance = CFG.escapeDistance;
      this.score = 7420;
      this.cornEaten = 34;
    }
    this.render();
  }

  speedFor() {
    if (this.turkey.dashTime > 0) return CFG.dashSpeed;
    return Math.min(CFG.baseSpeed + this.distance * CFG.speedRamp, CFG.maxSpeed);
  }

  update(dt) {
    this.time += dt;
    if (this.state !== 'playing') return;

    this.speed = this.speedFor();
    // Distance in metres grows with speed; screen scroll matches it.
    const metres = this.speed * dt * 0.055;
    this.distance += metres;
    this.score += metres; // float internally; floored where displayed
    this.world.update(this.speed * dt, this.distance);

    const action = this.turkey.update(dt, this.input, this.speed);
    if (action === 'jump') this.sounds.jump();
    if (action === 'dash') {
      this.sounds.dash();
      this.flash('DASH!');
    }
    this.turkey.applyGravity(dt);

    // New stage reached?
    const stage = stageFor(this.distance);
    if (stage !== this.stage) {
      this.stage = stage;
      this.score += CFG.stageBonus;
      this.flash(`${stage.name}!  +${CFG.stageBonus}`);
      this.sounds.hide();
    }

    // Hiding: ducking inside a haystack while the farmer is close.
    this.turkey.hidden = false;
    const box = this.turkey.box;
    for (const it of this.world.items) {
      if (it.kind !== 'haystack') continue;
      if (this.overlaps(box, it) && this.turkey.ducking && this.farmer.gap < 260) {
        this.turkey.hidden = true;
      }
    }

    this.checkCollisions();

    const events = { stumble: false, corn: false, dash: action === 'dash', hide: false };
    if (this.pendingStumble) {
      events.stumble = true;
      this.pendingStumble = false;
    }
    if (this.pendingCorn) {
      events.corn = true;
      this.pendingCorn = false;
    }
    if (this.turkey.hidden && !this.hideUsed) {
      this.hideUsed = true;
      events.hide = true;
      this.score += CFG.hideScore;
      this.flash(`HIDDEN!  +${CFG.hideScore}`);
      this.sounds.hide();
    }
    if (!this.turkey.hidden) this.hideUsed = false;

    const caught = this.farmer.update(dt, this.turkey.x, events);
    if (caught === 'caught' || this.lives <= 0) {
      this.endRun(false);
      return;
    }
    if (this.distance >= CFG.escapeDistance) {
      this.endRun(true);
    }
  }

  overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  checkCollisions() {
    const box = this.turkey.box;
    for (const it of this.world.items) {
      if (it.kind === 'corn') {
        if (!it.eaten && this.overlaps(box, it)) {
          it.eaten = true;
          this.cornEaten++;
          this.score += CFG.cornScore;
          this.pendingCorn = true;
          this.sounds.pickup();
        }
        continue;
      }
      if (it.kind === 'haystack') continue;
      if (it.passed) continue;
      if (it.kind === 'knife') {
        const tip = this.world.knifeTip(it, this.time);
        // The blade is dangerous only while it swings low.
        const blade = { x: tip.x - 8, y: tip.y - 12, w: 16, h: 60 };
        if (tip.y > CFG.groundY - 170 && this.overlaps(box, blade) && this.turkey.invuln <= 0) {
          this.hitObstacle(it, 'The knife nicked you!');
        }
        if (it.x + it.w < box.x && !it.passed) {
          it.passed = true;
          this.score += CFG.dodgeScore;
        }
        continue;
      }
      if (this.overlaps(box, it)) {
        if (this.turkey.invuln <= 0) this.hitObstacle(it, 'Ouch!');
      } else if (it.x + it.w < box.x) {
        it.passed = true;
        this.score += CFG.dodgeScore;
        this.sounds.dodge();
      }
    }
  }

  hitObstacle(it, msg) {
    it.passed = true;
    this.lives -= 1;
    this.turkey.invuln = 1.6;
    this.pendingStumble = true;
    this.flash(msg);
    this.sounds.hit();
  }

  flash(text) {
    this.flashText = { text, until: this.time + 1.4 };
  }

  endRun(won) {
    this.state = won ? 'escaped' : 'caught';
    if (won) {
      this.score += CFG.escapeScore;
      this.sounds.escaped();
    } else {
      this.sounds.caught();
    }
    if (this.score > this.best) this.best = this.score;
  }

  handleGlobalKeys() {
    if (this.input.consumeAny(['KeyM'])) {
      this.sounds.toggleMute();
    }
    if (this.state === 'title') {
      if (this.input.consumeAny(['Space', 'Enter', 'Pointer'])) this.start();
    } else if (this.state === 'playing') {
      if (this.input.consumeAny(['KeyP', 'Escape'])) this.state = 'paused';
    } else if (this.state === 'paused') {
      if (this.input.consumeAny(['KeyP', 'Escape', 'Space', 'Pointer'])) this.state = 'playing';
    } else {
      // caught or escaped: restart.
      if (this.input.consumeAny(['KeyR', 'Space', 'Enter', 'Pointer'])) this.start();
    }
  }

  frame(now) {
    const dt = Math.min((now - this.lastFrame) / 1000 || 0.016, 0.05);
    this.lastFrame = now;
    // In a photo mode the scene is frozen: render, don't simulate.
    if (!this.shotMode) {
      this.handleGlobalKeys();
      this.update(dt);
    }
    this.render();
    this.input.endFrame();
  }

  render() {
    const ctx = this.ctx;
    drawBackground(ctx, this.stage, this.distance, this.time);

    // World items, back to front.
    for (const it of this.world.items) {
      if (it.kind === 'corn') {
        if (!it.eaten) drawCorn(ctx, it);
      } else if (it.kind === 'oven') drawOven(ctx, it);
      else if (it.kind === 'knife') drawKnife(ctx, this.world.knifeTip(it, this.time), it);
      else if (it.kind === 'bale') drawBale(ctx, it);
      else if (it.kind === 'haystack') drawHaystack(ctx, it);
    }

    this.farmer.draw(ctx, CFG.groundY);
    if (this.state !== 'title') this.turkey.draw(ctx);

    if (this.state === 'playing' || this.state === 'paused') {
      drawHUD(ctx, this);
      if (this.flashText && this.time < this.flashText.until) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd23e';
        ctx.font = 'bold 26px Georgia, serif';
        ctx.fillText(this.flashText.text, CFG.width / 2, 110);
        ctx.restore();
      }
      if (this.state === 'paused') {
        ctx.save();
        ctx.fillStyle = 'rgba(30, 16, 6, 0.5)';
        ctx.fillRect(0, 0, CFG.width, CFG.height);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 40px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED — press P to run on', CFG.width / 2, CFG.height / 2);
        ctx.restore();
      }
    } else if (this.state === 'title') {
      // A turkey posing on the title screen.
      this.turkey.y = CFG.groundY;
      this.turkey.draw(ctx);
      drawTitle(ctx, this.best);
    } else {
      drawEnd(ctx, this, this.state === 'escaped');
    }
  }

  run() {
    const loop = (now) => {
      this.frame(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
