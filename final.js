// Der fertige Song: baut aus den Teilen des Tutorials ein kleines Arrangement und spielt es einmal durch.
// Pro Abschnitt kommt eine Schicht dazu. Was noch fehlt, wird ausgelassen und verlinkt.
import { noteAt, drumAt, Clock, setShape, resetShape } from "./music.js";
import { mine, melody } from "./mine.js";

export function final(s, { view, tools, say, finish, song, steps }) {
  const at = (test) => steps.findIndex(test), jamAt = at((x) => x.goal === "jam"), shapeAt = at((x) => x.type === "shape"), earAt = at((x) => x.type === "ear");
  const band = steps[jamAt], own = mine(song), sound = steps[shapeAt].sound;
  const bar = band.steps || 16, length = 60 / band.bpm / (band.div || 4), size = bar * band.bars, loop = size * band.chords.length;
  // Die Melodie wurde frei eingespielt: auf das Raster des Songs ziehen, damit sie zum Beat passt
  const tune = melody(steps[earAt].id).map(({ n, t, d }) => ({ n, at: Math.round(t / length), d: Math.max(1, Math.round(d / length)) }));
  const jam = own.jam || [];
  const parts = [
    { id: "beat", name: "beat" }, { id: "chords", name: "akkorde, bass" },
    { id: "jam", name: "dein solo", step: jamAt, missing: !jam.length }, { id: "tune", name: "deine melodie", step: earAt, missing: !tune.length },
    { id: "shape", name: "dein klang", step: shapeAt, missing: !own.shape },
  ];
  const missing = parts.filter((p) => p.missing);
  view.innerHTML = `<div class="layers">${parts.map((p) => (p.missing
    ? `<a href="#/${song}/${p.step + 1}"><span>${p.name}</span><span>fehlt noch, schritt ${p.step + 1}</span></a>`
    : `<p data-part="${p.id}"><span>${p.name}</span><span>bereit</span></p>`)).join("")}</div>`;
  tools.innerHTML = '<button type="button" class="btn dark">▶ song abspielen</button>';
  const button = tools.firstChild;

  /* ---------- Arrangement: events[i] enthält alles, was in Schritt i erklingt ---------- */
  const events = [], sections = [];
  const add = (i, play) => (events[i] ||= []).push(play);
  let end = 0;
  const section = (text, layers, loops = 1) => {
    const from = end;
    sections.push({ from, text, layers });
    for (let i = 0; i < loop * loops; i++) {
      const p = i % loop, chord = band.chords[Math.floor(p / size)];
      for (const d in band.rows) if (band.rows[d].includes(i % bar)) add(from + i, (t) => drumAt(d, t));
      if (!layers.includes("chords")) continue;
      if (p % bar === 0) add(from + i, (t) => noteAt(chord[2], t, bar * length * 0.6, "bass", 0.7, true));
      if (p % size === 0) add(from + i, (t) => { for (const n of chord[1]) noteAt(n, t, length * (size - 1), "orgel", 0.3, true); });
    }
    for (const [name, list] of [["jam", jam], ["tune", tune]]) if (layers.includes(name)) {
      for (const n of list) add(from + n.at, (t) => noteAt(n.n, t, n.d * length * 0.95, sound));
    }
    end += loop * loops;
  };
  section("Zuerst nur der Beat.", ["beat"]);
  section("Akkorde und Bass kommen dazu.", ["beat", "chords"]);
  if (jam.length) section("Dein Solo.", ["beat", "chords", "jam"]);
  if (tune.length) section("Deine Melodie.", ["beat", "chords", "tune"], Math.ceil(Math.max(...tune.map((n) => n.at + n.d)) / loop));
  const last = band.chords[s.end || 0];
  sections.push({ from: end, text: "Schlussakkord.", layers: ["chords"] });
  add(end, (t) => { drumAt("kick", t); noteAt(last[2], t, bar * length, "bass", 0.7, true); for (const n of last[1]) noteAt(n, t, bar * length, "orgel", 0.3, true); });
  const total = end + bar;

  const paint = (layers) => { for (const p of view.querySelectorAll("[data-part]")) p.classList.toggle("now", layers.includes(p.dataset.part) || (p.dataset.part === "shape" && layers.some((l) => l === "jam" || l === "tune"))); };
  const clock = new Clock(() => length, (i, t) => { for (const play of events[i] || []) play(t); }, (i) => {
    const now = sections.find((x) => x.from === i);
    if (now) { say(now.text); paint(now.layers); }
    if (i < total) return;
    stop();
    finish(missing.length ? "Das ist dein Song bis jetzt. Es fehlen noch Teile." : "Das ist dein fertiger Song. Glückwunsch!");
  });
  const stop = () => { clock.stop(); resetShape(); paint([]); button.textContent = "▶ song abspielen"; };
  const seconds = Math.round(total * length);
  say(missing.length ? `Reinhören geht schon, ${seconds} Sekunden. Fehlende Teile kannst du antippen.` : `Alles da. Dein Song dauert ${seconds} Sekunden.`);
  button.onclick = () => {
    if (clock.running) { stop(); return say("Angehalten."); }
    // Bei sehr langsamem attack wären kurze Töne kaum zu hören, deshalb hier begrenzt
    if (own.shape) setShape({ ...own.shape, attack: Math.min(own.shape.attack ?? 0, 2) });
    clock.start(); button.textContent = "■ stopp";
  };
  return () => clock.stop();
}
