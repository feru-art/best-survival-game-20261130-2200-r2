// One simulation step: input intents become survival consequences.

import { movePlayer, updateSurvival, eatFood } from "./player.js";
import { nearestNode, gatherFromNode, updateWorld } from "./world.js";
import { updateCreatures, strikeCreature } from "./creatures.js";
import { updateDayNight } from "./daynight.js";
import { makeRng } from "./rng.js";
import { RECIPES, craftRecipe, cookBerry, addFuel, updateStructures } from "./crafting.js";

export function swingTool(state) {
  const p = state.player;
  if (p.swingCooldown > 0 || p.dead) return null;
  p.swing = 1;
  p.swingCooldown = 0.38;
  const reach = 118;
  // Creatures first: a swing at a duskmaw should not chop a tree instead.
  for (const c of state.creatures) {
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d < reach + 30) {
      const damage = state.inventory.spear > 0 ? 13 : 6;
      strikeCreature(state, c, damage);
      return "hit";
    }
  }
  const node = nearestNode(state, p.x, p.y, reach + 40);
  if (node) {
    gatherFromNode(state, node);
    return "gather";
  }
  return "miss";
}

export function stepGame(state, input, dt) {
  if (state.paused) return;
  state.time += dt;
  const rng = makeRng(state.seed + Math.floor(state.time * 10));
  if (!state.player.dead) {
    movePlayer(state, input, dt);
    if (input.swingQueued) swingTool(state);
    if (input.eatQueued) eatFood(state);
    if (input.craftToggleQueued) state.craftOpen = !state.craftOpen;
    if (input.craftChoice >= 1 && input.craftChoice <= RECIPES.length) {
      craftRecipe(state, RECIPES[input.craftChoice - 1].id);
    }
    if (input.fuelQueued) addFuel(state);
    if (input.cookQueued) cookBerry(state);
    if (input.left || input.right || input.up || input.down || input.swingQueued) state.started = true;
  }
  updateSurvival(state, dt);
  updateDayNight(state, dt, rng);
  updateWorld(state, dt);
  updateStructures(state, dt);
  updateCreatures(state, dt, rng);
  for (const pop of state.popups) pop.life -= dt;
  state.popups = state.popups.filter((pop) => pop.life > 0);
  for (const pt of state.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 140 * dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  if (state.messageTimer > 0) state.messageTimer -= dt;
  input.swingQueued = false;
  input.eatQueued = false;
  input.craftToggleQueued = false;
  input.craftChoice = 0;
  input.fuelQueued = false;
  input.cookQueued = false;
}
