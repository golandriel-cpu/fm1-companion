import { noteName, SOUNDS, currentSound, setSound, midi, connectMidi } from "./music.js";
import { Keyboard } from "./keyboard.js";
import { panel } from "./panel.js";
import lesson01 from "./lesson01.js";

const LESSONS = [lesson01, { id: 2, title: "töne finden, c bis h" }, { id: 3, title: "alle meine entchen" }, { id: 4, title: "akkorde, arpeggiator" },
  { id: 5, title: "rhythmus, sequencer" }, { id: 6, title: "effekte, klang formen" }, { id: 7, title: "mein erster song" }];
const app = document.getElementById("app");
const two = (n) => String(n).padStart(2, "0");

/* ---------- Fortschritt: { "1": { done: [0, 1, …], at: 3 } } ---------- */
const KEY = "fm1-companion";
let progress = {};
try { progress = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* dann eben ohne */ }
const of = (id) => (progress[id] ||= { done: [], at: 0 });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* privater Modus */ } };

let keyboard = null;
const mountKeyboard = (options) => (keyboard = new Keyboard(document.getElementById("kbd"), options));
midi.onnote = (note, on) => keyboard?.fromMidi(note, on);

const MIDI_TEXT = { none: "midi geht hier nicht", off: "midi verbinden", empty: "kein gerät gefunden", blocked: "midi blockiert", on: "midi verbunden" };
const midiButton = () => `<button type="button" class="midi" data-act="midi" data-state="${midi.state}" ${midi.state === "none" ? "disabled" : ""}>${MIDI_TEXT[midi.state]}</button>`;
midi.onchange = () => { const b = document.querySelector(".midi"); if (b) b.outerHTML = midiButton(); };

const squares = (lesson, current = -1, tag = "i") => lesson.steps.map((s, i) => {
  const done = of(lesson.id).done.includes(i), cls = `${done ? "done" : ""}${i === current ? " now" : ""}`;
  return tag === "i" ? `<i class="${cls}"></i>`
    : `<a class="${cls}" href="#/${lesson.id}/${i + 1}" aria-label="Schritt ${i + 1}: ${s.title}${done ? ", erledigt" : ""}" ${i === current ? 'aria-current="step"' : ""}></a>`;
}).join("");

/* ---------- Startseite ---------- */
function home() {
  const rows = LESSONS.map((l) => {
    if (!l.steps) return `<li class="later"><b>${two(l.id)}</b><div><h2>${l.title}</h2><p>folgt</p></div></li>`;
    const p = of(l.id), all = p.done.length === l.steps.length;
    return `<li><a href="#/${l.id}/${(all ? 0 : p.at) + 1}"><b>${two(l.id)}</b><div><h2>${l.title}</h2>
      <p>${all ? "geschafft, nochmal?" : p.done.length ? `weiter bei schritt ${p.at + 1}` : `${l.minutes} min, los geht’s`}</p>
      <div class="seq">${squares(l)}</div></div></a></li>`;
  }).join("");
  app.innerHTML = `<header><h1>fm-1 companion</h1>${midiButton()}</header>
    <ol class="lessons">${rows}</ol>
    <nav class="tools"><a class="btn" href="#/frei">frei spielen</a><a class="btn" href="test.html">emulator + midi-test</a></nav>
    <p class="foot">Inoffizielle Lern-App, nicht von M-VAVE. Dein Fortschritt bleibt auf diesem Gerät.</p>`;
}

const soundRow = () => `<div class="sounds" role="group" aria-label="Übungssound">${SOUNDS.map((s) =>
  `<button type="button" data-sound="${s.id}" aria-pressed="${s.id === currentSound()}">${s.id}</button>`).join("")}</div>`;
function pickSound(id) {
  setSound(id);
  for (const b of app.querySelectorAll("[data-sound]")) b.setAttribute("aria-pressed", b.dataset.sound === id);
}

function free() {
  app.innerHTML = `<header><a class="back" href="#/">← zurück</a>${midiButton()}</header>
    <main class="step"><h2>frei spielen</h2>${soundRow()}</main>
    <div class="dock with-keys"><p class="say" id="say" role="status">Spiel eine Taste.</p><div id="kbd"></div></div>`;
  mountKeyboard({ octaves: true });
  keyboard.names = true; keyboard.draw();
  keyboard.onnote = (n) => say(noteName(n));
}

/* ---------- Lektion ---------- */
let finish = () => {};
function say(text, kind = "") {
  const el = document.getElementById("say");
  if (el) { el.textContent = text; el.className = `say ${kind}`; }
}

function lessonStep(lesson, at) {
  const s = lesson.steps[at], p = of(lesson.id), last = at === lesson.steps.length - 1;
  p.at = at; save();
  const needsKeys = ["play", "octave", "sounds"].includes(s.type), task = s.type !== "info";
  const wasDone = p.done.includes(at);
  app.innerHTML = `<header><a class="back" href="#/">← lektionen</a>${midiButton()}</header>
    <nav class="seq big" aria-label="Schritte">${squares(lesson, at, "a")}</nav>
    <main class="step"><p class="num"><b>${two(lesson.id)}</b><span>schritt ${at + 1} von ${lesson.steps.length}</span></p>
      <h2>${s.title}</h2>${(s.text || []).map((t) => `<p>${t.replaceAll("FM-1", '<span class="nb">FM-1</span>')}</p>`).join("")}
      ${s.panel || s.type === "find" ? panel(s.panel, s.display) : ""}
      ${s.type === "check" ? `<ul class="checks">${s.tasks.map((t) => `<li><label><input type="checkbox" ${wasDone ? "checked" : ""}><span>${t}</span></label></li>`).join("")}</ul>
        <a class="btn" href="test.html">emulator öffnen</a>` : ""}
    </main>
    <div class="dock ${needsKeys ? "with-keys" : ""}">${task ? '<p class="say" id="say" role="status"></p>' : ""}${s.type === "sounds" ? soundRow() : ""}${needsKeys ? '<div id="kbd"></div>' : ""}
      <div class="row">${at ? `<a class="btn" href="#/${lesson.id}/${at}">zurück</a>` : '<a class="btn" href="#/">zurück</a>'}
      <button type="button" class="btn ${wasDone || !task ? "accent" : ""}" data-act="next">${last ? "fertig" : wasDone || !task ? "weiter" : "abhaken"}</button></div></div>`;

  const markDone = () => {
    if (!p.done.includes(at)) { p.done.push(at); save(); }
    app.querySelector(".seq.big a.now")?.classList.add("done");
  };
  finish = (text) => {                       // Übung geschafft
    markDone(); say(text, "good");
    const b = app.querySelector("[data-act=next]");
    b.classList.add("accent"); if (!last) b.textContent = "weiter";
  };
  next = () => { markDone(); location.hash = last ? "#/" : `#/${lesson.id}/${at + 2}`; };
  if (needsKeys) mountKeyboard({ octaves: s.type === "octave" });
  EXERCISES[s.type]?.(s);
}
let next = () => {};

const EXERCISES = {
  find(s) {
    let i = 0;
    say(s.tasks[0][0]);
    app.querySelector(".panel").classList.add("ask");
    app.querySelector(".panel").onclick = (e) => {
      const id = e.target.closest("[data-ctl]")?.dataset.ctl;
      if (!id || i >= s.tasks.length) return;
      const [text, right] = s.tasks[i], els = right.map((r) => app.querySelector(`[data-ctl="${r}"]`));
      if (!right.includes(id)) { say(`Das ist ${id.toUpperCase()}. ${text}`, "bad"); return; }
      for (const g of app.querySelectorAll(".ctl.on")) g.classList.remove("on");
      for (const g of els) g.classList.add("on");
      if (++i === s.tasks.length) finish("Richtig, das war’s.");
      else say(`Richtig. ${s.tasks[i][0]}`, "good");
    };
  },
  sounds(s) {
    const heard = new Set();
    say(`Wähl einen Sound und spiel eine Taste. 0 von ${s.need} gespielt.`);
    keyboard.onnote = () => {
      heard.add(currentSound());
      if (heard.size >= s.need) finish("Geschafft. Derselbe Ton, ganz andere Klänge.");
      else say(`${heard.size} von ${s.need} Sounds gespielt`);
    };
  },
  play(s) {
    let i = 0;
    const ask = () => {
      if (s.hints) keyboard.mark({ [s.notes[i]]: "hint" });
      return `Spiel ${noteName(s.notes[i])}.`;
    };
    if (s.view !== false) keyboard.show(s.notes);
    say(ask());
    keyboard.onnote = (n, key) => {
      if (i >= s.notes.length) return;
      const want = s.notes[i];
      if (n !== want) { keyboard.flash(key, "bad"); say(`Das war ${noteName(n)}. ${noteName(want)} liegt weiter ${n < want ? "rechts" : "links"}.`, "bad"); return; }
      keyboard.flash(key, "good");
      if (++i === s.notes.length) { keyboard.mark({}); finish("Richtig, alle Töne getroffen."); } else say(`Richtig. ${ask()}`, "good");
    };
  },
  octave(s) {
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
  check() {
    say("Alles abgehakt? Dann ist die Lektion geschafft.");
    const boxes = [...app.querySelectorAll(".checks input")];
    for (const b of boxes) b.onchange = () => { if (boxes.every((x) => x.checked)) finish("Lektion 01 geschafft."); };
  },
};

/* ---------- Rahmen ---------- */
app.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act],[data-sound]");
  if (!t) return;
  if (t.dataset.sound) pickSound(t.dataset.sound);
  else if (t.dataset.act === "midi") connectMidi();
  else if (t.dataset.act === "next") next();
});
function route() {
  keyboard?.destroy(); keyboard = null;
  const [, a, b] = location.hash.split("/"), lesson = LESSONS.find((l) => l.steps && String(l.id) === a);
  if (lesson) lessonStep(lesson, Math.max(0, Math.min(lesson.steps.length - 1, (parseInt(b, 10) || 1) - 1)));
  else if (a === "frei") free();
  else home();
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();
navigator.serviceWorker?.register("sw.js").catch(() => {});
