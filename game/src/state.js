// The Clockmaker's Attic — game state: what Pip carries, what the room
// remembers, and where the night stands. One object, plain data, so any
// part of the game can read the night without asking the world.

import { STEPS } from './config.js';

// A fresh night: nothing found, nothing wound, the cat asleep on the chest.
export function freshState() {
  return {
    // The eight steps, each done or not, in the order the night needs them.
    stepsDone: { key: false, drawer: false, note: false, winder: false, oil: false, chime: false, cat: false, grand: false },
    // What Pip carries, in the order it was picked up.
    inventory: [],
    // Which item, if any, Pip is holding ready to use on something.
    selected: null,
    // The drawer's lid, the chest's lid.
    drawerOpen: false,
    chestOpen: false,
    // Has the mechanism been oiled?
    oiled: false,
    // The small clocks, wound in this order so far.
    chimeProgress: [],
    // The three dials on the Grand Clock's base, 0-9 each.
    dials: [0, 0, 0],
    // Is the Pendulum Bob installed?
    bobInstalled: false,
    // Has the night been won?
    won: false,
    // The line in the dialogue box, and who says it.
    dialogue: '',
    // Which of Bramble's four lines the cat is on.
    brambleMood: 0,
    // A short-lived hint for a wrong use, shown under the dialogue.
    hint: '',
    // Chime flashes: which small clock just sang, for the render.
    chimeFlash: null,
    // How many clicks the night has taken, for the playtest.
    clicks: 0,
  };
}

// How many of the eight steps are done.
export function stepsCount(state) {
  return STEPS.filter((s) => state.stepsDone[s.id]).length;
}

// The next step Pip still owes the night, or null when the night is won.
export function nextStep(state) {
  return STEPS.find((s) => !state.stepsDone[s.id]) ?? null;
}

// Does Pip carry this item?
export function hasItem(state, item) {
  return state.inventory.includes(item);
}

// Give Pip an item, once.
export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

// Take an item away (the Bob leaves the hand when it is installed).
export function takeItem(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}
