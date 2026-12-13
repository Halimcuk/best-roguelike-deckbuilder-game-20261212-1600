// Rendering: inline SVG sea-bureaucrats, the lighthouse keeper, cards and the top bar.
// Everything is drawn in code (no image files), sized so HP, energy and intents read at a glance.
import { POTION_BY_ID, RELIC_BY_ID, cardStats, cardText } from './cards.js';
import { enemyIntent, intentLabel } from './combat.js';

export function esc(text) { return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }

export function keeperSvg(size = 210) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="The lighthouse keeper">
    <ellipse cx="100" cy="186" rx="58" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M62 182 L74 92 Q100 78 126 92 L138 182 Z" fill="#1d7a8c" stroke="#0a3548" stroke-width="4"/>
    <path d="M74 92 Q100 104 126 92 L130 128 Q100 140 70 128 Z" fill="#ffd166"/>
    <circle cx="100" cy="62" r="30" fill="#f2c99b" stroke="#0a3548" stroke-width="4"/>
    <path d="M64 56 Q100 18 136 56 L142 44 Q100 4 58 44 Z" fill="#c9973f" stroke="#7a5210" stroke-width="3"/>
    <circle cx="89" cy="62" r="4" fill="#26313a"/><circle cx="111" cy="62" r="4" fill="#26313a"/>
    <path d="M88 78 Q100 86 112 78" stroke="#8a5a33" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M78 84 Q100 118 122 84 Q116 128 100 132 Q84 128 78 84Z" fill="#e8e6df"/>
    <rect x="140" y="96" width="34" height="44" rx="7" fill="#3a2c14" stroke="#ffd166" stroke-width="4"/>
    <circle cx="157" cy="118" r="13" fill="#ffe9b8"/>
    <path d="M157 84 v12 M146 90 q11 -12 22 0" stroke="#ffd166" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M126 104 Q146 100 150 108" stroke="#f2c99b" stroke-width="11" fill="none" stroke-linecap="round"/>
    <rect x="30" y="108" width="30" height="40" rx="4" fill="#7a1622" stroke="#ffd166" stroke-width="3" transform="rotate(-10 45 128)"/>
    <path d="M38 120 h16 M38 130 h16" stroke="#ffe9b8" stroke-width="3"/>
  </svg>`;
}

export function enemySvg(enemy, size = 200) {
  const c = enemy.color; const dark = '#12303f';
  const eyes = (x1, x2, y, r = 7) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff"/>
    <circle cx="${x1}" cy="${y + 1}" r="${r * 0.5}" fill="#1b1b2f"/><circle cx="${x2}" cy="${y + 1}" r="${r * 0.5}" fill="#1b1b2f"/>`;
  const ledger = (x, y) => `<g transform="rotate(-8 ${x} ${y})"><rect x="${x - 24}" y="${y - 30}" width="48" height="60" rx="5" fill="#fdf6e0" stroke="${dark}" stroke-width="4"/>
    <path d="M${x - 14} ${y - 16} h28 M${x - 14} ${y - 4} h28 M${x - 14} ${y + 8} h20" stroke="#8a8f98" stroke-width="4"/>
    <circle cx="${x + 10}" cy="${y + 18}" r="9" fill="none" stroke="#e63946" stroke-width="4"/></g>`;
  let body = '';
  if (enemy.kind === 'crab') {
    body = `<ellipse cx="100" cy="128" rx="62" ry="46" fill="${c}" stroke="${dark}" stroke-width="5"/>
      <path d="M48 96 Q14 70 26 40 Q52 30 58 62 Q44 78 58 92Z" fill="${c}" stroke="${dark}" stroke-width="5"/>
      <path d="M152 96 Q186 70 174 40 Q148 30 142 62 Q156 78 142 92Z" fill="${c}" stroke="${dark}" stroke-width="5"/>
      <path d="M52 160 l-26 20 M72 170 l-16 22 M148 160 l26 20 M128 170 l16 22" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>
      <path d="M84 88 V64 M116 88 V64" stroke="${dark}" stroke-width="6"/>${eyes(84, 116, 56, 10)}
      <path d="M82 132 Q100 144 118 132" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="72" y="100" width="56" height="16" rx="8" fill="#26313a"/><rect x="94" y="100" width="12" height="16" fill="#ffd166"/>`;
  } else if (enemy.kind === 'squid' || enemy.kind === 'registrar') {
    const big = enemy.kind === 'registrar';
    body = `<path d="M100 22 Q156 22 158 92 Q158 128 132 140 L128 172 Q118 152 108 172 Q100 150 92 172 Q82 152 72 172 L68 140 Q42 128 42 92 Q44 22 100 22Z" fill="${c}" stroke="${dark}" stroke-width="5"/>
      <path d="M52 140 Q26 160 34 186 M148 140 Q174 160 166 186" stroke="${c}" stroke-width="15" fill="none" stroke-linecap="round"/>
      ${eyes(78, 122, 88, big ? 12 : 10)}
      <path d="M84 118 Q100 108 116 118" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${big ? `<path d="M62 34 L78 6 L96 28 L112 4 L128 28 L142 10 L140 40 Q100 24 62 40Z" fill="#ffd166" stroke="#7a5210" stroke-width="4"/>
      <circle cx="100" cy="52" r="10" fill="#ff5964" stroke="#7a1622" stroke-width="3"/>` : `<rect x="66" y="26" width="68" height="20" rx="9" fill="#26313a"/><rect x="88" y="8" width="24" height="22" rx="5" fill="#26313a"/>`}
      ${ledger(160, 140)}`;
  } else if (enemy.kind === 'barnacle') {
    body = `<path d="M38 178 Q34 84 100 60 Q166 84 162 178Z" fill="${c}" stroke="${dark}" stroke-width="5"/>
      <path d="M62 178 Q64 104 100 88 Q136 104 138 178Z" fill="#e9f5db" stroke="${dark}" stroke-width="4"/>
      <circle cx="56" cy="120" r="15" fill="#fdf6e0" stroke="${dark}" stroke-width="4"/><circle cx="146" cy="108" r="12" fill="#fdf6e0" stroke="${dark}" stroke-width="4"/>
      <circle cx="128" cy="150" r="10" fill="#fdf6e0" stroke="${dark}" stroke-width="4"/>
      ${eyes(84, 116, 122, 9)}
      <path d="M82 150 Q100 140 118 150" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="140" y="128" width="44" height="12" rx="6" fill="#c9973f" stroke="${dark}" stroke-width="3" transform="rotate(24 162 134)"/>
      <circle cx="182" cy="150" r="13" fill="#ffd166" stroke="#7a5210" stroke-width="4"/>`;
  } else if (enemy.kind === 'eel') {
    body = `<path d="M34 176 Q20 110 66 96 Q118 80 104 44 Q96 20 126 16 Q160 12 158 46 Q156 74 128 84" fill="none" stroke="${c}" stroke-width="34" stroke-linecap="round"/>
      <path d="M34 176 Q20 110 66 96 Q118 80 104 44" fill="none" stroke="#bdeffc" stroke-width="10" stroke-linecap="round" opacity=".65"/>
      ${eyes(140, 164, 42, 8)}
      <path d="M140 62 Q154 70 168 60" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M92 118 l-16 14 20 4 M64 84 l-20 8 18 10" fill="#ffd166" stroke="#7a5210" stroke-width="3"/>
      <rect x="118" y="118" width="52" height="34" rx="6" fill="#fdf6e0" stroke="${dark}" stroke-width="4" transform="rotate(8 144 135)"/>
      <circle cx="156" cy="140" r="9" fill="none" stroke="#e63946" stroke-width="4"/>`;
  } else if (enemy.kind === 'clam') {
    body = `<path d="M100 178 Q18 150 24 84 Q28 30 100 26 Q172 30 176 84 Q182 150 100 178Z" fill="${c}" stroke="${dark}" stroke-width="5"/>
      <path d="M100 168 Q44 146 48 92 Q52 48 100 44 Q148 48 152 92 Q156 146 100 168Z" fill="#fff3d6" stroke="${dark}" stroke-width="4"/>
      <path d="M34 76 Q100 52 166 76 M40 118 Q100 96 160 118" stroke="${dark}" stroke-width="4" fill="none" opacity=".45"/>
      <circle cx="100" cy="104" r="24" fill="#ffe9f3" stroke="#e8a2c0" stroke-width="4"/>
      ${eyes(90, 112, 98, 6)}
      <path d="M90 116 Q101 122 112 116" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  } else { // gull
    body = `<ellipse cx="100" cy="126" rx="54" ry="44" fill="${c}" stroke="${dark}" stroke-width="5"/>
      <path d="M52 112 Q6 92 14 52 Q48 58 62 92Z" fill="#cfd8dc" stroke="${dark}" stroke-width="4"/>
      <path d="M148 112 Q194 92 186 52 Q152 58 138 92Z" fill="#cfd8dc" stroke="${dark}" stroke-width="4"/>
      <circle cx="100" cy="66" r="32" fill="${c}" stroke="${dark}" stroke-width="5"/>
      <path d="M118 72 L156 82 L118 94Z" fill="#f59e0b" stroke="#7a5210" stroke-width="3"/>
      ${eyes(88, 112, 60, 7)}
      <path d="M84 168 v18 M116 168 v18 M72 188 h22 M104 188 h22" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>
      <rect x="66" y="30" width="68" height="16" rx="8" fill="#1d7a8c" stroke="${dark}" stroke-width="3"/>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="${esc(enemy.name)}">
    <ellipse cx="100" cy="188" rx="62" ry="10" fill="rgba(0,0,0,.35)"/>${body}</svg>`;
}

export function statusChips(status, block = 0) {
  const chips = [];
  if (block > 0) chips.push(`<span class="chip block">🛡 ${block}</span>`);
  if (status.strength) chips.push(`<span class="chip strength">💪 ${status.strength > 0 ? '+' : ''}${status.strength} Str</span>`);
  if (status.vuln) chips.push(`<span class="chip vuln">🎯 ${status.vuln} Vuln</span>`);
  if (status.weak) chips.push(`<span class="chip weak">🥀 ${status.weak} Weak</span>`);
  if (status.poison) chips.push(`<span class="chip poison">☠ ${status.poison} Rot</span>`);
  if (status.regen) chips.push(`<span class="chip regen">💗 ${status.regen} Regen</span>`);
  return chips.join('');
}

export function cardHtml(instance, opts = {}) {
  const s = cardStats(instance);
  const classes = ['card', `type-${s.type}`, `rarity-${s.rarity}`];
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.pickable) classes.push('pickable');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data ? ` ${opts.data}` : '';
  return `<div class="${classes.join(' ')}"${style}${data} title="${esc(s.name)}">
    <div class="cost">${s.cost}</div>
    <div class="cname">${esc(s.name)}</div>
    <div class="band">${s.type}${s.exhaust ? ' · exhaust' : ''}</div>
    <div class="cicon">${s.icon}</div>
    <div class="ctext">${esc(cardText(instance))}</div>
    ${opts.key ? `<div class="key">[${opts.key}]</div>` : ''}
  </div>`;
}

export function enemyHtml(enemy, targetable) {
  const intent = enemyIntent(enemy);
  const pct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const size = enemy.boss ? 262 : enemy.elite ? 232 : 196;
  return `<div class="fighter enemy ${enemy.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-enemy="${enemy.uid}">
    <div class="intent ${intent.kind}">${intentLabel(intent)}</div>
    <div class="art">${enemySvg(enemy, size)}</div>
    <div class="name">${enemy.elite ? '💀 ' : ''}${esc(enemy.name)}</div>
    <div class="hpwrap"><div class="hpbar2"><div class="fill" style="width:${pct}%"></div><div class="num">❤ ${Math.max(0, enemy.hp)} / ${enemy.maxHp}</div></div></div>
    <div class="statusrow">${statusChips(enemy.status, enemy.block)}</div>
  </div>`;
}

export function topbarHtml(run) {
  if (!run) return `<span class="logo">🗼 TIDELEDGER</span><span class="spacer"></span><span>a roguelike deckbuilder</span>`;
  const pct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) => `<span class="relic" title="${esc(RELIC_BY_ID[id].name)}: ${esc(RELIC_BY_ID[id].text)}">${RELIC_BY_ID[id].icon}</span>`).join('');
  const potions = run.potions.map((id, i) => id
    ? `<span class="potion" data-potion="${i}" title="${esc(POTION_BY_ID[id].name)}: ${esc(POTION_BY_ID[id].text)} (click to use)">${POTION_BY_ID[id].icon}</span>`
    : `<span class="potion empty" title="Empty potion slot">🧪</span>`).join('');
  return `<span class="logo">🗼 TIDELEDGER</span>
    <span class="stat">❤ ${run.hp}/${run.maxHp}</span>
    <span class="hpbar"><span class="hpfill" style="display:block;width:${pct}%"></span></span>
    <span class="stat">🪙 ${run.gold}</span>
    <span class="stat">🗺 Floor ${run.floor}</span>
    <span class="stat" title="Run seed">🌱 ${esc(run.seed)}</span>
    <span>${relics}</span><span>${potions}</span>
    <span class="spacer"></span>
    <button data-action="deck">🂡 Deck ${run.deck.length} [D]</button>
    <button data-action="map">🗺 Map [M]</button>`;
}
