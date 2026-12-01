// HUD: health, hunger, clock, inventory, craft cards, warnings.

import { VIEW_W, VIEW_H } from "./state.js";
import { phaseAt, clockText } from "./daynight.js";
import { ITEM_LABELS, canAfford, costText } from "./inventory.js";

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(24,20,14,0.88)";
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
}

function drawBars(ctx, state) {
  panel(ctx, 22, 20, 330, 118);
  ctx.textAlign = "left";
  ctx.font = "800 21px system-ui, sans-serif";
  ctx.fillStyle = "#ffe9c9";
  ctx.fillText("HEALTH", 42, 52);
  ctx.fillText("HUNGER", 42, 104);
  const bar = (y, value, color) => {
    ctx.fillStyle = "#171310";
    ctx.beginPath();
    ctx.roundRect(42, y, 290, 24, 8);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(42, y, Math.max(10, 290 * (value / 100)), 24, 8);
    ctx.fill();
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.fillText(String(Math.round(value)), 322, y + 19);
    ctx.textAlign = "left";
  };
  bar(58, state.player.health, "#e7544a");
  bar(110 - 24 + 24, state.player.hunger, "#f2a93b");
}

function drawClock(ctx, state) {
  const phase = phaseAt(state.dayClock);
  panel(ctx, VIEW_W / 2 - 190, 20, 380, 72);
  // Sun or moon disc.
  const cx = VIEW_W / 2 - 138;
  const cy = 56;
  if (phase === "NIGHT") {
    ctx.fillStyle = "#e8ecf5";
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(24,20,14,0.92)";
    ctx.beginPath();
    ctx.arc(cx + 9, cy - 5, 15, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = phase === "DUSK" ? "#ff8c3a" : "#ffd94d";
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = "center";
  ctx.font = "800 28px system-ui, sans-serif";
  ctx.fillStyle = "#ffe9c9";
  ctx.fillText(`DAY ${state.day} · ${phase} ${clockText(state.dayClock)}`, VIEW_W / 2 + 36, 67);
  if (state.weather === "rain") {
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillStyle = "#a9cdea";
    ctx.fillText("RAIN — fires burn faster", VIEW_W / 2 + 24, 86);
  }
}

function drawWarning(ctx, state) {
  const phase = phaseAt(state.dayClock);
  ctx.textAlign = "right";
  ctx.font = "800 22px system-ui, sans-serif";
  if (phase === "NIGHT" || phase === "DUSK") {
    ctx.fillStyle = "#ff8a7a";
    ctx.fillText("DUSKMAWS HUNT — STAY BY FIRE", VIEW_W - 26, 52);
  } else {
    ctx.fillStyle = "#ffe9c9";
    ctx.fillText("GATHER BEFORE DARK", VIEW_W - 26, 52);
  }
  if (state.messageTimer > 0 && state.message) {
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(state.message, VIEW_W - 26, 84);
  }
}

function drawItemIcon(ctx, item, x, y) {
  if (item === "wood") {
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath();
    ctx.roundRect(x - 22, y - 8, 44, 16, 8);
    ctx.fill();
    ctx.fillStyle = "#c99a63";
    ctx.beginPath();
    ctx.arc(x + 16, y, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === "stone") {
    ctx.fillStyle = "#9aa3a8";
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 10);
    ctx.lineTo(x - 6, y - 16);
    ctx.lineTo(x + 14, y - 12);
    ctx.lineTo(x + 20, y + 10);
    ctx.fill();
  } else if (item === "berry" || item === "roasted") {
    ctx.fillStyle = item === "berry" ? "#e754a8" : "#b3543f";
    for (const [dx, dy] of [[-10, 4], [8, -6], [10, 8]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#4c8554";
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 14, 10, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === "spear") {
    ctx.strokeStyle = "#8a5a33";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 14);
    ctx.lineTo(x + 12, y - 12);
    ctx.stroke();
    ctx.fillStyle = "#cfd6da";
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 20);
    ctx.lineTo(x + 24, y - 18);
    ctx.lineTo(x + 14, y - 6);
    ctx.fill();
  }
}

function drawInventory(ctx, state) {
  const items = ["wood", "stone", "berry", "roasted", "spear"];
  const slotW = 118;
  const totalW = slotW * items.length + 16;
  const x0 = VIEW_W / 2 - totalW / 2;
  const y0 = VIEW_H - 118;
  panel(ctx, x0 - 8, y0 - 8, totalW + 16, 108);
  items.forEach((item, i) => {
    const x = x0 + i * slotW;
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.roundRect(x + 4, y0, slotW - 8, 92, 10);
    ctx.fill();
    drawItemIcon(ctx, item, x + slotW / 2, y0 + 30);
    ctx.textAlign = "center";
    ctx.font = "800 17px system-ui, sans-serif";
    ctx.fillStyle = "#ffe9c9";
    ctx.fillText(ITEM_LABELS[item], x + slotW / 2, y0 + 66);
    ctx.font = "800 24px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    const count = item === "spear" ? (state.inventory.spear > 0 ? "READY" : "—") : `×${state.inventory[item]}`;
    ctx.fillText(count, x + slotW / 2, y0 + 90);
  });
}

export function drawCraftPanel(ctx, state, recipes) {
  if (!state.craftOpen) return;
  const w = 330;
  const x = VIEW_W - w - 22;
  const y = 120;
  panel(ctx, x, y, w, 252);
  ctx.textAlign = "left";
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.fillStyle = "#ffe9c9";
  ctx.fillText("CRAFT (keys 1-3)", x + 20, y + 38);
  recipes.forEach((recipe, i) => {
    const cy = y + 62 + i * 62;
    const afford = canAfford(state, recipe.cost);
    ctx.fillStyle = afford ? "rgba(255,210,122,0.16)" : "rgba(255,255,255,0.05)";
    ctx.beginPath();
    ctx.roundRect(x + 14, cy, w - 28, 54, 10);
    ctx.fill();
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillStyle = afford ? "#ffffff" : "#9b948a";
    ctx.fillText(`${i + 1} ${recipe.name}`, x + 28, cy + 24);
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillStyle = afford ? "#ffd27a" : "#8a8478";
    ctx.fillText(costText(recipe.cost), x + 28, cy + 46);
  });
}

function drawThreatArrows(ctx, state, cam) {
  for (const c of state.creatures) {
    if (c.kind !== "duskmaw") continue;
    const x = c.x - cam.x;
    const y = c.y - cam.y;
    if (x > 30 && x < VIEW_W - 30 && y > 30 && y < VIEW_H - 30) continue;
    const ex = Math.min(VIEW_W - 34, Math.max(34, x));
    const ey = Math.min(VIEW_H - 34, Math.max(34, y));
    const angle = Math.atan2(y - ey, x - ex);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(angle);
    ctx.fillStyle = "#ff3b30";
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-12, -14);
    ctx.lineTo(-12, 14);
    ctx.fill();
    ctx.restore();
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillStyle = "#ff8a7a";
    ctx.textAlign = "center";
    ctx.fillText("!", ex, ey - 20);
  }
}

function drawControls(ctx) {
  ctx.textAlign = "left";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillText("WASD move · Mouse aim · Click gather/fight · B craft · Q eat · F fuel · Shift sprint", 24, VIEW_H - 16);
}

export function drawHud(ctx, state, cam, recipes) {
  drawBars(ctx, state);
  drawClock(ctx, state);
  drawWarning(ctx, state);
  drawInventory(ctx, state);
  drawCraftPanel(ctx, state, recipes);
  drawThreatArrows(ctx, state, cam);
  drawControls(ctx);
  if (state.player.dead) {
    ctx.fillStyle = "rgba(8,8,12,0.72)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = "center";
    ctx.font = "800 52px system-ui, sans-serif";
    ctx.fillStyle = "#ffe9c9";
    ctx.fillText("THE MIST TOOK PELL", VIEW_W / 2, VIEW_H / 2 - 20);
    ctx.font = "700 26px system-ui, sans-serif";
    ctx.fillText(`Survived ${state.stats.nights} nights · Press R to try again`, VIEW_W / 2, VIEW_H / 2 + 30);
  } else if (!state.started) {
    ctx.textAlign = "center";
    ctx.font = "800 30px system-ui, sans-serif";
    ctx.fillStyle = "rgba(255,233,201,0.95)";
    ctx.fillText("MISTFEN HOLLOW — gather by day, survive by fire", VIEW_W / 2, 150);
  }
}
