// Die Übungsarten. Jede bekommt den Schritt aus der Lektion und die Umgebung (Anzeige, Tastatur, finish)
// und gibt bei Bedarf eine Funktion zurück, die beim Verlassen aufräumt.
import { noteName, currentSound, setSound, setShape, noteAt, drumAt, audio, Clock } from "./music.js";
import { studio, cells, light } from "./studio.js";
import { EASY } from "./easy.js";
import { final } from "./final.js";
import { keep, melody, keepMelody } from "./mine.js";
export const WITH_KEYS = ["play", "octave", "sounds", "listen", "chord", "arp", "rec", "shape", "band", "ear", "pulse"];

/* ---------- Bausteine ---------- */
const TEMPO = { label: "tempo", min: 40, max: 180, unit: " bpm" };
// Farben nach dem Regler, auf dem der Wert am FM-1 liegt (Handbuch): 1 blau, 2 grün, 3 weiß, 4 orange
const CONTROLS = {
  tempo: { ...TEMPO, color: "orange" },
  attack: { label: "attack", min: 0, max: 8, color: "blue" }, decay: { label: "decay", min: 0, max: 8, color: "green" },
  sustain: { label: "sustain", min: 0, max: 8, color: "white" }, release: { label: "release", min: 0, max: 8, color: "orange" },
  cutoff: { label: "cutoff", min: 0, max: 100, color: "green", map: (v) => 100 * 200 ** (v / 100), show: (v) => `${Math.round(100 * 200 ** (v / 100))} hz` },
  reverb: { label: "reverb mix", min: 0, max: 100, color: "white", unit: " %" }, rate: { label: "delay rate", min: 0, max: 100, color: "green", unit: " %" },
  delay: { label: "delay mix", min: 0, max: 100, color: "white", unit: " %" }, drive: { label: "dist. gain", min: 0, max: 100, color: "blue", unit: " %" },
};
export function slider(id, value) {
  const c = CONTROLS[id], text = c.show ? c.show(value) : `${value}${c.unit || ""}`;
  return `<label class="slider ${c.color}"><span>${c.label}</span><output>${text}</output>
    <input type="range" data-control="${id}" min="${c.min}" max="${c.max}" value="${value}"></label>`;
}
export function onSliders(root, change) {
  root.addEventListener("input", (e) => {
    const id = e.target.dataset?.control, c = CONTROLS[id];
    if (!c) return;
    const v = +e.target.value;
    e.target.closest("label").querySelector("output").textContent = c.show ? c.show(v) : `${v}${c.unit || ""}`;
    change(id, c.map ? c.map(v) : v, e.target);
  });
}
// Aktuelle Silbe in die Mitte des Textfelds holen, ohne dass die Seite sich bewegt
const follow = (word) => { if (word) { const box = word.closest(".lyrics"); box.scrollTop = word.offsetTop - (box.clientHeight - word.offsetHeight) / 2; } };
const lyrics = (song) => `<div class="lyrics">${song.map((line) => `<p>${line.map(([t]) =>
  `<span>${t.replace("-", "")}</span>${t.endsWith("-") ? "-" : " "}`).join("")}</p>`).join("")}</div>`;

/* ---------- Übungen ---------- */
export const EXERCISES = {
  find(s, { app, say, finish }) {
    let i = 0;
    const svg = app.querySelector(".panel");
    say(s.tasks[0][0]);
    svg.classList.add("ask");
    svg.onclick = (e) => {
      const id = e.target.closest("[data-ctl]")?.dataset.ctl;
      if (!id || i >= s.tasks.length) return;
      const [text, right] = s.tasks[i];
      if (!right.includes(id)) { say(`Das ist ${id === "keys" ? "die Tastatur" : id === "display" ? "das Display" : id.toUpperCase()}. ${text}`, "bad"); return; }
      for (const g of svg.querySelectorAll(".on")) g.classList.remove("on");
      for (const r of right) svg.querySelector(`[data-ctl="${r}"]`).classList.add("on");
      if (++i === s.tasks.length) finish("Richtig, das war’s.");
      else say(`Richtig. ${s.tasks[i][0]}`, "good");
    };
  },

  sounds(s, { keyboard, say, finish }) {
    const heard = new Set();
    say(`Wähl einen Sound und spiel eine Taste. 0 von ${s.need} gespielt.`);
    keyboard.onnote = () => {
      heard.add(currentSound());
      if (heard.size >= s.need) finish("Geschafft. Derselbe Ton, ganz andere Klänge.");
      else say(`${heard.size} von ${s.need} Sounds gespielt`);
    };
  },

  // Töne der Reihe nach. Ohne Markierung hilft die App nach zwei Fehlern am selben Ton.
  play(s, { keyboard, view, say, finish }) {
    const flat = s.song?.flat();
    let notes = s.notes || flat?.map(([, n]) => n), i = 0, wrong = 0;
    if (s.random) {
      notes = [];
      while (notes.length < s.count) { const n = s.random[Math.floor(Math.random() * s.random.length)]; if (n !== notes.at(-1)) notes.push(n); }
    }
    if (s.song) view.innerHTML = lyrics(s.song);
    const words = [...view.querySelectorAll("span")];
    const ask = () => {
      keyboard.mark(s.hints || wrong > 1 ? { [notes[i]]: "hint" } : {});
      words.forEach((w, k) => w.classList.toggle("now", k === i));
      follow(words[i]);
      const long = flat?.[i][2] > 1 ? " Lang halten." : "";
      return `Spiel ${noteName(notes[i])}.${long}`;
    };
    if (s.view !== false) keyboard.show(s.near || notes);
    say(ask());
    keyboard.onnote = (n, key) => {
      if (i >= notes.length) return;
      const want = notes[i];
      if (n !== want) {
        wrong++; ask();
        keyboard.flash(key, "bad");
        say(`Das war ${noteName(n)}. ${noteName(want)} liegt weiter ${n < want ? "rechts" : "links"}.`, "bad");
        return;
      }
      wrong = 0; i++;
      if (i === notes.length) { keyboard.mark({}); words.forEach((w) => w.classList.remove("now")); finish("Richtig, alle Töne getroffen."); }
      else say(`Richtig. ${ask()}`, "good");
      keyboard.flash(key, "good");
    };
  },

  listen(s, { keyboard, view, tools, say, finish }) {
    const song = s.song.flat(), beat = 60 / 110;
    view.innerHTML = lyrics(s.song);
    tools.innerHTML = '<button type="button" class="btn dark">▶ vorspielen</button>';
    keyboard.show(s.near);
    const words = [...view.querySelectorAll("span")], button = tools.firstChild;
    const clock = new Clock((i) => (song[i] ? song[i][2] * beat : 0.4), (i, t) => { if (song[i]) noteAt(song[i][1], t, song[i][2] * beat * 0.9); }, (i) => {
      if (!song[i]) { stop(); finish("Das war’s. Ein zweites Mal hören hilft."); return; }
      keyboard.mark({ [song[i][1]]: "hint" });
      words.forEach((w, k) => w.classList.toggle("now", k === i));
      follow(words[i]);
      say(`${noteName(song[i][1])}${song[i][2] > 1 ? ", lang" : ""}`);
    });
    const stop = () => { clock.stop(); button.textContent = "▶ vorspielen"; keyboard.mark({}); words.forEach((w) => w.classList.remove("now")); };
    say("Tippe auf vorspielen.");
    button.onclick = () => { if (clock.running) return stop(); button.textContent = "■ stopp"; clock.start(); };
    return stop;
  },

  tap(s, { view, say, finish }) {
    const meter = s.meter || 4;                       // Schläge pro Takt, der erste Takt zählt vor
    view.innerHTML = `<div class="beats">${"<i></i>".repeat(meter)}</div><button type="button" class="btn tap">start</button>`;
    const button = view.querySelector(".tap"), dots = [...view.querySelectorAll("i")], length = 60 / s.bpm;
    let times = [], hits = new Set();
    const clock = new Clock(() => length, (i, t) => { if (i < meter + s.beats) { times[i] = t; drumAt("click", t); } }, (i) => {
      if (i >= meter + s.beats) {
        clock.stop(); button.textContent = "nochmal";
        const ok = hits.size, enough = ok >= Math.ceil(s.beats * 0.7);
        dots.forEach((d) => d.classList.remove("cur"));
        if (enough) finish(`${ok} von ${s.beats} Schlägen getroffen. Gut im Takt.`);
        else say(`${ok} von ${s.beats} getroffen. Zähl laut mit und versuch es nochmal.`, "bad");
        return;
      }
      dots.forEach((d, k) => d.classList.toggle("cur", k === i % meter));
      if (i < meter) say(`Zuhören: ${i + 1}`); else if (i === meter) say("Jetzt mittippen");
      button.textContent = i < meter - 1 ? "zuhören …" : "tippen";
    });
    const press = () => {
      if (!clock.running) { times = []; hits = new Set(); clock.start(); return; }
      const ctx = audio(), now = ctx.currentTime - (ctx.outputLatency || 0);
      let best = meter;
      for (let i = meter; i < times.length; i++) if (Math.abs(now - times[i]) < Math.abs(now - (times[best] ?? 1e9))) best = i;
      const off = now - times[best];
      if (!(Math.abs(off) < length / 2)) return;          // noch im Vorzähler
      const good = Math.abs(off) <= 0.13;
      if (good) hits.add(best);
      say(good ? "Genau" : off < 0 ? "Etwas zu früh" : "Etwas zu spät", good ? "good" : "bad");
    };
    button.onpointerdown = (e) => { e.preventDefault(); press(); };
    button.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } };
    say("Tippe auf start.");
    return () => clock.stop();
  },

  // Akkorde: alle Töne innerhalb von 2,5 Sekunden, gleichzeitig oder kurz hintereinander
  chord(s, { keyboard, view, say, finish }) {
    let i = 0, got = new Map();
    view.innerHTML = s.chords.length > 1 ? `<div class="chips">${s.chords.map(([n]) => `<b>${n}</b>`).join("")}</div>` : "";
    const chips = [...view.querySelectorAll("b")];
    const names = (list) => list.map((n) => noteName(n).replace(/\d/, "")).join(", ");
    const ask = () => {
      const [name, notes] = s.chords[i];
      keyboard.show(notes);
      keyboard.mark(s.hints ? Object.fromEntries(notes.map((n) => [n, "hint"])) : {});
      chips.forEach((c, k) => { c.className = k < i ? "done" : k === i ? "now" : ""; });
      return `${name}: ${s.hints ? names(notes) : `beginne bei ${names([notes[0]])}`}`;
    };
    say(ask());
    let timer = 0;
    keyboard.onnote = (n, key) => {
      if (i >= s.chords.length || timer) return;
      const [name, notes] = s.chords[i], now = performance.now();
      if (!notes.includes(n)) {
        got.clear(); keyboard.flash(key, "bad");
        say(`${noteName(n)} gehört nicht zu ${name}. Gesucht: ${names(notes)}.`, "bad");
        return;
      }
      got.set(n, now);
      for (const [k, t] of got) if (now - t > 2500) got.delete(k);
      const missing = notes.filter((x) => !got.has(x));
      if (missing.length) { say(`Es fehlt noch: ${names(missing)}`); return; }
      got.clear(); i++;
      for (const x of notes) keyboard.flash(x, "good");
      if (i === s.chords.length) { chips.forEach((c) => { c.className = "done"; }); finish(`Richtig, das ist ${name}.`); }
      else {                                              // den Akkord kurz stehen lassen, bevor der Ausschnitt wandert
        say(`Richtig, das ist ${name}.`, "good");
        timer = setTimeout(() => { timer = 0; say(ask()); }, 900);
      }
    };
    return () => clearTimeout(timer);
  },

  arp(s, { keyboard, tools, say, finish }) {
    const MODES = {
      up: (n) => n, down: (n) => [...n].reverse(), inclusive: (n) => [...n, ...[...n].reverse()],
      exclusive: (n) => [...n, ...n.slice(1, -1).reverse()], random: (n) => n, order: (_n, o) => o, repeat: (n) => n.flatMap((x) => [x, x]),
    };
    let mode = "up", bpm = 100, latch = !!s.latch, notes = [], down = 0, count = 0, moved = false, last = null;
    const tried = new Set();
    tools.innerHTML = (s.controls.includes("mode") ? `<div class="modes">${Object.keys(MODES).map((m) => `<button type="button" data-mode="${m}">${m}</button>`).join("")}</div>` : "") +
      `<div class="ctls">${s.controls.includes("tempo") ? slider("tempo", bpm) : ""}${s.controls.includes("latch") ? '<button type="button" class="toggle" data-latch>latch aus</button>' : ""}</div>`;
    const paint = () => { for (const b of tools.querySelectorAll("[data-mode]")) b.setAttribute("aria-pressed", b.dataset.mode === mode); };
    paint();
    keyboard.silent = true;
    keyboard.show([60, 64, 67]); keyboard.mark({ 60: "hint", 64: "hint", 67: "hint" });
    const clock = new Clock(() => 30 / bpm, (i, t) => {
      if (!notes.length) return;
      const list = MODES[mode]([...notes].sort((a, b) => a - b), notes);
      const n = mode === "random" ? list[Math.floor(Math.random() * list.length)] : list[i % list.length];
      noteAt(n, t, 24 / bpm); last = n;
    }, () => {
      if (!notes.length) return;
      keyboard.flash(last - 12 * keyboard.octave, "good");
      count++;
      if (notes.length >= 3) tried.add(mode);
      if (s.goal === "hold") { if (notes.length < 3) count = 0; else if (count === 8) finish("Drei Töne halten, der Rest läuft von allein."); else if (count < 8) say(`${count} von 8 Tönen`); }
      if (s.goal === "modes") { if (tried.size >= 3) { if (count % 4 === 0) finish(`${mode}: drei Muster gehört, such dir dein liebstes.`); } else say(notes.length < 3 ? "Spiel drei Töne." : `${mode} läuft. ${tried.size} von 3 Mustern gehört.`); }
      if (s.goal === "latch" && latch && moved && down === 0 && count >= 4) finish("Der Akkord läuft weiter, obwohl du nichts hältst.");
    });
    say({ hold: "Halte C, E und G.", modes: "Spiel C, E und G.", latch: "Schalte latch ein." }[s.goal]);
    keyboard.onheld = () => {
      const now = keyboard.notes(), fresh = now.length > down;
      if (!latch) notes = now;
      else if (fresh) notes = down === 0 ? now : [...new Set([...notes, ...now])];   // neuer Griff ersetzt den alten
      down = now.length;
      if (notes.length && !clock.running) { count = 0; clock.start(); }
      if (!notes.length) clock.stop();
    };
    tools.onclick = (e) => {
      const m = e.target.dataset.mode;
      if (m) { mode = m; paint(); }
      if ("latch" in e.target.dataset) {
        latch = !latch; e.target.textContent = latch ? "latch an" : "latch aus"; e.target.setAttribute("aria-pressed", latch);
        if (!latch) { notes = keyboard.notes(); if (!notes.length) clock.stop(); }
        else say("Spiel einen Akkord, lass los und verändere das Tempo.");
      }
    };
    onSliders(tools, (id, v) => { bpm = v; if (clock.running) moved = true; });
    return () => clock.stop();
  },

  // 16 Schritte für Schlagzeug, mit Vorgabe oder frei
  grid(s, { view, tools, say, finish }) {
    const size = s.steps || 16, names = ["kick", "snare", "hat"], shown = s.free ? names : Object.keys(s.rows);
    const data = Object.fromEntries(shown.map((n) => [n, Array.from({ length: size }, (_, i) => !!s.given?.includes(n) && s.rows[n].includes(i))]));
    view.innerHTML = shown.map((n) => cells(n, data[n])).join("");
    tools.innerHTML = '<button type="button" class="btn dark">▶ play</button>';
    const button = tools.firstChild;
    const right = () => (s.free ? Object.values(data).flat().filter(Boolean).length >= 4 : shown.every((n) => data[n].every((v, i) => v === s.rows[n].includes(i))));
    const clock = new Clock(() => 60 / (s.bpm || 100) / (s.div || 4), (i, t) => { for (const n of shown) if (data[n][i % size]) drumAt(n, t); }, (i) => {
      light(view, i % size);
      if (i >= size && i % size === 0 && right()) finish(s.free ? "Dein Beat läuft im Kreis." : "Richtig gesetzt. Hör, wie es läuft.");
    });
    const check = () => {
      if (s.free) return say(right() ? "Klingt nach was. Drück play und hör zu." : "Setz mindestens vier Schritte.");
      for (const n of shown) {
        const extra = data[n].findIndex((v, i) => v && !s.rows[n].includes(i)), miss = s.rows[n].filter((i) => !data[n][i]);
        if (extra >= 0) return say(`${n}: Schritt ${extra + 1} gehört nicht dazu.`, "bad");
        if (miss.length) return say(`${n}: noch ${miss.length === 1 ? `Schritt ${miss[0] + 1}` : `die Schritte ${miss.map((i) => i + 1).join(", ")}`}`);
      }
      say(clock.running ? "Richtig. Hör einen Takt zu." : "Richtig. Drück play.", "good");
    };
    check();
    view.onclick = (e) => {
      const b = e.target.closest("[data-step]");
      if (!b) return;
      const on = (data[b.dataset.row][+b.dataset.step] = !data[b.dataset.row][+b.dataset.step]);
      b.setAttribute("aria-pressed", on);
      if (on && !clock.running) drumAt(b.dataset.row, audio().currentTime);
      check();
    };
    button.onclick = () => {
      if (clock.running) { clock.stop(); light(view, -1); button.textContent = "▶ play"; } else { clock.start(); button.textContent = "■ stopp"; }
    };
    return () => clock.stop();
  },

  // Aufnehmen wie am FM-1: Jeder gespielte Ton landet im nächsten Schritt
  rec(s, { keyboard, view, tools, say, finish, pickSound }) {
    const before = currentSound();
    if (s.sound) pickSound(s.sound);
    let steps = [], bpm = 100, moved = !s.tempo, passed = false, recording = false;
    const paint = () => { view.innerHTML = cells("töne", Array.from({ length: 16 }, (_, i) => steps[i] ?? null)); };
    tools.innerHTML = `<div class="transport"><button type="button" class="btn" data-do="rec">● rec</button><button type="button" class="btn dark" data-do="play">▶ play</button></div>${s.tempo ? slider("tempo", bpm) : ""}`;
    const [rec, play] = tools.querySelectorAll("button");
    const done = () => { if (steps.length >= s.need && passed && moved) finish("Aufgenommen. Es läuft im Kreis, bis du stoppst."); };
    const clock = new Clock(() => 15 / bpm, (i, t) => { const n = steps[i % steps.length]; if (n) noteAt(n, t, 11 / bpm); }, (i) => {
      light(view, i % steps.length);
      if (i === steps.length) { passed = true; done(); if (!moved) say("Läuft. Ändere jetzt das Tempo."); }
    });
    const stop = () => { clock.stop(); light(view, -1); play.textContent = "▶ play"; };
    const start = () => {
      if (!steps.length) return say("Noch nichts aufgenommen. Drück zuerst rec.", "bad");
      clock.start(); play.textContent = "■ stopp";
    };
    const setRec = (on) => { recording = on; rec.classList.toggle("accent", on); };
    paint(); say("Drück rec.");
    rec.onclick = () => {
      if (recording) {
        setRec(false);
        if (steps.length < s.need) say(`${steps.length} Töne. Für diese Übung brauchst du ${s.need}, drück rec und fang neu an.`, "bad"); else say("Hör zu.");
        return start();
      }
      stop(); steps = []; passed = false; setRec(true); paint();
      say(`Spiel ${s.need} Töne.`);
    };
    play.onclick = () => { setRec(false); if (clock.running) stop(); else start(); };
    keyboard.onnote = (n) => {
      if (!recording || steps.length >= 16) return;
      steps.push(n); paint();
      say(steps.length === 16 ? "Alle 16 Schritte voll. Drück rec." : steps.length >= s.need ? "Genug Töne. Drück noch einmal rec." : `Schritt ${steps.length}: ${noteName(n)}. Noch ${s.need - steps.length}.`);
    };
    onSliders(tools, (_id, v) => { bpm = v; if (clock.running) { moved = true; done(); } });
    return () => { clock.stop(); setSound(before); };
  },

  shape(s, { keyboard, tools, say, finish, pickSound, song }) {
    const before = currentSound(), START = { attack: 0, decay: 4, sustain: 6, release: 1, cutoff: 100, reverb: 0, rate: 40, delay: 0, drive: 0 };
    if (s.sound) pickSound(s.sound);
    const env = ["attack", "decay", "sustain", "release"];
    const made = s.controls.some((c) => env.includes(c)) ? Object.fromEntries(env.map((c) => [c, START[c]])) : {};
    setShape(made);
    if (s.controls.includes("rate")) setShape({ delay: 40 });
    tools.innerHTML = `<div class="ctls">${s.controls.map((c) => slider(c, c === "delay" && s.controls.includes("rate") ? 40 : START[c])).join("")}</div>`;
    const moved = new Set(), heard = new Set(), name = (id) => CONTROLS[id].label;
    const left = () => s.need.filter((n) => !heard.has(n));
    const tell = () => { const l = left(); if (l.length) say(moved.has(l[0]) ? "Jetzt spiel eine Taste und hör den Unterschied." : `Verändere ${name(l[0])}.`); };
    tell();
    onSliders(tools, (id, v) => { made[id] = v; setShape({ [id]: v }); if (song) keep(song, { shape: made }); moved.add(id); if (left().length) tell(); });
    keyboard.onnote = () => {
      if (!left().length) return;
      for (const id of moved) heard.add(id);
      if (left().length) tell(); else finish("Gehört? Probier ruhig noch andere Werte.");
    };
    return () => setSound(before);
  },

  octave(s, { keyboard, say, finish }) {
    let before = null, moved = false;
    const up = s.goal === "up";
    say(up ? "Spiel zuerst eine Taste." : "Drück oct−.");
    keyboard.onoctave = (value, both) => {
      if (up) { if (before !== null && value > 0) say("Jetzt dieselbe Taste noch einmal."); return; }
      if (value < 0) { moved = true; say(`Du bist ${-value} ${value === -1 ? "Oktave" : "Oktaven"} tiefer. Spiel ruhig ein paar Töne, dann beide Tasten zusammen.`); }
      else if (value === 0 && moved) finish(both ? "Genau, zurück auf null." : "Zurück auf null. Mit beiden Tasten zusammen geht es in einem Schritt.");
    };
    keyboard.onnote = (n, key) => {
      if (!up) return;
      if (keyboard.octave <= 0) { before = key; say("Gut. Drück jetzt oct+."); }
      else if (before === null) { before = key; say("Setz mit oct− zurück und spiel die Taste zum Vergleich."); }
      else if (key !== before) say("Nimm dieselbe Taste wie vorhin, dann hörst du den Unterschied besser.", "bad");
      else finish("Dieselbe Taste, aber höher.");
    };
  },

  check(s, { app, say, finish, lesson }) {
    say("Alles abgehakt? Dann bist du hier fertig.");
    const boxes = [...app.querySelectorAll(".checks input")];
    for (const b of boxes) b.onchange = () => { if (boxes.every((x) => x.checked)) finish(`${lesson} geschafft.`); };
  },

  // Mit Begleitung: „follow“ greift die Akkorde selbst, „jam“ spielt frei über die laufenden Akkorde
  band(s, { keyboard, view, tools, say, finish, song }) {
    const before = currentSound(), need = s.goal === "jam" ? 12 : 4, bar = s.steps || 16, div = s.div || 4, size = bar * s.bars;
    if (s.sound) setSound(s.sound);
    let shown = 0, shownAt = 0, bpm = s.start, now = -1, got = new Set(), hits = 0, passed = false;
    view.innerHTML = `<div class="chips">${s.chords.map(([n]) => `<b>${n}</b>`).join("")}</div>`;
    tools.innerHTML = `<div class="transport"><button type="button" class="btn dark">▶ play</button></div>${slider("tempo", bpm)}`;
    const chips = [...view.querySelectorAll("b")], button = tools.querySelector("button");
    const hint = (list) => keyboard.mark(Object.fromEntries(list.map((n) => [n, "hint"])));
    const all = s.goal === "jam" ? s.scale : s.chords.flatMap(([, n]) => n);
    keyboard.show(s.goal === "jam" ? all.filter((n) => n < 70) : all);
    const rest = () => { chips.forEach((c) => { c.className = ""; }); hint(s.goal === "jam" ? s.scale : s.chords[0][1]); };
    rest();
    // Der erste Takt zählt vor, danach kreisen die Akkorde
    const chordAt = (i) => (i < bar ? -1 : Math.floor((i - bar) / size));
    const clock = new Clock(() => 60 / bpm / div, (i, t) => {
      if (i < bar) { if (i % div === 0) drumAt("click", t); return; }
      for (const d in s.rows) if (s.rows[d].includes(i % bar)) drumAt(d, t);
      const [, notes, root] = s.chords[chordAt(i) % s.chords.length], at = (i - bar) % size;
      if (at % bar === 0) noteAt(root, t, 100 / bpm, "bass", 0.7);
      if (s.goal === "jam" && at === 0) for (const n of notes) noteAt(n, t, (60 / bpm / div) * (size - 1), "orgel", 0.3);
    }, (i) => {
      shown = i; shownAt = performance.now();
      if (i < bar) { if (i % div === 0) say(`Gleich geht’s los: ${i / div + 1}`); return; }
      const c = chordAt(i);
      if (c === now) return;
      now = c; got.clear();
      const k = c % s.chords.length;
      chips.forEach((b, j) => { b.className = j === k ? "now" : ""; });
      if (s.goal === "follow") { hint(s.chords[k][1]); say(`${s.chords[k][0]}. ${passed ? "Weiter so." : `${hits} von ${need} geschafft.`}`); }
      else if (!hits) say("Spiel dazu.");
    });
    // Freies Spiel mitschreiben, auf die Schritte gerundet. Behalten wird der Durchlauf mit den meisten Tönen.
    const loop = size * s.chords.length, played = [], open = new Map();
    const place = () => Math.round(shown + (performance.now() - shownAt) * bpm * div / 60000) - bar;
    if (s.goal === "jam" && song) keyboard.onheld = () => {
      const held = keyboard.notes();
      for (const [n, note] of open) if (!held.includes(n)) { note.d = Math.max(1, Math.min(size, place() - note.at)); open.delete(n); }
      for (const n of held) if (!open.has(n) && now >= 0) { const note = { n, at: Math.max(0, place()), d: 1 }; played.push(note); open.set(n, note); }
    };
    const keepBest = () => {
      if (s.goal !== "jam" || !song) return;
      const rounds = Map.groupBy(played, (x) => Math.floor(x.at / loop));
      const best = [...rounds.values()].sort((a, b) => b.length - a.length)[0];
      if (best?.length >= 4) keep(song, { jam: best.map((x) => ({ ...x, at: x.at % loop })) });
      played.length = 0; open.clear();
    };
    const stop = () => { clock.stop(); keepBest(); now = -1; button.textContent = "▶ play"; rest(); };
    say("Drück play.");
    button.onclick = () => { if (clock.running) { stop(); return say("Angehalten."); } hits = 0; got.clear(); clock.start(); button.textContent = "■ stopp"; };
    onSliders(tools, (_id, v) => { bpm = v; });
    const done = (text) => { if (!passed) { passed = true; finish(text); } };
    keyboard.onnote = (n, key) => {
      if (now < 0) return;
      if (s.goal === "jam") {
        hits++;
        if (hits >= need) done(song ? "Läuft. Dein Solo kommt in den fertigen Song." : "Läuft. Spiel weiter, so lange du magst."); else say(`${hits} von ${need} Tönen`);
        return;
      }
      const [name, notes] = s.chords[now % s.chords.length];
      if (!notes.includes(n)) { keyboard.flash(key, "bad"); return; }
      keyboard.flash(key, "good");
      if (got.size === notes.length) return;            // dieser Akkord zählt schon
      got.add(n);
      if (got.size < notes.length) return;
      hits++;
      if (hits >= need) done("Vier Akkorde im Takt. Erhöh das Tempo, wenn du magst."); else say(`${name} sitzt. ${hits} von ${need} geschafft.`, "good");
    };
    return () => { clock.stop(); keepBest(); setSound(before); };
  },

  // Melodie nach Gehör: nimmt Tonhöhe, Zeitpunkt und Länge auf. Bleibt im Speicher dieses Geräts.
  ear(s, { keyboard, view, tools, say, finish }) {
    const MAX = 48, before = currentSound();
    let open = new Map(), zero = 0, recording = false, notes = melody(s.id);
    setSound(s.sound);
    keyboard.show(s.scale); keyboard.mark(Object.fromEntries(s.scale.map((n) => [n, "hint"])));
    view.innerHTML = '<div class="roll" aria-hidden="true"></div>';
    tools.innerHTML = '<div class="transport"><button type="button" class="btn">● rec</button><button type="button" class="btn dark">▶ play</button></div>';
    const roll = view.firstChild, [rec, play] = tools.querySelectorAll("button");
    const paint = () => {
      const end = Math.max(4, ...notes.map((n) => n.t + n.d)), low = Math.min(...notes.map((n) => n.n)), span = Math.max(12, Math.max(...notes.map((n) => n.n)) - low);
      roll.innerHTML = notes.map((n) => `<i style="left:${100 * n.t / end}%;width:${100 * n.d / end}%;bottom:${88 * (n.n - low) / span}%"></i>`).join("");
    };
    paint();
    const clock = new Clock((i) => Math.max(0, (notes[i + 1] ? notes[i + 1].t : notes[i] ? notes[i].t + notes[i].d + 0.3 : 9) - (notes[i]?.t || 0)),
      (i, t) => { if (notes[i]) noteAt(notes[i].n, t, notes[i].d); }, (i) => {
        [...roll.children].forEach((e, k) => e.classList.toggle("cur", k === i));
        if (i < notes.length) return;
        stop();
        if (notes.length >= 5) finish("Selbst gefunden. Nimm sie neu auf, sooft du willst."); else say("Nimm mindestens fünf Töne auf.");
      });
    const stop = () => { clock.stop(); play.textContent = "▶ play"; };
    const close = () => {
      if (!recording) return;
      recording = false; rec.classList.remove("accent"); rec.textContent = "● rec";
      for (const n of open.values()) n.d = Math.max(0.08, performance.now() / 1000 - zero - n.t);
      open.clear(); paint();
      keepMelody(s.id, notes);
      say(notes.length ? "Gespeichert. Drück play und vergleich mit dem Song." : "Noch nichts aufgenommen.");
    };
    say(notes.length ? "Deine letzte Aufnahme ist noch da. Drück play." : "Üb die Stelle zuerst. Wenn sie sitzt, drück rec.");
    rec.onclick = () => {
      if (recording) return close();
      stop(); notes = []; open.clear(); recording = true; paint();
      rec.classList.add("accent"); rec.textContent = "■ fertig";
      say("Spiel los. Die Zeit läuft ab dem ersten Ton.");
    };
    play.onclick = () => {
      if (clock.running) return stop();
      close();
      if (!notes.length) return say("Drück zuerst rec und spiel etwas.", "bad");
      say("Hör zu."); clock.start(); play.textContent = "■ stopp";
    };
    keyboard.onheld = () => {
      if (!recording) return;
      const held = keyboard.notes(), at = performance.now() / 1000;
      for (const [n, note] of open) if (!held.includes(n)) { note.d = Math.max(0.08, at - zero - note.t); open.delete(n); }
      for (const n of held) if (!open.has(n)) {
        if (!notes.length) zero = at;
        const note = { n, t: at - zero, d: 0.08 };
        notes.push(note); open.set(n, note);
      }
      paint();
      if (notes.length >= MAX) close(); else say(`${notes.length} ${notes.length === 1 ? "Ton" : "Töne"} aufgenommen`);
    };
    return () => { close(); clock.stop(); setSound(before); };
  },

  final,
  ...EASY,

  studio: (s, env) => studio(s, env, { slider, onSliders }),
};
