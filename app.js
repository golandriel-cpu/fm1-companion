import { noteName, SOUNDS, currentSound, setSound, resetShape, midi, connectMidi } from "./music.js";
import { Keyboard } from "./keyboard.js";
import { panel } from "./panel.js";
import { EXERCISES, WITH_KEYS } from "./exercises.js";
import lesson01 from "./lesson01.js";
import lesson02 from "./lesson02.js";
import lesson03 from "./lesson03.js";
import lesson04 from "./lesson04.js";
import lesson05 from "./lesson05.js";
import lesson06 from "./lesson06.js";
import lesson07 from "./lesson07.js";
import SONGS from "./songs.js";
import { songName } from "./build.js";

const LESSONS = [lesson01, lesson02, lesson03, lesson04, lesson05, lesson06, lesson07];
const app = document.getElementById("app");
const two = (n) => String(n).padStart(2, "0");
const isSong = (l) => SONGS.includes(l), start = (l) => (isSong(l) ? "#/songs" : "#/");

/* ---------- Fortschritt: { "1": { done: [0, 1, …], at: 3 } } ---------- */
const KEY = "fm1-companion";
let progress = {};
try { progress = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* dann eben ohne */ }
const of = ({ id, key = id }) => (progress[key] ||= { done: [], at: 0 });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* privater Modus */ } };

let keyboard = null;
const mountKeyboard = (options) => (keyboard = new Keyboard(document.getElementById("kbd"), options));
midi.onnote = (note, on) => keyboard?.fromMidi(note, on);

const MIDI_TEXT = { none: "midi geht hier nicht", off: "midi verbinden", empty: "kein gerät gefunden", blocked: "midi blockiert", on: "midi verbunden" };
const midiButton = () => `<button type="button" class="midi" data-act="midi" data-state="${midi.state}" ${midi.state === "none" ? "disabled" : ""}>${MIDI_TEXT[midi.state]}</button>`;
midi.onchange = () => { const b = document.querySelector(".midi"); if (b) b.outerHTML = midiButton(); };

const squares = (lesson, current = -1, tag = "i") => lesson.steps.map((s, i) => {
  const done = of(lesson).done.includes(i), cls = `${done ? "done" : ""}${i === current ? " now" : ""}`;
  return tag === "i" ? `<i class="${cls}"></i>`
    : `<a class="${cls}" href="#/${lesson.id}/${i + 1}" aria-label="Schritt ${i + 1}: ${s.title}${done ? ", erledigt" : ""}" ${i === current ? 'aria-current="step"' : ""}></a>`;
}).join("");

/* ---------- Startseite ---------- */
const plain = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const rows = (list) => list.map((l) => {
  const p = of(l), all = p.done.length === l.steps.length;
  return `<li><a href="#/${l.id}/${(all ? 0 : p.at) + 1}"><b>${two(l.id)}</b><div><h2>${l.title}</h2>
      <p>${songName(l.id) ? `dein song: ${plain(songName(l.id))}` : all ? "geschafft, nochmal?" : p.done.length ? `weiter bei schritt ${p.at + 1}` : isSong(l) ? `${l.artist}, ${l.note || `${l.bpm} bpm`}` : `${l.minutes} min, los geht’s`}</p>
      <div class="seq">${squares(l)}</div></div></a></li>`;
}).join("");
function home() {
  app.innerHTML = `<header><h1>fm-1 companion</h1>${midiButton()}</header>
    <ol class="lessons">${rows(LESSONS)}</ol>
    <nav class="tools"><a class="btn accent" href="#/songs">songs</a><a class="btn" href="#/frei">frei spielen</a><a class="btn" href="test.html">emulator, midi</a></nav>
    <p class="foot">Inoffizielle Lern-App, nicht von M-VAVE. Dein Fortschritt bleibt auf diesem Gerät.</p>`;
}

function songs() {
  app.innerHTML = `<header><a class="back" href="#/">← zurück</a>${midiButton()}</header>
    <ol class="lessons songs">${rows(SONGS)}</ol>
    <p class="foot">Zum Üben vereinfacht, ohne Originalmelodien. Akkorde und Tempo nach hooktheory.com und Wikipedia. Keine Verbindung zu den Künstlern.</p>`;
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
    <div class="dock with-keys is-free"><p class="say" id="say" role="status">Spiel eine Taste.</p><div id="kbd"></div></div>`;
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
  const s = lesson.steps[at], p = of(lesson), last = at === lesson.steps.length - 1;
  p.at = at; save();
  const needsKeys = WITH_KEYS.includes(s.type) || !!s.keys, sounds = s.type === "sounds" || s.sounds, task = s.type !== "info";
  const wasDone = p.done.includes(at);
  app.innerHTML = `<header><a class="back" href="${start(lesson)}">← ${isSong(lesson) ? "songs" : "lektionen"}</a>${midiButton()}</header>
    <nav class="seq big" aria-label="Schritte">${squares(lesson, at, "a")}</nav>
    <main class="step"><p class="num"><b>${two(lesson.id)}</b><span>schritt ${at + 1} von ${lesson.steps.length}</span></p>
      <h2>${s.title}</h2>${(s.text || []).map((t) => `<p>${t.replaceAll("FM-1", '<span class="nb">FM-1</span>')}</p>`).join("")}
      ${s.panel || s.type === "find" ? panel(s.panel, s.display) : ""}
      ${s.type === "check" ? `<ul class="checks">${s.tasks.map((t) => `<li><label><input type="checkbox" ${wasDone ? "checked" : ""}><span>${t}</span></label></li>`).join("")}</ul>` : ""}
      <div id="view"></div></main>
    <div class="dock ${needsKeys ? "with-keys" : ""} is-${s.type}">${task ? '<p class="say" id="say" role="status"></p>' : ""}${sounds ? soundRow() : ""}<div id="tools"></div>${needsKeys ? '<div id="kbd"></div>' : ""}
      <div class="row">${at ? `<a class="btn" href="#/${lesson.id}/${at}">zurück</a>` : `<a class="btn" href="${start(lesson)}">zurück</a>`}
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
  next = () => { markDone(); location.hash = last ? start(lesson) : `#/${lesson.id}/${at + 2}`; };
  if (needsKeys) mountKeyboard({ octaves: s.type === "octave", narrow: s.type === "build" });
  cleanup = EXERCISES[s.type]?.(s, { app, keyboard: needsKeys ? keyboard : null, say, finish, pickSound, lesson: isSong(lesson) ? "Alles" : `Lektion ${two(lesson.id)}`, song: isSong(lesson) ? lesson.id : null, steps: lesson.steps,
    view: document.getElementById("view"), tools: document.getElementById("tools") }) || null;
}
let next = () => {}, cleanup = null;

/* ---------- Rahmen ---------- */
// Der Inhalt soll ohne Scrollen passen: in Stufen enger setzen, bis nichts übersteht
function fit() {
  const main = app.querySelector(".step");
  if (!main) return;
  for (let level = 0; level <= 3; level++) {
    app.dataset.fit = level;
    if (main.scrollHeight <= main.clientHeight) break;
  }
}
addEventListener("resize", fit);
document.fonts?.ready.then(fit);
app.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act],[data-sound]");
  if (!t) return;
  if (t.dataset.sound) pickSound(t.dataset.sound);
  else if (t.dataset.act === "midi") connectMidi();
  else if (t.dataset.act === "next") next();
});
function route() {
  cleanup?.(); cleanup = null;
  keyboard?.destroy(); keyboard = null;
  resetShape();
  const [, a, b] = location.hash.split("/"), lesson = [...LESSONS, ...SONGS].find((l) => String(l.id) === a);
  if (lesson) lessonStep(lesson, Math.max(0, Math.min(lesson.steps.length - 1, (parseInt(b, 10) || 1) - 1)));
  else if (a === "songs") songs();
  else if (a === "frei") free();
  else home();
  fit();
}
addEventListener("hashchange", route);
route();
navigator.serviceWorker?.register("sw.js").catch(() => {});
