// Leichte Song-Übungen: ein Finger, leuchtende Tasten, die App spielt den Rest.
// Aus jeder richtigen Taste macht die App einen vollen Griff, falsche Tasten bleiben stumm.
import { noteName, noteAt, drumAt, audio, Clock } from "./music.js";
import { mine, keep } from "./mine.js";

const BAR = 16;                                                   // Sechzehntel pro Takt
const label = (n) => noteName(n).replace(/\d/, "");
// keys: { 67: { root: 43, notes: [55, 62, 67] } }; gezählt wird jede Taste mit diesem Tonnamen, egal in welcher Oktave
const find = (keys, n) => Object.keys(keys).map(Number).find((k) => k % 12 === n % 12);
const stab = (keys, k, t = audio().currentTime, length = 0.22) => { for (const n of keys[k].notes) noteAt(n, t, length, "lead", 0.7); };

// Begleitung: gerader Tanzbeat und ein Bass, der zwischen zwei Oktaven pendelt
function band(i, t, root, length) {
  const at = i % BAR;
  if (at % 4 === 0) drumAt("kick", t);
  if (at % 8 === 4) drumAt("clap", t);
  drumAt(at % 4 === 2 ? "open" : "hat", t, at % 4 === 2 ? 1 : 0.4);
  if (root && at % 2 === 0) noteAt(root + (at % 4 ? 12 : 0), t, length * 1.5, "bass", 0.8);
}
// parts: [[Taste, Takte], …] → Taste für jeden Takt
const plan = (parts) => parts.flatMap(([k, bars]) => Array(bars).fill(k));

export const EASY = {
  pulse(s, { keyboard, view, tools, say, finish, song }) {
    const bars = plan(s.parts), steps = bars.length * BAR, length = 15 / s.bpm;
    view.innerHTML = `<div class="beats">${"<i></i>".repeat(4)}</div>`;
    tools.innerHTML = '<button type="button" class="btn dark">▶ los</button>';
    const dots = [...view.querySelectorAll("i")], button = tools.firstChild;
    let at = -1, shownAt = 0, hits = new Set(), played = new Map();
    keyboard.silent = true; keyboard.names = true; keyboard.show(s.parts.map(([k]) => k));
    const light = (k) => keyboard.mark({ [k]: "hint" });
    light(bars[0]);
    const clock = new Clock(() => length, (i, t) => {
      if (i < BAR) { if (i % 4 === 0) drumAt("click", t); return; }
      if (i < BAR + steps) band(i, t, s.keys[bars[Math.floor(i / BAR) - 1]].root, length);
    }, (i) => {
      at = i; shownAt = performance.now();
      dots.forEach((d, k) => d.classList.toggle("cur", k === Math.floor(i / 4) % 4));
      if (i < BAR) { if (i % 4 === 0) say(`Gleich geht’s los: ${i / 4 + 1}`); return; }
      if (i % BAR) return;
      const bar = i / BAR - 1;
      if (bar === bars.length) return end();
      light(bars[bar]);
      say(bars[bar + 1] && bars[bar + 1] !== bars[bar] ? `${label(bars[bar])}. Gleich kommt ${label(bars[bar + 1])}.` : `Drück ${label(bars[bar])} auf jeden Schlag.`);
    });
    const stop = () => { clock.stop(); at = -1; button.textContent = "▶ nochmal"; dots.forEach((d) => d.classList.remove("cur")); light(bars[0]); };
    const end = () => {
      stop();
      if (hits.size < bars.length / 2) return say("Fast. Drück die blaue Taste einfach öfter, dann klappt es.", "bad");
      if (s.record) keep(song, { play: [...played.values()] });
      finish(s.record ? "Super. Diese Runde kommt in deinen fertigen Song." : "Super, das war’s schon.");
    };
    say("Drück los. Die App zählt vier Schläge vor.");
    button.onclick = () => {
      if (clock.running) { stop(); return say("Angehalten."); }
      hits = new Set(); played = new Map(); clock.start(); button.textContent = "■ stopp";
    };
    keyboard.onnote = (n, key) => {
      const k = find(s.keys, n);
      if (k === undefined) { keyboard.flash(key, "bad"); return; }
      stab(s.keys, k);
      if (at < 0) return keyboard.flash(key, "good");
      const place = at + (performance.now() - shownAt) / 1000 / length - BAR, bar = Math.max(0, Math.floor((place + 1) / BAR));
      if (place < -2) return;                                     // noch im Vorzähler
      const right = bars[bar] === k;
      keyboard.flash(key, right ? "good" : "bad");
      if (!right) return;
      hits.add(bar);
      const step = Math.max(0, Math.round(place / 2) * 2);         // auf Achtel ziehen, damit es sauber klingt
      if (step < steps) played.set(step, { k, at: step });
    };
    return () => clock.stop();
  },

  // Offizielles Video. Es lädt erst nach dem Antippen, vorher geht nichts an YouTube.
  video(s, { keyboard, view, say, finish }) {
    const watch = `https://www.youtube.com/watch?v=${s.video}`;
    view.innerHTML = `<div class="video"><button type="button">▶ video laden<small>von youtube, braucht internet</small></button></div>
      <a class="out" href="${watch}" target="_blank" rel="noopener">geht nicht? in youtube öffnen</a>`;
    const box = view.querySelector(".video");
    say("Tippe auf das Video.");
    box.firstChild.onclick = () => {
      if (!navigator.onLine) return say("Dafür brauchst du Internet. Die anderen Schritte gehen auch ohne.", "bad");
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${s.video}?autoplay=1&playsinline=1&rel=0" title="${s.name}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
      if (keyboard) say("Wenn die Musik läuft, spiel mit."); else finish("Wippe mit. Danach geht es weiter.");
    };
    if (!keyboard) return;
    let hits = 0;
    keyboard.silent = true; keyboard.names = true;
    const all = Object.keys(s.keys).map(Number);
    keyboard.show(all); keyboard.mark(Object.fromEntries(all.map((k) => [k, "hint"])));
    keyboard.onnote = (n, key) => {
      const k = find(s.keys, n);
      if (k === undefined) { keyboard.flash(key, "bad"); return; }
      stab(s.keys, k); keyboard.flash(key, "good");
      if (++hits === 16) finish("Du spielst mit. Mach weiter, so lange du magst.");
    };
  },

  // Fertiger Song: Beat, dann Beat mit Bass und der aufgenommenen Runde, zweimal
  take(s, { view, tools, say, finish, song, steps }) {
    const from = steps.findIndex((x) => x.record), r = steps[from], own = mine(song).play || [];
    const bars = plan(r.parts), loop = bars.length * BAR, intro = 4 * BAR, length = 15 / r.bpm, end = intro + 2 * loop;
    view.innerHTML = own.length ? '<div class="roll" aria-hidden="true"></div>'
      : `<div class="layers"><a href="#/${song}/${from + 1}"><span>dein spiel</span><span>fehlt noch, schritt ${from + 1}</span></a></div>`;
    if (own.length) view.firstChild.innerHTML = own.map((x) => `<i data-at="${x.at}" style="left:${100 * x.at / loop}%;width:${150 / loop}%;bottom:${x.k === bars[0] ? 20 : 65}%"></i>`).join("");
    tools.innerHTML = '<button type="button" class="btn dark">▶ song abspielen</button>';
    const button = tools.firstChild, marks = [...view.querySelectorAll("[data-at]")];
    const clock = new Clock(() => length, (i, t) => {
      if (i < end) band(i, t, i < intro ? 0 : r.keys[bars[Math.floor((i - intro) % loop / BAR)]].root, length);
      if (i >= intro && i < end) for (const x of own) if (x.at === (i - intro) % loop) stab(r.keys, x.k, t);
      if (i === end) { drumAt("kick", t); noteAt(r.keys[bars[0]].root, t, 1.6, "bass", 0.8); stab(r.keys, bars[0], t, 1.6); }
    }, (i) => {
      for (const m of marks) m.classList.toggle("cur", i >= intro && i < end && +m.dataset.at === (i - intro) % loop);
      if (i === 0) say("Zuerst der Beat.");
      if (i === intro) say(own.length ? "Das bist du." : "Hier fehlt noch dein Spiel.");
      if (i === intro + loop) say("Und noch eine Runde.");
      if (i < end + BAR) return;
      stop(); finish(own.length ? "Das war dein Song. Glückwunsch!" : "Spiel zuerst deine Runde ein, dann klingt er voller.");
    });
    const stop = () => { clock.stop(); button.textContent = "▶ song abspielen"; marks.forEach((m) => m.classList.remove("cur")); };
    say(own.length ? `Deine Runde ist drin. Der Song dauert ${Math.round((end + BAR) * length)} Sekunden.` : "Dein Spiel fehlt noch. Tippe darauf, um es aufzunehmen.");
    button.onclick = () => { if (clock.running) { stop(); return say("Angehalten."); } clock.start(); button.textContent = "■ stopp"; };
    return () => clock.stop();
  },
};
