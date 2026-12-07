// The Clockmaker's Attic — sound: small WebAudio chimes, made on the
// spot, no audio files. A click, a chime for each small clock's digit, and
// the Grand Clock striking dawn.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// One soft note: a sine tone with a quick fade.
function note(freq, when, length, volume) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + when);
  gain.gain.linearRampToValueAtTime(volume, ac.currentTime + when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + length);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + length + 0.05);
}

export function playClick() {
  note(660, 0, 0.08, 0.08);
}

export function playWrong() {
  note(196, 0, 0.25, 0.1);
  note(185, 0.12, 0.25, 0.08);
}

// The digit a small clock sings: 4 is a low chime, 1 a middle one, 9 a
// high one, so the code can be heard as well as read.
export function playDigit(digit) {
  const freqs = { 4: 392, 1: 523, 9: 659 };
  const freq = freqs[digit] ?? 440;
  note(freq, 0, 0.9, 0.14);
  note(freq * 2, 0, 0.5, 0.05);
}

// The dawn: the Grand Clock strikes twelve, low to high.
export function playWin() {
  const strikes = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];
  strikes.forEach((freq, i) => note(freq, i * 0.22, 0.8, 0.1));
}

// Bramble's purr: a low, warm wobble.
export function playPurr() {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.value = 55;
  gain.gain.setValueAtTime(0, ac.currentTime);
  gain.gain.linearRampToValueAtTime(0.08, ac.currentTime + 0.1);
  gain.gain.linearRampToValueAtTime(0, ac.currentTime + 1.2);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + 1.3);
}
