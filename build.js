// Song bauen: Eine Schleife aus vier Takten läuft durch, und jeder Schritt legt eine Spur dazu.
// Alles Gebaute bleibt auf dem Gerät und ist in den folgenden Schritten weiter zu hören.
import { noteName, noteAt, drumAt, audio, Clock } from "./music.js";
import { mine, keep } from "./mine.js";

const BAR = 16, LOOP = 4 * BAR, PHRASE = 2 * BAR;                  // Sechzehntel; die Melodie wiederholt sich nach zwei Takten
const TRACKS = [["kick", "kick"], ["clap", "clap"], ["hat", "hat"], ["bass", "bass"], ["chords", "akkorde"], ["melody", "melodie"]];
const ROWS = [["beat", "beat"], ["bass", "bass"], ["chords", "akkorde"], ["melody", "melodie"]];
const PARTS = 6;
const FRESH = () => ({ kick: [], clap: [], hat: [], bass: [], chords: [], melody: [], sound: "glocke", name: "",
  order: { beat: [1, 1, 1, 1, 1, 1], bass: [0, 1, 1, 0, 1, 1], chords: [0, 0, 1, 1, 1, 1], melody: [0, 0, 0, 1, 1, 0] } });
export const songName = (song) => mine(song).build?.name || "";
let leftPlaying = -Infinity;                                              // lief die Schleife beim Weiterblättern, läuft sie im nächsten Schritt weiter

export function build(s, { keyboard, view, tools, say, finish, song }) {
  const { kit, part } = s, me = { ...FRESH(), ...mine(song).build }, length = 15 / kit.bpm;
  const save = () => keep(song, { build: me });
  const whole = part === "arrange" || part === "song", total = PARTS * LOOP;
  let passed = false, at = -1, shownAt = 0, bars = 0;
  const done = (text) => { if (passed) say(text, "good"); else { passed = true; finish(text); } };

  /* ---------- Anzeige: alle sechs Spuren, die aktuelle hervorgehoben ---------- */
  view.innerHTML = `<div class="tracks">${TRACKS.map(([id, name]) => `<div data-track="${id}" class="${id === part || (id === "melody" && part === "sound") ? "active" : ""}"><span>${name}</span><div></div></div>`).join("")}</div>`;
  const strip = (id) => view.querySelector(`[data-track="${id}"] > div`);
  const dots = (id) => (id === "melody" ? [0, PHRASE].flatMap((o) => me.melody.map((x) => ({ at: x.at + o, y: 80 * (x.n - 60) / 20 })))
    : id === "chords" ? me.chords.map((x) => ({ at: x.at, y: x.n === kit.bars[0] ? 10 : 55 }))
      : [0, 1, 2, 3].flatMap((b) => me[id].map((x) => ({ at: x + b * BAR, y: 30 }))));
  const paint = (id) => { strip(id).innerHTML = dots(id).map((d) => `<i data-at="${d.at}" style="left:${100 * d.at / LOOP}%;bottom:${d.y}%"></i>`).join(""); };
  for (const [id] of TRACKS) paint(id);

  /* ---------- Klang: was in Schritt i der Schleife erklingt ---------- */
  const stab = (n, t) => { for (const x of kit.chords[n].notes) noteAt(x, t, 0.22, "lead", 0.7); };
  const sing = (n, t, d = 0.24) => noteAt(n, t, d, me.sound, 0.9);
  const on = (row, i) => !whole || me.order[row][Math.floor(i / LOOP)];
  function sound(i, t) {
    const p = i % LOOP, b = p % BAR, root = kit.chords[kit.bars[Math.floor(p / BAR)]].root;
    if (on("beat", i)) { if (me.kick.includes(b)) drumAt("kick", t); if (me.clap.includes(b)) drumAt("clap", t); if (me.hat.includes(b)) drumAt("open", t); }
    if (on("bass", i) && me.bass.includes(b)) noteAt(root, t, length * 1.7, "bass");
    if (on("chords", i)) for (const x of me.chords) if (x.at === p && x.fresh !== i) stab(x.n, t);
    if (on("melody", i)) for (const x of me.melody) if (x.at === p % PHRASE && x.fresh !== i) sing(x.n, t);
  }
  const clock = new Clock(() => length, (i, t) => {
    if (!whole || i < total) return sound(i, t);
    if (i === total) { drumAt("kick", t); noteAt(kit.chords[kit.bars[0]].root, t, 1.5, "bass"); stab(kit.bars[0], t); }
  }, (i) => {
    at = i; shownAt = performance.now();
    if (whole && i >= total) { if (i === total + BAR) { stop(); end(); } return; }
    const p = i % LOOP;
    for (const d of view.querySelectorAll("[data-at]")) d.classList.toggle("cur", +d.dataset.at === p);
    for (const b of tools.querySelectorAll("[data-pad]")) b.classList.toggle("cur", +b.dataset.pad === i % BAR);
    if (i % BAR === 0) onbar(Math.floor(i / BAR));
  });
  let onbar = () => {}, end = () => {};
  const label = () => (part === "song" ? "▶ song abspielen" : "▶ play");
  const stop = () => {
    clock.stop(); at = -1; bars = 0;
    for (const x of document.querySelectorAll(".tracks .cur, #tools .cur")) x.classList.remove("cur");
    if (button) button.textContent = label();
  };
  const start = () => { clock.start(); button.textContent = "■ stopp"; };
  const controls = (extra = "") => `<div class="transport">${extra}<button type="button" class="btn dark" data-play>${label()}</button></div>`;
  let button = null;
  const wire = () => { button = tools.querySelector("[data-play]"); button.onclick = () => (clock.running ? stop() : start()); };

  /* ---------- Die einzelnen Schritte ---------- */
  // kick, clap, hat, bass: 16 Felder zum Antippen, Vorschlag blau umrandet
  function pads() {
    const hint = kit.hints[part], list = me[part];
    tools.innerHTML = `<div class="pads">${Array.from({ length: BAR }, (_, i) => `<button type="button" data-pad="${i}" class="${hint.includes(i) ? "tip" : ""}" aria-pressed="${list.includes(i)}" aria-label="Feld ${i + 1}"></button>`).join("")}</div>${controls()}`;
    wire();
    const missing = () => hint.length - list.length;
    const tell = () => { if (missing() > 0) say(`Tippe auf die blauen Felder. Noch ${missing()}.`); else say("Hör hin. Du kannst Felder auch verschieben."); };
    tell();
    tools.onclick = (e) => {
      if (!e.target.dataset.pad) return;
      const i = +e.target.dataset.pad, k = list.indexOf(i);
      if (k < 0) list.push(i); else list.splice(k, 1);
      e.target.setAttribute("aria-pressed", k < 0);
      save(); paint(part); bars = 0;
      if (!clock.running) start();
      tell();
    };
    onbar = () => { if (missing() <= 0 && ++bars >= 2) done(s.good); };
  }

  // akkorde und melodie: einfach spielen, jeder Ton rastet ein und kommt in der nächsten Runde wieder
  function play() {
    const chords = part === "chords", list = me[part], size = chords ? LOOP : PHRASE, need = chords ? 6 : 4;
    const keys = chords ? Object.keys(kit.chords).map(Number) : kit.scale;
    tools.innerHTML = controls('<button type="button" class="btn" data-clear>neu anfangen</button>'); wire();
    keyboard.silent = true; keyboard.names = true; keyboard.show(keys);
    const light = (bar) => keyboard.mark(Object.fromEntries((chords ? [kit.bars[bar % 4]] : keys).map((n) => [n, "hint"])));
    light(0);
    const ask = () => say(chords ? "Drück die blaue Taste, sooft du magst." : "Spiel ein paar blaue Tasten. Alle passen.");
    if (list.length) say("Dein Spiel ist noch da. Spiel mehr dazu oder fang neu an."); else ask();
    tools.querySelector("[data-clear]").onclick = () => { list.length = 0; save(); paint(part); bars = 0; ask(); };
    onbar = (bar) => {
      light(bar);
      if (list.length >= need && ++bars >= size / BAR + 1) done(s.good);
    };
    keyboard.onnote = (n, key) => {
      const k = keys.find((x) => (chords ? x % 12 === n % 12 : x === n)), t = audio().currentTime;
      const now = at < 0 ? 0 : at + (performance.now() - shownAt) / 1000 / length;
      const chordAt = (x) => kit.bars[Math.floor(x / BAR) % 4];
      let step = Math.round(now / 2) * 2;                          // auf Achtel gerundet
      if (chords && k !== chordAt(step) && k === chordAt(now)) step = Math.floor(now / 2) * 2;   // knapp vor dem Wechsel zählt noch
      if (k === undefined || (chords && at >= 0 && k !== chordAt(step))) { keyboard.flash(key, "bad"); return; }
      keyboard.flash(key, "good");
      if (chords) stab(k, t); else sing(k, t);
      if (!clock.running) { start(); if (chords && k !== kit.bars[0]) return; }
      const old = list.findIndex((x) => x.at === step % size);
      if (old >= 0) list.splice(old, 1);
      list.push({ n: k, at: step % size, fresh: step });           // fresh: beim Einspielen nicht doppelt auslösen
      keep(song, { build: { ...me, [part]: list.map(({ n, at: x }) => ({ n, at: x })) } });
      paint(part); bars = 0;
      say(list.length < need ? `${chords ? "Akkord" : noteName(k).replace(/\d/, "")} sitzt. Noch ${need - list.length}.` : "Hör zu, deine Spur läuft mit. Spiel gern weiter.", "good");
    };
  }

  function pick() {
    const tried = new Set();
    tools.innerHTML = `<div class="sounds">${Object.entries(kit.sounds).map(([id, name]) => `<button type="button" data-tone="${id}" aria-pressed="${id === me.sound}">${name}</button>`).join("")}</div>${controls()}`; wire();
    say(me.melody.length ? "Tippe die drei Klänge an und nimm den schönsten." : "Deine Melodie ist noch leer. Geh dafür einen Schritt zurück.");
    tools.querySelector(".sounds").onclick = (e) => {
      const id = e.target.dataset.tone;
      if (!id) return;
      me.sound = id; save(); tried.add(id);
      for (const b of tools.querySelectorAll("[data-tone]")) b.setAttribute("aria-pressed", b === e.target);
      if (!clock.running) start();
      if (tried.size > 1) done("Gute Wahl. Der zuletzt angetippte bleibt."); else say("Und wie klingt ein anderer?");
    };
  }

  const matrix = (tag) => `<div class="parts">${ROWS.map(([id, name]) => `<span>${name}</span>${me.order[id].map((v, i) =>
    (tag === "button" ? `<button type="button" data-row="${id}" data-part="${i}" aria-pressed="${!!v}" aria-label="${name}, Teil ${i + 1}"></button>` : `<i data-part="${i}" class="${v ? "on" : ""}"></i>`)).join("")}`).join("")}</div>`;
  const playhead = () => { onbar = (bar) => { for (const x of tools.querySelectorAll("[data-part]")) x.classList.toggle("cur", +x.dataset.part === Math.floor(bar / 4)); if (part === "song" && bar % 4 === 0) say(`Teil ${bar / 4 + 1} von ${PARTS}`); }; };

  function arrange() {
    tools.innerHTML = matrix("button") + controls(); wire(); playhead();
    say("Sechs Teile, von links nach rechts. Tippe sie an oder aus.");
    let changed = 0;
    tools.querySelector(".parts").onclick = (e) => {
      const { row, part: i } = e.target.dataset;
      if (!row) return;
      me.order[row][i] = me.order[row][i] ? 0 : 1; save();
      e.target.setAttribute("aria-pressed", !!me.order[row][i]);
      if (++changed >= 2) done("Das ist jetzt deine Reihenfolge. Hör sie dir an oder geh weiter.");
      else say("Noch eine Änderung, dann ist es dein eigener Ablauf.");
    };
    end = () => done("Einmal ganz gehört. Passt der Ablauf?");
  }

  function show() {
    tools.innerHTML = `<label class="name"><span>name</span><input type="text" maxlength="24" placeholder="mein song" autocomplete="off" enterkeyhint="done"></label>${matrix("i")}${controls()}`; wire(); playhead();
    const input = tools.querySelector("input"), empty = TRACKS.filter(([id]) => !me[id].length).map(([, name]) => name);
    input.value = me.name;
    input.oninput = () => { me.name = input.value.trim(); save(); };
    input.onkeydown = (e) => { if (e.key === "Enter") input.blur(); };
    say(empty.length ? `${empty.length === 1 ? `Die Spur ${empty[0]} ist` : `${empty.length} Spuren sind`} noch leer. Reinhören geht trotzdem.` : `Gib ihm einen Namen und drück play. ${Math.round(total * length)} Sekunden, alles von dir.`);
    end = () => done(`„${me.name || "mein song"}“ ist fertig. Gebaut von dir.`);
  }

  ({ chords: play, melody: play, sound: pick, arrange, song: show }[part] || pads)();
  if (!whole && performance.now() - leftPlaying < 1000) start();
  return () => { leftPlaying = clock.running ? performance.now() : -Infinity; clock.stop(); };
}
