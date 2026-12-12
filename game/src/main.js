// TIDEWARDEN boot: start the interface, or stage a deterministic scene when
// the page is opened with ?shot=combat|map|reward|boss for screenshots.

import * as E from "./engine.js";
import { initUI, render } from "./ui.js";

const { S } = E;
window.__TIDEWARDEN__ = { S, E };

function enrichRun({ hp, gold, relics, extraCards, floor }) {
  S.run.hp = hp;
  S.run.gold = gold;
  S.run.floor = floor;
  for (const id of relics) E.gainRelic(id);
  let uid = 5000;
  for (const id of extraCards) S.run.deck.push({ uid: uid++, id, up: id.endsWith("+") ? true : false, id: id.replace(/\+$/, "") });
  S.run.stats.slain = 11;
  S.run.stats.elites = 1;
  S.run.stats.cardsPlayed = 64;
  S.run.stats.goldEarned = 212;
}

function setHand(ids) {
  S.combat.hand = ids.map((id, i) => ({ uid: 9000 + i, id: id.replace(/\+$/, ""), up: id.endsWith("+") }));
}

function stageCombatShot() {
  E.startRun(7);
  enrichRun({
    hp: 47, gold: 132, floor: 4,
    relics: ["brass_compass", "storm_glass", "moon_shell"],
    extraCards: ["riptide_cut", "venom_ink", "soaking_wave+", "pressure_burst", "mirror_shell", "twin_tides"],
  });
  E.startCombat(["coral_wraith", "jelly_oracle", "ink_squid"], "combat");
  const [wraith, jelly, squid] = S.combat.enemies;
  wraith.hp = 27; wraith.maxHp = 42; wraith.status.soaked = 2; wraith.intent = { kind: "attack", dmg: 14 };
  jelly.hp = 21; jelly.maxHp = 30; jelly.status.venom = 4; jelly.intent = { kind: "buff", amt: 2 };
  squid.hp = 33; squid.maxHp = 36; squid.block = 9; squid.intent = { kind: "venom", amt: 3 };
  S.combat.block = 9;
  S.combat.energy = 3;
  S.combat.turn = 3;
  S.combat.drawPile = S.combat.drawPile.slice(0, 9);
  S.combat.discard = [
    { uid: 9101, id: "lantern_strike", up: false }, { uid: 9102, id: "tide_guard", up: false },
    { uid: 9103, id: "first_flare", up: false }, { uid: 9104, id: "ebb_dart", up: false },
  ];
  S.combat.exhaust = [{ uid: 9105, id: "lantern_oil", up: false }];
  setHand(["soaking_wave+", "pressure_burst", "venom_ink", "mirror_shell", "twin_tides", "lantern_oil"]);
  S.log = ["Coral Wraith will strike for 15 — Soaked makes your hits land harder.",
           "You play Soaking Wave.", "Jelly Oracle gathers Glow."];
}

function stageMapShot() {
  E.startRun(11);
  enrichRun({
    hp: 54, gold: 96, floor: 3,
    relics: ["tide_pearl", "coral_heart"],
    extraCards: ["riptide_cut", "foam_aegis", "venom_bloom", "quick_current", "harpoon_arc"],
  });
  S.run.maxHp = 84;
  // walk one lantern-lit path three floors deep so the road behind shows
  let current = S.map.nodes.find((n) => n.floor === 0 && n.lane === 1) || S.map.nodes[0];
  for (let step = 0; step < 3; step++) {
    current.done = true;
    current.available = false;
    const nextId = current.links[0];
    for (const node of S.map.nodes) node.available = current.links.includes(node.id);
    current = S.map.byId[nextId];
  }
  S.run.floor = current.floor;
  S.screen = "map";
}

function stageRewardShot() {
  E.startRun(19);
  enrichRun({
    hp: 38, gold: 141, floor: 5,
    relics: ["brass_compass", "inkwell"],
    extraCards: ["venom_ink", "venom_bloom", "drown_pulse", "mirror_shell"],
  });
  S.reward = {
    gold: 47, nodeType: "elite", relic: "storm_glass",
    choices: [
      { uid: 9201, id: "sunken_sun", up: false },
      { uid: 9202, id: "beacon_heart", up: false },
      { uid: 9203, id: "abyssal_bloom", up: false },
    ],
  };
  S.screen = "reward";
}

function stageBossShot() {
  E.startRun(23);
  enrichRun({
    hp: 39, gold: 88, floor: 8,
    relics: ["storm_glass", "moon_shell", "warden_bell", "tide_pearl"],
    extraCards: ["leviathan_spear", "sunken_sun", "warden_oath", "mirror_shell+", "venom_bloom", "pressure_burst"],
  });
  E.startCombat(["choir_leviathan", "drowned_choirist"], "boss");
  const [boss, choirist] = S.combat.enemies;
  boss.hp = 112; boss.maxHp = 156; boss.status.venom = 6; boss.status.soaked = 1;
  boss.intent = { kind: "attack", dmg: 7, hits: 3 };
  choirist.hp = 24; choirist.maxHp = 34; choirist.intent = { kind: "buff", amt: 2 };
  S.combat.block = 6;
  S.combat.energy = 3;
  S.combat.turn = 4;
  S.combat.drawPile = S.combat.drawPile.slice(0, 8);
  S.combat.discard = [
    { uid: 9301, id: "tide_guard", up: false }, { uid: 9302, id: "lantern_strike", up: false },
    { uid: 9303, id: "quick_current", up: false },
  ];
  setHand(["leviathan_spear", "warden_oath", "mirror_shell+", "sunken_sun", "first_flare"]);
  S.log = ["The Drowned Choir will strike 9×3 — Ward up, Warden.",
           "Venom eats at the Choir: 6.", "A choirist joins the song."];
}

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (shot === "combat") stageCombatShot();
else if (shot === "map") stageMapShot();
else if (shot === "reward") stageRewardShot();
else if (shot === "boss") stageBossShot();

initUI();
if (shot) render();
