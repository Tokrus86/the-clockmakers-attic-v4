// The Clockmaker's Attic — the render: everything the judge sees. One
// painted room, drawn fresh every frame on a 2D canvas: a violet dusk sky
// through the window, a warm lantern pooling light on honey floorboards,
// teal clock faces against dark walnut, and brass that catches the light.
// No images, no assets — every shape is painted here, in code.

import { HOTSPOTS, ITEMS, LINES, PALETTE, STEPS, VIEW } from './config.js';
import { hasItem, stepsCount } from './state.js';
import { isHotspotVisible } from './world.js';

// ---- small drawing helpers ----

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---- the room ----

function drawWall(ctx) {
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 56, VIEW.width, 504);
  // Wood panels with a lighter top edge, so the wall reads as boards.
  for (let x = 0; x < VIEW.width; x += 160) {
    ctx.fillStyle = PALETTE.wallPanel;
    ctx.fillRect(x + 4, 56, 152, 504);
    ctx.fillStyle = PALETTE.wallLight;
    ctx.fillRect(x + 4, 56, 152, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 152, 56, 8, 504);
  }
  // Dark beams across the top.
  ctx.fillStyle = PALETTE.beam;
  ctx.fillRect(0, 56, VIEW.width, 18);
  ctx.fillRect(0, 300, VIEW.width, 10);
}

function drawWindow(ctx, state) {
  const x = 118, y = 88, w = 214, h = 214;
  ctx.save();
  rr(ctx, x, y, w, h, 90);
  ctx.clip();
  if (state.won) {
    // Dawn: the sky turns gold and the sun comes up over Tockbury.
    vgrad(ctx, x, y, w, h, [[0, '#ffd76a'], [0.5, '#f2a35e'], [1, '#e8a34c']]);
    ctx.fillStyle = '#fff3c8';
    circle(ctx, x + w / 2, y + 150, 34);
    glow(ctx, x + w / 2, y + 150, 90, '#ffe9b0', 0.8);
  } else {
    vgrad(ctx, x, y, w, h, [[0, PALETTE.skyTop], [0.45, PALETTE.skyMid], [0.8, PALETTE.skyLow], [1, PALETTE.horizon]]);
    // Stars.
    ctx.fillStyle = PALETTE.star;
    const stars = [[30, 30], [70, 60], [120, 24], [160, 70], [190, 40], [50, 100], [100, 90], [180, 110], [140, 130], [20, 140]];
    for (const [sx, sy] of stars) {
      ctx.globalAlpha = 0.5 + (sx % 5) * 0.1;
      circle(ctx, x + sx, y + sy, sx % 3 === 0 ? 2.2 : 1.4);
    }
    ctx.globalAlpha = 1;
    // Crescent moon.
    ctx.fillStyle = PALETTE.moon;
    circle(ctx, x + 150, y + 52, 22);
    ctx.fillStyle = PALETTE.skyMid;
    circle(ctx, x + 158, y + 46, 19);
    // Rooftops of Tockbury, with a few lit windows.
    ctx.fillStyle = '#1d1428';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 168);
    ctx.lineTo(x + 40, y + 150);
    ctx.lineTo(x + 80, y + 172);
    ctx.lineTo(x + 120, y + 148);
    ctx.lineTo(x + 160, y + 170);
    ctx.lineTo(x + w, y + 152);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.lanternGlow;
    for (const [wx, wy] of [[48, 176], [104, 168], [150, 178], [188, 166]]) {
      ctx.fillRect(x + wx, y + wy, 5, 7);
    }
  }
  ctx.restore();
  // Window frame: brass mullions and a walnut surround.
  ctx.strokeStyle = PALETTE.walnutDark;
  ctx.lineWidth = 8;
  rr(ctx, x, y, w, h, 90);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 10);
  ctx.lineTo(x + w / 2, y + h - 10);
  ctx.moveTo(x + 10, y + h / 2);
  ctx.lineTo(x + w - 10, y + h / 2);
  ctx.stroke();
}

function drawFloor(ctx) {
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.floorLight : PALETTE.floorDark;
    ctx.fillRect(0, 440 + i * 20, VIEW.width, 20);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 440 + i * 20, VIEW.width, 2);
  }
  // The lantern's warm pool on the boards, beneath where it hangs.
  glow(ctx, 370, 530, 190, PALETTE.lanternGlow, 0.35);
  // The worn rug, deep red with a gold border.
  ctx.fillStyle = PALETTE.rug;
  rr(ctx, 452, 522, 348, 38, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  rr(ctx, 460, 527, 332, 28, 4);
  ctx.stroke();
  ctx.fillStyle = PALETTE.rugGold;
  for (let x = 480; x < 780; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 541);
    ctx.lineTo(x + 8, 534);
    ctx.lineTo(x + 16, 541);
    ctx.lineTo(x + 8, 548);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLantern(ctx, state) {
  // Chain from the beam, hanging clear of the shelf and the clocks.
  ctx.strokeStyle = PALETTE.beam;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(370, 56);
  ctx.lineTo(370, 84);
  ctx.stroke();
  // The glow first, so the lantern sits inside its own light.
  glow(ctx, 370, 130, 120, PALETTE.lanternGlow, state.won ? 0.25 : 0.55);
  // Brass cage and warm glass.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(348, 84, 44, 8);
  ctx.fillStyle = PALETTE.lanternCore;
  rr(ctx, 352, 92, 36, 56, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.lanternGlow;
  rr(ctx, 358, 98, 24, 44, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, 352, 92, 36, 56, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(352, 92);
  ctx.lineTo(388, 148);
  ctx.moveTo(388, 92);
  ctx.lineTo(352, 148);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(346, 148, 48, 8);
}

// A small clock on the shelf, with its bird on top and its digit showing
// once it has sung. The face is teal against brass, the bird a silhouette.
function drawSmallClock(ctx, state, bird, cx, cy) {
  const sung = state.chimeProgress.includes(bird) || state.stepsDone.chime;
  const flashing = state.chimeFlash === bird;
  // Shelf shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx + 37, cy + 104, 44, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Brass case.
  ctx.fillStyle = flashing ? PALETTE.brassBright : PALETTE.brass;
  rr(ctx, cx, cy + 26, 74, 78, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, cx, cy + 26, 74, 78, 10);
  ctx.stroke();
  // Teal face.
  ctx.fillStyle = PALETTE.tealFace;
  circle(ctx, cx + 37, cy + 62, 28);
  ctx.strokeStyle = PALETTE.tealLight;
  ctx.lineWidth = 2;
  circle(ctx, cx + 37, cy + 62, 28);
  ctx.stroke();
  // Hands, or the sung digit.
  if (sung) {
    ctx.fillStyle = PALETTE.tealLight;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String({ sparrow: 4, owl: 1, fox: 9 }[bird]), cx + 37, cy + 63);
  } else {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + 37, cy + 62);
    ctx.lineTo(cx + 37, cy + 44);
    ctx.moveTo(cx + 37, cy + 62);
    ctx.lineTo(cx + 52, cy + 68);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    circle(ctx, cx + 37, cy + 62, 3);
  }
  // The bird on top, a dark silhouette with a brass eye.
  ctx.fillStyle = '#241a33';
  if (bird === 'sparrow') {
    ctx.beginPath();
    ctx.ellipse(cx + 37, cy + 16, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 50, cy + 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 56, cy + 10);
    ctx.lineTo(cx + 66, cy + 13);
    ctx.lineTo(cx + 56, cy + 15);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 24, cy + 18);
    ctx.lineTo(cx + 12, cy + 26);
    ctx.lineTo(cx + 26, cy + 24);
    ctx.closePath();
    ctx.fill();
  } else if (bird === 'owl') {
    ctx.beginPath();
    ctx.ellipse(cx + 37, cy + 14, 15, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 26, cy + 4);
    ctx.lineTo(cx + 24, cy - 6);
    ctx.lineTo(cx + 32, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 48, cy + 4);
    ctx.lineTo(cx + 50, cy - 6);
    ctx.lineTo(cx + 42, cy + 2);
    ctx.closePath();
    ctx.fill();
  } else {
    // Fox: pointed ears and a swept tail.
    ctx.beginPath();
    ctx.moveTo(cx + 26, cy + 6);
    ctx.lineTo(cx + 24, cy - 8);
    ctx.lineTo(cx + 34, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 48, cy + 6);
    ctx.lineTo(cx + 50, cy - 8);
    ctx.lineTo(cx + 40, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 37, cy + 12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 46, cy + 20);
    ctx.quadraticCurveTo(cx + 62, cy + 26, cx + 58, cy + 12);
    ctx.quadraticCurveTo(cx + 52, cy + 20, cx + 46, cy + 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.catEye;
  circle(ctx, cx + (bird === 'sparrow' ? 51 : 37), cy + 9, 1.8);
}

function drawShelf(ctx, state) {
  // The shelf board under the three small clocks.
  ctx.fillStyle = PALETTE.walnut;
  rr(ctx, 440, 216, 300, 14, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.walnutDark;
  ctx.fillRect(440, 228, 300, 3);
  drawSmallClock(ctx, state, 'sparrow', 452, 118);
  drawSmallClock(ctx, state, 'owl', 548, 118);
  drawSmallClock(ctx, state, 'fox', 644, 118);
  // A brass plaque under the shelf.
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, 520, 238, 140, 18, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPARROW · OWL · FOX', 590, 247);
}

// ---- the desk, the chest, the Grand Clock ----

function drawDesk(ctx, state) {
  // Pale desk with a darker edge, standing on the floorboards.
  ctx.fillStyle = PALETTE.deskDark;
  ctx.fillRect(80, 440, 360, 12);
  ctx.fillStyle = PALETTE.desk;
  rr(ctx, 80, 452, 360, 88, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(80, 452, 360, 4);
  // The drawer: shut walnut, or open with the note and Winder inside.
  ctx.fillStyle = PALETTE.walnut;
  rr(ctx, 196, 462, 128, 52, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.walnutDark;
  ctx.lineWidth = 2;
  rr(ctx, 196, 462, 128, 52, 4);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  circle(ctx, 260, 488, 6);
  if (state.drawerOpen) {
    ctx.fillStyle = '#241a33';
    rr(ctx, 206, 470, 108, 36, 3);
    ctx.fill();
    if (!hasItem(state, 'note')) {
      ctx.fillStyle = PALETTE.paper;
      ctx.save();
      ctx.translate(240, 488);
      ctx.rotate(-0.08);
      ctx.fillRect(-22, -12, 44, 24);
      ctx.restore();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(224, 482 + i * 6);
        ctx.lineTo(252, 482 + i * 6);
        ctx.stroke();
      }
    }
    if (!hasItem(state, 'winder')) {
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(296, 488, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(296, 488);
      ctx.lineTo(306, 478);
      ctx.stroke();
    }
  }
  // The brass key, on the desk until Pip takes it.
  if (!hasItem(state, 'key')) {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(168, 458, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(175, 458);
    ctx.lineTo(192, 458);
    ctx.moveTo(188, 458);
    ctx.lineTo(188, 464);
    ctx.moveTo(184, 458);
    ctx.lineTo(184, 463);
    ctx.stroke();
  }
  // The oil can, teal and brass, waiting on the desk's far end.
  if (!hasItem(state, 'oilcan')) {
    ctx.fillStyle = PALETTE.tealFace;
    rr(ctx, 396, 444, 34, 26, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(430, 452);
    ctx.lineTo(444, 442);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(402, 436, 12, 8);
  }
  // The cold teapot, left behind.
  ctx.fillStyle = '#5b6b7d';
  ctx.beginPath();
  ctx.ellipse(120, 466, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(138, 462);
  ctx.quadraticCurveTo(152, 458, 148, 470);
  ctx.stroke();
}

function drawGrandClock(ctx, state) {
  const x = 896, y = 92, w = 188;
  // Walnut case with panels and a brass-trimmed crown.
  ctx.fillStyle = PALETTE.walnutDark;
  rr(ctx, x, y, w, 468, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.walnut;
  rr(ctx, x + 10, y + 10, w - 20, 448, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x + 20, y);
  ctx.lineTo(x + w / 2, y - 18);
  ctx.lineTo(x + w - 20, y);
  ctx.closePath();
  ctx.fill();
  // The teal face, glowing faintly when the night is won.
  const faceX = x + w / 2, faceY = y + 110;
  if (state.won) glow(ctx, faceX, faceY, 90, PALETTE.tealLight, 0.5);
  ctx.fillStyle = PALETTE.tealFace;
  circle(ctx, faceX, faceY, 62);
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 5;
  circle(ctx, faceX, faceY, 62);
  ctx.stroke();
  ctx.fillStyle = PALETTE.tealLight;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(i === 0 ? 12 : i), faceX + Math.cos(a) * 48, faceY + Math.sin(a) * 48);
  }
  // Hands: stopped at midnight until the win, then striking dawn.
  const hourAngle = state.won ? -Math.PI / 2 + 0.5 : -Math.PI / 2;
  const minAngle = state.won ? -Math.PI / 2 + 1.1 : -Math.PI / 2;
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(faceX, faceY);
  ctx.lineTo(faceX + Math.cos(hourAngle) * 30, faceY + Math.sin(hourAngle) * 30);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(faceX, faceY);
  ctx.lineTo(faceX + Math.cos(minAngle) * 46, faceY + Math.sin(minAngle) * 46);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  circle(ctx, faceX, faceY, 5);
  // The mechanism behind glass: pendulum and gears.
  ctx.fillStyle = '#1d1428';
  rr(ctx, x + 22, y + 208, w - 44, 200, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, x + 22, y + 208, w - 44, 200, 6);
  ctx.stroke();
  const swing = state.won ? Math.sin(Date.now() / 300) * 0.35 : 0;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(faceX, y + 216);
  ctx.lineTo(faceX + Math.sin(swing) * 46, y + 216 + Math.cos(swing) * 120);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  circle(ctx, faceX + Math.sin(swing) * 46, y + 216 + Math.cos(swing) * 120, 16);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  for (const [gx, gy, gr] of [[x + 44, y + 250, 12], [x + w - 44, y + 250, 12], [x + 44, y + 340, 10]]) {
    circle(ctx, gx, gy, gr);
    ctx.stroke();
  }
  // The three dials on the base, brass-rimmed, teal-faced.
  state.dials.forEach((digit, i) => {
    const dx = 942 + i * 50, dy = 482;
    ctx.fillStyle = PALETTE.tealFace;
    circle(ctx, dx, dy, 19);
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 3;
    circle(ctx, dx, dy, 19);
    ctx.stroke();
    ctx.fillStyle = PALETTE.tealLight;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(digit), dx, dy + 1);
  });
  // A brass plate under the dials.
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, x + 22, y + 420, w - 44, 30, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOCKBURY · EST. 1789', faceX, y + 439);
}

function drawChestAndCat(ctx, state) {
  // The brass chest, shut until Bramble is coaxed off it.
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, 706, 436, 172, 96, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, 706, 436, 172, 40, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 3;
  rr(ctx, 706, 436, 172, 96, 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(792, 436);
  ctx.lineTo(792, 532);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  rr(ctx, 780, 470, 24, 16, 4);
  ctx.fill();
  if (state.chestOpen) {
    ctx.fillStyle = '#241a33';
    rr(ctx, 716, 444, 152, 22, 8);
    ctx.fill();
    // The Pendulum Bob, wrapped in velvet — until Pip takes it, and gone
    // once it is installed in the Grand Clock.
    if (!hasItem(state, 'bob') && !state.bobInstalled) {
      ctx.fillStyle = '#7d2438';
      ctx.beginPath();
      ctx.ellipse(792, 470, 40, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 3;
      circle(ctx, 792, 458, 10);
      ctx.stroke();
    }
  }
  drawBramble(ctx, state);
}

// Bramble, the cat: a warm-grey silhouette with amber eyes. Asleep on the
// chest at first, then purring by the Grand Clock once fed.
function drawBramble(ctx, state) {
  const fed = state.stepsDone.cat;
  const cx = fed ? 912 : 792;
  const cy = fed ? 528 : 412;
  ctx.fillStyle = PALETTE.catFur;
  if (!fed) {
    // Curled asleep on the chest lid, tail over the lock.
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 34, cy - 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 26, cy - 12);
    ctx.lineTo(cx + 24, cy - 24);
    ctx.lineTo(cx + 32, cy - 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 42, cy - 12);
    ctx.lineTo(cx + 44, cy - 24);
    ctx.lineTo(cx + 48, cy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 44, cy + 10);
    ctx.quadraticCurveTo(cx - 60, cy + 22, cx - 40, cy + 26);
    ctx.quadraticCurveTo(cx - 52, cy + 18, cx - 44, cy + 10);
    ctx.closePath();
    ctx.fill();
    // Closed eyes: two soft lines.
    ctx.strokeStyle = '#241a33';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 28, cy - 4);
    ctx.lineTo(cx + 34, cy - 4);
    ctx.moveTo(cx + 40, cy - 4);
    ctx.lineTo(cx + 46, cy - 4);
    ctx.stroke();
  } else {
    // Sitting up by the Grand Clock, tail curled, watching the dawn.
    ctx.beginPath();
    ctx.ellipse(cx, cy, 26, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - 32, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 42);
    ctx.lineTo(cx - 14, cy - 56);
    ctx.lineTo(cx - 4, cy - 44);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy - 42);
    ctx.lineTo(cx + 14, cy - 56);
    ctx.lineTo(cx + 4, cy - 44);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 22, cy + 24);
    ctx.quadraticCurveTo(cx + 44, cy + 28, cx + 40, cy + 8);
    ctx.quadraticCurveTo(cx + 34, cy + 22, cx + 22, cy + 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.catEye;
    circle(ctx, cx - 6, cy - 34, 2.4);
    circle(ctx, cx + 6, cy - 34, 2.4);
  }
  // A pale belly patch, so the cat reads against the dark chest.
  ctx.fillStyle = PALETTE.catBelly;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.ellipse(cx - (fed ? 0 : 6), cy + (fed ? 8 : 12), 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// Pip, the apprentice: dark teal coat, brass goggles on the forehead, a
// red scarf — a silhouette that reads at a glance.
function drawPip(ctx) {
  const x = 384, feet = 540;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, feet + 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat: a long dark-teal shape, flaring at the hem.
  ctx.fillStyle = PALETTE.pipCoat;
  ctx.beginPath();
  ctx.moveTo(x - 14, feet - 118);
  ctx.lineTo(x + 14, feet - 118);
  ctx.lineTo(x + 26, feet - 6);
  ctx.lineTo(x - 26, feet - 6);
  ctx.closePath();
  ctx.fill();
  // Brass buttons down the coat.
  ctx.fillStyle = PALETTE.brassBright;
  for (let i = 0; i < 4; i++) circle(ctx, x, feet - 104 + i * 22, 2.4);
  // Arms: one bent, holding nothing yet; the other at the side.
  ctx.strokeStyle = PALETTE.pipCoat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 12, feet - 108);
  ctx.lineTo(x - 26, feet - 70);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, feet - 108);
  ctx.lineTo(x + 24, feet - 76);
  ctx.stroke();
  // Head, hair, and the brass goggles pushed up on the forehead.
  ctx.fillStyle = PALETTE.pipSkin;
  circle(ctx, x, feet - 136, 16);
  ctx.fillStyle = PALETTE.pipHair;
  ctx.beginPath();
  ctx.arc(x, feet - 140, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, feet - 142, 6, 12);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 14, feet - 150, 28, 6);
  ctx.fillStyle = PALETTE.tealLight;
  circle(ctx, x - 7, feet - 147, 4);
  circle(ctx, x + 7, feet - 147, 4);
  // The red scarf, knotted, with a tail that catches the lantern light.
  ctx.fillStyle = PALETTE.pipScarf;
  ctx.beginPath();
  ctx.moveTo(x - 14, feet - 122);
  ctx.lineTo(x + 14, feet - 122);
  ctx.lineTo(x + 10, feet - 110);
  ctx.lineTo(x - 10, feet - 110);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 6, feet - 114);
  ctx.quadraticCurveTo(x + 22, feet - 96, x + 16, feet - 78);
  ctx.quadraticCurveTo(x + 10, feet - 94, x + 2, feet - 112);
  ctx.closePath();
  ctx.fill();
}

function drawFlavour(ctx) {
  // Portrait of the clockmaker, between the clocks and the Grand Clock.
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, 760, 96, 96, 120, 4);
  ctx.fill();
  ctx.fillStyle = '#3a2a4a';
  rr(ctx, 766, 102, 84, 108, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.pipSkin;
  circle(ctx, 808, 150, 18);
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.arc(808, 142, 18, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2e2a33';
  rr(ctx, 782, 172, 52, 32, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(794, 140, 28, 5);
  // Bookshelf, tall and narrow on the far left.
  ctx.fillStyle = PALETTE.walnut;
  rr(ctx, 20, 200, 84, 220, 4);
  ctx.fill();
  const bookColors = ['#7d2438', '#2e6f7e', '#c9973f', '#5b3a7d', '#b03030', '#1f4d4a'];
  for (let shelf = 0; shelf < 3; shelf++) {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = bookColors[(shelf * 6 + i) % bookColors.length];
      ctx.fillRect(28 + i * 12, 214 + shelf * 66, 9, 52);
    }
    ctx.fillStyle = PALETTE.walnutDark;
    ctx.fillRect(24, 268 + shelf * 66, 76, 5);
  }
  // Spare gears in a pile on the right floor.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  for (const [gx, gy, gr] of [[1140, 470, 16], [1172, 488, 12], [1152, 496, 9], [1196, 470, 10]]) {
    circle(ctx, gx, gy, gr);
    ctx.stroke();
    for (let t = 0; t < 8; t++) {
      const a = (t / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
      ctx.lineTo(gx + Math.cos(a) * (gr + 5), gy + Math.sin(a) * (gr + 5));
      ctx.stroke();
    }
  }
  // The stool, three-legged and unsteady.
  ctx.fillStyle = PALETTE.deskDark;
  ctx.beginPath();
  ctx.ellipse(870, 500, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(848, 506, 5, 34);
  ctx.fillRect(868, 506, 5, 34);
  ctx.fillRect(888, 506, 5, 34);
  // Cobweb in the top-right corner, silver in the lantern light.
  ctx.strokeStyle = 'rgba(245,233,200,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(1240, 84, 14 + i * 12, 0, Math.PI / 2);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * (Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(1240, 84);
    ctx.lineTo(1240 + Math.cos(a) * 62, 84 + Math.sin(a) * 62);
    ctx.stroke();
  }
  // Coat hook with the clockmaker's coat, hat and scarf.
  ctx.fillStyle = PALETTE.walnutDark;
  ctx.fillRect(1252, 200, 8, 90);
  ctx.fillStyle = '#3a2a4a';
  ctx.beginPath();
  ctx.moveTo(1240, 240);
  ctx.lineTo(1272, 240);
  ctx.lineTo(1268, 290);
  ctx.lineTo(1244, 290);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2a33';
  ctx.beginPath();
  ctx.ellipse(1256, 208, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // The workbench, low and crowded, with the fish treats on it.
  ctx.fillStyle = PALETTE.deskDark;
  ctx.fillRect(440, 500, 200, 10);
  ctx.fillStyle = PALETTE.desk;
  ctx.fillRect(448, 510, 184, 8);
  ctx.strokeStyle = '#5b6b7d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(470, 500);
  ctx.lineTo(520, 500);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(560, 500);
  ctx.lineTo(600, 500);
  ctx.stroke();
}

// ---- the interface: goal bar, dialogue, inventory, cursor label ----

function drawGoalBar(ctx, state) {
  ctx.fillStyle = PALETTE.goalBar;
  ctx.fillRect(0, 0, VIEW.width, 56);
  ctx.fillStyle = PALETTE.goalGold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Clockmaker’s Attic', 20, 19);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '14px Georgia, serif';
  ctx.fillText(goalText(state), 20, 42);
  // Eight step pips, filling as the night is won.
  const done = stepsCount(state);
  for (let i = 0; i < STEPS.length; i++) {
    const px = 1080 + i * 22, py = 28;
    ctx.fillStyle = i < done ? PALETTE.goalGold : '#3a2a55';
    circle(ctx, px, py, 8);
    ctx.strokeStyle = PALETTE.goalGold;
    ctx.lineWidth = 1.5;
    circle(ctx, px, py, 8);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${done} / 8`, 1068, 28);
  ctx.textAlign = 'left';
}

function goalText(state) {
  if (state.won) return 'Dawn has come — Tockbury wakes to a day WITH time.';
  const next = STEPS.find((s) => !state.stepsDone[s.id]);
  return next ? `Wake the Grand Clock before dawn — ${next.label}` : 'Wake the Grand Clock before dawn.';
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, 560, VIEW.width, 80);
  ctx.strokeStyle = PALETTE.dialogueLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(VIEW.width, 560);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const text = state.dialogue || LINES.intro;
  const lines = wrapText(ctx, text, 1180);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 24, 572 + i * 22));
  if (state.hint) {
    ctx.fillStyle = PALETTE.hintRed;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(state.hint, 24, 572 + Math.min(lines.length, 2) * 22 + 2);
  }
  // Bramble's current line, small, at the right — the cat remembers.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  const mood = ['Bramble: asleep on the brass chest.', 'Bramble: one eye open, watching Pip.', 'Bramble: purring, on Pip’s side now.', 'Bramble: supervising the dawn.'][state.brambleMood];
  ctx.fillText(mood, 1256, 618);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, state) {
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(0, 640, VIEW.width, 80);
  ctx.strokeStyle = PALETTE.dialogueLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(VIEW.width, 640);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('POCKET', 20, 652);
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const sx = 110 + i * 84, sy = 652;
    ctx.fillStyle = PALETTE.slotBg;
    rr(ctx, sx, sy, 72, 56, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected && state.inventory[i] === state.selected ? PALETTE.goalGold : PALETTE.slotLine;
    ctx.lineWidth = state.selected && state.inventory[i] === state.selected ? 3 : 1.5;
    rr(ctx, sx, sy, 72, 56, 8);
    ctx.stroke();
    const item = state.inventory[i];
    if (item) {
      drawItemIcon(ctx, item, sx + 36, sy + 22);
      ctx.fillStyle = PALETTE.textLight;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, sx + 36, sy + 46);
      ctx.textAlign = 'left';
    }
  }
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.selected ? 'Click something to use it on — or click the item again to put it away.' : 'Click an object to pick it up. Click a pocket item, then a thing, to use it.', 1260, 700);
  ctx.textAlign = 'left';
}

// A small painted icon for an inventory item.
function drawItemIcon(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (item === 'key') {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 5);
    ctx.moveTo(8, 0);
    ctx.lineTo(8, 4);
    ctx.stroke();
  } else if (item === 'note') {
    ctx.fillStyle = PALETTE.paper;
    ctx.save();
    ctx.rotate(-0.1);
    ctx.fillRect(-11, -8, 22, 16);
    ctx.restore();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-8, -4 + i * 4);
      ctx.lineTo(8, -4 + i * 4);
      ctx.stroke();
    }
  } else if (item === 'winder') {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(10, -8);
    ctx.stroke();
  } else if (item === 'oilcan') {
    ctx.fillStyle = PALETTE.tealFace;
    rr(ctx, -12, -7, 20, 14, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(14, -6);
    ctx.stroke();
  } else if (item === 'treats') {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(-12, -8, 24, 16);
    ctx.fillStyle = PALETTE.rug;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FISH', 0, 1);
    ctx.textAlign = 'left';
  } else if (item === 'bob') {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 8, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// The fish treats on the workbench, until Pip takes them.
function drawTreats(ctx, state) {
  if (hasItem(state, 'treats')) return;
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(492, 512);
  ctx.rotate(-0.06);
  ctx.fillRect(-22, -12, 44, 24);
  ctx.restore();
  ctx.fillStyle = PALETTE.rug;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FISH TREATS', 492, 513);
  ctx.textAlign = 'left';
}

// The cursor's answer: a small label naming what it hovers, so the player
// always knows what a click would do.
function drawHoverLabel(ctx, hover) {
  if (!hover) return;
  ctx.font = 'bold 13px Georgia, serif';
  const w = ctx.measureText(hover.name).width + 18;
  const x = Math.min(hover.x + 14, VIEW.width - w - 8);
  const y = Math.max(hover.y - 30, 64);
  ctx.fillStyle = 'rgba(29,20,40,0.92)';
  rr(ctx, x, y, w, 24, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.slotLine;
  ctx.lineWidth = 1;
  rr(ctx, x, y, w, 24, 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textLight;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(hover.name, x + 9, y + 13);
}

// The dawn banner, once the night is won.
function drawWinBanner(ctx, state) {
  if (!state.won) return;
  ctx.fillStyle = 'rgba(255,215,106,0.16)';
  ctx.fillRect(0, 56, VIEW.width, 504);
  glow(ctx, 640, 200, 320, PALETTE.winGold, 0.25);
  ctx.fillStyle = PALETTE.winGold;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DAWN', 640, 300);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('Tockbury wakes to a day with time.', 640, 342);
  ctx.textAlign = 'left';
}

// ---- the whole scene, in order ----

export function drawScene(ctx, state, hover) {
  drawWall(ctx);
  drawWindow(ctx, state);
  drawFloor(ctx);
  drawFlavour(ctx);
  drawDesk(ctx, state);
  drawShelf(ctx, state);
  drawLantern(ctx, state);
  drawGrandClock(ctx, state);
  drawChestAndCat(ctx, state);
  drawTreats(ctx, state);
  drawPip(ctx);
  drawWinBanner(ctx, state);
  drawGoalBar(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawHoverLabel(ctx, hover);
}

// Which hotspot, if any, holds this point — the visible one with the
// smallest area wins, so a note inside a drawer, a cat on a chest, or a
// mechanism inside a clock answers before the thing around it.
export function hotspotAt(x, y, state) {
  let best = null;
  let bestArea = Infinity;
  for (const h of HOTSPOTS) {
    if (state && !isHotspotVisible(state, h.id)) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      const area = h.w * h.h;
      if (area < bestArea) {
        best = h;
        bestArea = area;
      }
    }
  }
  return best;
}
