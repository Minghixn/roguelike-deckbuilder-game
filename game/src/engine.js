// TIDEWARDEN engine: run state, branching map, turn-based card combat, loot.
// The UI renders this state and forwards clicks; all rules live here.

import { CARDS, ENEMIES, RELICS, EVENTS, STARTER_DECK } from "./data.js";

let rngState = 1;
export function seedRng(seed) { rngState = (seed >>> 0) || 1; }
export function rand() {
  rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const randInt = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
export const pick = (arr) => arr[Math.floor(rand() * arr.length)];
export function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let uidCounter = 1;
const nextUid = () => uidCounter++;

export const S = {
  screen: "title", // title | map | combat | reward | shop | rest | event | victory | gameover
  seed: 1,
  run: null,
  map: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  notice: "",
  fx: [],
  log: [],
};

export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up || !base.up) return base;
  return { ...base, ...base.up, name: base.name + "+", rarity: base.rarity, type: base.type, art: base.art, target: base.target };
}
export const hasRelic = (id) => S.run && S.run.relics.includes(id);

function freshStats() {
  return { floors: 0, slain: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0, turns: 0, elites: 0 };
}

export function startRun(seed) {
  seedRng(seed);
  uidCounter = 1;
  S.seed = seed;
  S.run = {
    hp: 76, maxHp: 76, gold: 60,
    deck: STARTER_DECK.map((id) => ({ uid: nextUid(), id, up: false })),
    relics: [], floor: 0, nodeId: null, stats: freshStats(),
  };
  S.map = generateMap();
  S.combat = null; S.reward = null; S.shop = null; S.event = null;
  S.notice = ""; S.fx = []; S.log = [];
  S.screen = "map";
}

// ---------- branching room map: 8 floors of rooms, then the boss ----------
export function generateMap() {
  const widths = [3, 3, 4, 3, 4, 3, 3, 2];
  const nodes = [];
  const byId = {};
  widths.forEach((width, floor) => {
    for (let lane = 0; lane < width; lane++) {
      const node = { id: `f${floor}l${lane}`, floor, lane, width, type: "combat", links: [], done: false, available: floor === 0 };
      nodes.push(node); byId[node.id] = node;
    }
  });
  const boss = { id: "boss", floor: 8, lane: 0, width: 1, type: "boss", links: [], done: false, available: false };
  nodes.push(boss); byId[boss.id] = boss;

  for (const node of nodes) {
    if (node.floor >= 8) continue;
    const next = nodes.filter((n) => n.floor === node.floor + 1);
    const lanePos = node.width === 1 ? 0.5 : node.lane / (node.width - 1);
    const sorted = [...next].sort((a, b) => {
      const pa = a.width === 1 ? 0.5 : a.lane / (a.width - 1);
      const pb = b.width === 1 ? 0.5 : b.lane / (b.width - 1);
      return Math.abs(pa - lanePos) - Math.abs(pb - lanePos);
    });
    node.links.push(sorted[0].id);
    if (sorted[1] && rand() < 0.55) node.links.push(sorted[1].id);
  }
  // every room past floor 0 must be reachable from somewhere
  for (const node of nodes) {
    if (node.floor === 0) continue;
    const hasIncoming = nodes.some((n) => n.links.includes(node.id));
    if (!hasIncoming) {
      const prev = nodes.filter((n) => n.floor === node.floor - 1);
      pick(prev).links.push(node.id);
    }
  }
  // room types: gentle first floor, elites mid-run, a rest before the boss
  for (const node of nodes) {
    if (node.floor === 0 || node.type === "boss") continue;
    const roll = rand();
    if (node.floor >= 3 && node.floor <= 6 && roll < 0.16) node.type = "elite";
    else if (roll < 0.30) node.type = "event";
    else if (roll < 0.42) node.type = "shop";
    else if (roll < 0.56) node.type = "rest";
    else node.type = "combat";
  }
  const floor7 = nodes.filter((n) => n.floor === 7);
  floor7[0].type = "rest";
  if (!nodes.some((n) => n.type === "elite")) pick(nodes.filter((n) => n.floor === 4)).type = "elite";
  if (!nodes.some((n) => n.type === "shop")) pick(nodes.filter((n) => n.floor === 2)).type = "shop";
  return { nodes, byId };
}

export function enterNode(nodeId) {
  const node = S.map.byId[nodeId];
  if (!node || !node.available || node.done) return false;
  S.run.nodeId = nodeId;
  S.run.floor = node.floor;
  S.notice = "";
  if (node.type === "combat" || node.type === "elite" || node.type === "boss") {
    startCombat(encounterFor(node), node.type);
  } else if (node.type === "shop") {
    S.shop = makeShop();
    S.screen = "shop";
  } else if (node.type === "rest") {
    S.screen = "rest";
  } else if (node.type === "event") {
    S.event = { def: pick(EVENTS), resolved: "" };
    S.screen = "event";
  }
  return true;
}

export function completeCurrentNode() {
  const node = S.map.byId[S.run.nodeId];
  if (node) {
    node.done = true;
    node.available = false;
    for (const n of S.map.nodes) n.available = node.links.includes(n.id) && !n.done;
    S.run.stats.floors = Math.max(S.run.stats.floors, node.floor + 1);
  }
  S.combat = null; S.reward = null; S.shop = null; S.event = null;
  S.screen = "map";
}

function encounterFor(node) {
  const f = node.floor;
  if (node.type === "boss") return ["choir_leviathan"];
  if (node.type === "elite") return f >= 5 && rand() < 0.5 ? [pick(["reef_titan", "pearl_hag"]), "gloam_eel"] : [pick(["reef_titan", "pearl_hag"])];
  const early = ["gloam_eel", "jelly_oracle", "ink_squid"];
  const mid = ["barnacle_brute", "coral_wraith", "ink_squid", "jelly_oracle", "drowned_choirist"];
  const late = ["angler_lurker", "coral_wraith", "drowned_choirist", "barnacle_brute", "ink_squid"];
  const pool = f <= 1 ? early : f <= 4 ? mid : late;
  const count = f === 0 ? 1 : f <= 3 ? randInt(1, 2) : randInt(2, 3);
  const kinds = [];
  for (let i = 0; i < count; i++) kinds.push(pick(pool));
  return kinds;
}

// ---------- combat ----------
function makeEnemy(kind, floor) {
  const def = ENEMIES[kind];
  const hp = randInt(def.hp[0], def.hp[1]) + floor;
  const enemy = {
    uid: nextUid(), kind, name: def.name, art: def.art, scale: def.scale,
    hp, maxHp: hp, block: 0, moveIdx: randInt(0, def.moves.length - 1),
    status: { soaked: 0, dimmed: 0, venom: 0, glow: 0 }, floorBonus: Math.floor(floor / 3),
  };
  enemy.intent = def.moves[enemy.moveIdx];
  return enemy;
}

export function startCombat(kinds, nodeType) {
  const floor = S.run.floor;
  S.combat = {
    nodeType, enemies: kinds.map((k) => makeEnemy(k, floor)),
    energy: 3, maxEnergy: 3, turn: 0, phase: "player",
    block: hasRelic("moon_shell") ? 8 : 0,
    status: { soaked: 0, dimmed: 0, venom: 0, glow: hasRelic("storm_glass") ? 2 : 0 },
    hand: [], drawPile: shuffle(S.run.deck.map((c) => ({ ...c }))),
    discard: [], exhaust: [], powers: [], armedUid: null, over: false,
  };
  S.log = [nodeType === "boss" ? "The Drowned Choir rises, singing." :
           nodeType === "elite" ? "An elite guardian bars the way!" : "The deep stirs…"];
  S.screen = "combat";
  beginPlayerTurn(true);
}

function logLine(text) {
  S.log.unshift(text);
  S.log = S.log.slice(0, 5);
}
function fx(type, target, amount, label = "") {
  S.fx.push({ type, target, amount, label });
}

export function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = shuffle(c.discard);
      c.discard = [];
      logLine("Discard shuffled into the deck.");
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = S.combat;
  c.turn++;
  S.run.stats.turns++;
  if (!first) c.block = 0;
  if (c.status.venom > 0) {
    hurtPlayer(c.status.venom, "venom");
    c.status.venom--;
    if (checkDefeat()) return;
  }
  c.energy = c.maxEnergy;
  for (const power of c.powers) {
    if (power === "glow") c.status.glow += 1;
    if (power === "ward") c.block += 4;
    if (power === "energy") c.energy += 1;
  }
  if (first && hasRelic("tide_pearl")) c.energy += 2;
  drawCards(5 + (first && hasRelic("brass_compass") ? 1 : 0));
  c.phase = "player";
  c.armedUid = null;
}

function attackDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.glow || 0);
  if (attackerStatus.dimmed > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.soaked > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function hurtEnemy(enemy, amount, type = "dmg") {
  let remaining = amount;
  if (type === "dmg" && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) fx("block", enemy.uid, absorbed);
  }
  if (remaining > 0) {
    enemy.hp -= remaining;
    S.run.stats.damageDealt += remaining;
    fx(type, enemy.uid, remaining);
  }
  if (enemy.hp <= 0 && !enemy.counted) {
    enemy.counted = true;
    S.run.stats.slain++;
    logLine(`${enemy.name} sinks into the dark.`);
  }
}

function hurtPlayer(amount, type = "hurt") {
  let remaining = amount;
  if (type === "hurt" && S.combat.block > 0) {
    const absorbed = Math.min(S.combat.block, remaining);
    S.combat.block -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) fx("block", "hero", absorbed);
  }
  if (remaining > 0) {
    S.run.hp -= remaining;
    fx(type, "hero", remaining);
  }
}

export function aliveEnemies() {
  return S.combat ? S.combat.enemies.filter((e) => e.hp > 0) : [];
}

export function playCard(handUid, targetUid = null) {
  const c = S.combat;
  if (!c || c.phase !== "player" || c.over) return { ok: false, reason: "not your turn" };
  const idx = c.hand.findIndex((card) => card.uid === handUid);
  if (idx < 0) return { ok: false, reason: "card not in hand" };
  const inst = c.hand[idx];
  const def = cardDef(inst);
  if (def.cost > c.energy) return { ok: false, reason: "not enough energy" };
  const targets = def.target === "all" ? aliveEnemies()
    : def.target === "enemy" ? aliveEnemies().filter((e) => e.uid === targetUid)
    : [];
  if (def.target === "enemy" && targets.length === 0) return { ok: false, reason: "choose a target" };

  c.energy -= def.cost;
  c.hand.splice(idx, 1);
  c.armedUid = null;
  S.run.stats.cardsPlayed++;
  logLine(`You play ${def.name}.`);

  const venomBonus = hasRelic("inkwell") ? 2 : 0;
  for (const enemy of targets) {
    if (def.dmg) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        hurtEnemy(enemy, attackDamage(def.dmg, c.status, enemy.status));
      }
    }
    if (enemy.hp > 0) {
      if (def.venom) { enemy.status.venom += def.venom + venomBonus; fx("venom", enemy.uid, def.venom + venomBonus, "Venom"); }
      if (def.soaked) { enemy.status.soaked += def.soaked; fx("text", enemy.uid, 0, `Soaked ${enemy.status.soaked}`); }
      if (def.dimmed) { enemy.status.dimmed += def.dimmed; fx("text", enemy.uid, 0, `Dimmed ${enemy.status.dimmed}`); }
    }
  }
  if (def.block) { c.block += def.block; fx("block", "hero", def.block, "Ward"); }
  if (def.glow) { c.status.glow += def.glow; fx("text", "hero", 0, `Glow ${c.status.glow}`); }
  if (def.heal) {
    const healed = Math.min(def.heal, S.run.maxHp - S.run.hp);
    S.run.hp += healed;
    if (healed > 0) fx("heal", "hero", healed);
  }
  if (def.gainEnergy) c.energy += def.gainEnergy;
  if (def.power) { c.powers.push(def.power); fx("text", "hero", 0, def.name); }
  if (def.draw) drawCards(def.draw);

  if (def.type === "Power" || def.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);

  if (aliveEnemies().length === 0) winCombat();
  return { ok: true, def };
}

export function endPlayerTurn() {
  const c = S.combat;
  if (!c || c.phase !== "player" || c.over) return false;
  c.discard.push(...c.hand);
  c.hand = [];
  c.armedUid = null;
  c.phase = "enemy";
  return true;
}

export function resolveEnemyTurn() {
  const c = S.combat;
  if (!c || c.phase !== "enemy" || c.over) return;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    if (enemy.status.venom > 0) {
      hurtEnemy(enemy, enemy.status.venom, "venom");
      enemy.status.venom--;
      if (enemy.hp <= 0) continue;
    }
    const move = enemy.intent;
    const def = ENEMIES[enemy.kind];
    if (move.kind === "attack") {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        hurtPlayer(attackDamage(move.dmg + enemy.floorBonus, enemy.status, c.status));
        if (S.run.hp <= 0) break;
      }
      logLine(`${enemy.name} strikes for ${move.dmg + enemy.floorBonus}${hits > 1 ? ` ×${hits}` : ""}.`);
    } else if (move.kind === "block") {
      enemy.block += move.amt;
      fx("block", enemy.uid, move.amt, "Ward");
      logLine(`${enemy.name} armours itself.`);
    } else if (move.kind === "buff") {
      enemy.status.glow += move.amt;
      fx("text", enemy.uid, 0, `Glow ${enemy.status.glow}`);
      logLine(`${enemy.name} grows brighter and crueller.`);
    } else if (move.kind === "debuff") {
      c.status[move.status] += move.amt;
      fx("text", "hero", 0, `${move.status === "soaked" ? "Soaked" : "Dimmed"} ${c.status[move.status]}`);
      logLine(`${enemy.name} ${move.status === "soaked" ? "soaks" : "dims"} your light.`);
    } else if (move.kind === "venom") {
      c.status.venom += move.amt;
      fx("venom", "hero", move.amt, "Venom");
      logLine(`${enemy.name} inks venom into the water.`);
    } else if (move.kind === "summon") {
      if (aliveEnemies().length < 3) {
        const minion = makeEnemy(pick(["gloam_eel", "drowned_choirist"]), S.run.floor);
        c.enemies.push(minion);
        fx("text", minion.uid, 0, "It joins the song!");
        logLine("The Choir calls another voice.");
      } else {
        enemy.status.glow += 2;
        logLine("The Choir's song swells.");
      }
    }
    enemy.moveIdx = (enemy.moveIdx + 1) % def.moves.length;
    enemy.intent = def.moves[enemy.moveIdx];
    if (checkDefeat()) return;
  }
  if (aliveEnemies().length === 0) { winCombat(); return; }
  for (const enemy of c.enemies) {
    enemy.status.soaked = Math.max(0, enemy.status.soaked - 1);
    enemy.status.dimmed = Math.max(0, enemy.status.dimmed - 1);
  }
  c.status.soaked = Math.max(0, c.status.soaked - 1);
  c.status.dimmed = Math.max(0, c.status.dimmed - 1);
  beginPlayerTurn();
}

export function intentLabel(enemy) {
  const move = enemy.intent;
  if (move.kind === "attack") {
    const dmg = attackDamage(move.dmg + enemy.floorBonus, enemy.status, S.combat.status);
    return { kind: "attack", big: `${dmg}${move.hits > 1 ? `×${move.hits}` : ""}`, small: "attack" };
  }
  if (move.kind === "block") return { kind: "block", big: `${move.amt}`, small: "ward" };
  if (move.kind === "buff") return { kind: "buff", big: `+${move.amt}`, small: "glow" };
  if (move.kind === "debuff") return { kind: "debuff", big: `${move.amt}`, small: move.status };
  if (move.kind === "venom") return { kind: "venom", big: `${move.amt}`, small: "venom" };
  return { kind: "summon", big: "", small: "summons" };
}

function checkDefeat() {
  if (S.run.hp > 0) return false;
  S.run.hp = 0;
  if (S.combat) S.combat.over = true;
  S.screen = "gameover";
  return true;
}

function winCombat() {
  const c = S.combat;
  c.over = true;
  if (hasRelic("warden_bell")) S.run.hp = Math.min(S.run.maxHp, S.run.hp + 4);
  if (c.nodeType === "boss") {
    S.screen = "victory";
    return;
  }
  if (c.nodeType === "elite") S.run.stats.elites++;
  let gold = c.nodeType === "elite" ? randInt(38, 55) : randInt(16, 30) + S.run.floor * 2;
  if (hasRelic("gilded_anchor")) gold = Math.floor(gold * 1.4);
  S.run.gold += gold;
  S.run.stats.goldEarned += gold;
  const choices = [];
  const seen = new Set();
  while (choices.length < 3) {
    const id = rollCardId(c.nodeType === "elite" && choices.length === 0 ? "rare" : null);
    if (!seen.has(id)) { seen.add(id); choices.push({ uid: nextUid(), id, up: false }); }
  }
  let relic = null;
  if (c.nodeType === "elite") relic = rollRelic();
  S.reward = { gold, choices, relic, nodeType: c.nodeType };
  S.screen = "reward";
}

export function rollCardId(forceRarity = null) {
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");
  let rarity = forceRarity;
  if (!rarity) {
    const roll = rand();
    rarity = roll < 0.58 ? "common" : roll < 0.88 ? "uncommon" : "rare";
  }
  const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity);
  return pick(ofRarity.length ? ofRarity : pool);
}

export function rollRelic() {
  const pool = Object.keys(RELICS).filter((id) => !S.run.relics.includes(id));
  return pool.length ? pick(pool) : null;
}

export function gainRelic(id) {
  if (!id || S.run.relics.includes(id)) return;
  S.run.relics.push(id);
  if (id === "coral_heart") {
    S.run.maxHp += 12;
    S.run.hp = Math.min(S.run.maxHp, S.run.hp + 12);
  }
}

export function claimReward(choiceUid) {
  if (!S.reward) return;
  const chosen = S.reward.choices.find((c) => c.uid === choiceUid);
  if (chosen) S.run.deck.push({ uid: nextUid(), id: chosen.id, up: false });
  if (S.reward.relic) gainRelic(S.reward.relic);
  completeCurrentNode();
}

// ---------- shop / rest / event ----------
function makeShop() {
  const cards = [];
  const seen = new Set();
  while (cards.length < 4) {
    const id = rollCardId();
    if (seen.has(id)) continue;
    seen.add(id);
    const rarity = CARDS[id].rarity;
    cards.push({ uid: nextUid(), id, up: false, price: rarity === "rare" ? 135 : rarity === "uncommon" ? 80 : 48, sold: false });
  }
  return { cards, relic: rollRelic(), relicPrice: 155, relicSold: false, removePrice: 50, removed: false, tonicPrice: 40, tonicSold: false };
}

export function buyShopCard(uid) {
  const item = S.shop.cards.find((c) => c.uid === uid);
  if (!item || item.sold || S.run.gold < item.price) return false;
  S.run.gold -= item.price;
  item.sold = true;
  S.run.deck.push({ uid: nextUid(), id: item.id, up: false });
  return true;
}
export function buyShopRelic() {
  if (!S.shop.relic || S.shop.relicSold || S.run.gold < S.shop.relicPrice) return false;
  S.run.gold -= S.shop.relicPrice;
  S.shop.relicSold = true;
  gainRelic(S.shop.relic);
  return true;
}
export function buyTonic() {
  if (S.shop.tonicSold || S.run.gold < S.shop.tonicPrice) return false;
  S.run.gold -= S.shop.tonicPrice;
  S.shop.tonicSold = true;
  S.run.hp = Math.min(S.run.maxHp, S.run.hp + 14);
  return true;
}
export function removeDeckCard(uid) {
  const idx = S.run.deck.findIndex((c) => c.uid === uid);
  if (idx < 0) return false;
  if (S.screen === "shop") {
    if (S.shop.removed || S.run.gold < S.shop.removePrice) return false;
    S.run.gold -= S.shop.removePrice;
    S.shop.removed = true;
  }
  S.run.deck.splice(idx, 1);
  return true;
}

export function restHeal() {
  const amount = Math.floor(S.run.maxHp * 0.3);
  S.run.hp = Math.min(S.run.maxHp, S.run.hp + amount);
  return amount;
}
export function upgradeDeckCard(uid) {
  const card = S.run.deck.find((c) => c.uid === uid);
  if (!card || card.up) return false;
  card.up = true;
  return true;
}

export function applyEventChoice(choice) {
  const run = S.run;
  if (choice.cost && run.gold < choice.cost) return "You cannot afford that.";
  if (choice.cost) run.gold -= choice.cost;
  switch (choice.effect) {
    case "upgradeRandom": {
      const plain = run.deck.filter((c) => !c.up);
      if (!plain.length) return "Every card already shines. The candle gutters out.";
      const card = pick(plain);
      card.up = true;
      return `The shrine gilds your ${CARDS[card.id].name}. It is now ${CARDS[card.id].name}+.`;
    }
    case "payHeal": run.hp = Math.min(run.maxHp, run.hp + 18); return "Warm light knits your wounds. Heal 18 HP.";
    case "goldHurt": run.gold += 70; run.stats.goldEarned += 70; run.hp -= 8;
      if (run.hp <= 0) { run.hp = 0; S.screen = "gameover"; }
      return "You haul up 70 gold as something bites your leg. Take 8 damage.";
    case "gold": run.gold += 25; run.stats.goldEarned += 25; return "Coins drift into your net. Gain 25 gold.";
    case "gold40": run.gold += 40; run.stats.goldEarned += 40; return "The charts point true. Gain 40 gold.";
    case "relicHurt": {
      const relic = rollRelic();
      run.maxHp = Math.max(20, run.maxHp - 6);
      run.hp = Math.min(run.hp, run.maxHp);
      if (relic) { gainRelic(relic); return `The oracle takes her price. Gain ${RELICS[relic].name}; lose 6 Max HP.`; }
      return "The oracle finds nothing left to give you.";
    }
    case "maxHp": run.maxHp += 8; run.hp = Math.min(run.maxHp, run.hp + 8); return "Your light steadies. Gain 8 Max HP and heal 8.";
    case "rareCard": {
      const id = rollCardId("rare");
      run.deck.push({ uid: nextUid(), id, up: false });
      return `You catch a spell: ${CARDS[id].name} joins your deck.`;
    }
    case "heal": run.hp = Math.min(run.maxHp, run.hp + 14); return "The warm current soothes you. Heal 14 HP.";
    default: return "You swim on into the dark.";
  }
}
