// Day-night rhythm and weather: what is safe changes with the light.

export const DAY_LENGTH = 240; // seconds for one full cycle

export function phaseAt(dayClock) {
  if (dayClock < 0.42) return "DAY";
  if (dayClock < 0.55) return "DUSK";
  if (dayClock < 0.88) return "NIGHT";
  return "DAWN";
}

export function isDark(phase) {
  return phase === "NIGHT" || phase === "DUSK";
}

export function clockText(dayClock) {
  // The cycle starts at 07:00 so DAY reads as morning-to-afternoon hours.
  const totalMinutes = Math.floor(((7 / 24 + dayClock) % 1) * 24 * 60);
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

// 0 at noon-bright, 1 at deepest night; drives the darkness overlay.
export function darknessAt(dayClock) {
  const phase = phaseAt(dayClock);
  if (phase === "DAY") return 0;
  if (phase === "NIGHT") return 0.62;
  if (phase === "DUSK") return 0.18 + ((dayClock - 0.42) / 0.13) * 0.55;
  return 0.6 - ((dayClock - 0.88) / 0.12) * 0.6; // DAWN
}

export function updateDayNight(state, dt, rng) {
  const before = phaseAt(state.dayClock);
  state.dayClock += dt / DAY_LENGTH;
  if (state.dayClock >= 1) {
    state.dayClock -= 1;
    state.day += 1;
    state.stats.nights += 1;
  }
  const after = phaseAt(state.dayClock);
  if (before !== after && after === "DUSK") {
    state.message = "Dusk falls — duskmaws are coming";
    state.messageTimer = 3.5;
  }
  if (before !== after && after === "DAWN") {
    state.message = "Dawn breaks — you survived the night";
    state.messageTimer = 3.5;
  }
  state.weatherTimer -= dt;
  if (state.weatherTimer <= 0) {
    state.weather = state.weather === "rain" ? "clear" : rng() < 0.55 ? "rain" : "clear";
    state.weatherTimer = state.weather === "rain" ? 26 : 48;
  }
}
