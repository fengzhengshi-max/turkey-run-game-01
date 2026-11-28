// Gobble Escape — everything the eye sees except the two characters:
// the autumn sky, the farmyard, barn and kitchen scenery, the oven,
// the swinging carving knife, hay bales, haystacks and corn, plus the
// HUD (score, distance, lives, stage) and the screens.
import { CFG } from './config.js';

export function drawBackground(ctx, stage, distance, time) {
  const w = CFG.width;
  const h = CFG.height;
  const sky = ctx.createLinearGradient(0, 0, 0, CFG.groundY);
  if (stage.name === 'KITCHEN') {
    sky.addColorStop(0, '#3a2b26');
    sky.addColorStop(1, '#7a4a30');
  } else if (stage.name === 'BARN') {
    sky.addColorStop(0, '#f2b25c');
    sky.addColorStop(1, '#e07b39');
  } else {
    sky.addColorStop(0, '#ffd98a');
    sky.addColorStop(1, '#f08a3c');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, CFG.groundY);

  // Sun and clouds only outdoors; the kitchen has its own wall.
  if (stage.name !== 'KITCHEN') {
    // Sun, low and warm.
    ctx.fillStyle = 'rgba(255, 244, 200, 0.9)';
    ctx.beginPath();
    ctx.arc(820, 84, 34, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    const off = (distance * 12) % 1100;
    for (const cx of [180 - off, 640 - off, 1100 - off]) {
      ctx.beginPath();
      ctx.ellipse(cx, 70, 52, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, 78, 38, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (stage.name === 'KITCHEN') {
    drawKitchenWall(ctx);
  } else {
    drawFarmScenery(ctx, stage, distance, time);
  }

  // Ground.
  ctx.fillStyle = stage.name === 'KITCHEN' ? '#8a6f5c' : '#a9713f';
  ctx.fillRect(0, CFG.groundY, w, h - CFG.groundY);
  ctx.fillStyle = stage.name === 'KITCHEN' ? '#6e5747' : '#8a5a2e';
  ctx.fillRect(0, CFG.groundY, w, 6);
  // Speed lines on the ground.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 3;
  const dashOff = (distance * 40) % 90;
  for (let x = -dashOff; x < w; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, CFG.groundY + 26);
    ctx.lineTo(x + 40, CFG.groundY + 26);
    ctx.stroke();
  }
}

function drawFarmScenery(ctx, stage, distance, time) {
  const w = CFG.width;
  const treeOff = (distance * 20) % 420;
  // Rolling hills.
  ctx.fillStyle = stage.name === 'BARN' ? '#7d9b4a' : '#8fae4e';
  ctx.beginPath();
  ctx.ellipse(200, CFG.groundY + 10, 420, 70, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#7d9b4a';
  ctx.beginPath();
  ctx.ellipse(760, CFG.groundY + 10, 460, 90, 0, Math.PI, 0);
  ctx.fill();

  // A barn in the distance.
  const barnX = 700 - ((distance * 20) % 1400);
  if (barnX > -200 && barnX < w + 100) {
    ctx.fillStyle = '#a93226';
    ctx.fillRect(barnX, CFG.groundY - 130, 150, 130);
    ctx.fillStyle = '#7b241c';
    ctx.beginPath();
    ctx.moveTo(barnX - 10, CFG.groundY - 130);
    ctx.lineTo(barnX + 75, CFG.groundY - 180);
    ctx.lineTo(barnX + 160, CFG.groundY - 130);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(barnX + 55, CFG.groundY - 80, 40, 80);
  }

  // Trees and fence posts scrolling past.
  for (let x = -treeOff; x < w + 100; x += 420) {
    ctx.fillStyle = '#6e4a21';
    ctx.fillRect(x, CFG.groundY - 84, 10, 84);
    ctx.fillStyle = '#c96f1e';
    ctx.beginPath();
    ctx.arc(x + 5, CFG.groundY - 104, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.arc(x - 14, CFG.groundY - 88, 18, 0, Math.PI * 2);
    ctx.arc(x + 24, CFG.groundY - 88, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, CFG.groundY - 26);
  ctx.lineTo(w, CFG.groundY - 26);
  ctx.stroke();
  const fenceOff = (distance * 40) % 120;
  for (let x = -fenceOff; x < w; x += 120) {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x, CFG.groundY - 46, 8, 46);
  }

  // A few falling leaves for autumn mood.
  ctx.fillStyle = 'rgba(217, 119, 30, 0.8)';
  for (let i = 0; i < 6; i++) {
    const lx = ((i * 173 + time * 30) % (w + 40)) - 20;
    const ly = 120 + ((i * 67 + time * 42) % 300);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(time * 2 + i) * 0.6);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}

function drawKitchenWall(ctx) {
  // Warm tiled kitchen wall, the final stretch before the gate.
  ctx.fillStyle = '#cbb59a';
  for (let y = 0; y < CFG.groundY; y += 46) {
    for (let x = (y % 92 === 0 ? 0 : -23); x < CFG.width; x += 46) {
      ctx.strokeStyle = 'rgba(90, 60, 40, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 46, 46);
    }
  }
  // A window with the farm outside, and a hanging pan.
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(80, 60, 130, 110);
  ctx.strokeStyle = '#5a3c28';
  ctx.lineWidth = 6;
  ctx.strokeRect(80, 60, 130, 110);
  ctx.beginPath();
  ctx.moveTo(145, 60);
  ctx.lineTo(145, 170);
  ctx.moveTo(80, 115);
  ctx.lineTo(210, 115);
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.arc(860, 170, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2b26';
  ctx.beginPath();
  ctx.arc(860, 170, 24, 0, Math.PI * 2);
  ctx.fill();
}

export function drawOven(ctx, it) {
  ctx.save();
  ctx.translate(it.x, it.y);
  // A big hot oven, door glowing, waiting for a turkey.
  ctx.fillStyle = '#4a4a55';
  ctx.fillRect(0, 0, it.w, it.h);
  ctx.fillStyle = '#2e2e36';
  ctx.fillRect(4, 4, it.w - 8, 18);
  ctx.fillStyle = '#ff7b2f';
  ctx.fillRect(10, 30, it.w - 20, 40);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(16, 36, it.w - 32, 28);
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', it.w / 2, 88);
  // Heat shimmer.
  ctx.strokeStyle = 'rgba(255, 123, 47, 0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(14 + i * 28, -6);
    ctx.quadraticCurveTo(20 + i * 28, -16, 14 + i * 28, -24);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawKnife(ctx, tip, it) {
  ctx.save();
  // Hook and chain from the ceiling.
  ctx.strokeStyle = '#3a2b26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(it.x + 13, 0);
  ctx.lineTo(it.x + 13, 60);
  ctx.stroke();
  // Pendulum arm from the hook down to the blade.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(it.x + 13, 60);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  // The swinging blade.
  ctx.translate(tip.x, tip.y);
  ctx.rotate(tip.angle + Math.PI / 2);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(-7, -70);
  ctx.lineTo(7, -70);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(-6, -92, 12, 24);
  ctx.restore();
}

export function drawBale(ctx, it) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(it.x + it.w / 2, it.y + it.h / 2, it.w / 2, it.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a67c2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(it.x + it.w / 2, it.y + it.h / 2, it.w / 3, it.h / 3, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawHaystack(ctx, it) {
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(it.x, it.y + it.h);
  ctx.quadraticCurveTo(it.x + it.w / 2, it.y - 26, it.x + it.w, it.y + it.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(it.x + (it.w * i) / 5, it.y + it.h - 6);
    ctx.lineTo(it.x + (it.w * i) / 5 + 8, it.y + 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE!  (duck)', it.x + it.w / 2, it.y - 8);
}

export function drawCorn(ctx, it) {
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(it.x + 11, it.y + 11, 9, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fae3e';
  ctx.fillRect(it.x + 4, it.y + 20, 14, 4);
}

// ---- HUD ----
export function drawHUD(ctx, game) {
  const pad = 16;
  ctx.save();
  // Top bar (opaque, so chains and scenery never show through it).
  ctx.fillStyle = '#2e1c0d';
  ctx.beginPath();
  ctx.roundRect(10, 10, CFG.width - 20, 46, 10);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`SCORE ${Math.floor(game.score)}`, pad + 8, 40);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(game.distance)} m  ·  ${game.stage.name}`, CFG.width / 2, 39);

  // Lives as hearts, top right.
  ctx.textAlign = 'right';
  for (let i = 0; i < CFG.startLives; i++) {
    const hx = CFG.width - pad - 14 - i * 32;
    ctx.fillStyle = i < game.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    drawHeart(ctx, hx, 32, 11);
  }

  // Farmer proximity: a red bar on the left edge that grows as he closes in.
  const danger = 1 - Math.min(Math.max((game.farmer.gap - CFG.farmerCatchGap) / (CFG.farmerStartGap * 1.6), 0), 1);
  if (danger > 0.35) {
    ctx.fillStyle = 'rgba(192, 57, 43, 0.85)';
    ctx.beginPath();
    ctx.roundRect(10, 64, 14, 120 * danger, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.save();
    ctx.translate(30, 130);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('FARMER!', 0, 0);
    ctx.restore();
  }

  // Dash cooldown pip, bottom left.
  ctx.fillStyle = 'rgba(40, 22, 10, 0.55)';
  ctx.beginPath();
  ctx.roundRect(10, CFG.height - 34, 150, 24, 8);
  ctx.fill();
  ctx.fillStyle = game.turkey.dashCooldown <= 0 ? '#7dd87d' : '#ffb347';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(game.turkey.dashCooldown <= 0 ? 'DASH READY  [Shift]' : 'DASH …', 20, CFG.height - 17);

  ctx.restore();
}

function drawHeart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.7);
  ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.6, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.2, y, x, y + s * 0.7);
  ctx.fill();
}

export function drawTitle(ctx, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 16, 6, 0.45)';
  ctx.fillRect(0, 0, CFG.width, CFG.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('GOBBLE ESCAPE!', CFG.width / 2, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('A Thanksgiving Turkey Run', CFG.width / 2, 192);

  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('The farmer wants you for dinner. Run 1000 m to the gate —', CFG.width / 2, 250);
  ctx.fillText('jump the ovens and knives, eat corn, hide in the haystacks.', CFG.width / 2, 276);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('SPACE / CLICK — jump      ↓ — duck & hide      SHIFT — dash', CFG.width / 2, 330);
  ctx.fillText('P — pause      M — mute', CFG.width / 2, 358);

  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN  ◀', CFG.width / 2, 420);
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(`Best score: ${best}`, CFG.width / 2, 458);
  }
  ctx.restore();
}

export function drawEnd(ctx, game, won) {
  ctx.save();
  ctx.fillStyle = won ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 10, 10, 0.55)';
  ctx.fillRect(0, 0, CFG.width, CFG.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', CFG.width / 2, 160);
  ctx.fillStyle = '#fff';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(
    won ? 'You made it past the gate — no Thanksgiving dinner for you!' : 'The farmer got you… Thanksgiving dinner is served.',
    CFG.width / 2,
    205,
  );

  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(
    `Score ${Math.floor(game.score)}   ·   Distance ${Math.floor(game.distance)} m   ·   Corn ${game.cornEaten}`,
    CFG.width / 2,
    270,
  );
  ctx.fillStyle = '#fff';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('R or CLICK — run again', CFG.width / 2, 330);
  ctx.restore();
}
