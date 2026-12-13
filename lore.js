// ALL STORY TEXT LIVES HERE. Edit the text between the quotes and the game picks it up (no other file needs to change).
// Everything below is PLACEHOLDER lore until the real lore is written. See LORE_FOR_FRIEND.md for the rules.

// Opening screen (also the H help screen).
export const INTRO = 'The great Lantern that hung above the world went dark the night the astronomer Vael Orrun tried to rewrite gravity. Ash has fallen ever since. You wake inside the sealed walls of Hollow Keep on the southern cape, an Emberless with no name and no past. The only way out is through the Warden who holds the northern gate. Beyond stretch riverlands, drowned marshes, old forests and broken mountain kingdoms. Follow the roads north; the beacons have not all gone dark.';

// Shown after the final boss falls (plain text; blank lines are not needed, each string is one paragraph).
export const ENDING = ['Vael Orrun falls, and for the first time in an age the sky holds still. Ash settles. Somewhere above the dark, a single light returns.', 'The Emberless walks home through the quiet lands.'];

// Banner when you enter a land (1 to 2 sentences).
export const REGION_LORE = {
  hollow: 'The keep that holds the last beacon. Its gate has not opened in an age.',
  ash: 'A grey plain crossed by old roads and the Sable River. The bridges remember who fled.',
  marsh: 'Brine seeps from the old tideworks. The low water is poisoned.',
  clock: 'Brass districts that ticked until time itself stalled.',
  glass: 'Sand fused to glass beneath a sun that never set.',
  monastery: 'Bell-ringers prayed here until the cold answered.',
  forest: 'Each lantern holds a name. Do not blow one out.',
  highlands: 'Broken ridges divide the kingdom. Every pass has a cairn, and every cairn has fallen.',
  cinder: 'The old forges left heat beneath the black stone. Something still answers from below.'
};

// Boss cutscene title card and health bar: name + one short line.
export const BOSS_LORE = {
  gate: { name: 'Orsolt, Warden of the Hollow Gate', sub: 'No one leaves the keep who cannot win their way out' },
  tide: { name: 'Tidemaw, the Tidal Colossus', sub: 'The flood remembers every drowned city' },
  queen: { name: 'Maribel, the Horologe Queen', sub: 'Time bends to her last word' },
  moth: { name: 'Prism, the Glass-Winged Knight', sub: 'Every reflection carries a blade' },
  choir: { name: 'The Frozen Choir', sub: 'Three ringers. They must fall in order' },
  forge: { name: 'Cinderhold, the Forge Titan', sub: 'The floor remembers the furnace' },
  shadow: { name: 'The Umbral Duelist', sub: 'It fights with your own arms' },
  warden: { name: 'The Lantern Warden', sub: 'Only your torch holds back the dark' },
  astro: { name: 'Vael Orrun, the Fallen Astronomer', sub: 'He rewrote gravity, and gravity forgot him' }
};

// Name + one sentence for each boss reward. (Only the name is used in game right now.)
export const RELIC_LORE = {
  gate: { n: "Warden's Signet", d: 'Placeholder: the signet that once opened the keep gate.' },
  tide: { n: 'Tidal Heart', d: 'Placeholder.' }, queen: { n: 'Rewound Mainspring', d: 'Placeholder.' }, moth: { n: 'Mirrorwing Shard', d: 'Placeholder.' },
  choir: { n: 'Hollow Bell', d: 'Placeholder.' }, forge: { n: "Titan's Ember", d: 'Placeholder.' }, shadow: { n: 'Umbral Sigil', d: 'Placeholder.' },
  warden: { n: "Warden's Lantern", d: 'Placeholder.' }, astro: { n: 'Crown of Stars', d: 'Placeholder.' }
};

// Lore-book entries for the codex screen (coming in the next update). Add as many as you like.
export const CODEX = [
  { title: 'The Lantern', text: 'Placeholder: what the Lantern was and why it went dark.' },
  { title: 'Hollow Keep', text: 'Placeholder: who built the keep and why it was sealed.' },
  { title: 'The Emberless', text: 'Placeholder: who you are.' }
];

// Starting classes: name + a short description shown on the class-select screen. Keys are class ids (do not rename the keys).
export const CLASS_LORE = {
  knight: { name: 'Knight', desc: 'A sturdy sword-and-shield fighter. Starts with Oath of Fury.' },
  duelist: { name: 'Duelist', desc: 'Fast curved blades and a dagger. Light armor, quick rolls, and a short blink.' },
  brute: { name: 'Brute', desc: 'An axe and a great maul. Hits like a collapsing wall and shrugs off damage.' },
  sorcerer: { name: 'Sorcerer', desc: 'A staff and three sorceries. Fragile, but strikes from far away.' },
  cleric: { name: 'Cleric', desc: 'A talisman, a holy sword, and healing prayers.' },
  ranger: { name: 'Ranger', desc: 'A bow for distance, a spear for when they get close.' },
  dancer: { name: 'Dancer', desc: 'Twin blades and a whip. Relentless and hard to hit.' },
  wayfarer: { name: 'Wayfarer', desc: 'A balanced start: sword, crossbow, a ward and a mend. A good first pick.' }
};

// The castle's name (used in boss speeches and banners). Placeholder until the real lore is written.
export const CASTLE_NAME = 'Hollow Keep';

// The Mysterious Man (placeholder words). 'greet', 'horse' and 'pillar' play in order at the first meeting; 'again' is what he says when you talk to him later.
// The gift of the horse happens at the FIRST line of 'horse'; the Kindling Stone and starting ashmotes at the SECOND line of 'pillar'.
export const MAN_NAME = 'The Stranger';
export const MAN_LINES = {
  greet: ['You made it out. Few do.', 'This castle is not safe. Every hall belongs to the Ring Stayers, and they do not forget a face.'],
  horse: ['You will not get far on foot. Here: she is yours, now and always.', 'Press Y to call her. When she stands beside you, press Y again to mount, and Y once more to climb down. Wherever you are, she will come when called.'],
  pillar: ['See that pillar? There are more beyond these walls. Rest at one with G and you will be restored, your flasks refilled.', 'Take this stone and these ashmotes. At a pillar you can spend ashmotes to grow stronger: pick an attribute and press +. Every level costs more than the last.', 'Go on, try it.'],
  again: ['Call your horse with Y. Spend ashmotes at the pillars with G. And mind the Ring Stayers.']
};
