// Keyboard and mouse input, translated into game intents.

export function createInput(canvas, camera) {
  const input = {
    left: false,
    right: false,
    up: false,
    down: false,
    sprint: false,
    aimX: null,
    aimY: null,
    swingQueued: false,
    eatQueued: false,
    craftToggleQueued: false,
    craftChoice: 0,
    fuelQueued: false,
    cookQueued: false,
    restartQueued: false,
  };
  const keyMap = {
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
    KeyW: "up",
    ArrowUp: "up",
    KeyS: "down",
    ArrowDown: "down",
    ShiftLeft: "sprint",
    ShiftRight: "sprint",
  };
  window.addEventListener("keydown", (event) => {
    const field = keyMap[event.code];
    if (field) input[field] = true;
    if (event.code === "Space" || event.code === "KeyE") input.swingQueued = true;
    if (event.code === "KeyQ") input.eatQueued = true;
    if (event.code === "KeyB") input.craftToggleQueued = true;
    if (event.code === "Digit1") input.craftChoice = 1;
    if (event.code === "Digit2") input.craftChoice = 2;
    if (event.code === "Digit3") input.craftChoice = 3;
    if (event.code === "KeyF") input.fuelQueued = true;
    if (event.code === "KeyC") input.cookQueued = true;
    if (event.code === "KeyR") input.restartQueued = true;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener("keyup", (event) => {
    const field = keyMap[event.code];
    if (field) input[field] = false;
  });
  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const sx = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((event.clientY - rect.top) / rect.height) * canvas.height;
    input.aimX = sx + camera.x;
    input.aimY = sy + camera.y;
  });
  canvas.addEventListener("mousedown", () => {
    input.swingQueued = true;
  });
  return input;
}

export function blankInput() {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    sprint: false,
    aimX: null,
    aimY: null,
    swingQueued: false,
    eatQueued: false,
    craftToggleQueued: false,
    craftChoice: 0,
    fuelQueued: false,
    cookQueued: false,
    restartQueued: false,
  };
}
