// Gobble Escape — the turkey. A plump brown bird with a fanning tail,
// drawn entirely in canvas paths. Jump, duck, dash; the hitbox
// shrinks when ducking so a low swing can pass overhead.
import { CFG } from './config.js';

export class Turkey {
  constructor() {
    this.x = 180;
    this.y = CFG.groundY;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.invuln = 0; // seconds of flashing safety after a hit
    this.runPhase = 0; // leg animation
    this.hidden = false; // inside a haystack right now
  }

  reset() {
    this.y = CFG.groundY;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.invuln = 0;
    this.hidden = false;
  }

  get w() {
    return 46;
  }

  get h() {
    return this.ducking ? 34 : 56;
  }

  // AABB used by the collision checks in game.js.
  get box() {
    return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h };
  }

  update(dt, input, speed) {
    this.runPhase += dt * (speed / 28);
    if (this.invuln > 0) this.invuln -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.dashTime > 0) this.dashTime -= dt;

    this.ducking = input.isDown('ArrowDown') || input.isDown('KeyS');
    if (this.ducking) this.vy = Math.max(this.vy, 0);

    if (input.consumeAny(['Space', 'ArrowUp', 'KeyW', 'Pointer']) && this.onGround && !this.ducking) {
      this.vy = CFG.jumpVel;
      this.onGround = false;
      return 'jump';
    }
    if (input.consumeAny(['ShiftLeft', 'ShiftRight', 'KeyX']) && this.dashCooldown <= 0 && this.dashTime <= 0) {
      this.dashTime = CFG.dashTime;
      this.dashCooldown = CFG.dashCooldown;
      return 'dash';
    }
    return null;
  }

  applyGravity(dt) {
    if (!this.onGround) {
      this.vy += CFG.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= CFG.groundY) {
        this.y = CFG.groundY;
        this.vy = 0;
        this.onGround = true;
      }
    }
  }

  draw(ctx) {
    if (this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0) return; // hit flash
    const x = this.x;
    const y = this.y;
    const squash = this.ducking ? 0.62 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, squash);

    // Tail feathers, fanned.
    ctx.fillStyle = '#8b5a2b';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 9);
      ctx.beginPath();
      ctx.ellipse(0, -52, 9, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c98a3d';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 9);
      ctx.beginPath();
      ctx.ellipse(0, -48, 5, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Legs, scissoring while running.
    const step = Math.sin(this.runPhase) * (this.onGround ? 9 : 3);
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + step, 0);
    ctx.moveTo(6, -8);
    ctx.lineTo(6 - step, 0);
    ctx.stroke();

    // Body.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(0, -28, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.ellipse(2, -24, 18, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Neck and head.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(22, -52, 8, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(26, -64, 11, 0, Math.PI * 2);
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(30, -54, 4, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(34, -66);
    ctx.lineTo(46, -62);
    ctx.lineTo(34, -58);
    ctx.closePath();
    ctx.fill();
    // Eye, wide with panic.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(29, -67, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(30, -67, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
