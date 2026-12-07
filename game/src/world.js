// The Clockmaker's Attic — the world: what a click means. Every hotspot
// in the room answers here, and the night's eight steps advance here.
// Nothing here paints; it only decides, and hands the render a line to say.

import {
  CHIME_DIGITS,
  CHIME_ORDER,
  DIAL_CODE,
  FLAVOUR,
  ITEMS,
  LINES,
} from './config.js';
import {
  giveItem,
  hasItem,
  nextStep,
  stepsCount,
  takeItem,
} from './state.js';

// Say a line out loud (into the dialogue box) and clear any old hint.
function say(state, line) {
  state.dialogue = line;
  state.hint = '';
}

// Whisper a wrong-use hint under the dialogue, and keep the dialogue.
function warn(state, line) {
  state.hint = line;
}

// Mark a step done and move Bramble's mood along with the night.
function complete(state, step) {
  state.stepsDone[step] = true;
  const done = stepsCount(state);
  state.brambleMood = Math.min(3, Math.floor(done / 2));
}

// The chime order, sung one clock at a time.
function windClock(state, bird) {
  const expected = CHIME_ORDER[state.chimeProgress.length];
  if (bird === expected) {
    state.chimeProgress.push(bird);
    state.chimeFlash = bird;
    if (state.chimeProgress.length === CHIME_ORDER.length) {
      complete(state, 'chime');
      say(state, LINES.chimeRight);
      state.chimeProgress = [];
    } else {
      say(state, `The ${bird} clock sings — ${CHIME_DIGITS[bird]}. ${CHIME_ORDER.length - state.chimeProgress.length} more to go.`);
    }
    return CHIME_DIGITS[bird];
  }
  state.chimeProgress = [];
  state.chimeFlash = null;
  warn(state, LINES.chimeWrong);
  return null;
}

// Use the selected inventory item on a hotspot. Returns true when the use
// meant something, false when it was the wrong tool for the job.
function useOn(state, item, target) {
  if (item === 'key' && target === 'drawer') {
    if (state.drawerOpen) { warn(state, 'The drawer is already open.'); return true; }
    state.drawerOpen = true;
    complete(state, 'drawer');
    say(state, LINES.drawerOpen);
    return true;
  }
  if (item === 'oilcan' && target === 'mechanism') {
    if (state.oiled) { warn(state, 'The mechanism is already oiled and gleaming.'); return true; }
    state.oiled = true;
    complete(state, 'oil');
    say(state, LINES.oilDone);
    return true;
  }
  if (item === 'treats' && target === 'bramble') {
    takeItem(state, 'treats');
    state.chestOpen = true;
    complete(state, 'cat');
    say(state, LINES.catFed);
    return true;
  }
  if (item === 'bob' && target === 'grandclock') {
    takeItem(state, 'bob');
    state.bobInstalled = true;
    say(state, LINES.bob);
    return true;
  }
  if (item === 'winder' && target === 'mechanism') {
    warn(state, state.oiled ? 'The mechanism is oiled — wind the small clocks first, in the order the note gives.' : LINES.oilBeforeWinder);
    return true;
  }
  if (item === 'key' && target === 'grandclock') {
    warn(state, LINES.grandNoBob);
    return true;
  }
  return false;
}

// Is this hotspot on the table right now? An object that Pip already
// carries is gone from the room, and the note, the Winder and the Bob only
// exist once their container stands open. A click must never land on
// something the player cannot see.
export function isHotspotVisible(state, id) {
  switch (id) {
    case 'key': return !hasItem(state, 'key');
    case 'note': return state.drawerOpen && !hasItem(state, 'note');
    case 'winder': return state.drawerOpen && !hasItem(state, 'winder');
    case 'oilcan': return !hasItem(state, 'oilcan');
    case 'treats': return !hasItem(state, 'treats');
    case 'bob': return state.chestOpen && !hasItem(state, 'bob');
    default: return true;
  }
}

// A click on a hotspot, with the night's state. The audio module's chime
// hook is called by the caller when a digit is returned.
export function clickHotspot(state, id) {
  state.clicks += 1;

  // The three dials: a click turns one forward, 0 to 9 and around.
  if (id.startsWith('dial-')) {
    const index = Number(id.slice(5));
    state.dials[index] = (state.dials[index] + 1) % 10;
    if (state.dials.every((d, i) => d === DIAL_CODE[i])) {
      say(state, LINES.dialsDone);
    } else {
      say(state, `The dial clicks to ${state.dials[index]}. The code needs four, one, nine.`);
    }
    return { chime: null };
  }

  // Using a selected item on something.
  if (state.selected) {
    const used = useOn(state, state.selected, id);
    if (used) { state.selected = null; return { chime: null }; }
    warn(state, LINES.wrongKey);
    state.selected = null;
    return { chime: null };
  }

  switch (id) {
    case 'key':
      if (hasItem(state, 'key')) { state.selected = 'key'; say(state, 'Pip holds the brass key up. It fits the desk drawer — nothing else yet.'); break; }
      giveItem(state, 'key');
      complete(state, 'key');
      say(state, LINES.key);
      break;
    case 'drawer':
      if (!state.drawerOpen) {
        say(state, hasItem(state, 'key') ? 'Pip: Locked — but I have the key now. Use the key on the drawer.' : LINES.drawerLocked);
      } else {
        say(state, 'Pip: The drawer stands open. The note and the Winder are inside.');
      }
      break;
    case 'note':
      if (!state.drawerOpen) { say(state, 'Pip: A note? I cannot see one — the drawer is shut.'); break; }
      if (!hasItem(state, 'note')) giveItem(state, 'note');
      complete(state, 'note');
      say(state, LINES.note);
      break;
    case 'winder':
      if (!state.drawerOpen) { say(state, 'Pip: The Winder is in the drawer, under the note.'); break; }
      if (hasItem(state, 'winder')) { state.selected = 'winder'; say(state, 'Pip holds the Clock Winder. It belongs to the Grand Clock’s mechanism.'); break; }
      giveItem(state, 'winder');
      complete(state, 'winder');
      say(state, LINES.winder);
      break;
    case 'oilcan':
      if (hasItem(state, 'oilcan')) { state.selected = 'oilcan'; say(state, 'Pip holds the oil can. The Grand Clock’s mechanism is dry as old bone.'); break; }
      giveItem(state, 'oilcan');
      say(state, LINES.oilcan);
      break;
    case 'clock-sparrow':
    case 'clock-owl':
    case 'clock-fox': {
      const bird = id.slice(6);
      if (!state.oiled) { warn(state, 'The little clock will not turn — its gears are dry. Oil the mechanism first.'); break; }
      if (state.stepsDone.chime) { say(state, `The ${bird} clock has already sung its digit. The code is four, one, nine.`); break; }
      const digit = windClock(state, bird);
      return { chime: digit };
    }
    case 'mechanism':
      say(state, state.oiled ? 'The mechanism gleams with fresh oil. The small clocks are ready to sing.' : 'The mechanism is dry and still. It needs oil before anything will turn.');
      break;
    case 'treats':
      if (hasItem(state, 'treats')) { state.selected = 'treats'; say(state, 'Pip holds the fish treats. Bramble is watching from the brass chest.'); break; }
      giveItem(state, 'treats');
      say(state, LINES.treats);
      break;
    case 'bramble':
      if (hasItem(state, 'treats')) {
        say(state, 'Pip: Bramble wants the treats. Use them on the cat.');
      } else if (state.stepsDone.cat) {
        say(state, 'Bramble: purring by the Grand Clock now, supervising the dawn.');
      } else {
        say(state, LINES.catHungry);
      }
      break;
    case 'chest':
      if (state.chestOpen) { say(state, 'Pip: The chest stands open and empty — the Pendulum Bob is out.'); break; }
      say(state, LINES.chestLocked);
      break;
    case 'bob':
      if (!state.chestOpen) { say(state, 'Pip: The Pendulum Bob is inside the shut brass chest.'); break; }
      if (hasItem(state, 'bob')) { state.selected = 'bob'; say(state, 'Pip holds the Pendulum Bob. It belongs at the heart of the Grand Clock.'); break; }
      giveItem(state, 'bob');
      say(state, LINES.bob);
      break;
    case 'grandclock': {
      if (state.won) { say(state, LINES.win); break; }
      if (!state.bobInstalled) { warn(state, LINES.grandNoBob); break; }
      if (!state.dials.every((d, i) => d === DIAL_CODE[i])) { warn(state, LINES.grandNoDials); break; }
      if (!state.stepsDone.chime) { warn(state, 'The Grand Clock waits for its song — the small clocks have not sung yet.'); break; }
      state.won = true;
      complete(state, 'grand');
      say(state, LINES.win);
      return { chime: 'win' };
    }
    default:
      if (FLAVOUR[id]) say(state, FLAVOUR[id]);
      break;
  }
  return { chime: null };
}

// A click on an inventory slot: select the item, or put it back.
export function clickInventory(state, item) {
  state.clicks += 1;
  if (state.selected === item) {
    state.selected = null;
    say(state, `${ITEMS[item].name} — back in the pocket.`);
  } else {
    state.selected = item;
    say(state, `${ITEMS[item].name} — ready. Click something to use it on.`);
  }
}

// The goal line for the top bar: the next step, or the dawn.
export function goalLine(state) {
  if (state.won) return 'Dawn has come — Tockbury wakes to a day WITH time.';
  const next = nextStep(state);
  return next ? `Wake the Grand Clock before dawn — ${next.label}` : 'Wake the Grand Clock before dawn.';
}
