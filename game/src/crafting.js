// Crafting: gathered things become answers to the night.

import { addPopup, setMessage } from "./state.js";
import { canAfford, spendItems } from "./inventory.js";
import { litCampfire } from "./creatures.js";

export const RECIPES = [
  { id: "campfire", name: "CAMPFIRE", cost: { wood: 3, stone: 2 } },
  { id: "fence", name: "FENCE", cost: { wood: 2 } },
  { id: "spear", name: "SPEAR", cost: { wood: 2, stone: 1 } },
];

export function recipeById(id) {
  return RECIPES.find((r) => r.id === id);
}

function placement(state, distance) {
  const p = state.player;
  return {
    x: p.x + Math.cos(p.facing) * distance,
    y: p.y + Math.sin(p.facing) * distance,
  };
}

export function craftRecipe(state, id) {
  const recipe = recipeById(id);
  if (!recipe) return null;
  if (id === "spear" && state.inventory.spear > 0) {
    setMessage(state, "Spear already in hand", 2);
    return null;
  }
  if (!canAfford(state, recipe.cost)) {
    setMessage(state, `Need more for ${recipe.name}`, 2.2);
    return null;
  }
  spendItems(state, recipe.cost);
  state.events.push("craft");
  const p = state.player;
  if (id === "campfire") {
    const existing = state.structures.find((s) => s.kind === "campfire");
    if (existing) {
      existing.fuel = Math.min(90, existing.fuel + 45);
      addPopup(state, existing.x, existing.y - 80, "FIRE FED", "#ffb347");
      return existing;
    }
    const at = placement(state, 84);
    const fire = { kind: "campfire", x: at.x, y: at.y, fuel: 55 };
    state.structures.push(fire);
    state.stats.built += 1;
    addPopup(state, at.x, at.y - 80, "CAMPFIRE BUILT", "#ffb347");
    return fire;
  }
  if (id === "fence") {
    const at = placement(state, 92);
    const fence = { kind: "fence", x: at.x, y: at.y, hp: 70, maxHp: 70 };
    state.structures.push(fence);
    state.stats.built += 1;
    addPopup(state, at.x, at.y - 80, "FENCE BUILT", "#ffd27a");
    return fence;
  }
  state.inventory.spear = 1;
  state.stats.built += 1;
  addPopup(state, p.x, p.y - 90, "SPEAR CRAFTED", "#ffffff");
  return { kind: "spear" };
}

export function nearLitFire(state, maxDist = 170) {
  const fire = litCampfire(state);
  if (!fire) return null;
  const d = Math.hypot(state.player.x - fire.x, state.player.y - fire.y);
  return d <= maxDist ? fire : null;
}

export function cookBerry(state) {
  if (!nearLitFire(state)) {
    setMessage(state, "Cooking needs a lit campfire", 2.2);
    return false;
  }
  if (state.inventory.berry <= 0) {
    setMessage(state, "No berries to cook", 2);
    return false;
  }
  state.inventory.berry -= 1;
  state.inventory.roasted += 1;
  state.stats.cooked += 1;
  addPopup(state, state.player.x, state.player.y - 90, "+1 ROASTED", "#ffb347");
  state.events.push("cook");
  return true;
}

export function addFuel(state) {
  const fire = state.structures.find((s) => s.kind === "campfire");
  if (!fire) {
    setMessage(state, "Build a campfire first (B, then 1)", 2.2);
    return false;
  }
  if (state.inventory.wood <= 0) {
    setMessage(state, "No wood for fuel", 2);
    return false;
  }
  state.inventory.wood -= 1;
  fire.fuel = Math.min(90, fire.fuel + 28);
  addPopup(state, fire.x, fire.y - 80, "FUEL +28", "#ffb347");
  return true;
}

export function updateStructures(state, dt) {
  const drain = state.weather === "rain" ? 1.9 : 1.0;
  for (const s of state.structures) {
    if (s.kind === "campfire" && s.fuel > 0) s.fuel = Math.max(0, s.fuel - drain * dt);
  }
  state.structures = state.structures.filter((s) => s.kind !== "fence" || s.hp > 0);
  const fire = nearLitFire(state, 220);
  if (fire && state.player.hunger > 45 && !state.player.dead) {
    state.player.health = Math.min(100, state.player.health + 1.4 * dt);
  }
}
