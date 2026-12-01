// Rendering the hollow: ground, nodes, structures, creatures, Pell.

import { VIEW_W, VIEW_H } from "./state.js";
import { darknessAt, phaseAt } from "./daynight.js";

export function cameraFor(state, input) {
  const p = state.player;
  let cx = p.x - VIEW_W / 2;
  let cy = p.y - VIEW_H / 2;
  // Look toward the mouse so danger is visible before it arrives.
  if (input && input.aimX !== null && input.aimX !== undefined) {
    cx += (input.aimX - p.x) * 0.24;
    cy += (input.aimY - p.y) * 0.24;
  }
  cx = Math.min(2600 - VIEW_W, Math.max(0, cx));
  cy = Math.min(1700 - VIEW_H, Math.max(0, cy));
  return { x: cx, y: cy };
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGround(ctx, state, cam) {
  ctx.fillStyle = "#527a52";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const patch of state.patches) {
    const x = patch.x - cam.x;
    const y = patch.y - cam.y;
    if (x < -220 || y < -220 || x > VIEW_W + 220 || y > VIEW_H + 220) continue;
    ellipse(ctx, x, y, patch.r, patch.r * 0.62, patch.tone > 0.5 ? "#64905f" : "#446b45");
  }
  const pond = state.pond;
  if (pond) {
    ellipse(ctx, pond.x - cam.x, pond.y - cam.y, pond.rx, pond.ry, "#5f9c92");
    ellipse(ctx, pond.x - cam.x - 50, pond.y - cam.y - 22, pond.rx * 0.5, pond.ry * 0.42, "#84bcb1");
    ctx.strokeStyle = "#3d7046";
    ctx.lineWidth = 4;
    for (let i = 0; i < 7; i++) {
      const rx = pond.x - cam.x - pond.rx + 40 + i * 66;
      const ry = pond.y - cam.y + pond.ry - 26;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry - 30);
      ctx.moveTo(rx + 8, ry);
      ctx.lineTo(rx + 14, ry - 24);
      ctx.stroke();
    }
  }
  // Mist drifts: soft pale bands that sell the fen mood.
  ctx.fillStyle = "rgba(232,240,230,0.055)";
  for (let i = 0; i < 3; i++) {
    const y = ((i * 271 + state.time * 5) % (VIEW_H + 160)) - 80;
    ctx.fillRect(0, y, VIEW_W, 52);
  }
}

function drawPine(ctx, x, y, size, sway) {
  ctx.fillStyle = "#5a4030";
  ctx.fillRect(x - 7 * size, y - 6, 14 * size, 34 * size);
  const lean = Math.sin(sway) * 3;
  for (let i = 0; i < 3; i++) {
    const w = (86 - i * 18) * size;
    const topY = y - (46 + i * 40) * size;
    ctx.fillStyle = i % 2 ? "#2f5d3a" : "#386b44";
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + lean, topY + 44 * size);
    ctx.lineTo(x + lean, topY);
    ctx.lineTo(x + w / 2 + lean, topY + 44 * size);
    ctx.closePath();
    ctx.fill();
  }
}

function drawStone(ctx, x, y, size) {
  ctx.fillStyle = "#8d9396";
  ctx.beginPath();
  ctx.moveTo(x - 44 * size, y + 16);
  ctx.lineTo(x - 18 * size, y - 34 * size);
  ctx.lineTo(x + 16 * size, y - 42 * size);
  ctx.lineTo(x + 46 * size, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#aeb6ba";
  ctx.beginPath();
  ctx.moveTo(x - 18 * size, y - 34 * size);
  ctx.lineTo(x + 16 * size, y - 42 * size);
  ctx.lineTo(x + 8 * size, y - 6);
  ctx.lineTo(x - 24 * size, y - 2);
  ctx.closePath();
  ctx.fill();
}

function drawBush(ctx, x, y, size, hp) {
  ellipse(ctx, x, y, 52 * size, 34 * size, "#3d7046");
  ellipse(ctx, x - 22 * size, y - 12 * size, 30 * size, 22 * size, "#4c8554");
  ellipse(ctx, x + 24 * size, y - 10 * size, 28 * size, 20 * size, "#4c8554");
  if (hp > 0) {
    ctx.fillStyle = "#e754a8";
    const dots = [[-26, -8], [-6, -20], [14, -12], [28, 0], [-14, 4], [8, 6]];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(x + dx * size, y + dy * size, 7 * size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawNodes(ctx, state, cam) {
  for (const node of state.nodes) {
    const x = node.x - cam.x;
    const y = node.y - cam.y;
    if (x < -140 || y < -180 || x > VIEW_W + 140 || y > VIEW_H + 140) continue;
    ellipse(ctx, x, y + 20, 44 * node.size, 12, "rgba(0,0,0,0.22)");
    if (node.kind === "pine") drawPine(ctx, x, y, node.size, state.time * 0.7 + node.sway);
    else if (node.kind === "stone") drawStone(ctx, x, y, node.size);
    else drawBush(ctx, x, y, node.size, node.hp);
    if (node.hp > 0 && node.hp < node.maxHp) {
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(x - 26, y - 96 * node.size, 52, 8);
      ctx.fillStyle = "#ffd27a";
      ctx.fillRect(x - 26, y - 96 * node.size, 52 * (node.hp / node.maxHp), 8);
    }
  }
}

function drawCampfire(ctx, state, x, y, fuel) {
  ellipse(ctx, x, y + 14, 58, 16, "rgba(0,0,0,0.3)");
  ctx.fillStyle = "#7d8387";
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 34, y + Math.sin(a) * 13 + 6, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#5a4030";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 24, y + 12);
  ctx.lineTo(x + 24, y - 2);
  ctx.moveTo(x + 24, y + 12);
  ctx.lineTo(x - 24, y - 2);
  ctx.stroke();
  if (fuel > 0) {
    const flicker = Math.sin(state.time * 11 + x) * 5;
    const flame = (w, h, color, sway) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - w, y + 8);
      ctx.quadraticCurveTo(x - w, y - h * 0.45, x + sway, y - h);
      ctx.quadraticCurveTo(x + w, y - h * 0.45, x + w, y + 8);
      ctx.quadraticCurveTo(x, y + 16, x - w, y + 8);
      ctx.fill();
    };
    flame(30, 78 + flicker, "#ff8c3a", flicker * 0.7);
    flame(19, 56 + flicker * 0.7, "#ffb347", flicker * 0.5);
    flame(10, 34 + flicker * 0.4, "#fff3b0", flicker * 0.3);
  }
  // Fuel readout above the fire.
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(x - 30, y - 84, 60, 9);
  ctx.fillStyle = fuel > 0 ? "#ffb347" : "#666";
  ctx.fillRect(x - 30, y - 84, 60 * Math.min(1, fuel / 60), 9);
}

function drawFence(ctx, x, y, hp, maxHp) {
  ellipse(ctx, x, y + 22, 52, 12, "rgba(0,0,0,0.25)");
  ctx.fillStyle = "#6e4f33";
  for (let i = -2; i <= 2; i++) {
    ctx.fillRect(x + i * 20 - 7, y - 52, 14, 74);
    ctx.beginPath();
    ctx.moveTo(x + i * 20 - 7, y - 52);
    ctx.lineTo(x + i * 20, y - 66);
    ctx.lineTo(x + i * 20 + 7, y - 52);
    ctx.fill();
  }
  ctx.fillRect(x - 52, y - 34, 104, 10);
  ctx.fillRect(x - 52, y - 6, 104, 10);
  if (hp < maxHp) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(x - 30, y - 82, 60, 8);
    ctx.fillStyle = "#ffd27a";
    ctx.fillRect(x - 30, y - 82, 60 * (hp / maxHp), 8);
  }
}

function drawStructures(ctx, state, cam) {
  for (const s of state.structures) {
    const x = s.x - cam.x;
    const y = s.y - cam.y;
    if (s.kind === "campfire") drawCampfire(ctx, state, x, y, s.fuel);
    else if (s.kind === "fence") drawFence(ctx, x, y, s.hp, s.maxHp);
  }
}

function drawDuskmaw(ctx, state, c, x, y) {
  const bob = Math.sin(state.time * 7 + c.phase) * 3;
  ellipse(ctx, x, y + 30, 62, 14, "rgba(0,0,0,0.35)");
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(Math.cos(c.facing) < 0 ? -1 : 1, 1);
  // Body with pale rim light so it reads against dark ground.
  ctx.fillStyle = c.hitFlash > 0 ? "#8a4a52" : "#23202e";
  ctx.beginPath();
  ctx.ellipse(0, 0, 64, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(210,225,255,0.75)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, -3, 64, 34, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  // Head, ears, jaw.
  ctx.fillStyle = c.hitFlash > 0 ? "#8a4a52" : "#2b2738";
  ctx.beginPath();
  ctx.ellipse(58, -8, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(44, -26);
  ctx.lineTo(50, -48);
  ctx.lineTo(60, -28);
  ctx.moveTo(64, -28);
  ctx.lineTo(74, -48);
  ctx.lineTo(80, -24);
  ctx.fill();
  ctx.fillStyle = "#e8e4da";
  ctx.beginPath();
  ctx.moveTo(78, 2);
  ctx.lineTo(86, 12);
  ctx.lineTo(74, 12);
  ctx.fill();
  // Glowing red eyes.
  ctx.fillStyle = "#ff3b30";
  ctx.beginPath();
  ctx.arc(66, -12, 6, 0, Math.PI * 2);
  ctx.arc(52, -10, 5, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.fillStyle = "#1b1826";
  const step = Math.sin(state.time * 9 + c.phase) * 8;
  ctx.fillRect(-44, 22, 12, 26 + step * 0.4);
  ctx.fillRect(28, 22, 12, 26 - step * 0.4);
  ctx.restore();
  if (c.hp < c.maxHp) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(x - 34, y - 64, 68, 9);
    ctx.fillStyle = "#ff7a6b";
    ctx.fillRect(x - 34, y - 64, 68 * (c.hp / c.maxHp), 9);
  }
}

function drawFernback(ctx, state, c, x, y) {
  const bob = Math.sin(state.time * 4 + c.phase) * 2;
  ellipse(ctx, x, y + 24, 48, 12, "rgba(0,0,0,0.25)");
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(Math.cos(c.facing) < 0 ? -1 : 1, 1);
  ctx.fillStyle = c.hitFlash > 0 ? "#c08a6a" : "#a98a5f";
  ctx.beginPath();
  ctx.ellipse(0, 0, 50, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(46, -6, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3d7046";
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 16, -24, 12, 20, i * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#241d16";
  ctx.beginPath();
  ctx.arc(52, -8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7d6547";
  ctx.fillRect(-34, 18, 10, 22);
  ctx.fillRect(22, 18, 10, 22);
  ctx.restore();
}

function drawCreatures(ctx, state, cam) {
  for (const c of state.creatures) {
    const x = c.x - cam.x;
    const y = c.y - cam.y;
    if (x < -160 || y < -160 || x > VIEW_W + 160 || y > VIEW_H + 160) continue;
    if (c.kind === "duskmaw") drawDuskmaw(ctx, state, c, x, y);
    else drawFernback(ctx, state, c, x, y);
  }
}

function drawPlayer(ctx, state, cam) {
  const p = state.player;
  const x = p.x - cam.x;
  const y = p.y - cam.y;
  const bob = Math.sin(p.walkPhase) * 3;
  ellipse(ctx, x, y + 44, 40, 12, "rgba(0,0,0,0.3)");
  ctx.save();
  ctx.translate(x, y + bob);
  const flip = Math.cos(p.facing) < 0 ? -1 : 1;
  ctx.scale(flip * 1.32, 1.32);
  // Cloak body.
  ctx.fillStyle = p.hurtFlash > 0 ? "#b3543f" : "#1f6f6b";
  ctx.beginPath();
  ctx.moveTo(-26, 42);
  ctx.lineTo(-20, -28);
  ctx.quadraticCurveTo(0, -44, 20, -28);
  ctx.lineTo(26, 42);
  ctx.quadraticCurveTo(0, 52, -26, 42);
  ctx.fill();
  ctx.fillStyle = "#f2c94c";
  ctx.fillRect(-20, 6, 40, 9);
  // Hood and face.
  ctx.fillStyle = "#17524f";
  ctx.beginPath();
  ctx.arc(0, -40, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4c99b";
  ctx.beginPath();
  ctx.arc(3, -38, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#241d16";
  ctx.beginPath();
  ctx.arc(8, -40, 3, 0, Math.PI * 2);
  ctx.arc(-2, -40, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#17524f";
  ctx.beginPath();
  ctx.moveTo(-6, -60);
  ctx.lineTo(4, -74);
  ctx.lineTo(12, -60);
  ctx.fill();
  // Spear arm: raised while swinging.
  const swingAngle = p.swing > 0 ? -0.9 + (1 - p.swing) * 1.7 : 0.35;
  ctx.save();
  ctx.translate(18, -8);
  ctx.rotate(swingAngle);
  ctx.strokeStyle = "#7a5a38";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(62, -6);
  ctx.stroke();
  if (state.inventory.spear > 0) {
    ctx.fillStyle = "#cfd6da";
    ctx.beginPath();
    ctx.moveTo(62, -14);
    ctx.lineTo(86, -6);
    ctx.lineTo(62, 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
  if (p.swing > 0) {
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y - 6, 74, p.facing - 0.7, p.facing + 0.7);
    ctx.stroke();
  }
}

function drawParticles(ctx, state, cam) {
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / 0.55);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x - cam.x, pt.y - cam.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPopups(ctx, state, cam) {
  ctx.textAlign = "center";
  for (const pop of state.popups) {
    const rise = (1 - pop.life / pop.maxLife) * 46;
    const x = pop.x - cam.x;
    const y = pop.y - cam.y - rise;
    ctx.font = "800 34px system-ui, sans-serif";
    ctx.lineWidth = 7;
    ctx.strokeStyle = "rgba(20,16,8,0.85)";
    ctx.strokeText(pop.text, x, y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, x, y);
  }
}

function drawDarkness(ctx, state, cam) {
  const dark = darknessAt(state.dayClock) * 0.78;
  if (dark <= 0.01) return;
  ctx.fillStyle = `rgba(10,16,38,${dark})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Warm light pools around lit fires and a small one around Pell.
  const light = (x, y, r, strength) => {
    const grad = ctx.createRadialGradient(x, y, 10, x, y, r);
    grad.addColorStop(0, `rgba(255,190,90,${strength})`);
    grad.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const s of state.structures) {
    if (s.kind === "campfire" && s.fuel > 0) light(s.x - cam.x, s.y - cam.y - 14, 250, 0.5);
  }
  light(state.player.x - cam.x, state.player.y - cam.y - 10, 130, 0.22);
}

function drawRain(ctx, state) {
  if (state.weather !== "rain") return;
  ctx.strokeStyle = "rgba(190,220,255,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 149 + state.time * 420) % (VIEW_W + 80) - 40;
    const y = (i * 97 + state.time * 640) % (VIEW_H + 60) - 30;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
}

export function drawWorld(ctx, state, cam) {
  drawGround(ctx, state, cam);
  drawNodes(ctx, state, cam);
  drawStructures(ctx, state, cam);
  drawCreatures(ctx, state, cam);
  drawPlayer(ctx, state, cam);
  drawDarkness(ctx, state, cam);
  drawRain(ctx, state);
  drawParticles(ctx, state, cam);
  drawPopups(ctx, state, cam);
  if (phaseAt(state.dayClock) === "DUSK") {
    ctx.fillStyle = "rgba(255,140,60,0.10)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
