// Game state: one plain object every system reads and writes.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 2600;
export const WORLD_H = 1700;

export const ITEMS = ["wood", "stone", "berry", "roasted", "spear"];

export function createGameState(seed = 20261201) {
  return {
    seed,
    time: 0,
    day: 1,
    dayClock: 0.32, // 0..1 across one full day; 0.32 is late morning
    weather: "clear", // clear | rain
    weatherTimer: 55,
    player: {
      x: WORLD_W / 2,
      y: WORLD_H / 2,
      vx: 0,
      vy: 0,
      radius: 24,
      health: 100,
      hunger: 88,
      facing: 0.6,
      swing: 0,
      swingCooldown: 0,
      hurtFlash: 0,
      walkPhase: 0,
      dead: false,
    },
    inventory: { wood: 0, stone: 0, berry: 0, roasted: 0, spear: 0 },
    nodes: [], // gatherable trees, stone piles, berry bushes
    structures: [], // campfires and fence segments the player built
    creatures: [], // duskmaws (hostile) and fernbacks (passive)
    popups: [], // floating "+3 WOOD" style messages
    particles: [],
    events: [], // sound cues the browser layer drains each frame
    stats: { gathered: 0, built: 0, cooked: 0, kills: 0, nights: 0 },
    craftOpen: false,
    message: "",
    messageTimer: 0,
    spawnTimer: 4,
    paused: false,
    started: false,
  };
}

export function addPopup(state, x, y, text, color = "#ffe9a8") {
  state.popups.push({ x, y, text, color, life: 1.6, maxLife: 1.6 });
  if (state.popups.length > 8) state.popups.shift();
}

export function addBurst(state, x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (x % 7) * 0.13;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * (60 + (i % 4) * 22),
      vy: Math.sin(angle) * (60 + (i % 3) * 20) - 30,
      life: 0.55,
      color,
    });
  }
  if (state.particles.length > 220) state.particles.splice(0, state.particles.length - 220);
}

export function setMessage(state, text, seconds = 3.2) {
  state.message = text;
  state.messageTimer = seconds;
}
