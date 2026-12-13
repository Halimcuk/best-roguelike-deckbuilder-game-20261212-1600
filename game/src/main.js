// TIDELEDGER main: run state, screens (title, map, combat, reward, shop, rest, event,
// treasure, victory, defeat), keyboard + mouse input, and deterministic demo states
// (?demo=combat|map|reward|boss) so screenshots always show the same rich tableau.
import { ACTS, CARDS, POTIONS, RELICS, RELIC_BY_ID, STARTER_DECK, cardStats } from './cards.js';
import { canPlay, endPlayerTurn, healPlayer, makeEnemy, playCard, rewardChoices, startCombat, usePotion } from './combat.js';
import { NODE_TYPES, generateActMap, nodeById, reachableNodes } from './map.js';
import { cardHtml, enemyHtml, esc, keeperSvg, statusChips, topbarHtml } from './render.js';
import { makeRng, randomSeedText } from './rng.js';
import { sfx } from './audio.js';

const screenEl = document.getElementById('screen');
const topbarEl = document.getElementById('topbar');
const overlayEl = document.getElementById('overlay');
const toastEl = document.getElementById('toast');
let run = null;
let view = 'title'; // title | map | combat | reward | shop | rest | event | treasure | end
let selectedHand = -1;
let pendingReward = null;
let shopStock = null;
let currentEvent = null;
let toastTimer = null;

export function newRun(seed) {
  const rng = makeRng(seed);
  const state = {
    seed, rng, hp: 72, maxHp: 72, gold: 99, act: 0, floor: 0,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: [null, null, null],
    map: generateActMap(rng, 0), currentNodeId: null, combat: null,
    stats: { enemiesDefeated: 0, cardsPlayed: 0, damageDealt: 0, floorsClimbed: 0 },
  };
  return state;
}
function toast(message) {
  toastEl.textContent = message; toastEl.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
}
function gainGold(amount) {
  const total = Math.round(amount * (run.relics.includes('gilded-ledger') ? 1.25 : 1));
  run.gold += total; return total;
}
function gainRelic(relicId) {
  if (!relicId || run.relics.includes(relicId)) return null;
  run.relics.push(relicId);
  if (relicId === 'coral-heart') { run.maxHp += 12; healPlayer(run, 12); }
  return RELIC_BY_ID[relicId];
}
function randomRelic() {
  const left = RELICS.filter((r) => !run.relics.includes(r.id));
  return left.length ? run.rng.pick(left).id : null;
}
function gainPotion() {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return null;
  const potion = run.rng.pick(POTIONS);
  run.potions[slot] = potion.id;
  return potion;
}

// ---------- screens ----------
function render() {
  topbarEl.innerHTML = topbarHtml(run);
  if (view === 'title') renderTitle();
  else if (view === 'map') renderMap();
  else if (view === 'combat') renderCombat();
  else if (view === 'reward') renderReward();
  else if (view === 'shop') renderShop();
  else if (view === 'rest') renderRest();
  else if (view === 'event') renderEvent();
  else if (view === 'treasure') renderTreasure();
  else if (view === 'end') renderEnd();
}
function renderTitle() {
  screenEl.innerHTML = `<div class="center-screen">
    <div>${keeperSvg(150)}</div>
    <h1 class="title">TIDELEDGER</h1>
    <p class="subtitle">The tower drowned. The paperwork did not. Climb 3 flooded acts,<br>
    out-argue the sea's bureaucracy, and relight the lamp at the Storm Crown.</p>
    <button class="btn big" data-action="start">🗼 Begin the climb</button>
    <p class="keys">Click a card, then click its target · <b>1–5</b> select card · <b>Space</b> end turn · <b>M</b> map · <b>D</b> deck<br>
    Watch enemy <b>intents</b> (⚔ damage, 🛡 block, ↑ buff, ☠ debuff) and spend your <b>3 Energy</b> wisely.</p>
  </div>`;
}
function mapNodePosition(node) {
  const x = 6 + (node.col / 7) * 88;
  const y = node.rows === 1 ? 50 : 14 + (node.row / (node.rows - 1)) * 72;
  return { x, y };
}
function renderMap() {
  const reachable = new Set(reachableNodes(run.map, run.currentNodeId).map((n) => n.id));
  const pos = new Map(run.map.nodes.map((n) => [n.id, mapNodePosition(n)]));
  const edges = run.map.nodes.flatMap((n) => n.next.map((id) => {
    const a = pos.get(n.id); const b = pos.get(id);
    const hot = n.id === run.currentNodeId || (!run.currentNodeId && n.col === 0);
    return `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${hot ? '#ffd166' : 'rgba(191,232,226,.4)'}" stroke-width="${hot ? 4 : 2.5}" stroke-dasharray="${hot ? '' : '7 6'}"/>`;
  })).join('');
  const nodes = run.map.nodes.map((n) => {
    const p = pos.get(n.id); const meta = NODE_TYPES[n.type];
    const cls = ['map-node', n.type, reachable.has(n.id) ? 'available' : '', n.visited ? 'visited' : '', n.id === run.currentNodeId ? 'current' : ''].join(' ');
    return `<div class="${cls}" style="left:${p.x}%;top:${p.y}%" ${reachable.has(n.id) ? `data-node="${n.id}"` : ''} title="${meta.label}">
      ${n.id === run.currentNodeId ? '<div class="you">▼ YOU</div>' : ''}
      <div class="disc">${n.visited && n.id !== run.currentNodeId ? '✓' : meta.icon}</div>
      <div class="nlabel">${meta.label}</div></div>`;
  }).join('');
  const legend = Object.values(NODE_TYPES).map((t) => `<span>${t.icon} ${t.label}</span>`).join('');
  screenEl.innerHTML = `<div id="map-screen">
    <h2>${ACTS[run.act].name}</h2>
    <p class="hint">Choose your next room — glowing rooms are reachable. The 👑 BOSS waits at the top of the act.</p>
    <div id="map-wrap"><svg class="edges">${edges}</svg>${nodes}</div>
    <div id="map-legend">${legend}</div>
  </div>`;
}
function renderCombat() {
  const c = run.combat;
  const selected = selectedHand >= 0 ? c.hand[selectedHand] : null;
  const needsTarget = selected && cardStats(selected).target === 'enemy';
  const hand = c.hand.map((instance, i) => {
    const angle = (i - (c.hand.length - 1) / 2) * 4;
    const lift = Math.abs(i - (c.hand.length - 1) / 2) * 7;
    return cardHtml(instance, {
      selected: i === selectedHand, unplayable: !canPlay(run, i), key: i + 1,
      style: `transform: rotate(${angle}deg) translateY(${lift}px)`, data: `data-hand="${i}"`,
    });
  }).join('');
  const powers = c.powers.map((p) => `<span class="chip strength">${p.icon} ${esc(p.name)}</span>`).join('');
  screenEl.innerHTML = `<div id="combat">
    <div id="arena">
      <div id="combat-log">${esc(c.log[0] || (needsTarget ? 'Choose a target…' : `Turn ${c.turn} — your move, keeper.`))}</div>
      <div id="powers-row">${powers}</div>
      <div class="fighter" id="keeper">
        <div class="art">${keeperSvg(216)}</div>
        <div class="name">🗼 The Keeper</div>
        <div class="hpwrap"><div class="hpbar2"><div class="fill" style="width:${Math.round((run.hp / run.maxHp) * 100)}%"></div><div class="num">❤ ${run.hp} / ${run.maxHp}</div></div></div>
        <div class="statusrow">${statusChips(c.status, c.block) || '<span class="chip block">🛡 0</span>'}</div>
      </div>
      <div id="enemies">${c.enemies.map((e) => enemyHtml(e, needsTarget && e.hp > 0)).join('')}</div>
    </div>
    <div id="handbar">
      <div class="pile" data-action="draw-pile"><div class="stack"><span style="font-size:30px">🂡</span><span class="big">${c.drawPile.length}</span><span>DRAW</span></div></div>
      <div id="energy-orb"><span class="num">${c.energy}/${c.maxEnergy}</span><span class="lab">ENERGY</span></div>
      <div id="hand">${hand || '<p class="screen-sub">Hand empty — end your turn.</p>'}</div>
      <button class="btn big" id="end-turn" data-action="end-turn">End Turn ⏭</button>
      <div>
        <div class="pile small"><div class="stack"><span class="big">${c.discardPile.length}</span><span>DISCARD</span></div></div>
        <div class="pile small" style="margin-top:8px"><div class="stack"><span class="big">${c.exhaustPile.length}</span><span>EXHAUST</span></div></div>
      </div>
    </div>
  </div>`;
}
function renderReward() {
  const r = pendingReward;
  screenEl.innerHTML = `<div class="center-screen">
    <div class="screen-title">🏆 Room cleared!</div>
    <p class="screen-sub">You salvage <b style="color:#ffd166">🪙 ${r.gold} gold</b>${r.potion ? ` and a <b>${r.potion.icon} ${esc(r.potion.name)}</b>` : ''}${r.relic ? ` · Relic: <b>${r.relic.icon} ${esc(r.relic.name)}</b> — ${esc(r.relic.text)}` : ''}</p>
    <p class="screen-sub">Add <b>1 card</b> to your deck, or skip:</p>
    <div class="choice-row">${r.cards.map((instance, i) => cardHtml(instance, { data: `data-reward="${i}"` })).join('')}</div>
    <button class="btn" data-action="skip-reward">Skip — keep the deck lean</button>
  </div>`;
}
function renderShop() {
  const discount = run.relics.includes('drowned-compass') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const items = shopStock.cards.map((item, i) => `<div class="shop-item">
      ${item.sold ? '<div class="panel" style="width:196px;height:272px;display:flex;align-items:center;justify-content:center;font-size:26px">SOLD</div>' : cardHtml(item.instance, { data: `data-shop-card="${i}"` })}
      <span class="price ${run.gold < price(item.price) ? 'cant' : ''}">🪙 ${price(item.price)}</span></div>`).join('');
  screenEl.innerHTML = `<div class="center-screen" style="justify-content:flex-start;padding-top:18px">
    <div class="screen-title">🛒 The Sunken Chandlery</div>
    <p class="screen-sub">“Everything must go. The tide insists.” &nbsp; Your gold: <b style="color:#ffd166">🪙 ${run.gold}</b></p>
    <div class="choice-row">${items}
      <div class="shop-item"><div class="panel" style="width:196px;height:272px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer" data-shop-relic="1">
        <span style="font-size:72px">${shopStock.relic ? RELIC_BY_ID[shopStock.relic].icon : '✖'}</span>
        <b style="font-size:21px">${shopStock.relic ? esc(RELIC_BY_ID[shopStock.relic].name) : 'Sold out'}</b>
        <span style="font-size:16px;color:#bfe8e2">${shopStock.relic ? esc(RELIC_BY_ID[shopStock.relic].text) : ''}</span></div>
        <span class="price ${run.gold < price(150) ? 'cant' : ''}">🪙 ${price(150)}</span></div>
    </div>
    <div style="display:flex;gap:16px">
      <button class="btn" data-action="shop-remove">🗑 Remove a card — 🪙 ${price(75)}</button>
      <button class="btn big" data-action="leave-room">Leave shop ➜</button>
    </div>
  </div>`;
}
function renderRest() {
  const heal = Math.round(run.maxHp * 0.3);
  screenEl.innerHTML = `<div class="center-screen">
    <div style="font-size:96px">🔥</div>
    <div class="screen-title">A dry landing</div>
    <p class="screen-sub">For once, the floor is above water. The lamp hums. Choose one:</p>
    <div style="display:flex;gap:22px">
      <button class="btn big" data-action="rest-heal">🛌 Rest — heal ${heal} HP</button>
      <button class="btn big" data-action="rest-upgrade">🔨 Upgrade a card (+)</button>
    </div>
    <p class="keys">Current HP: <b>${run.hp} / ${run.maxHp}</b></p>
  </div>`;
}
const EVENTS = [
  { icon: '📬', title: 'A letter, still dry', text: 'A sealed letter floats in a bottle, addressed to “whoever keeps the light now”. The wax is warm.', options: [
    { label: '✉️ Open it — gain a random relic', apply: () => { const r = gainRelic(randomRelic()); return r ? `Inside: ${r.icon} ${r.name}!` : 'Inside: only a polite thank-you.'; } },
    { label: '🪙 Sell it unopened — gain 60 gold', apply: () => `The chandler pays ${gainGold(60)} gold, no questions.` },
  ] },
  { icon: '🐙', title: 'The octopus clerk', text: 'An octopus in a waistcoat stamps forms with four arms at once. “Queue ticket?” it asks, offering you one of eight.', options: [
    { label: '🎟 Take a ticket — heal 12 HP while you wait', apply: () => { healPlayer(run, 12); return 'A surprisingly restful wait. +12 HP.'; } },
    { label: '🖃 Stamp your own form — upgrade a random card', apply: () => { const plain = run.deck.filter((c) => !c.up); if (plain.length) { const card = run.rng.pick(plain); card.up = true; return `${cardStats(card).name} it is.`; } return 'Every form is already perfect.'; } },
  ] },
  { icon: '🌑', title: 'The lightless stair', text: 'The next stairwell is pitch black and smells of ink. Something down there is shuffling paper.', options: [
    { label: '🪔 Burn lamp oil — lose 6 HP, gain 90 gold from the cache', apply: () => { run.hp = Math.max(1, run.hp - 6); return `You find a payroll cache: ${gainGold(90)} gold.`; } },
    { label: '🚶 Walk on — nothing happens', apply: () => 'The shuffling fades behind you.' },
  ] },
];
function renderEvent() {
  const ev = currentEvent;
  screenEl.innerHTML = `<div class="center-screen">
    <div style="font-size:96px">${ev.icon}</div>
    <div class="screen-title">${esc(ev.title)}</div>
    <p class="event-text">${esc(ev.text)}</p>
    <div>${ev.options.map((o, i) => `<button class="btn option-btn" data-event="${i}">${esc(o.label)}</button>`).join('')}</div>
  </div>`;
}
function renderTreasure() {
  const t = pendingReward;
  screenEl.innerHTML = `<div class="center-screen">
    <div style="font-size:110px">💎</div>
    <div class="screen-title">A waterproof strongbox!</div>
    <p class="screen-sub">Inside: <b style="color:#ffd166">🪙 ${t.gold} gold</b>${t.relic ? ` and <b>${t.relic.icon} ${esc(t.relic.name)}</b> — ${esc(t.relic.text)}` : ''}</p>
    <button class="btn big" data-action="leave-room">Take it and climb ➜</button>
  </div>`;
}
function renderEnd() {
  const won = run.hp > 0;
  screenEl.innerHTML = `<div class="center-screen">
    <div style="font-size:100px">${won ? '🗼' : '🌊'}</div>
    <h1 class="title" style="font-size:64px">${won ? 'THE LAMP IS LIT' : 'THE TIDE KEEPS THE LEDGER'}</h1>
    <p class="subtitle">${won ? 'Dawn breaks over the Storm Crown. Every form is filed. Every ship is safe.' : 'Your lantern sinks, still burning, past the drowned archive…'}</p>
    <div class="panel"><div class="stats-grid">
      <span>Seed</span><b>${esc(run.seed)}</b>
      <span>Floors climbed</span><b>${run.stats.floorsClimbed}</b>
      <span>Enemies defeated</span><b>${run.stats.enemiesDefeated}</b>
      <span>Cards played</span><b>${run.stats.cardsPlayed}</b>
      <span>Damage dealt</span><b>${run.stats.damageDealt}</b>
      <span>Deck size</span><b>${run.deck.length} cards</b>
      <span>Relics held</span><b>${run.relics.length}</b>
    </div></div>
    <button class="btn big" data-action="start">↻ New run</button>
  </div>`;
}
function showDeckOverlay(mode = 'view') {
  const sorted = run.deck.slice().sort((a, b) => cardStats(a).name.localeCompare(cardStats(b).name));
  overlayEl.innerHTML = `<div class="screen-title">${mode === 'upgrade' ? '🔨 Choose a card to upgrade' : mode === 'remove' ? '🗑 Choose a card to remove' : `🂡 Your deck (${run.deck.length})`}</div>
    <div class="deck-grid">${sorted.map((instance) => {
      const idx = run.deck.indexOf(instance);
      const pickable = mode === 'remove' || (mode === 'upgrade' && !instance.up);
      return cardHtml(instance, { pickable, data: pickable ? `data-deck-pick="${idx}" data-deck-mode="${mode}"` : '' });
    }).join('')}</div>
    <button class="btn big" data-action="close-overlay">Close [Esc]</button>`;
  overlayEl.hidden = false;
}

// ---------- flow ----------
function enterNode(node) {
  run.currentNodeId = node.id;
  node.visited = true;
  run.floor += 1; run.stats.floorsClimbed += 1;
  selectedHand = -1;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type); view = 'combat';
  } else if (node.type === 'rest') view = 'rest';
  else if (node.type === 'event') { currentEvent = run.rng.pick(EVENTS); view = 'event'; }
  else if (node.type === 'treasure') {
    pendingReward = { gold: gainGold(run.rng.int(35, 60)), relic: gainRelic(randomRelic()) };
    sfx.gold(); view = 'treasure';
  } else if (node.type === 'shop') {
    const pool = CARDS.filter((c) => c.rarity !== 'starter');
    shopStock = {
      cards: run.rng.shuffle(pool).slice(0, 4).map((c) => ({
        instance: { id: c.id, up: false }, sold: false,
        price: c.rarity === 'rare' ? 160 : c.rarity === 'uncommon' ? 95 : 55,
      })),
      relic: randomRelic(),
    };
    view = 'shop';
  }
  render();
}
function afterCombat() {
  const node = nodeById(run.map, run.currentNodeId);
  if (run.combat.over === 'defeat') { view = 'end'; sfx.lose(); render(); return; }
  sfx.win();
  if (node.type === 'boss') {
    if (run.act >= 2) { view = 'end'; render(); return; }
    run.act += 1;
    run.map = generateActMap(run.rng, run.act);
    run.currentNodeId = null;
    healPlayer(run, Math.round(run.maxHp * 0.25));
    toast(`⬆ ${ACTS[run.act].name} — the water rises with you.`);
    view = 'map'; render(); return;
  }
  const goldBase = node.type === 'elite' ? run.rng.int(45, 70) : run.rng.int(14, 30);
  pendingReward = {
    gold: gainGold(goldBase),
    cards: rewardChoices(run, node.type),
    potion: run.rng.chance(0.35) ? gainPotion() : null,
    relic: node.type === 'elite' ? gainRelic(randomRelic()) : null,
  };
  view = 'reward'; render();
}
function tryPlayHand(index, targetUid = null) {
  const c = run.combat; if (!c || c.over) return;
  const instance = c.hand[index]; if (!instance) return;
  const s = cardStats(instance);
  if (s.cost > c.energy) { toast('⚡ Not enough Energy!'); return; }
  if (s.target === 'enemy' && !targetUid) { selectedHand = index; sfx.card(); render(); return; }
  const result = playCard(run, index, targetUid);
  selectedHand = -1;
  if (result.ok) { if (s.type === 'attack') sfx.hit(); else if (s.block) sfx.block(); else sfx.card(); }
  render();
  if (c.over) setTimeout(afterCombat, 650);
}
function doEndTurn() {
  const c = run.combat; if (!c || c.over) return;
  selectedHand = -1;
  const hpBefore = run.hp;
  endPlayerTurn(run);
  if (run.hp < hpBefore) sfx.hurt();
  render();
  if (c.over) setTimeout(afterCombat, 650);
}

// ---------- input ----------
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action],[data-hand],[data-enemy],[data-node],[data-reward],[data-shop-card],[data-shop-relic],[data-event],[data-deck-pick],[data-potion]');
  if (!el) return;
  if (el.dataset.potion !== undefined && run) {
    if (usePotion(run, Number(el.dataset.potion))) { sfx.gold(); render(); if (run.combat?.over) setTimeout(afterCombat, 650); }
    return;
  }
  if (el.dataset.node) { const node = nodeById(run.map, el.dataset.node); if (node) { sfx.card(); enterNode(node); } return; }
  if (el.dataset.hand !== undefined) { tryPlayHand(Number(el.dataset.hand)); return; }
  if (el.dataset.enemy) {
    if (selectedHand >= 0) tryPlayHand(selectedHand, el.dataset.enemy);
    return;
  }
  if (el.dataset.reward !== undefined) {
    const card = pendingReward.cards[Number(el.dataset.reward)];
    run.deck.push(card); sfx.gold();
    toast(`🂡 ${cardStats(card).name} added to your deck (${run.deck.length} cards)`);
    view = 'map'; render(); return;
  }
  if (el.dataset.shopCard !== undefined) {
    const item = shopStock.cards[Number(el.dataset.shopCard)];
    const price = Math.round(item.price * (run.relics.includes('drowned-compass') ? 0.8 : 1));
    if (!item.sold && run.gold >= price) { run.gold -= price; item.sold = true; run.deck.push(item.instance); sfx.gold(); }
    else toast('🪙 Not enough gold.');
    render(); return;
  }
  if (el.dataset.shopRelic !== undefined) {
    const price = Math.round(150 * (run.relics.includes('drowned-compass') ? 0.8 : 1));
    if (shopStock.relic && run.gold >= price) { run.gold -= price; gainRelic(shopStock.relic); shopStock.relic = null; sfx.gold(); }
    else toast('🪙 Not enough gold.');
    render(); return;
  }
  if (el.dataset.event !== undefined) {
    const message = currentEvent.options[Number(el.dataset.event)].apply();
    toast(message); sfx.gold();
    view = 'map'; render(); return;
  }
  if (el.dataset.deckPick !== undefined) {
    const idx = Number(el.dataset.deckPick); const mode = el.dataset.deckMode;
    if (mode === 'upgrade') { run.deck[idx].up = true; toast(`🔨 Upgraded to ${cardStats(run.deck[idx]).name}`); overlayEl.hidden = true; view = 'map'; }
    if (mode === 'remove') {
      const price = Math.round(75 * (run.relics.includes('drowned-compass') ? 0.8 : 1));
      if (run.gold >= price) { run.gold -= price; const [gone] = run.deck.splice(idx, 1); toast(`🗑 Removed ${cardStats(gone).name}`); }
      overlayEl.hidden = true;
    }
    sfx.gold(); render(); return;
  }
  const action = el.dataset.action;
  if (action === 'start') { run = newRun(randomSeedText()); view = 'map'; sfx.card(); render(); }
  else if (action === 'end-turn') doEndTurn();
  else if (action === 'deck' || action === 'draw-pile') { if (run) showDeckOverlay('view'); }
  else if (action === 'map') { if (run && view !== 'combat') { view = 'map'; render(); } else if (run) toast('🗺 Finish this room first!'); }
  else if (action === 'close-overlay') overlayEl.hidden = true;
  else if (action === 'skip-reward' || action === 'leave-room') { view = 'map'; render(); }
  else if (action === 'rest-heal') { healPlayer(run, Math.round(run.maxHp * 0.3)); sfx.gold(); view = 'map'; render(); }
  else if (action === 'rest-upgrade') showDeckOverlay('upgrade');
  else if (action === 'shop-remove') {
    const price = Math.round(75 * (run.relics.includes('drowned-compass') ? 0.8 : 1));
    if (run.gold >= price) showDeckOverlay('remove'); else toast('🪙 Not enough gold to remove a card.');
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { overlayEl.hidden = true; selectedHand = -1; if (view === 'combat') render(); return; }
  if (!run) { if (event.key === 'Enter' || event.key === ' ') { run = newRun(randomSeedText()); view = 'map'; render(); } return; }
  const key = event.key.toLowerCase();
  if (key === 'd') { overlayEl.hidden ? showDeckOverlay('view') : (overlayEl.hidden = true); return; }
  if (key === 'm' && view !== 'combat') { view = 'map'; render(); return; }
  if (view !== 'combat') return;
  if (event.key === ' ' || key === 'e') { event.preventDefault(); doEndTurn(); return; }
  const num = Number(event.key);
  if (num >= 1 && num <= 9) tryPlayHand(num - 1);
});

// ---------- deterministic demo states (screenshots + smoke test) ----------
function demoRun() {
  run = newRun('TIDE-LEDGER-7');
  run.hp = 58; run.gold = 164; run.floor = 5; run.stats.floorsClimbed = 5;
  run.deck = [
    ...STARTER_DECK.map((id) => ({ id, up: false })),
    { id: 'storm-lantern', up: true }, { id: 'everburning-wick', up: false },
    { id: 'eel-whip', up: false }, { id: 'fog-bank', up: true }, { id: 'rot-bloom', up: false },
  ];
  run.relics = ['brass-key', 'storm-glass', 'inkwell', 'keepers-mug'];
  run.potions = ['ink-bomb', 'brine-tonic', null];
  return run;
}
function demoCombat(boss = false) {
  demoRun();
  if (boss) { run.act = 2; run.floor = 21; run.hp = 64; }
  const node = run.map.nodes.find((n) => n.type === (boss ? 'boss' : 'combat'));
  run.currentNodeId = node.id; node.visited = true;
  startCombat(run, boss ? 'boss' : 'combat');
  const c = run.combat;
  if (!boss) {
    // A rich mid-fight tableau: two bureaucrats, statuses up, block banked, upgraded cards in hand.
    c.enemies = [makeEnemy(run.rng, 'drowned-clerk', 0), makeEnemy(run.rng, 'ink-auditor', 0)];
    c.enemies[0].moveAt = 2; c.enemies[1].moveAt = 1;
    c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.62);
    c.enemies[0].status.vuln = 2; c.enemies[0].status.poison = 4;
    c.enemies[1].status.weak = 1; c.enemies[1].block = 8;
    c.block = 11; c.status.strength = 2; c.turn = 3; c.energy = 3;
    c.hand = [{ id: 'storm-lantern', up: true }, { id: 'eel-whip', up: false }, { id: 'fog-bank', up: true }, { id: 'rot-needle', up: false }, { id: 'chart-the-reef', up: false }];
    c.discardPile = [{ id: 'lamp-strike', up: false }, { id: 'tidewall', up: false }, { id: 'brass-hook', up: false }];
    c.exhaustPile = [{ id: 'flare-pistol', up: false }];
    c.log = ['💥 14 to Drowned Clerk — Vulnerable pays off!'];
  } else {
    c.enemies[0].hp = 121; c.enemies[0].status.vuln = 2; c.enemies[0].status.poison = 6;
    c.block = 9; c.status.strength = 3; c.turn = 4; c.energy = 3;
    c.powers = [{ power: 'blockPerTurn', amount: 4, name: 'Brass Lungs', icon: '🫁' }];
    c.hand = [{ id: 'anchor-drop', up: true }, { id: 'registrars-stamp', up: false }, { id: 'glass-bell', up: false }, { id: 'final-signal', up: true }, { id: 'the-big-wave', up: false }];
    c.discardPile = [{ id: 'lamp-strike', up: false }, { id: 'tidewall', up: false }, { id: 'ink-lash', up: false }, { id: 'oilskin-coat', up: false }];
    c.log = ['☠ The Registrar files you under “pending drowning”.'];
  }
  view = 'combat'; render();
}
function demoMap() {
  demoRun();
  const first = run.map.nodes.find((n) => n.col === 0);
  first.visited = true; run.currentNodeId = first.id;
  view = 'map'; render();
}
function demoReward() {
  demoRun();
  pendingReward = {
    gold: 27, potion: { icon: '🧪', name: 'Brine Tonic' }, relic: null,
    cards: [{ id: 'the-big-wave', up: false }, { id: 'tide-clock', up: false }, { id: 'eel-whip', up: true }],
  };
  view = 'reward'; render();
}
function runSmokeTest() {
  const log = [];
  try {
    run = newRun('SMOKE-1'); view = 'map'; render();
    const first = reachableNodes(run.map, null)[0];
    enterNode(first);
    log.push('combat started: ' + run.combat.enemies.map((e) => e.name).join(', '));
    let guard = 0;
    while (run.combat && !run.combat.over && guard++ < 60) {
      let played = true;
      while (played && !run.combat.over) {
        played = false;
        for (let i = 0; i < run.combat.hand.length; i++) {
          if (canPlay(run, i)) {
            const target = run.combat.enemies.find((e) => e.hp > 0);
            playCard(run, i, target?.uid); played = true; break;
          }
        }
      }
      if (!run.combat.over) endPlayerTurn(run);
    }
    log.push(`combat over=${run.combat.over} hp=${run.hp} cardsPlayed=${run.stats.cardsPlayed}`);
    afterCombat();
    log.push('after combat view=' + view);
    if (view === 'reward') { run.deck.push(pendingReward.cards[0]); view = 'map'; render(); }
    const next = reachableNodes(run.map, run.currentNodeId)[0];
    log.push('next node reachable: ' + (next ? next.type : 'NONE'));
    if (next) enterNode(next);
    log.push('entered next room, view=' + view);
    log.push('SMOKE OK');
  } catch (err) {
    log.push('SMOKE FAIL: ' + err.message);
  }
  document.title = log.join(' | ');
  const pre = document.createElement('pre'); pre.id = 'test-result'; pre.textContent = log.join('\n');
  document.body.appendChild(pre);
}
const params = new URLSearchParams(location.search);
const demo = params.get('demo');
if (demo === 'combat') demoCombat(false);
else if (demo === 'boss') demoCombat(true);
else if (demo === 'map') demoMap();
else if (demo === 'reward') demoReward();
else if (demo === 'test') runSmokeTest();
else render();

// Fit the 1280x720 stage into any window without distorting it.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();
