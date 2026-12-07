// The Clockmaker's Attic — input: the mouse and the keyboard. Hovering a
// hotspot changes the cursor and names the thing; clicking answers it at
// once. Nothing here waits: a click is answered in the same frame.

import { ITEMS } from './config.js';
import { clickHotspot, clickInventory } from './world.js';
import { hotspotAt } from './render.js';
import { playClick, playDigit, playPurr, playWin, playWrong } from './audio.js';

// The hover state the render reads to draw the cursor's label.
export const pointer = { x: -1, y: -1, hover: null, overInventory: null };

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

// Which inventory slot, if any, holds this point.
function inventoryAt(state, x, y) {
  if (y < 652 || y > 708) return null;
  for (let i = 0; i < 6; i++) {
    const sx = 110 + i * 84;
    if (x >= sx && x <= sx + 72) {
      const item = state.inventory[i];
      return item ? { item, index: i } : { item: null, index: i };
    }
  }
  return null;
}

function refreshHover(canvas, state) {
  const p = pointer;
  const hot = hotspotAt(p.x, p.y, state);
  const slot = inventoryAt(state, p.x, p.y);
  p.hover = hot;
  p.overInventory = slot;
  canvas.style.cursor = hot || (slot && slot.item) ? 'pointer' : 'default';
}

// Wire the canvas up. `onChange` runs after every click so the caller can
// repaint and, for the playtest, note the night's state.
export function attachInput(canvas, state, onChange) {
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(canvas, event);
    pointer.x = p.x;
    pointer.y = p.y;
    refreshHover(canvas, state);
    onChange();
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.x = -1;
    pointer.y = -1;
    pointer.hover = null;
    pointer.overInventory = null;
    canvas.style.cursor = 'default';
    onChange();
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    pointer.x = p.x;
    pointer.y = p.y;
    const slot = inventoryAt(state, p.x, p.y);
    if (slot && slot.item) {
      clickInventory(state, slot.item);
      playClick();
      refreshHover(canvas, state);
      onChange();
      return;
    }
    const hot = hotspotAt(p.x, p.y, state);
    if (!hot) return;
    const before = state.dialogue;
    const result = clickHotspot(state, hot.id);
    if (result.chime === 'win') playWin();
    else if (typeof result.chime === 'number') playDigit(result.chime);
    else if (state.hint && state.hint !== before) playWrong();
    else playClick();
    if (hot.id === 'bramble' && state.stepsDone.cat) playPurr();
    refreshHover(canvas, state);
    onChange();
  });

  // Keyboard: Tab walks the hotspots, Enter clicks the one it lands on,
  // Escape puts the selected item away.
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.selected) {
      state.selected = null;
      state.dialogue = 'Pip puts the item away.';
      onChange();
    }
  });
}
