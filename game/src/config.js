// The Clockmaker's Attic — configuration: the palette, the room's layout,
// the puzzle's data, and every line of dialogue. Data only; no logic lives
// here, so the look and the words can be tuned without touching the engine.

// Canvas size. The game is one painted room, 1280 by 720.
export const VIEW = { width: 1280, height: 720 };

// The v4 palette: a dusk attic, not a brown box. A violet dusk sky through
// the window, a warm lantern pooling light on honey floorboards, teal clock
// faces against dark walnut, and brass that catches the light.
export const PALETTE = {
  skyTop: '#241a4e',
  skyMid: '#5b3a7d',
  skyLow: '#a85f7a',
  horizon: '#e8a34c',
  star: '#f5e9c8',
  moon: '#f7e8b0',
  wallDark: '#2e1c12',
  wallPanel: '#4a2f1d',
  wallLight: '#6b4426',
  beam: '#33200f',
  floorDark: '#7a5227',
  floorLight: '#b98a4a',
  floorGlow: '#e8b96a',
  rug: '#7d2438',
  rugGold: '#d9a441',
  desk: '#d9b380',
  deskDark: '#a67c44',
  walnut: '#4a2f1d',
  walnutDark: '#33200f',
  brass: '#c9973f',
  brassBright: '#f2c96b',
  brassDark: '#8a6420',
  tealFace: '#2e6f7e',
  tealLight: '#7fd1d8',
  tealDark: '#1d4a55',
  lanternGlow: '#ffb347',
  lanternCore: '#ffe9b0',
  pipCoat: '#1f4d4a',
  pipSkin: '#e8b98a',
  pipScarf: '#b03030',
  pipHair: '#3a2418',
  catFur: '#8a7a6a',
  catBelly: '#d9c8b0',
  catEye: '#e8a34c',
  paper: '#f2e6c8',
  ink: '#3a2418',
  dialogueBg: '#241a33',
  dialogueLine: '#8a6fb0',
  goalBar: '#1d1428',
  goalGold: '#f2c96b',
  inventoryBg: '#1d1428',
  slotBg: '#2e2140',
  slotLine: '#8a6fb0',
  textLight: '#f5e9c8',
  textDim: '#c8b8d9',
  hintRed: '#e06a5a',
  winGold: '#ffd76a',
};

// The eight steps of the night, in order. The goal bar counts these.
export const STEPS = [
  { id: 'key', label: 'Find the brass key' },
  { id: 'drawer', label: 'Open the desk drawer' },
  { id: 'note', label: 'Read the clockmaker’s note' },
  { id: 'winder', label: 'Take the Clock Winder' },
  { id: 'oil', label: 'Oil the dry mechanism' },
  { id: 'chime', label: 'Chime the small clocks in order' },
  { id: 'cat', label: 'Coax Bramble off the brass chest' },
  { id: 'grand', label: 'Wake the Grand Clock' },
];

// The order the small clocks must be wound: sparrow, owl, fox. Each chime
// sounds its digit of the code the dials need.
export const CHIME_ORDER = ['sparrow', 'owl', 'fox'];
export const CHIME_DIGITS = { sparrow: 4, owl: 1, fox: 9 };
export const DIAL_CODE = [4, 1, 9];

// Hotspots: rectangles in canvas coordinates, with the name the cursor
// shows and the id the world logic answers to.
export const HOTSPOTS = [
  { id: 'key', name: 'Brass key', x: 150, y: 448, w: 46, h: 20 },
  { id: 'drawer', name: 'Desk drawer', x: 196, y: 452, w: 128, h: 62 },
  { id: 'note', name: 'Clockmaker’s note', x: 216, y: 462, w: 88, h: 42 },
  { id: 'winder', name: 'Clock Winder', x: 330, y: 446, w: 40, h: 26 },
  { id: 'oilcan', name: 'Oil can', x: 392, y: 440, w: 44, h: 32 },
  { id: 'clock-sparrow', name: 'Sparrow clock', x: 452, y: 118, w: 74, h: 104 },
  { id: 'clock-owl', name: 'Owl clock', x: 548, y: 118, w: 74, h: 104 },
  { id: 'clock-fox', name: 'Fox clock', x: 644, y: 118, w: 74, h: 104 },
  { id: 'mechanism', name: 'Grand Clock mechanism', x: 906, y: 300, w: 168, h: 120 },
  { id: 'chest', name: 'Brass chest', x: 706, y: 436, w: 172, h: 96 },
  { id: 'bramble', name: 'Bramble the cat', x: 736, y: 396, w: 112, h: 56 },
  { id: 'treats', name: 'Fish treats', x: 470, y: 500, w: 44, h: 24 },
  { id: 'bob', name: 'Pendulum Bob', x: 742, y: 452, w: 100, h: 60 },
  { id: 'dial-0', name: 'First dial', x: 922, y: 462, w: 40, h: 40 },
  { id: 'dial-1', name: 'Second dial', x: 972, y: 462, w: 40, h: 40 },
  { id: 'dial-2', name: 'Third dial', x: 1022, y: 462, w: 40, h: 40 },
  { id: 'grandclock', name: 'The Grand Clock', x: 896, y: 92, w: 188, h: 368 },
  { id: 'window', name: 'Attic window', x: 118, y: 88, w: 214, h: 214 },
  { id: 'lantern', name: 'Hanging lantern', x: 348, y: 76, w: 44, h: 108 },
  { id: 'portrait', name: 'Portrait of the clockmaker', x: 760, y: 96, w: 96, h: 120 },
  { id: 'bookshelf', name: 'Bookshelf', x: 60, y: 240, w: 90, h: 200 },
  { id: 'gears', name: 'Spare gears', x: 1120, y: 430, w: 90, h: 80 },
  { id: 'teapot', name: 'Cold teapot', x: 96, y: 452, w: 48, h: 30 },
  { id: 'rug', name: 'Worn rug', x: 452, y: 522, w: 348, h: 38 },
  { id: 'stool', name: 'Three-legged stool', x: 840, y: 500, w: 60, h: 40 },
  { id: 'cobweb', name: 'Cobweb in the corner', x: 1150, y: 84, w: 90, h: 70 },
  { id: 'workbench', name: 'Workbench', x: 440, y: 500, w: 200, h: 40 },
  { id: 'coathook', name: 'Coat hook', x: 1240, y: 200, w: 30, h: 90 },
  { id: 'moon', name: 'Moon over Tockbury', x: 250, y: 120, w: 60, h: 60 },
];

// The twelve flavour spots: things worth a look that are not the puzzle.
// They make the room worth re-reading.
export const FLAVOUR = {
  window: 'Dusk is already purple over Tockbury. Dawn is not far behind it.',
  lantern: 'The lantern burns low and amber. Its light pools on the floorboards like honey.',
  portrait: 'The old clockmaker, stern, brass goggles on his forehead — just like Pip’s.',
  bookshelf: 'Horology, gear ratios, and one very chewed book called "Mice I Have Known".',
  gears: 'Spare gears, oiled and waiting. None of them is the Pendulum Bob.',
  teapot: 'Cold tea. The clockmaker left in a hurry, or never left at all.',
  rug: 'A rug worn thin in the middle, where a clockmaker paced for forty years.',
  stool: 'Three legs, none of them steady. Pip sits on it anyway, out of habit.',
  cobweb: 'A cobweb, silver in the lantern light. Something small lives there and pays rent in quiet.',
  workbench: 'Screwdrivers, tweezers, a loupe. Every tool in its place except the Winder.',
  coathook: 'One coat, one hat, one scarf — all waiting for a clockmaker who is late.',
  moon: 'The moon is high and round. Tockbury sleeps beneath it, unaware its day is missing.',
};

// What Pip and Bramble say. Bramble’s line changes with the night, because
// the cat remembers what Pip has done.
export const LINES = {
  intro: 'Pip: The Grand Clock stopped at midnight. If it does not strike dawn, Tockbury wakes to a day with no time.',
  key: 'Pip: The brass key — cold, and still warm from the clockmaker’s hand. Or that is just the lantern.',
  drawerLocked: 'Pip: Locked. The drawer wants a key, and the key is somewhere in this room.',
  drawerOpen: 'Pip: Inside: a note, folded twice, and the Clock Winder beneath it.',
  note: 'Note: "Wind them in the order I loved them: sparrow, owl, fox. They will sing you the code."',
  winder: 'Pip: The Clock Winder. Heavy. It has wound a thousand clocks and never once complained.',
  oilcan: 'Pip: Oil, thin and gold. The mechanism has been dry since midnight.',
  oilBeforeWinder: 'Pip: The Winder grinds and sticks — the mechanism is dry as old bone. It needs oil first.',
  oilDone: 'Pip: Oil sinks into the gears. Somewhere deep inside, something loosens and sighs.',
  chimeWrong: 'Pip: Wrong order — the clocks grumble out of tune. The note says sparrow, owl, fox.',
  chimeRight: 'The small clocks sing, one by one — four, one, nine. The code. Pip: Four, one, nine.',
  treats: 'Pip: Fish treats, wrapped in paper. Bramble’s favourite. Bramble’s only weakness, really.',
  catHungry: 'Bramble sniffs Pip’s empty hand, unimpressed, and goes back to guarding the chest.',
  catFed: 'Bramble: *purrs, stretches, and pads down from the chest at last.* The chest lid is free.',
  chestLocked: 'Pip: The brass chest is shut — and Bramble is sitting on it, which is the same thing.',
  chestOpen: 'Pip: Inside the chest, wrapped in velvet: the Pendulum Bob, heavy as a promise.',
  bob: 'Pip: The Pendulum Bob. It belongs at the heart of the Grand Clock.',
  bobBeforeDials: 'Pip: The Bob is in — but the dials still read the wrong numbers. Four, one, nine.',
  dialsDone: 'Pip: Four. One. Nine. The dials click into place like a held breath let go.',
  grandNoBob: 'Pip: The Grand Clock has no keyhole and no heart — it needs its pendulum first.',
  grandNoDials: 'Pip: The hands tremble but will not move. The dials must read four, one, nine.',
  win: 'The Grand Clock strikes dawn. Light pours through the window, and Tockbury wakes to a day WITH time.',
  wrongKey: 'Pip: The key turns nothing here. This lock is not its lock.',
};

// Bramble’s changing line, one per stage of the night.
export const BRAMBLE_LINES = [
  'Bramble: asleep on the brass chest, tail curled over the lid like a lock.',
  'Bramble: one eye opens. A clockmaker’s apprentice, smelling of oil and hurry.',
  'Bramble: watching the small clocks. Cats understand winding. They simply refuse to do it.',
  'Bramble: purring now, loud as a wound spring, and entirely on Pip’s side.',
];

// Inventory items, in the order they appear in the strip.
export const ITEMS = {
  key: { name: 'Brass key', color: '#f2c96b' },
  note: { name: 'Note', color: '#f2e6c8' },
  winder: { name: 'Winder', color: '#c9973f' },
  oilcan: { name: 'Oil can', color: '#7fd1d8' },
  treats: { name: 'Fish treats', color: '#e8a34c' },
  bob: { name: 'Pendulum Bob', color: '#f2c96b' },
};
