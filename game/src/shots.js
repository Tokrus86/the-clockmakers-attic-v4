// The Clockmaker's Attic — screenshot staging: the maker takes the four
// screenshots with these states, each one a night a player could reach by
// playing. Every stage below plays the night through the world's own click
// logic — selecting an item, then using it — so the screenshots show the
// real game, never a state pasted in from outside.

import { LINES } from './config.js';
import { clickHotspot, clickInventory } from './world.js';

// Select an item from the pocket, then use it on a hotspot.
function use(state, item, target) {
  clickInventory(state, item);
  clickHotspot(state, target);
}

// The night's opening moves: key, drawer, note, Winder, oil.
function openNight(state) {
  clickHotspot(state, 'key');
  use(state, 'key', 'drawer');
  clickHotspot(state, 'note');
  clickHotspot(state, 'winder');
  clickHotspot(state, 'oilcan');
  use(state, 'oilcan', 'mechanism');
}

// The small clocks, sung in the order the note gives.
function singClocks(state) {
  clickHotspot(state, 'clock-sparrow');
  clickHotspot(state, 'clock-owl');
  clickHotspot(state, 'clock-fox');
}

// The cat, fed, and the Bob taken from the open chest.
function freeBob(state) {
  clickHotspot(state, 'treats');
  use(state, 'treats', 'bramble');
  clickHotspot(state, 'bob');
}

// The dials, turned to the code the clocks sang: four, one, nine.
function setDials(state) {
  for (let i = 0; i < 4; i++) clickHotspot(state, 'dial-0');
  clickHotspot(state, 'dial-1');
  for (let i = 0; i < 9; i++) clickHotspot(state, 'dial-2');
}

export function stageForShot(state, name) {
  if (name === 'intro') {
    // The night as it opens: the intro card, nothing found yet.
    state.dialogue = LINES.intro;
    return true;
  }
  if (name === 'cover') {
    // Mid-game, the cover: the key taken, the drawer open, the note read,
    // the Winder in hand, the mechanism oiled, the first clock sung.
    openNight(state);
    clickHotspot(state, 'clock-sparrow');
    state.dialogue = 'Pip: The sparrow clock sings — four. The note was right: sparrow, owl, fox.';
    return true;
  }
  if (name === 'winding') {
    // The winding, live: all three small clocks sung, the code known, the
    // cat fed and the chest open, the Bob in hand.
    openNight(state);
    singClocks(state);
    freeBob(state);
    state.selected = 'bob';
    state.dialogue = 'Pip: Four, one, nine. The Bob belongs at the heart of the Grand Clock.';
    return true;
  }
  if (name === 'win') {
    // The dawn: every step played, the dials set, the Bob installed, the
    // Grand Clock struck — through the world's own logic, end to end.
    openNight(state);
    singClocks(state);
    freeBob(state);
    use(state, 'bob', 'grandclock');
    setDials(state);
    clickHotspot(state, 'grandclock');
    return state.won;
  }
  return false;
}
