// The TIDELEDGER card pool: 36 original cards, 12 relics, potions and the drowned bureaucracy.
// Card fields: cost, type (attack/skill/power), rarity, and effect numbers the combat engine reads.
// `up` is the upgraded (+) version's changed numbers. target: 'enemy' | 'all' | 'self'.
export const CARDS = [
  // Starter deck cards
  { id: 'lamp-strike', name: 'Lamp Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: '🪔', dmg: 6, up: { dmg: 9 }, text: 'Deal {dmg} damage.' },
  { id: 'tidewall', name: 'Tidewall', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: '🌊', block: 5, up: { block: 8 }, text: 'Gain {block} Block.' },
  { id: 'brass-hook', name: 'Brass Hook', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: '🪝', dmg: 4, vuln: 1, up: { dmg: 6, vuln: 2 }, text: 'Deal {dmg} damage. Apply {vuln} Vulnerable.' },
  // Common attacks
  { id: 'harpoon-line', name: 'Harpoon Line', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '🔱', dmg: 8, up: { dmg: 11 }, text: 'Deal {dmg} damage.' },
  { id: 'double-tide', name: 'Double Tide', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '🌊', dmg: 4, hits: 2, up: { dmg: 5 }, text: 'Deal {dmg} damage twice.' },
  { id: 'barnacle-bash', name: 'Barnacle Bash', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: '🐚', dmg: 7, block: 7, up: { dmg: 10, block: 10 }, text: 'Deal {dmg} damage. Gain {block} Block.' },
  { id: 'ink-lash', name: 'Ink Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '🦑', dmg: 5, weak: 1, up: { dmg: 7, weak: 2 }, text: 'Deal {dmg} damage. Apply {weak} Weak.' },
  { id: 'rot-needle', name: 'Tide-Rot Needle', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '🪡', dmg: 3, poison: 4, up: { dmg: 5, poison: 6 }, text: 'Deal {dmg} damage. Apply {poison} Tide-rot.' },
  { id: 'sweeping-current', name: 'Sweeping Current', cost: 2, type: 'attack', rarity: 'common', target: 'all', icon: '🌀', dmg: 7, up: { dmg: 10 }, text: 'Deal {dmg} damage to ALL enemies.' },
  { id: 'flare-pistol', name: 'Flare Pistol', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: '🔆', dmg: 4, exhaust: true, up: { dmg: 7 }, text: 'Deal {dmg} damage. Exhaust.' },
  { id: 'ledger-slam', name: 'Ledger Slam', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: '📕', dmg: 14, up: { dmg: 18 }, text: 'Deal {dmg} damage.' },
  // Common skills
  { id: 'oilskin-coat', name: 'Oilskin Coat', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '🧥', block: 8, up: { block: 11 }, text: 'Gain {block} Block.' },
  { id: 'chart-the-reef', name: 'Chart the Reef', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '🗺️', draw: 2, up: { draw: 3 }, text: 'Draw {draw} cards.' },
  { id: 'second-wind', name: 'Second Wind', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: '💨', block: 4, draw: 1, up: { block: 6 }, text: 'Gain {block} Block. Draw 1 card.' },
  { id: 'salt-ward', name: 'Salt Ward', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: '🧂', weak: 2, vuln: 1, up: { weak: 3, vuln: 2 }, text: 'Apply {weak} Weak and {vuln} Vulnerable.' },
  { id: 'buoy-line', name: 'Buoy Line', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '🛟', block: 6, energy: 1, up: { block: 9 }, text: 'Gain {block} Block and {energy} Energy.' },
  { id: 'deep-breath', name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '🫧', heal: 4, exhaust: true, up: { heal: 7 }, text: 'Heal {heal} HP. Exhaust.' },
  // Uncommon attacks
  { id: 'storm-lantern', name: 'Storm Lantern', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: '🏮', dmg: 6, vuln: 1, up: { dmg: 8, vuln: 2 }, text: 'Deal {dmg} damage to ALL enemies. Apply {vuln} Vulnerable to all.' },
  { id: 'anchor-drop', name: 'Anchor Drop', cost: 3, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '⚓', dmg: 24, up: { dmg: 30 }, text: 'Deal {dmg} damage.' },
  { id: 'eel-whip', name: 'Eel Whip', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '⚡', dmg: 3, hits: 3, up: { dmg: 4 }, text: 'Deal {dmg} damage 3 times.' },
  { id: 'audit-the-deep', name: 'Audit the Deep', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '🧾', dmg: 5, draw: 1, up: { dmg: 8, draw: 2 }, text: 'Deal {dmg} damage. Draw {draw} card(s).' },
  { id: 'pressure-hull', name: 'Pressure Hull', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '🛡️', dmgPerBlock: 1, up: { dmgPerBlock: 2 }, text: 'Deal damage equal to your Block ×{dmgPerBlock}.' },
  { id: 'rot-bloom', name: 'Rot Bloom', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: '🪸', poison: 6, up: { poison: 9 }, text: 'Apply {poison} Tide-rot to ALL enemies.' },
  // Uncommon skills
  { id: 'fog-bank', name: 'Fog Bank', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: '🌫️', block: 14, up: { block: 18 }, text: 'Gain {block} Block.' },
  { id: 'keepers-ration', name: "Keeper's Ration", cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: '🍞', regen: 3, up: { regen: 5 }, text: 'Gain {regen} Regen.' },
  { id: 'overwind', name: 'Overwind the Lamp', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: '🔋', energy: 2, exhaust: true, up: { energy: 3 }, text: 'Gain {energy} Energy. Exhaust.' },
  { id: 'counter-signature', name: 'Counter-Signature', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: '✒️', vuln: 3, up: { vuln: 4 }, text: 'Apply {vuln} Vulnerable.' },
  { id: 'trawl-net', name: 'Trawl Net', cost: 2, type: 'skill', rarity: 'uncommon', target: 'all', icon: '🕸️', weak: 2, block: 6, up: { weak: 3, block: 9 }, text: 'Apply {weak} Weak to ALL enemies. Gain {block} Block.' },
  // Powers
  { id: 'everburning-wick', name: 'Everburning Wick', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: '🕯️', power: 'strength', amount: 2, up: { amount: 3 }, text: 'Gain {amount} Strength.' },
  { id: 'brass-lungs', name: 'Brass Lungs', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', icon: '🫁', power: 'blockPerTurn', amount: 4, up: { amount: 6 }, text: 'At the start of your turn, gain {amount} Block.' },
  { id: 'tide-clock', name: 'Tide Clock', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: '🕰️', power: 'energyPerTurn', amount: 1, up: { cost: 1 }, text: 'Gain {amount} extra Energy each turn.' },
  { id: 'rot-garden', name: 'Rot Garden', cost: 1, type: 'power', rarity: 'rare', target: 'self', icon: '🌿', power: 'poisonAll', amount: 2, up: { amount: 3 }, text: 'At the start of your turn, apply {amount} Tide-rot to ALL enemies.' },
  { id: 'lighthouse-heart', name: 'Lighthouse Heart', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: '💛', power: 'regenPerTurn', amount: 3, up: { amount: 5 }, text: 'Heal {amount} HP at the start of your turn.' },
  // Rare finishers
  { id: 'the-big-wave', name: 'The Big Wave', cost: 3, type: 'attack', rarity: 'rare', target: 'all', icon: '🌊', dmg: 16, up: { dmg: 20 }, text: 'Deal {dmg} damage to ALL enemies.' },
  { id: 'registrars-stamp', name: "Registrar's Stamp", cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: '🖃', dmg: 12, vuln: 2, weak: 2, up: { dmg: 16 }, text: 'Deal {dmg} damage. Apply {vuln} Vulnerable and {weak} Weak.' },
  { id: 'final-signal', name: 'Final Signal', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: '📡', draw: 3, energy: 1, up: { draw: 4 }, text: 'Draw {draw} cards. Gain {energy} Energy.' },
  { id: 'glass-bell', name: 'Glass Diving Bell', cost: 3, type: 'skill', rarity: 'rare', target: 'self', icon: '🔔', block: 22, draw: 1, up: { block: 28 }, text: 'Gain {block} Block. Draw 1 card.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export function cardStats(instance) {
  const base = CARD_BY_ID[instance.id];
  return instance.up ? { ...base, ...base.up, name: base.name + '+' } : base;
}
export function cardText(instance) {
  const s = cardStats(instance);
  return s.text.replace(/\{(\w+)\}/g, (_, k) => s[k] ?? '');
}
export const STARTER_DECK = ['lamp-strike', 'lamp-strike', 'lamp-strike', 'lamp-strike', 'tidewall', 'tidewall', 'tidewall', 'tidewall', 'brass-hook', 'chart-the-reef'];

export const RELICS = [
  { id: 'brass-key', name: 'Brass Tower Key', icon: '🗝️', text: 'Start each combat with 6 Block.' },
  { id: 'storm-glass', name: 'Storm Glass', icon: '🌡️', text: 'Draw 1 extra card on turn 1.' },
  { id: 'gilded-ledger', name: 'Gilded Ledger', icon: '📒', text: 'Gain 25% more gold.' },
  { id: 'coral-heart', name: 'Coral Heart', icon: '🪸', text: 'Max HP +12. Heal 12 now.' },
  { id: 'inkwell', name: 'Bottomless Inkwell', icon: '🖋️', text: 'Your first Attack each combat applies 2 Tide-rot.' },
  { id: 'foghorn', name: 'Pocket Foghorn', icon: '📯', text: 'Enemies start combat with 1 Weak.' },
  { id: 'tide-coin', name: 'Tide Coin', icon: '🪙', text: 'Gain 1 Energy on turn 1.' },
  { id: 'barnacle-shield', name: 'Barnacle Shield', icon: '🐚', text: 'Block carries over up to 8 between turns.' },
  { id: 'keepers-mug', name: "Keeper's Mug", icon: '☕', text: 'Heal 3 HP after each combat.' },
  { id: 'signal-mirror', name: 'Signal Mirror', icon: '🪞', text: 'Start each combat with 1 Strength.' },
  { id: 'drowned-compass', name: 'Drowned Compass', icon: '🧭', text: 'Shop prices are 20% lower.' },
  { id: 'registrars-seal', name: "Registrar's Seal", icon: '🔱', text: 'Elites and bosses take 2 Vulnerable at combat start.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'brine-tonic', name: 'Brine Tonic', icon: '🧪', text: 'Heal 14 HP.' },
  { id: 'lamp-oil', name: 'Lamp Oil', icon: '🫙', text: 'Gain 2 Energy.' },
  { id: 'ink-bomb', name: 'Ink Bomb', icon: '💣', text: 'Deal 12 damage to ALL enemies.' },
  { id: 'iron-rum', name: 'Iron Rum', icon: '🍶', text: 'Gain 12 Block.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// The drowned bureaucracy. moves: intent cycle; kind attack/block/buff/debuff, n = amount (hits = repeats).
export const ENEMIES = {
  'drowned-clerk': { name: 'Drowned Clerk', kind: 'crab', hp: [30, 38], color: '#e07856', moves: [{ kind: 'attack', n: 7 }, { kind: 'block', n: 8 }, { kind: 'attack', n: 10 }] },
  'ink-auditor': { name: 'Ink Squid Auditor', kind: 'squid', hp: [26, 34], color: '#9b7ede', moves: [{ kind: 'debuff', n: 1 }, { kind: 'attack', n: 6, hits: 2 }, { kind: 'attack', n: 9 }] },
  'barnacle-bailiff': { name: 'Barnacle Bailiff', kind: 'barnacle', hp: [42, 52], color: '#7fb069', moves: [{ kind: 'block', n: 10 }, { kind: 'attack', n: 12 }, { kind: 'buff', n: 2 }] },
  'eel-notary': { name: 'Eel Notary', kind: 'eel', hp: [24, 30], color: '#4cc9f0', moves: [{ kind: 'attack', n: 4, hits: 3 }, { kind: 'attack', n: 11 }, { kind: 'debuff', n: 1 }] },
  'clam-collector': { name: 'Clam Collector', kind: 'clam', hp: [38, 48], color: '#f2c14e', moves: [{ kind: 'attack', n: 9 }, { kind: 'block', n: 12 }, { kind: 'attack', n: 13 }] },
  'gull-lookout': { name: 'Gull Lookout', kind: 'gull', hp: [22, 28], color: '#e8e6df', moves: [{ kind: 'attack', n: 8 }, { kind: 'buff', n: 2 }, { kind: 'attack', n: 6, hits: 2 }] },
  'archive-warden': { name: 'Archive Warden', kind: 'squid', hp: [78, 92], color: '#c77dff', elite: true, moves: [{ kind: 'attack', n: 13 }, { kind: 'debuff', n: 2 }, { kind: 'attack', n: 7, hits: 2 }, { kind: 'block', n: 14 }] },
  'vault-crab': { name: 'Vault Crab', kind: 'crab', hp: [88, 104], color: '#ef476f', elite: true, moves: [{ kind: 'block', n: 16 }, { kind: 'attack', n: 16 }, { kind: 'buff', n: 3 }, { kind: 'attack', n: 9, hits: 2 }] },
  'undertow-registrar': { name: 'The Undertow Registrar', kind: 'registrar', hp: [150, 150], color: '#ff5964', boss: true, moves: [{ kind: 'attack', n: 14 }, { kind: 'debuff', n: 2 }, { kind: 'attack', n: 8, hits: 2 }, { kind: 'buff', n: 3 }, { kind: 'attack', n: 20 }] },
  'storm-crown-keeper': { name: 'Storm Crown Keeper', kind: 'registrar', hp: [185, 185], color: '#ffd166', boss: true, moves: [{ kind: 'attack', n: 16 }, { kind: 'attack', n: 9, hits: 2 }, { kind: 'debuff', n: 2 }, { kind: 'buff', n: 3 }, { kind: 'attack', n: 24 }] },
};
export const ACTS = [
  { name: 'Act I · The Shallows', pool: ['drowned-clerk', 'ink-auditor', 'gull-lookout', 'eel-notary'], elite: 'archive-warden', boss: 'undertow-registrar' },
  { name: 'Act II · Drowned Archive', pool: ['ink-auditor', 'barnacle-bailiff', 'clam-collector', 'eel-notary'], elite: 'vault-crab', boss: 'undertow-registrar' },
  { name: 'Act III · Storm Crown', pool: ['barnacle-bailiff', 'clam-collector', 'eel-notary', 'drowned-clerk'], elite: 'vault-crab', boss: 'storm-crown-keeper' },
];
