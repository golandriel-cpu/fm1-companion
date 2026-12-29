// Der eigene Song aus Lektion 07: vier Takte im Kreis. Beat und Bass haben 16 Schritte pro Takt,
// dazu ein Akkord pro Takt und eine Melodie mit einem Feld pro Schlag. Bleibt auf dem Gerät gespeichert.
import { noteName, SOUNDS, noteAt, drumAt, audio, Clock, setSound, currentSound } from "./music.js";

const KEY = "fm1-companion-song", empty = () => Array(16).fill(false);
const CHORDS = { C: [48, [60, 64, 67]], Dm: [50, [57, 62, 65]], Em: [52, [59, 64, 67]], F: [53, [57, 60, 65]], G: [43, [59, 62, 67]], Am: [45, [57, 60, 64]] };
const FRESH = () => ({ kick: empty(), snare: empty(), hat: empty(), bass: empty(), chords: ["C", "G", "Am", "F"], melody: Array(16).fill(null), sound: "tasten", tempo: 100 });
function load() {
  try { return { ...FRESH(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return FRESH(); }
}

// Eine Reihe mit 16 Feldern: true/false zum Setzen, Notennummern als Text
export const cells = (name, list) => `<div class="lane"><span>${name}</span><div class="cells${list.length === 12 ? " six" : ""}">${list.map((v, i) =>
  `<button type="button" data-row="${name}" data-step="${i}" aria-pressed="${v !== null && v !== false}" aria-label="${name} Schritt ${i + 1}">${typeof v === "number" ? noteName(v) : ""}</button>`).join("")}</div></div>`;
export function light(root, step) {
  for (const b of root.querySelectorAll("[data-step]")) b.classList.toggle("cur", +b.dataset.step === step);
}

export function studio(s, { keyboard, view, tools, say, finish }, { slider, onSliders }) {
  const song = load(), before = currentSound(), has = (p) => s.parts.includes(p);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(song)); } catch { /* privater Modus */ } };
  const muted = new Set();
  let recording = false, at = 0, jammed = 0, mutes = 0, mixed = new Set();
  const count = (n) => song[n].filter((v) => v !== null && v !== false).length;
  setSound(song.sound);

  const draw = () => {
    view.innerHTML = (has("beat") ? ["kick", "snare", "hat"].map((n) => cells(n, song[n])).join("") : "") +
      (has("bass") ? cells("bass", song.bass) : "") +
      (has("chords") ? `<div class="bars">${song.chords.map((c, i) => `<label data-bar="${i}"><span>takt ${i + 1}</span><select data-chord="${i}">${Object.keys(CHORDS).map((k) =>
        `<option ${k === c ? "selected" : ""}>${k}</option>`).join("")}</select></label>`).join("")}</div>` : "") +
      (has("melody") ? cells("melodie", song.melody) : "") +
      (has("mute") ? `<div class="mutes">${["beat", "bass", "akkorde", "melodie"].map((m) => `<button type="button" class="toggle" data-mute="${m}" aria-pressed="${!muted.has(m)}">${m}</button>`).join("")}</div>` : "") +
      (has("mix") ? `<div class="sounds">${SOUNDS.map((x) => `<button type="button" data-tone="${x.id}" aria-pressed="${x.id === song.sound}">${x.id}</button>`).join("")}</div>${slider("tempo", song.tempo)}` : "");
  };
  draw();
  tools.innerHTML = `<div class="transport">${has("melody") ? '<button type="button" class="btn" data-do="rec">● rec</button><button type="button" class="btn" data-do="rest">pause</button>' : ""}
    <button type="button" class="btn dark" data-do="play">▶ play</button></div>`;
  const play = tools.querySelector("[data-do=play]"), rec = tools.querySelector("[data-do=rec]");

  const clock = new Clock(() => 15 / song.tempo, (i, t) => {
    const q = i % 16, bar = Math.floor(i / 16) % 4, [root, notes] = CHORDS[song.chords[bar]] || CHORDS.C, beat = 60 / song.tempo;
    if (!muted.has("beat")) for (const d of ["kick", "snare", "hat"]) if (song[d][q]) drumAt(d, t);
    if (!muted.has("bass") && song.bass[q]) noteAt(root, t, beat * 0.4, "bass");
    // Akkorde erst, wenn sie dran waren: vorher wäre der Beat nicht allein zu hören
    if (!muted.has("akkorde") && song.chordsOn && q === 0) for (const n of notes) noteAt(n, t, beat * 3.7, "orgel", 0.35);
    const m = song.melody[bar * 4 + q / 4];
    if (!muted.has("melodie") && m) noteAt(m, t, beat * 0.9, song.sound);
  }, (i) => {
    for (const b of view.querySelectorAll("[data-step]")) b.classList.toggle("cur", +b.dataset.step === (b.dataset.row === "melodie" ? Math.floor(i / 4) % 16 : i % 16));
    for (const b of view.querySelectorAll("[data-bar]")) b.classList.toggle("cur", +b.dataset.bar === Math.floor(i / 16) % 4);
    if (i > 0 && i % 16 === 0) judge(i / 16);
  });

  const NEED = {
    beat: () => (count("kick") < 2 ? "Setz mindestens zwei kicks." : count("snare") < 1 ? "Setz noch eine snare." : ""),
    hat: () => (count("hat") < 4 ? "Setz mindestens vier hats." : ""),
    bass: () => (count("bass") < 3 ? "Setz mindestens drei Basstöne." : ""),
    melody: () => (count("melody") < 6 ? "Nimm mindestens sechs Töne auf." : ""),
    jam: () => (jammed < 12 ? `Spiel dazu. ${jammed} von 12 Tönen.` : ""),
    mix: () => (!mixed.has("sound") ? "Wähl einen Sound." : !mixed.has("tempo") ? "Verändere das Tempo." : ""),
    mute: () => (mutes < 3 ? "Schalte Schichten aus und wieder ein." : ""),
  };
  const need = () => NEED[s.goal]?.() || "";
  const bars = ["listen", "chords", "melody"].includes(s.goal) ? 4 : 1;
  let passed = false;
  function judge(played) {
    if (need() || played < bars) { if (!passed && !need() && bars > 1) say(`Takt ${played + 1} von ${bars}`); return; }
    if (!passed) { passed = true; finish(s.goal === "listen" ? "Einmal ganz gehört. Es läuft weiter, bis du stoppst." : "Klingt gut. Verändere, was du willst, oder geh weiter."); }
  }
  const tell = () => { if (!passed) say(need() || (clock.running ? "Hör zu." : "Drück play.")); };

  const stop = () => { clock.stop(); light(view, -1); play.textContent = "▶ play"; };
  const setRec = (on) => { recording = on; rec?.classList.toggle("accent", on); };
  const put = (n) => {
    song.melody[at++] = n; save(); draw();
    if (at === 16) { setRec(false); say("Alle 16 Felder voll. Drück play.", "good"); } else say(`Feld ${at}: ${n ? noteName(n) : "Pause"}. Noch ${16 - at}.`);
  };
  if (s.goal === "chords" && !song.chordsOn) { song.chordsOn = true; save(); }
  tell();

  tools.onclick = (e) => {
    const act = e.target.dataset.do;
    if (act === "play") { setRec(false); if (clock.running) stop(); else { clock.start(); play.textContent = "■ stopp"; } tell(); }
    if (act === "rec") {
      if (recording) { setRec(false); return tell(); }
      stop(); setRec(true); at = 0; song.melody = Array(16).fill(null); save(); draw(); say("Spiel deine Melodie. Sie fängt bei Feld 1 an.");
    }
    if (act === "rest") { if (recording) put(null); else say("Drück zuerst rec."); }
  };
  view.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { row, step, mute, tone } = b.dataset;
    if (row === "melodie") { if (!recording) { song.melody[+step] = null; save(); draw(); } return; }
    if (row) {
      const on = (song[row][+step] = !song[row][+step]);
      b.setAttribute("aria-pressed", on); save();
      if (on && !clock.running) { const t = audio().currentTime; if (row === "bass") noteAt(CHORDS[song.chords[0]][0], t, 0.25, "bass"); else drumAt(row, t); }
    }
    if (mute) { if (muted.has(mute)) muted.delete(mute); else muted.add(mute); b.setAttribute("aria-pressed", !muted.has(mute)); if (clock.running) mutes++; }
    if (tone) { song.sound = tone; setSound(tone); mixed.add("sound"); save(); for (const x of view.querySelectorAll("[data-tone]")) x.setAttribute("aria-pressed", x === b); }
    tell();
  };
  view.onchange = (e) => {
    if (!e.target.dataset.chord) return;
    song.chords[+e.target.dataset.chord] = e.target.value; save();
    if (!clock.running) for (const n of CHORDS[e.target.value][1]) noteAt(n, audio().currentTime, 0.9, "orgel", 0.35);
  };
  onSliders(view, (_id, v) => { song.tempo = v; mixed.add("tempo"); save(); tell(); });
  if (keyboard) {
    keyboard.show([60, 72]);
    keyboard.mark(Object.fromEntries([55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79].map((n) => [n, "hint"])));
    keyboard.onnote = (n) => {
      if (recording) put(n);
      else if (s.goal === "jam" && clock.running) { jammed++; tell(); if (!need()) judge(1); }
    };
  }
  return () => { clock.stop(); setSound(before); };
}
