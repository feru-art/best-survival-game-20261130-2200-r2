// Creatures: duskmaws hunt at night; fernbacks graze by day.

import { WORLD_W, WORLD_H, addPopup, addBurst } from "./state.js";
import { phaseAt, isDark } from "./daynight.js";
import { damagePlayer } from "./player.js";

export function spawnDuskmaw(state, rng) {
  const p = state.player;
  const angle = rng() * Math.PI * 2;
  const dist = 620 + rng() * 160;
  const x = Math.min(WORLD_W - 50, Math.max(50, p.x + Math.cos(angle) * dist));
  const y = Math.min(WORLD_H - 50, Math.max(50, p.y + Math.sin(angle) * dist));
  state.creatures.push({
    kind: "duskmaw",
    x,
    y,
    hp: 34,
    maxHp: 34,
    speed: 148 + rng() * 26,
    biteCooldown: 0,
    hitFlash: 0,
    phase: rng() * Math.PI * 2,
    facing: 0,
  });
}

export function spawnFernback(state, rng) {
  state.creatures.push({
    kind: "fernback",
    x: 200 + rng() * (WORLD_W - 400),
    y: 200 + rng() * (WORLD_H - 400),
    hp: 18,
    maxHp: 18,
    speed: 62,
    wander: rng() * Math.PI * 2,
    wanderTimer: 2 + rng() * 3,
    hitFlash: 0,
    phase: rng() * Math.PI * 2,
    facing: 0,
  });
}

export function litCampfire(state) {
  return state.structures.find((s) => s.kind === "campfire" && s.fuel > 0) || null;
}

export function updateCreatures(state, dt, rng) {
  const p = state.player;
  const phase = phaseAt(state.dayClock);
  const dark = isDark(phase);
  const fire = litCampfire(state);

  if (dark && !p.dead) {
    state.spawnTimer -= dt;
    const maws = state.creatures.filter((c) => c.kind === "duskmaw").length;
    const wanted = phase === "NIGHT" ? 3 : 1;
    if (state.spawnTimer <= 0 && maws < wanted) {
      spawnDuskmaw(state, rng);
      state.spawnTimer = 7;
    }
  } else {
    state.spawnTimer = 4;
    // Maws melt back into the mist at dawn.
    for (const c of state.creatures) {
      if (c.kind === "duskmaw") c.hp = 0;
    }
  }

  for (const c of state.creatures) {
    if (c.hitFlash > 0) c.hitFlash -= dt * 4;
    if (c.kind === "fernback") {
      c.wanderTimer -= dt;
      if (c.wanderTimer <= 0) {
        c.wander = rng() * Math.PI * 2;
        c.wanderTimer = 2 + rng() * 3;
      }
      const pd = Math.hypot(p.x - c.x, p.y - c.y);
      const flee = pd < 150 ? Math.atan2(c.y - p.y, c.x - p.x) : c.wander;
      const sp = pd < 150 ? 150 : c.speed;
      c.x += Math.cos(flee) * sp * dt;
      c.y += Math.sin(flee) * sp * dt;
      c.facing = flee;
      continue;
    }
    // Duskmaw: hunt the player, but firelight holds it back.
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const dist = Math.hypot(dx, dy) || 1;
    c.facing = Math.atan2(dy, dx);
    let speed = c.speed;
    if (fire) {
      const fd = Math.hypot(c.x - fire.x, c.y - fire.y);
      const pd = Math.hypot(p.x - fire.x, p.y - fire.y);
      if (fd < 235 && pd < 235) {
        // Circle the light instead of entering it.
        const tangent = Math.atan2(c.y - fire.y, c.x - fire.x) + Math.PI / 2;
        c.x += Math.cos(tangent) * speed * 0.55 * dt;
        c.y += Math.sin(tangent) * speed * 0.55 * dt;
        speed = 0;
      }
    }
    // A fence in the way stops the maw, which chews through it instead.
    let blocked = false;
    for (const s of state.structures) {
      if (s.kind !== "fence") continue;
      const fd = Math.hypot(c.x - s.x, c.y - s.y);
      if (fd < 78) {
        blocked = true;
        s.hp -= 7 * dt;
        c.hitFlash = Math.max(c.hitFlash, 0.25);
      }
    }
    if (speed > 0 && !blocked) {
      c.x += (dx / dist) * speed * dt;
      c.y += (dy / dist) * speed * dt;
    }
    c.biteCooldown -= dt;
    if (dist < 58 && c.biteCooldown <= 0 && !p.dead) {
      damagePlayer(state, 8, c.x, c.y);
      c.biteCooldown = 1.1;
    }
  }
  state.creatures = state.creatures.filter((c) => c.hp > 0);
}

export function strikeCreature(state, creature, damage) {
  creature.hp -= damage;
  creature.hitFlash = 1;
  addBurst(state, creature.x, creature.y - 10, "#ffb0a0", 8);
  state.events.push(creature.hp <= 0 ? "kill" : "hit");
  if (creature.hp <= 0) {
    state.stats.kills += 1;
    if (creature.kind === "fernback") {
      state.inventory.berry += 2;
      addPopup(state, creature.x, creature.y - 60, "+2 BERRY", "#ff9ecf");
    } else {
      addPopup(state, creature.x, creature.y - 60, "DUSKMAW DOWN", "#ffb0a0");
    }
  }
}
