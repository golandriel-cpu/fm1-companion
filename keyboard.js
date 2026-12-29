// Die Tastatur in der Form des FM-1: 27 Tasten von F3 bis G5, 16 längliche unten, 11 oben.
// Schmale Bildschirme zeigen neun untere Tasten groß; der Überblick darüber verschiebt den Ausschnitt.
import { isUpper, noteName, noteOn, noteOff, allOff } from "./music.js";
export const LOW = 53, HIGH = 79;
const ALL = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i);
const LOWER = ALL.filter((n) => !isUpper(n));
const WINDOW = 9;
const LED = ["", "slow", "fast", "solid"];   // Handbuch: aus bei 0, blinkt langsam bei 1, schnell bei 2, leuchtet bei 3

export class Keyboard {
  constructor(root, { octaves = false, narrow = false } = {}) {
    this.root = root; this.first = 3; this.octave = 0; this.marks = new Map(); this.names = false;
    this.onnote = null; this.onoctave = null; this.onheld = null; this.silent = false; this.midiDown = new Set(); this.held = new Map(); this.octDown = new Set();
    root.className = "kbd";
    root.innerHTML = `${octaves ? `<div class="oct"><button type="button" data-oct="-1">oct−</button>
      <output>0</output><button type="button" data-oct="1">oct+</button></div>` : ""}
      <div class="map" aria-label="Ausschnitt wählen"></div><div class="keys"></div>`;
    this.keys = root.querySelector(".keys"); this.map = root.querySelector(".map");
    this.map.innerHTML = this.layout(0, LOWER.length, "i");
    this.map.insertAdjacentHTML("beforeend", '<b class="view"></b>');
    const wide = matchMedia("(min-width: 700px)");
    this.count = () => (wide.matches && !narrow ? LOWER.length : WINDOW);
    wide.addEventListener("change", () => this.root.isConnected && this.draw());
    this.map.onpointerdown = (e) => { this.map.setPointerCapture(e.pointerId); this.pan(e); };
    this.map.onpointermove = (e) => { if (e.buttons) this.pan(e); };
    this.keys.onpointerdown = (e) => this.move(e);
    this.keys.onpointermove = (e) => { if (this.held.has(e.pointerId)) this.move(e); };
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) this.keys.addEventListener(t, (e) => this.up(e.pointerId));
    this.keys.oncontextmenu = (e) => e.preventDefault();
    if (octaves) for (const b of root.querySelectorAll("[data-oct]")) this.octButton(b);
    this.draw();
  }
  // Tasten als Prozentwerte: untere nebeneinander, obere auf der Fuge dazwischen
  layout(first, count, tag) {
    const w = 100 / count, last = first + count;
    return ALL.map((n) => {
      const up = isUpper(n), i = LOWER.indexOf(up ? n - 1 : n), at = up ? i + 0.5 : i;
      if (at < first || at > last - 1) return "";
      return `<${tag} class="${up ? "up" : "lo"}" data-note="${n}" style="left:${(at - first) * w}%;width:${w}%"></${tag}>`;
    }).join("");
  }
  draw() {
    this.release();
    const count = this.count();
    this.first = Math.max(0, Math.min(LOWER.length - count, this.first));
    this.keys.innerHTML = this.layout(count === LOWER.length ? 0 : this.first, count, "div");
    this.map.hidden = count === LOWER.length;
    const view = this.map.querySelector(".view");
    view.style.left = `${100 * this.first / LOWER.length}%`; view.style.width = `${100 * count / LOWER.length}%`;
    for (const el of this.keys.children) el.innerHTML = `<span>${this.names ? noteName(+el.dataset.note).replace(/\d/, "") : ""}</span>`;
    this.paint();
  }
  pan(e) {
    const r = this.map.getBoundingClientRect(), count = this.count();
    const first = Math.round((e.clientX - r.left) / r.width * LOWER.length - count / 2);
    if (Math.max(0, Math.min(LOWER.length - count, first)) !== this.first) { this.first = first; this.draw(); }
  }
  // Ausschnitt so legen, dass alle gesuchten Tasten zu sehen sind (wenn sie hineinpassen)
  show(notes) {
    const i = notes.map((n) => LOWER.indexOf(isUpper(n) ? n - 1 : n)).filter((x) => x >= 0);
    if (i.length) this.first = Math.floor((Math.min(...i) + Math.max(...i) + 1 - this.count()) / 2);
    this.draw();
  }
  mark(marks) { this.marks = new Map(Object.entries(marks).map(([n, c]) => [+n, c])); this.paint(); }
  paint() {
    const down = new Set([...this.held.values()].map((h) => h.note));
    for (const el of this.root.querySelectorAll("[data-note]")) {
      const n = +el.dataset.note;
      el.classList.toggle("down", down.has(n) || this.midiDown.has(n));
      for (const c of ["hint", "good", "bad"]) el.classList.toggle(c, this.marks.get(n) === c);
    }
  }
  flash(note, kind) {
    for (const el of this.root.querySelectorAll(`[data-note="${note}"]`)) {
      el.classList.remove("flash-good", "flash-bad"); void el.offsetWidth; el.classList.add(`flash-${kind}`);
    }
  }
  move(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest(".keys [data-note]");
    const note = el && this.keys.contains(el) ? +el.dataset.note : null, was = this.held.get(e.pointerId);
    if (e.type === "pointerdown") { e.preventDefault(); this.keys.setPointerCapture(e.pointerId); }
    if (note === null || was?.note === note) return;
    this.up(e.pointerId);
    const sounding = note + 12 * this.octave;
    this.held.set(e.pointerId, { note, sounding });
    if (!this.silent) noteOn(`p${e.pointerId}`, sounding);
    this.paint();
    this.onheld?.();
    this.onnote?.(sounding, note);
  }
  up(id) { if (this.held.delete(id)) { noteOff(`p${id}`); this.paint(); this.onheld?.(); } }
  // Ton vom Gerät: hier nur anzeigen, klingen tut das Gerät selbst
  fromMidi(note, on) {
    if (on) this.midiDown.add(note); else this.midiDown.delete(note);
    this.paint();
    this.onheld?.();
    if (on) this.onnote?.(note, note);
  }
  octButton(b) {
    const step = +b.dataset.oct;
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      this.octDown.add(step);
      if (this.octDown.size === 2) this.setOctave(0, true);
      else this.setOctave(this.octave + step, false);
    };
    b.onpointerup = b.onpointercancel = () => this.octDown.delete(step);
    b.onkeydown = (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); this.setOctave(this.octave + step, false); } };
    b.oncontextmenu = (e) => e.preventDefault();
  }
  setOctave(value, both) {
    this.octave = Math.max(-3, Math.min(3, value));
    const out = this.root.querySelector(".oct output");
    if (out) out.textContent = (this.octave > 0 ? "+" : "") + String(this.octave).replace("-", "−");
    for (const b of this.root.querySelectorAll("[data-oct]")) b.dataset.led = Math.sign(this.octave) === +b.dataset.oct ? LED[Math.abs(this.octave)] : "";
    this.onoctave?.(this.octave, both);
  }
  // gerade gehaltene Töne in der Reihenfolge, in der sie gedrückt wurden
  notes() { return [...[...this.held.values()].map((h) => h.sounding), ...this.midiDown]; }
  release() { for (const id of [...this.held.keys()]) this.up(id); }
  destroy() { this.onheld = null; this.release(); allOff(); this.root.innerHTML = ""; }
}
