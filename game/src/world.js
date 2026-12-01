// The hollow itself: ground features and gatherable resource nodes.

import { WORLD_W, WORLD_H, addPopup, addBurst } from "./state.js";
import { makeRng, rngRange, rngInt } from "./rng.js";
import { addItem } from "./inventory.js";

export const NODE_KINDS = {
  pine: { item: "wood", label: "WOOD", hits: 3, radius: 46 },
  stone: { item: "stone", label: "STONE", hits: 3, radius: 40 },
  bush: { item: "berry", label: "BERRY", hits: 2, radius: 38 },
};

export function generateWorld(state) {
  const rng = makeRng(state.seed);
  state.pond = { x: WORLD_W * 0.72, y: WORLD_H * 0.3, rx: 300, ry: 170 };
  state.patches = [];
  for (let i = 0; i < 90; i++) {
    state.patches.push({
      x: rngRange(rng, 0, WORLD_W),
      y: rngRange(rng, 0, WORLD_H),
      r: rngRange(rng, 60, 190),
      tone: rng(),
    });
  }
  state.nodes = [];
  const place = (kind, count) => {
    for (let i = 0; i < count; i++) {
      const x = rngRange(rng, 90, WORLD_W - 90);
      const y = rngRange(rng, 90, WORLD_H - 90);
      if (Math.hypot(x - state.player.x, y - state.player.y) < 190) continue;
      if (Math.hypot(x - state.pond.x, y - state.pond.y) < 240) continue;
      state.nodes.push({
        kind,
        x,
        y,
        hp: NODE_KINDS[kind].hits,
        maxHp: NODE_KINDS[kind].hits,
        regrow: 0,
        sway: rngRange(rng, 0, Math.PI * 2),
        size: rngRange(rng, 0.85, 1.25),
      });
    }
  };
  place("pine", 46);
  place("stone", 30);
  place("bush", 30);
  // A starter cluster near spawn so the first minute teaches gathering.
  const cx = state.player.x;
  const cy = state.player.y;
  state.nodes.push(
    { kind: "pine", x: cx - 210, y: cy - 120, hp: 3, maxHp: 3, regrow: 0, sway: 1, size: 1.1 },
    { kind: "stone", x: cx + 230, y: cy - 90, hp: 3, maxHp: 3, regrow: 0, sway: 2, size: 1.05 },
    { kind: "bush", x: cx - 160, y: cy + 170, hp: 2, maxHp: 2, regrow: 0, sway: 3, size: 1.1 },
    { kind: "bush", x: cx + 190, y: cy + 150, hp: 2, maxHp: 2, regrow: 0, sway: 4, size: 1 },
  );
  // Fernbacks graze the hollow by day; hunting one trades time for berries.
  state.creatures = [];
  for (let i = 0; i < 7; i++) {
    state.creatures.push({
      kind: "fernback",
      x: rngRange(rng, 220, WORLD_W - 220),
      y: rngRange(rng, 220, WORLD_H - 220),
      hp: 18,
      maxHp: 18,
      speed: 62,
      wander: rngRange(rng, 0, Math.PI * 2),
      wanderTimer: rngRange(rng, 1, 4),
      hitFlash: 0,
      phase: rngRange(rng, 0, Math.PI * 2),
      facing: 0,
    });
  }
}

export function nearestNode(state, x, y, maxDist) {
  let best = null;
  let bestDist = maxDist;
  for (const node of state.nodes) {
    if (node.hp <= 0) continue;
    const d = Math.hypot(node.x - x, node.y - y);
    if (d < bestDist) {
      best = node;
      bestDist = d;
    }
  }
  return best;
}

export function gatherFromNode(state, node) {
  const def = NODE_KINDS[node.kind];
  node.hp -= 1;
  const gained = node.hp <= 0 ? 2 : 1;
  addItem(state, def.item, gained);
  state.stats.gathered += gained;
  addPopup(state, node.x, node.y - 70, `+${gained} ${def.label}`, "#ffe9a8");
  addBurst(state, node.x, node.y - 20, node.kind === "bush" ? "#e754a8" : "#ffd27a", 9);
  state.events.push("gather");
  if (node.hp <= 0) node.regrow = 45;
  return gained;
}

export function updateWorld(state, dt) {
  for (const node of state.nodes) {
    if (node.hp <= 0 && node.regrow > 0) {
      node.regrow -= dt;
      if (node.regrow <= 0) node.hp = node.maxHp;
    }
  }
}
