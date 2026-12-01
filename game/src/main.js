// Boot and main loop for Mistfen Hollow.

import { createGameState } from "./state.js";
import { generateWorld } from "./world.js";
import { stepGame } from "./update.js";
import { drawWorld, cameraFor } from "./render.js";
import { drawHud } from "./hud.js";
import { createInput } from "./input.js";
import { RECIPES } from "./crafting.js";
import { playSound } from "./audio.js";
import { setupScene } from "./scenes.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let state = createGameState();
generateWorld(state);
const camera = { x: 0, y: 0 };
const input = createInput(canvas, camera);

// Screenshot scenes render one deterministic frame and stop.
const sceneName = new URLSearchParams(window.location.search).get("scene");
if (sceneName) {
  const cam = setupScene(state, sceneName);
  drawWorld(ctx, state, cam);
  drawHud(ctx, state, cam, RECIPES);
  window.__shotReady = true;
}

let last = performance.now();
function frame(now) {
  if (sceneName) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (input.restartQueued && state.player.dead) {
    state = createGameState(state.seed + 1);
    generateWorld(state);
    input.restartQueued = false;
  }
  stepGame(state, input, dt);
  for (const event of state.events) playSound(event);
  state.events.length = 0;
  const cam = cameraFor(state, input);
  camera.x = cam.x;
  camera.y = cam.y;
  drawWorld(ctx, state, cam);
  drawHud(ctx, state, cam, RECIPES);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
