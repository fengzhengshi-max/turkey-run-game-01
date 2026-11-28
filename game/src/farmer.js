// Gobble Escape — the farmer. He chases from the left edge, gains on
// you whenever you stumble, and loses ground when you eat corn, dash
// or hide. Every so often he stops to search, which is your breather.
// If his gap closes to the catch distance, dinner is served.
import { CFG } from './config.js';

export class Farmer {
  constructor() {
    this.gap = CFG.farmerStartGap;
    this.state = 'chase'; // chase | search
    this.searchTimer = CFG.searchEvery;
    this.searchLeft = 0;
    this.runPhase = 0;
    this.angry = 0; // seconds of red-faced shouting after a stumble
  }

  reset() {
    this.gap = CFG.farmerStartGap;
    this.state = 'chase';
    this.searchTimer = CFG.searchEvery;
    this.searchLeft = 0;
    this.angry = 0;
  }

  get x() {
    return 180 - this.gap;
  }

  update(dt, turkeyX, events) {
    this.runPhase += dt * 9;
    if (this.angry > 0) this.angry -= dt;

    // The farmer slowly closes in on his own: standing still is death.
    if (this.state === 'chase') {
      this.gap -= 6 * dt;
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) {
        this.state = 'search';
        this.searchLeft = CFG.searchTime;
      }
    } else {
      // Searching: he stops, looks around, and you pull away.
      this.searchLeft -= dt;
      this.gap = Math.min(this.gap + 55 * dt, CFG.farmerMaxGap);
      if (this.searchLeft <= 0) {
        this.state = 'chase';
        this.searchTimer = CFG.searchEvery;
      }
    }

    if (events.stumble) {
      this.gap -= CFG.stumbleGain;
      this.angry = 1.2;
    }
    if (events.corn) this.gap = Math.min(this.gap + CFG.cornPushback, CFG.farmerMaxGap);
    if (events.dash) this.gap = Math.min(this.gap + 26, CFG.farmerMaxGap);
    if (events.hide) {
      this.gap = Math.min(this.gap + CFG.hidePushback, CFG.farmerMaxGap);
      this.state = 'search';
      this.searchLeft = 1.4;
    }

    if (this.gap < CFG.farmerCatchGap) return 'caught';
    return null;
  }

  draw(ctx, groundY) {
    const x = this.x;
    if (x < -70) return; // off screen, still coming
    const y = groundY;
    ctx.save();
    ctx.translate(x, y);

    const step = Math.sin(this.runPhase) * (this.state === 'chase' ? 10 : 0);
    // Legs: blue overalls.
    ctx.strokeStyle = '#2f4d8f';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-5, -34);
    ctx.lineTo(-5 + step, 0);
    ctx.moveTo(5, -34);
    ctx.lineTo(5 - step, 0);
    ctx.stroke();

    // Body: red plaid shirt.
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-14, -62, 28, 30);
    ctx.strokeStyle = '#7b241c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -52);
    ctx.lineTo(14, -52);
    ctx.moveTo(-14, -42);
    ctx.lineTo(14, -42);
    ctx.moveTo(0, -62);
    ctx.lineTo(0, -32);
    ctx.stroke();

    // Head with a straw hat.
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(0, -72, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b45b';
    ctx.beginPath();
    ctx.ellipse(0, -80, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-9, -92, 18, 12);
    // Angry eyes when close.
    ctx.fillStyle = this.angry > 0 ? '#c0392b' : '#1a1a1a';
    ctx.beginPath();
    ctx.arc(4, -74, 2, 0, Math.PI * 2);
    ctx.arc(9, -74, 2, 0, Math.PI * 2);
    ctx.fill();

    // Pitchfork, held high.
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -30);
    ctx.lineTo(30, -88);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, -88);
    ctx.lineTo(24, -102);
    ctx.moveTo(30, -88);
    ctx.lineTo(30, -104);
    ctx.moveTo(30, -88);
    ctx.lineTo(36, -102);
    ctx.stroke();

    // Shout bubble when he is right behind you, kept left of him
    // so it never hides behind the turkey.
    if (this.gap < 110) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-52, -128, 92, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b03a2e';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COME BACK!', -6, -108);
    }
    ctx.restore();
  }
}
