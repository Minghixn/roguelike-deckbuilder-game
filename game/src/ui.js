// TIDEWARDEN interface: renders every screen from engine state and forwards
// clicks and keys back to the engine. Cards fan in the hand; intents float
// over enemies; the room map is one SVG of linked lantern-lit nodes.

import { CARDS, RELICS, NODE_INFO, STATUS_INFO } from "./data.js";
import { heroArt, enemyArt, cardArt, intentIcon, relicIcon, pileIcon, backdropArt } from "./art.js";
import { sfx, setMuted, isMuted } from "./audio.js";
import * as E from "./engine.js";

const { S } = E;
let overlayMode = null; // deck | draw | discard | exhaust | upgrade | remove
let busy = false;

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function initUI() {
  $("#backdrop").innerHTML = backdropArt();
  fitStage();
  window.addEventListener("resize", fitStage);
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  render();
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  $("#stage").style.transform = `translate(-50%,-50%) scale(${scale})`;
}

export function render() {
  renderTopbar();
  const screen = $("#screen");
  if (S.screen === "title") screen.innerHTML = titleHtml();
  else if (S.screen === "map") screen.innerHTML = mapHtml();
  else if (S.screen === "combat") screen.innerHTML = combatHtml();
  else if (S.screen === "reward") screen.innerHTML = rewardHtml();
  else if (S.screen === "shop") screen.innerHTML = shopHtml();
  else if (S.screen === "rest") screen.innerHTML = restHtml();
  else if (S.screen === "event") screen.innerHTML = eventHtml();
  else if (S.screen === "victory") screen.innerHTML = endHtml(true);
  else if (S.screen === "gameover") screen.innerHTML = endHtml(false);
  renderOverlay();
  playFx();
}

function renderTopbar() {
  const bar = $("#topbar");
  if (!S.run || S.screen === "title") {
    bar.innerHTML = `<span class="brand">TIDEWARDEN</span><span class="spacer"></span>
      <button data-action="mute">${isMuted() ? "🔇 Sound off" : "🔊 Sound on"}</button>`;
    return;
  }
  const r = S.run;
  const relics = r.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].desc)}">${relicIcon(RELICS[id].icon)}</span>`).join("");
  bar.innerHTML = `
    <span class="brand">TIDEWARDEN</span>
    <span class="stat"><small>HP</small><span class="hpbar"><i style="width:${Math.max(0, r.hp / r.maxHp * 100)}%"></i></span>${r.hp}/${r.maxHp}</span>
    <span class="stat" title="Gold">◈ ${r.gold}</span>
    <span class="stat"><small>Floor</small>${Math.min(r.floor + 1, 9)} / 9</span>
    <span class="relicrow">${relics}</span>
    <span class="spacer"></span>
    <button data-action="view-deck">🂠 Deck ${r.deck.length}</button>
    <button data-action="mute">${isMuted() ? "🔇" : "🔊"}</button>
    <button data-action="to-title">Abandon run</button>`;
}

// ---------- pieces ----------
export function cardHtml(inst, extraClass = "", action = "") {
  const def = E.cardDef(inst);
  const c = S.combat;
  const unaffordable = c && S.screen === "combat" && def.cost > c.energy && action === "play-card";
  const armed = c && c.armedUid === inst.uid;
  return `<div class="card rarity-${def.rarity} ${extraClass} ${unaffordable ? "unaffordable" : ""} ${armed ? "armed" : ""}"
      ${action ? `data-action="${action}" data-uid="${inst.uid}"` : ""} title="${esc(def.name)}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${esc(def.name.replace(/\+$/, ""))}${inst.up ? '<span class="upg">+</span>' : ""}</div>
    <div class="cart">${cardArt(def.art)}</div>
    <div class="ctype"><span>${def.type}</span></div>
    <div class="ctext">${def.text}</div>
  </div>`;
}

function statusChips(status) {
  const chips = [];
  const icons = { soaked: "💧", dimmed: "🌑", venom: "☠", glow: "✦" };
  for (const key of ["soaked", "dimmed", "venom", "glow"]) {
    if (status[key] > 0) {
      chips.push(`<span class="chip" title="${STATUS_INFO[key].name}: ${STATUS_INFO[key].desc}">${icons[key]} ${STATUS_INFO[key].name} ${status[key]}</span>`);
    }
  }
  return chips.join("");
}

function fighterHtml(kind, data, left, width) {
  const isHero = kind === "hero";
  const hp = isHero ? S.run.hp : data.hp;
  const maxHp = isHero ? S.run.maxHp : data.maxHp;
  const block = isHero ? S.combat.block : data.block;
  const status = isHero ? S.combat.status : data.status;
  const dead = !isHero && data.hp <= 0;
  const targetable = !isHero && !dead && S.combat.armedUid !== null;
  let intent = "";
  if (!isHero && !dead) {
    const label = E.intentLabel(data);
    intent = `<div class="intent ${label.kind === "attack" ? "atk" : label.kind}" title="Intent: ${label.small} ${label.big}">
      ${intentIcon(label.kind)}<span>${label.big}</span><small>${label.small}</small></div>`;
  }
  const powers = isHero && S.combat.powers.length
    ? `<div class="statusrow">${S.combat.powers.map((p) =>
        `<span class="chip" title="Active power">✦ ${p === "glow" ? "Storm Lantern" : p === "ward" ? "Reef Heart" : "Beacon Heart"}</span>`).join("")}</div>`
    : "";
  return `<div class="fighter ${data && data.kind === "choir_leviathan" ? "boss" : ""} ${dead ? "dead" : ""} ${targetable ? "targetable" : ""}"
      data-fighter="${isHero ? "hero" : data.uid}" ${targetable ? `data-action="target-enemy" data-uid="${data.uid}"` : ""}
      style="left:${left}px;width:${width}px">
    ${intent}
    <div class="body">${isHero ? heroArt() : enemyArt(data.art)}</div>
    ${block > 0 ? `<div class="blockbadge" title="Ward blocks attack damage">🛡${block}</div>` : ""}
    <div class="fname">${isHero ? "The Tidewarden" : esc(data.name)}</div>
    <div class="ehp"><i style="width:${Math.max(0, hp / maxHp * 100)}%"></i><span>${Math.max(0, hp)} / ${maxHp}</span></div>
    <div class="statusrow">${statusChips(status)}</div>
    ${powers}
  </div>`;
}

// ---------- screens ----------
function titleHtml() {
  return `<div class="titlewrap">
    <div class="titlehero">${heroArt()}</div>
    <h1 class="display">TIDEWARDEN</h1>
    <div class="sub">Lantern of the Drowned Deep</div>
    <p class="lore">The lighthouse drowned a century ago, but its light never went out.
      Carry it down through nine floors of singing dark: build your deck from tide and venom,
      read every enemy's intent, and silence <b>The Drowned Choir</b>.</p>
    <div><button class="btn" data-action="start-run">⚓ &nbsp;Begin the Descent</button></div>
    <div class="howto">
      <div class="panel"><b>🂠 BUILD YOUR DECK</b>Win fights, draft 1 of 3 cards, buy relics, upgrade at lantern rests. Every run deals a different deck.</div>
      <div class="panel"><b>👁 READ INTENTS</b>The bubble over each enemy shows its next move — attack, ward, venom or worse. Plan around it.</div>
      <div class="panel"><b>⌨ KEYS &amp; MOUSE</b>Click a card to play it (then click a target). Keys 1–9 play cards, Space ends your turn.</div>
    </div>
  </div>`;
}

function combatHtml() {
  const c = S.combat;
  const enemies = c.enemies;
  const bossFight = enemies.some((e) => e.kind === "choir_leviathan");
  const spacing = bossFight ? 392 : enemies.length === 1 ? 0 : enemies.length === 2 ? 270 : 245;
  const startX = bossFight ? (enemies.length > 1 ? 618 : 760)
    : enemies.length === 1 ? 800 : enemies.length === 2 ? 660 : 560;
  const enemyHtml = enemies.map((e, i) =>
    fighterHtml("enemy", e, startX + i * spacing, e.kind === "choir_leviathan" ? 360 : 230)).join("");
  const n = c.hand.length;
  const handHtml = c.hand.map((inst, i) => {
    const angle = (i - (n - 1) / 2) * 4.2;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    return `<div style="transform:rotate(${angle}deg) translateY(${lift}px);z-index:${i + 1}">${cardHtml(inst, "", "play-card")}</div>`;
  }).join("");
  const banner = c.phase === "enemy" ? `<div class="turnbanner">— ENEMY TURN —</div>`
    : c.armedUid !== null ? `<div class="turnbanner">Choose a target</div>` : "";
  return `<div class="combat">
    <div class="combatlog">${S.log.map((line) => `<div>${esc(line)}</div>`).join("")}</div>
    ${banner}
    <div class="arena">
      ${fighterHtml("hero", null, 86, 230)}
      ${enemyHtml}
    </div>
    <div class="handzone">
      <div class="energyorb" title="Energy: spend it to play cards"><b>${c.energy}</b><small>ENERGY</small></div>
      <div class="pile draw" data-action="view-draw" title="Draw pile — click to inspect">
        <div class="stack">${pileIcon("draw")}</div><b>${c.drawPile.length}</b><small>Draw pile</small></div>
      <div class="hand">${handHtml}</div>
      <div class="pile discard" data-action="view-discard" title="Discard pile — click to inspect">
        <div class="stack">${pileIcon("discard")}</div><b>${c.discard.length}</b><small>Discard</small></div>
      <div class="pile exhaust" data-action="view-exhaust" title="Exhausted cards">
        <div class="stack">${pileIcon("exhaust")}</div><b>${c.exhaust.length}</b><small>Exhaust</small></div>
      <button class="btn endturn" data-action="end-turn" ${c.phase !== "player" || busy ? "disabled" : ""}>End Turn ▸</button>
      <div class="hintbar">Click a card to play it · 1–9 play from hand · Space ends turn · Turn ${c.turn}</div>
    </div>
  </div>`;
}

function mapHtml() {
  const { nodes } = S.map;
  const pos = (node) => {
    const x = 54 + node.floor * 94;
    const spread = node.width === 1 ? 0 : (node.lane - (node.width - 1) / 2) * 118;
    return { x, y: 252 + spread };
  };
  let links = "";
  for (const node of nodes) {
    for (const linkId of node.links) {
      const a = pos(node);
      const b = pos(S.map.byId[linkId]);
      const lit = node.done && S.map.byId[linkId].available;
      links += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${lit ? "#ffd76a" : "rgba(140,210,200,.4)"}" stroke-width="${lit ? 4 : 2.5}" stroke-dasharray="${lit ? "" : "7 7"}"/>`;
    }
  }
  let nodeSvg = "";
  for (const node of nodes) {
    const { x, y } = pos(node);
    const info = NODE_INFO[node.type];
    const r = node.type === "boss" ? 40 : 28;
    const cls = ["mapnode", node.done ? "done" : "", node.available ? "avail" : "", node.type === "boss" ? "bossnode" : ""].join(" ");
    nodeSvg += `<g class="${cls}" ${node.available ? `data-action="enter-node" data-uid="${node.id}"` : ""}>
      ${node.available ? `<circle class="pulse" cx="${x}" cy="${y}" r="30"/>` : ""}
      <circle class="ring" cx="${x}" cy="${y}" r="${r}"/>
      <text x="${x}" y="${y + (node.type === "boss" ? 13 : 9)}" text-anchor="middle" font-size="${node.type === "boss" ? 34 : 24}">${node.done ? "✓" : info.glyph}</text>
      <text x="${x}" y="${y + r + 19}" text-anchor="middle" font-size="12.5" fill="#a8e8d8">${info.label}</text>
    </g>`;
  }
  const deckCounts = {};
  for (const card of S.run.deck) {
    const name = CARDS[card.id].name + (card.up ? "+" : "");
    deckCounts[name] = (deckCounts[name] || 0) + 1;
  }
  const legend = Object.values(NODE_INFO).map((info) =>
    `<span><i>${info.glyph}</i>${info.label}</span>`).join("");
  return `<div class="mapwrap">
    <div class="panel mapmain">
      <h2>Chart of the Drowned Deep</h2>
      <div class="mapsub">Choose a glowing room. Every road ends at The Drowned Choir — pick yours wisely.</div>
      <svg id="mapsvg" viewBox="0 0 900 520">${links}${nodeSvg}</svg>
    </div>
    <aside class="panel sidepanel">
      <h2>Your Run</h2>
      <div class="row"><span>Health</span><b>${S.run.hp} / ${S.run.maxHp}</b></div>
      <div class="row"><span>Gold</span><b>◈ ${S.run.gold}</b></div>
      <div class="row"><span>Deck</span><b>${S.run.deck.length} cards</b></div>
      <div class="row"><span>Relics</span><b>${S.run.relics.length}</b></div>
      <div class="row"><span>Enemies sunk</span><b>${S.run.stats.slain}</b></div>
      <div class="legend">${legend}</div>
      <div class="deckmini">${Object.entries(deckCounts).map(([name, count]) =>
        `<span>${esc(name)}${count > 1 ? ` ×${count}` : ""}</span>`).join("")}</div>
    </aside>
  </div>`;
}

function rewardHtml() {
  const r = S.reward;
  const relicLine = r.relic
    ? `<span class="chip">✦ Relic: ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].desc)}</span>` : "";
  return `<div class="centerwrap">
    <h2>${r.nodeType === "elite" ? "Elite Sunk!" : "Victory!"}</h2>
    <div class="lootline"><span class="chip">◈ +${r.gold} gold</span>${relicLine}
      <span class="chip">♥ ${S.run.hp}/${S.run.maxHp} HP</span></div>
    <p class="sub">The current offers you a spell. Add <b>one</b> card to your deck — or let them all drift away.</p>
    <div class="choicerow">${r.choices.map((inst) => cardHtml(inst, "", "claim-card")).join("")}</div>
    <button class="btn ghost" data-action="skip-reward">Skip — keep the deck lean</button>
  </div>`;
}

function shopHtml() {
  const shop = S.shop;
  const items = shop.cards.map((item) => `
    <div class="shopitem ${item.sold ? "sold" : ""}">
      ${cardHtml(item, "", item.sold ? "" : "buy-card")}
      <div class="price">${item.sold ? "SOLD" : `◈ ${item.price}`}</div>
    </div>`).join("");
  const relicBlock = shop.relic ? `
    <div class="bigchoice panel" ${shop.relicSold ? "" : 'data-action="buy-relic"'} style="${shop.relicSold ? "opacity:.35" : ""}">
      <div class="glyph">${relicIcon(RELICS[shop.relic].icon)}</div>
      <h3>${esc(RELICS[shop.relic].name)}</h3><p>${esc(RELICS[shop.relic].desc)}</p>
      <div class="price" style="color:#ffd76a;font-weight:900;margin-top:8px">${shop.relicSold ? "SOLD" : `◈ ${shop.relicPrice}`}</div>
    </div>` : "";
  return `<div class="centerwrap">
    <h2>◈ The Drift Shop</h2>
    <p class="sub">"Everything washed up here is for sale, Warden." &nbsp;·&nbsp; You carry <b>◈ ${S.run.gold}</b> gold.</p>
    <div class="shopgrid">${items}</div>
    <div class="choicerow" style="gap:16px;align-items:stretch">
      ${relicBlock}
      <div class="bigchoice panel" data-action="buy-tonic" style="${shop.tonicSold ? "opacity:.35" : ""}">
        <div class="glyph">🧪</div><h3>Brine Tonic</h3><p>Heal 14 HP right now.</p>
        <div style="color:#ffd76a;font-weight:900;margin-top:8px">${shop.tonicSold ? "SOLD" : `◈ ${shop.tonicPrice}`}</div>
      </div>
      <div class="bigchoice panel" data-action="shop-remove" style="${shop.removed ? "opacity:.35" : ""}">
        <div class="glyph">✂</div><h3>Cut a Card</h3><p>Remove one card from your deck forever.</p>
        <div style="color:#ffd76a;font-weight:900;margin-top:8px">${shop.removed ? "DONE" : `◈ ${shop.removePrice}`}</div>
      </div>
    </div>
    ${S.notice ? `<p class="sub" style="color:#ffb35c">${esc(S.notice)}</p>` : ""}
    <button class="btn" data-action="leave-room">Leave the shop ▸</button>
  </div>`;
}

function restHtml() {
  const heal = Math.floor(S.run.maxHp * 0.3);
  return `<div class="centerwrap">
    <h2>🕯 Lantern Rest</h2>
    <p class="sub">A pocket of still, warm water. Your lantern steadies; so do you.
      Current health <b>${S.run.hp}/${S.run.maxHp}</b>.</p>
    <div class="choicerow">
      <div class="bigchoice panel" data-action="rest-heal">
        <div class="glyph">♥</div><h3>Tend your wounds</h3><p>Heal ${heal} HP (30% of max).</p>
      </div>
      <div class="bigchoice panel" data-action="rest-upgrade">
        <div class="glyph">✦</div><h3>Gild a card</h3><p>Upgrade one card in your deck — stronger numbers, same cost.</p>
      </div>
    </div>
  </div>`;
}

function eventHtml() {
  const { def, resolved } = S.event;
  if (resolved) {
    return `<div class="centerwrap">
      <h2>${def.glyph} ${esc(def.title)}</h2>
      <p class="sub" style="font-size:19px">${esc(resolved)}</p>
      <button class="btn" data-action="leave-room">Swim on ▸</button>
    </div>`;
  }
  const choices = def.choices.map((choice, i) => `
    <div class="bigchoice panel" data-action="event-choice" data-uid="${i}">
      <h3>${esc(choice.label)}</h3><p>${esc(choice.detail)}</p>
    </div>`).join("");
  return `<div class="centerwrap">
    <h2>${def.glyph} ${esc(def.title)}</h2>
    <p class="sub">${esc(def.body)}</p>
    <div class="choicerow">${choices}</div>
  </div>`;
}

function endHtml(won) {
  const st = S.run.stats;
  return `<div class="centerwrap">
    <div class="titlehero" style="height:150px">${heroArt()}</div>
    <h2>${won ? "✦ THE CHOIR FALLS SILENT ✦" : "The light goes out…"}</h2>
    <p class="sub">${won
      ? "Dawn breaks over a calm sea for the first time in a century. The lighthouse burns above the waves once more — and so do you."
      : `The deep keeps your lantern, Warden. You reached floor ${Math.min(S.run.floor + 1, 9)} of 9. The tide will deal you a new deck.`}</p>
    <div class="statsgrid">
      <div class="panel"><b>${st.floors}</b><small>Floors cleared</small></div>
      <div class="panel"><b>${st.slain}</b><small>Enemies sunk</small></div>
      <div class="panel"><b>${st.elites}</b><small>Elites beaten</small></div>
      <div class="panel"><b>${st.cardsPlayed}</b><small>Cards played</small></div>
      <div class="panel"><b>◈ ${st.goldEarned}</b><small>Gold earned</small></div>
      <div class="panel"><b>${S.run.deck.length}</b><small>Final deck size</small></div>
    </div>
    <button class="btn" data-action="start-run">⚓ &nbsp;Descend Again</button>
  </div>`;
}

// ---------- overlay: deck / pile inspector, upgrade & remove pickers ----------
function renderOverlay() {
  const overlay = $("#overlay");
  if (!overlayMode) { overlay.className = ""; overlay.innerHTML = ""; return; }
  let title = "Your Deck";
  let cards = S.run ? S.run.deck : [];
  let pickAction = "";
  if (overlayMode === "draw") { title = "Draw Pile"; cards = S.combat.drawPile; }
  if (overlayMode === "discard") { title = "Discard Pile"; cards = S.combat.discard; }
  if (overlayMode === "exhaust") { title = "Exhausted"; cards = S.combat.exhaust; }
  if (overlayMode === "upgrade") { title = "Choose a card to upgrade ✦"; pickAction = "pick-upgrade"; }
  if (overlayMode === "remove") { title = "Choose a card to remove ✂"; pickAction = "pick-remove"; }
  const sorted = [...cards].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  overlay.className = "open";
  overlay.innerHTML = `<div class="panel deckview">
    <h2>${title} <span style="color:#9fd8cb;font-size:17px">(${cards.length} cards)</span></h2>
    <button class="btn ghost closebtn" data-action="close-overlay">Close ✕</button>
    <div class="deckgrid">${sorted.length
      ? sorted.map((inst) => cardHtml(inst, pickAction ? "pickable" : "", pickAction)).join("")
      : `<p style="color:#a8e8d8;font-size:16px;padding:20px">Nothing here yet.</p>`}</div>
  </div>`;
}

// ---------- floating combat numbers ----------
function playFx() {
  const layer = $("#fxlayer");
  layer.innerHTML = "";
  if (!S.fx.length) return;
  const stageRect = $("#stage").getBoundingClientRect();
  const scale = stageRect.width / 1280;
  const events = S.fx.splice(0, S.fx.length);
  events.forEach((event, i) => {
    const el = document.querySelector(`[data-fighter="${event.target}"]`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (rect.left + rect.width / 2 - stageRect.left) / scale + (i % 3 - 1) * 34;
    const y = (rect.top - stageRect.top) / scale + 92 - (i % 2) * 16;
    const div = document.createElement("div");
    div.className = "floatnum" + (event.type === "hurt" ? " hurt" : event.type === "heal" ? " heal"
      : event.type === "block" ? " block" : event.type === "venom" ? " venom" : "");
    div.textContent = event.type === "text" ? event.label
      : `${event.label ? event.label + " " : ""}${event.type === "heal" || event.type === "block" ? "+" : "-"}${event.amount}`;
    if (event.type === "text") div.style.fontSize = "24px";
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;
    div.style.animationDelay = `${i * 0.14}s`;
    div.style.opacity = "0";
    layer.appendChild(div);
    const fighter = el;
    if (event.type === "dmg" || event.type === "hurt" || event.type === "venom") {
      setTimeout(() => { fighter.classList.add("hit"); setTimeout(() => fighter.classList.remove("hit"), 340); }, i * 140);
    }
  });
}

// ---------- actions ----------
function afterCombatChange(wasScreen) {
  render();
  if (S.screen === "reward") sfx.victory();
  else if (S.screen === "victory") sfx.victory();
  else if (S.screen === "gameover") sfx.defeat();
  else if (wasScreen !== S.screen) sfx.turn();
}

export function playHandCard(uid) {
  if (busy || S.screen !== "combat") return;
  const c = S.combat;
  const inst = c.hand.find((card) => card.uid === uid);
  if (!inst) return;
  const def = E.cardDef(inst);
  if (c.armedUid === uid) { c.armedUid = null; render(); return; }
  if (def.cost > c.energy) { sfx.hurt(); return; }
  if (def.target === "enemy" && E.aliveEnemies().length > 1) {
    c.armedUid = uid;
    sfx.click();
    render();
    return;
  }
  const target = def.target === "enemy" ? E.aliveEnemies()[0] : null;
  resolvePlay(uid, target ? target.uid : null);
}

function resolvePlay(uid, targetUid) {
  const was = S.screen;
  const result = E.playCard(uid, targetUid);
  if (!result.ok) return;
  sfx.card();
  if (result.def.dmg >= 14) sfx.bigHit();
  else if (result.def.dmg) sfx.hit();
  else if (result.def.venom) sfx.venom();
  else if (result.def.power) sfx.power();
  else if (result.def.heal) sfx.heal();
  else if (result.def.block) sfx.block();
  afterCombatChange(was);
}

export function endTurnAction() {
  if (busy || S.screen !== "combat") return;
  if (!E.endPlayerTurn()) return;
  busy = true;
  sfx.turn();
  render();
  setTimeout(() => {
    const was = S.screen;
    E.resolveEnemyTurn();
    busy = false;
    if (S.fx.some((f) => f.type === "hurt")) sfx.hurt();
    afterCombatChange(was);
  }, 780);
}

function onClick(event) {
  const target = event.target.closest("[data-action]");
  if (event.target.id === "overlay") { overlayMode = null; render(); return; }
  if (!target) return;
  const action = target.dataset.action;
  const uid = target.dataset.uid;
  switch (action) {
    case "start-run":
      sfx.click();
      E.startRun(Math.floor(Math.random() * 1e9) + 1);
      render();
      break;
    case "to-title":
      S.screen = "title"; S.run = null; overlayMode = null; render();
      break;
    case "mute":
      setMuted(!isMuted()); render();
      break;
    case "enter-node":
      sfx.click();
      if (E.enterNode(uid)) render();
      break;
    case "play-card":
      playHandCard(Number(uid));
      break;
    case "target-enemy":
      if (S.combat && S.combat.armedUid !== null) resolvePlay(S.combat.armedUid, Number(uid));
      break;
    case "end-turn":
      endTurnAction();
      break;
    case "claim-card":
      sfx.gold();
      E.claimReward(Number(uid));
      render();
      break;
    case "skip-reward":
      E.claimReward(-1);
      render();
      break;
    case "buy-card":
      if (E.buyShopCard(Number(uid))) { sfx.gold(); S.notice = ""; }
      else { sfx.hurt(); S.notice = "Not enough gold for that one."; }
      render();
      break;
    case "buy-relic":
      if (E.buyShopRelic()) { sfx.power(); S.notice = ""; }
      else { sfx.hurt(); S.notice = "Not enough gold for the relic."; }
      render();
      break;
    case "buy-tonic":
      if (E.buyTonic()) { sfx.heal(); S.notice = ""; }
      else { sfx.hurt(); S.notice = "Not enough gold for a tonic."; }
      render();
      break;
    case "shop-remove":
      if (S.shop.removed) break;
      if (S.run.gold < S.shop.removePrice) { S.notice = "Cutting a card costs ◈ 50."; render(); break; }
      overlayMode = "remove"; render();
      break;
    case "rest-heal":
      E.restHeal(); sfx.heal();
      E.completeCurrentNode(); render();
      break;
    case "rest-upgrade":
      overlayMode = "upgrade"; render();
      break;
    case "pick-upgrade":
      if (E.upgradeDeckCard(Number(uid))) {
        sfx.power();
        overlayMode = null;
        E.completeCurrentNode();
      }
      render();
      break;
    case "pick-remove":
      if (E.removeDeckCard(Number(uid))) { sfx.card(); overlayMode = null; }
      render();
      break;
    case "event-choice": {
      const choice = S.event.def.choices[Number(uid)];
      S.event.resolved = E.applyEventChoice(choice);
      sfx.click();
      render();
      break;
    }
    case "leave-room":
      sfx.click();
      E.completeCurrentNode();
      render();
      break;
    case "view-deck": overlayMode = "deck"; render(); break;
    case "view-draw": overlayMode = "draw"; render(); break;
    case "view-discard": overlayMode = "discard"; render(); break;
    case "view-exhaust": overlayMode = "exhaust"; render(); break;
    case "close-overlay": overlayMode = null; render(); break;
  }
}

function onKey(event) {
  if (event.key === "Escape") {
    if (overlayMode) { overlayMode = null; render(); }
    else if (S.combat && S.combat.armedUid !== null) { S.combat.armedUid = null; render(); }
    return;
  }
  if (S.screen === "title" && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    E.startRun(Math.floor(Math.random() * 1e9) + 1);
    render();
    return;
  }
  if (S.screen !== "combat" || busy) return;
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    endTurnAction();
    return;
  }
  const num = Number(event.key);
  if (num >= 1 && num <= 9) {
    const inst = S.combat.hand[num - 1];
    if (inst) playHandCard(inst.uid);
  }
}
