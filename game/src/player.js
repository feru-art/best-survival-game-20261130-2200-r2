// Pell, the survivor: movement, hunger, health, eating, taking hits.

import { WORLD_W, WORLD_H, addPopup, setMessage } from "./state.js";

const WALK_SPEED = 255;
const SPRINT_SPEED = 380;

export function movePlayer(state, input, dt) {
  const p = state.player;
  let dx = 0;
  let dy = 0;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;
  const len = Math.hypot(dx, dy);
  const sprinting = input.sprint && len > 0;
  const rainSlow = state.weather === "rain" ? 0.92 : 1;
  const speed = (sprinting ? SPRINT_SPEED : WALK_SPEED) * rainSlow;
  if (len > 0) {
    p.vx = (dx / len) * speed;
    p.vy = (dy / len) * speed;
    p.walkPhase += dt * (sprinting ? 13 : 9);
  } else {
    p.vx = 0;
    p.vy = 0;
  }
  p.x = Math.min(WORLD_W - 40, Math.max(40, p.x + p.vx * dt));
  p.y = Math.min(WORLD_H - 40, Math.max(40, p.y + p.vy * dt));
  p.sprinting = sprinting;
  if (input.aimX !== null && input.aimX !== undefined) {
    p.facing = Math.atan2(input.aimY - p.y, input.aimX - p.x);
  } else if (len > 0) {
    p.facing = Math.atan2(dy, dx);
  }
}

export function updateSurvival(state, dt) {
  const p = state.player;
  const drain = p.sprinting ? 1.05 : 0.42;
  p.hunger = Math.max(0, p.hunger - drain * dt);
  if (p.hunger <= 0) {
    p.health = Math.max(0, p.health - 2.4 * dt);
    if (state.messageTimer <= 0) setMessage(state, "Starving — eat something", 2);
  }
  if (p.hurtFlash > 0) p.hurtFlash -= dt * 3;
  if (p.swing > 0) p.swing -= dt * 4;
  if (p.swingCooldown > 0) p.swingCooldown -= dt;
  if (p.health <= 0 && !p.dead) {
    p.dead = true;
    setMessage(state, "The mist took Pell", 6);
  }
}

export function eatFood(state) {
  const p = state.player;
  if (state.inventory.roasted > 0) {
    state.inventory.roasted -= 1;
    p.hunger = Math.min(100, p.hunger + 42);
    p.health = Math.min(100, p.health + 7);
    addPopup(state, p.x, p.y - 80, "+42 HUNGER", "#ffd27a");
    return "roasted";
  }
  if (state.inventory.berry > 0) {
    state.inventory.berry -= 1;
    p.hunger = Math.min(100, p.hunger + 17);
    addPopup(state, p.x, p.y - 80, "+17 HUNGER", "#ff9ecf");
    return "berry";
  }
  setMessage(state, "Nothing to eat — gather berries", 2.2);
  return null;
}

export function damagePlayer(state, amount, fromX, fromY) {
  const p = state.player;
  if (p.dead) return;
  p.health = Math.max(0, p.health - amount);
  p.hurtFlash = 1;
  state.events.push("bite");
  const d = Math.hypot(p.x - fromX, p.y - fromY) || 1;
  p.x += ((p.x - fromX) / d) * 26;
  p.y += ((p.y - fromY) / d) * 26;
  addPopup(state, p.x, p.y - 90, `-${amount} HEALTH`, "#ff7a6b");
}
