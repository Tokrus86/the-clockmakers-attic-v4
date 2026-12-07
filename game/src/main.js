// The Clockmaker's Attic — the boot: one canvas, one night, one loop.
// It paints the room, answers the mouse, and keeps the night's state where
// every module can read it.

import { LINES } from './config.js';
import { freshState } from './state.js';
import { drawScene } from './render.js';
import { attachInput, pointer } from './input.js';
import { stageForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = freshState();
state.dialogue = LINES.intro;

// The staging hook the screenshot playtest drives: window.__clockmaker.
// It is part of the game (the maker takes the screenshots with it), and
// it only sets the night to a state a player could reach by playing.
window.__clockmaker = {
  state,
  stage: (name) => stageForShot(state, name),
  snapshot: () => ({
    steps: { ...state.stepsDone },
    inventory: [...state.inventory],
    dials: [...state.dials],
    won: state.won,
    clicks: state.clicks,
    dialogue: state.dialogue,
  }),
};

function paint() {
  drawScene(ctx, state, pointer.hover ? { ...pointer.hover, x: pointer.x, y: pointer.y } : null);
}

// Repaint on every animation frame, so the pendulum swings and the
// lantern's glow breathes while the night is being played.
function loop() {
  paint();
  requestAnimationFrame(loop);
}

attachInput(canvas, state, () => paint());
loop();
