// Tiny generated sounds: no audio files, just WebAudio tones.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, seconds, type = "sine", gain = 0.08, slide = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds);
}

export function playSound(event) {
  if (event === "gather") tone(520, 0.09, "triangle", 0.07, 180);
  else if (event === "hit") tone(180, 0.12, "square", 0.06, -90);
  else if (event === "kill") tone(140, 0.25, "sawtooth", 0.06, -70);
  else if (event === "craft") tone(330, 0.16, "triangle", 0.08, 220);
  else if (event === "eat") tone(260, 0.14, "sine", 0.08, 120);
  else if (event === "bite") tone(110, 0.2, "sawtooth", 0.09, -40);
  else if (event === "cook") tone(440, 0.18, "triangle", 0.07, 160);
}
