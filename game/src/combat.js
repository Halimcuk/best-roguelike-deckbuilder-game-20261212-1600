// Turn-based combat engine: energy, hand, draw/discard/exhaust piles, enemy intents,
// statuses (Vulnerable, Weak, Tide-rot, Strength, Regen) and persistent Powers.
import { ACTS, CARD_BY_ID, ENEMIES, cardStats } from './cards.js';

export function makeEnemy(rng, enemyId, actIndex) {
  const def = ENEMIES[enemyId];
  const scale = 1 + actIndex * 0.18;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
  return {
    uid: enemyId + '-' + rng.int(1000, 9999), defId: enemyId, name: def.name, kind: def.kind, color: def.color,
    hp, maxHp: hp, block: 0, moveAt: rng.int(0, def.moves.length - 1),
    status: { vuln: 0, weak: 0, poison: 0, strength: 0 },
    elite: !!def.elite, boss: !!def.boss, shake: 0,
  };
}
export function enemyIntent(enemy) {
  const move = ENEMIES[enemy.defId].moves[enemy.moveAt % ENEMIES[enemy.defId].moves.length];
  if (move.kind === 'attack') {
    let n = move.n + enemy.status.strength;
    if (enemy.status.weak > 0) n = Math.floor(n * 0.75);
    return { ...move, shown: n };
  }
  return { ...move, shown: move.n };
}
export function intentLabel(intent) {
  if (intent.kind === 'attack') return `⚔ ${intent.shown}${intent.hits ? '×' + intent.hits : ''}`;
  if (intent.kind === 'block') return `🛡 ${intent.shown}`;
  if (intent.kind === 'buff') return `↑ +${intent.shown} Str`;
  return `☠ Debuff`;
}
export function startCombat(run, nodeType) {
  const rng = run.rng; const act = ACTS[run.act];
  let enemyIds;
  if (nodeType === 'boss') enemyIds = [act.boss];
  else if (nodeType === 'elite') enemyIds = [act.elite];
  else {
    const count = run.floor <= 1 ? rng.int(1, 2) : rng.int(1, 3);
    enemyIds = Array.from({ length: count }, () => rng.pick(act.pool));
  }
  const combat = {
    nodeType, turn: 0, energy: 0, maxEnergy: 3, block: 0,
    hand: [], drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))), discardPile: [], exhaustPile: [],
    enemies: enemyIds.map((id) => makeEnemy(rng, id, run.act)),
    powers: [], status: { strength: 0, regen: 0 }, log: [], firstAttackDone: false, over: null,
  };
  if (run.relics.includes('brass-key')) combat.block += 6;
  if (run.relics.includes('signal-mirror')) combat.status.strength += 1;
  if (run.relics.includes('foghorn')) combat.enemies.forEach((e) => { e.status.weak += 1; });
  if (run.relics.includes('registrars-seal') && (nodeType === 'elite' || nodeType === 'boss')) combat.enemies.forEach((e) => { e.status.vuln += 2; });
  run.combat = combat;
  beginPlayerTurn(run, true);
  return combat;
}
export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discardPile); c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}
export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  const carry = run.relics.includes('barnacle-shield') ? Math.min(8, c.block) : 0;
  c.block = first ? c.block : carry;
  c.maxEnergy = 3 + c.powers.filter((p) => p.power === 'energyPerTurn').reduce((s, p) => s + p.amount, 0);
  c.energy = c.maxEnergy + (first && run.relics.includes('tide-coin') ? 1 : 0);
  for (const p of c.powers) {
    if (p.power === 'blockPerTurn') c.block += p.amount;
    if (p.power === 'regenPerTurn') healPlayer(run, p.amount);
    if (p.power === 'poisonAll') c.enemies.forEach((e) => { e.status.poison += p.amount; });
  }
  if (c.status.regen > 0) { healPlayer(run, c.status.regen); c.status.regen -= 1; }
  drawCards(run, 5 + (first && run.relics.includes('storm-glass') ? 1 : 0));
}
export function healPlayer(run, amount) { run.hp = Math.min(run.maxHp, run.hp + amount); }
function damageEnemy(run, enemy, raw) {
  let amount = raw;
  if (enemy.status.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked; amount -= blocked;
  enemy.hp -= amount; enemy.shake += 1;
  run.stats.damageDealt += amount;
  return amount;
}
export function canPlay(run, handIndex) {
  const c = run.combat; if (!c || c.over) return false;
  const card = c.hand[handIndex]; if (!card) return false;
  return cardStats(card).cost <= c.energy;
}
export function playCard(run, handIndex, targetUid = null) {
  const c = run.combat;
  if (!canPlay(run, handIndex)) return { ok: false, reason: 'energy' };
  const [instance] = c.hand.splice(handIndex, 1);
  const s = cardStats(instance);
  c.energy -= s.cost;
  run.stats.cardsPlayed += 1;
  const events = [];
  const targets = s.target === 'all' ? c.enemies.filter((e) => e.hp > 0)
    : s.target === 'enemy' ? [c.enemies.find((e) => e.uid === targetUid) || c.enemies.find((e) => e.hp > 0)]
    : [];
  if (s.type === 'power') {
    if (s.power === 'strength') c.status.strength += s.amount;
    else c.powers.push({ power: s.power, amount: s.amount, name: s.name, icon: s.icon });
    events.push(`${s.icon} ${s.name} is lit.`);
  }
  if (s.block) { c.block += s.block; events.push(`🛡 +${s.block} Block`); }
  if (s.energy) c.energy += s.energy;
  if (s.heal) healPlayer(run, s.heal);
  if (s.regen) c.status.regen += s.regen;
  for (const enemy of targets.filter(Boolean)) {
    if (s.dmg || s.dmgPerBlock) {
      const hits = s.hits || 1;
      for (let h = 0; h < hits; h++) {
        const raw = (s.dmg || 0) + (s.dmgPerBlock ? c.block * s.dmgPerBlock : 0) + c.status.strength;
        const dealt = damageEnemy(run, enemy, Math.max(0, raw));
        events.push(`💥 ${dealt} to ${enemy.name}`);
      }
      if (s.type === 'attack' && !c.firstAttackDone && run.relics.includes('inkwell')) enemy.status.poison += 2;
    }
    if (s.vuln) enemy.status.vuln += s.vuln;
    if (s.weak) enemy.status.weak += s.weak;
    if (s.poison) enemy.status.poison += s.poison;
  }
  if (s.type === 'attack') c.firstAttackDone = true;
  if (s.draw) drawCards(run, s.draw);
  if (s.type !== 'power') (s.exhaust ? c.exhaustPile : c.discardPile).push(instance);
  c.log = events.concat(c.log).slice(0, 4);
  checkCombatEnd(run);
  return { ok: true, events, card: s };
}
export function usePotion(run, slot) {
  const potionId = run.potions[slot]; if (!potionId) return false;
  run.potions[slot] = null;
  const c = run.combat;
  if (potionId === 'brine-tonic') healPlayer(run, 14);
  else if (potionId === 'lamp-oil' && c) c.energy += 2;
  else if (potionId === 'iron-rum' && c) c.block += 12;
  else if (potionId === 'ink-bomb' && c) c.enemies.filter((e) => e.hp > 0).forEach((e) => damageEnemy(run, e, 12));
  if (c) checkCombatEnd(run);
  return true;
}
function hurtPlayer(run, raw) {
  const c = run.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const dealt = raw - blocked;
  run.hp -= dealt;
  return dealt;
}
export function endPlayerTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discardPile.push(...c.hand); c.hand = [];
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.status.poison > 0) { enemy.hp -= enemy.status.poison; enemy.status.poison -= 1; enemy.shake += 1; }
    if (enemy.hp <= 0) continue;
    const intent = enemyIntent(enemy);
    enemy.block = 0;
    if (intent.kind === 'attack') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) hurtPlayer(run, intent.shown);
      c.log.unshift(`⚔ ${enemy.name} hits for ${intent.shown}${hits > 1 ? '×' + hits : ''}`);
    } else if (intent.kind === 'block') { enemy.block += intent.n; c.log.unshift(`🛡 ${enemy.name} braces`); }
    else if (intent.kind === 'buff') { enemy.status.strength += intent.n; c.log.unshift(`↑ ${enemy.name} gains Strength`); }
    else { c.status.strength = Math.max(-3, c.status.strength - 1); c.log.unshift(`☠ ${enemy.name} files a debuff: −1 Strength`); }
    enemy.moveAt += 1;
    if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
    if (run.hp <= 0) break;
  }
  c.log = c.log.slice(0, 4);
  checkCombatEnd(run);
  if (!c.over) beginPlayerTurn(run);
}
export function checkCombatEnd(run) {
  const c = run.combat; if (!c || c.over) return;
  if (run.hp <= 0) { run.hp = 0; c.over = 'defeat'; }
  else if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = 'victory';
    run.stats.enemiesDefeated += c.enemies.length;
    if (run.relics.includes('keepers-mug')) healPlayer(run, 3);
  }
}
export function rewardChoices(run, nodeType) {
  const pool = Object.values(CARD_BY_ID).filter((card) => card.rarity !== 'starter');
  const weighted = [];
  for (const card of pool) {
    const weight = card.rarity === 'common' ? 6 : card.rarity === 'uncommon' ? 3 : nodeType === 'elite' || nodeType === 'boss' ? 3 : 1;
    for (let i = 0; i < weight; i++) weighted.push(card.id);
  }
  const chosen = new Set();
  while (chosen.size < 3) chosen.add(run.rng.pick(weighted));
  return [...chosen].map((id) => ({ id, up: run.rng.chance(0.12) }));
}
