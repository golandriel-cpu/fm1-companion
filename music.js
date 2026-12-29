// Töne: Namen, Übungssounds (Web Audio) und MIDI-Eingang
const NAMES = ["C", "Cis", "D", "Dis", "E", "F", "Fis", "G", "Gis", "A", "Ais", "H"];
export const noteName = (n) => NAMES[n % 12] + (Math.floor(n / 12) - 1);   // 60 = C4
export const isUpper = (n) => [1, 3, 6, 8, 10].includes(n % 12);

/* ---------- Übungssounds: einfache eigene Klänge, nicht die des FM-1 ---------- */
export const SOUNDS = [
  { id: "tasten", wave: "triangle", ratio: 1, depth: 1.2, decay: 1.6, sustain: 0, level: 0.5 },
  { id: "orgel", wave: "sine", ratio: 2, depth: 0.8, decay: 0.1, sustain: 0.8, level: 0.4 },
  { id: "glocke", wave: "sine", ratio: 3.5, depth: 3, decay: 2.6, sustain: 0, level: 0.4 },
  { id: "bass", wave: "sawtooth", ratio: 1, depth: 0.5, decay: 0.5, sustain: 0.4, level: 0.35, cutoff: 900 },
];
// Nur für die Song-Tutorials, steht nicht in der Auswahl
const EXTRA = [{ id: "lead", wave: "sawtooth", ratio: 2, depth: 0.15, decay: 0.6, sustain: 0.7, level: 0.24 }];
const byId = (id) => [...SOUNDS, ...EXTRA].find((s) => s.id === id);
let sound = SOUNDS[0], ctx = null, fx = null, noise = null;
const voices = new Map(), scheduled = new Set();
export const currentSound = () => sound.id;
export const setSound = (id) => { sound = byId(id) || sound; };

// Klang formen (Lektion 06). Hüllkurve wie am FM-1 in Stufen 0 bis 8; null = so wie der Sound es vorgibt
const NEUTRAL = { attack: null, decay: null, sustain: null, release: null, cutoff: 20000, drive: 0, delay: 0, rate: 40, reverb: 0 };
export const shape = { ...NEUTRAL };
export function setShape(values) { Object.assign(shape, values); if (ctx) applyFx(); }
export const resetShape = () => setShape(NEUTRAL);
const seconds = (step) => 0.005 + 2.2 * (step / 8) ** 2;

function applyFx() {
  const t = ctx.currentTime, set = (p, v) => p.setTargetAtTime(v, t, 0.02), k = shape.drive / 100;
  set(fx.filter.frequency, shape.cutoff);
  fx.drive.curve = k ? Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * (1 + 14 * k)) / (1 + k)) : null;
  set(fx.echo.gain, shape.delay / 100 * 0.8); set(fx.feed.gain, shape.delay / 100 * 0.55);
  set(fx.time.delayTime, 0.1 + 0.006 * shape.rate); set(fx.wet.gain, shape.reverb / 100 * 1.6);
}
export function audio() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    const out = new DynamicsCompressorNode(ctx, { threshold: -10, ratio: 12, attack: 0.003, release: 0.15 });
    // Spitzen über 0,6 weich abrunden statt hart abzuschneiden (Kurve reicht von -2 bis 2)
    const soft = (x) => (Math.abs(x) < 0.6 ? x : Math.sign(x) * (0.6 + 0.38 * Math.tanh((Math.abs(x) - 0.6) / 0.38)));
    out.connect(new GainNode(ctx, { gain: 0.5 })).connect(new WaveShaperNode(ctx, { curve: Float32Array.from({ length: 1025 }, (_, i) => soft(i / 256 - 2)) })).connect(ctx.destination);
    // Hall: abklingendes Rauschen als Raumantwort
    const n = Math.round(ctx.sampleRate * 1.8), room = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = room.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3 * 0.25; }
    fx = { out, input: new GainNode(ctx), filter: new BiquadFilterNode(ctx, { type: "lowpass", frequency: 20000 }), drive: new WaveShaperNode(ctx),
      time: new DelayNode(ctx, { maxDelayTime: 1, delayTime: 0.34 }), feed: new GainNode(ctx, { gain: 0 }), echo: new GainNode(ctx, { gain: 0 }),
      room: new ConvolverNode(ctx, { buffer: room }), wet: new GainNode(ctx, { gain: 0 }) };
    fx.input.connect(fx.filter).connect(fx.drive).connect(out);
    fx.drive.connect(fx.time).connect(fx.echo).connect(out);
    fx.time.connect(fx.feed).connect(fx.time);
    fx.drive.connect(fx.room).connect(fx.wet).connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyFx();
  }
  if (ctx.state !== "running") ctx.resume();
  return ctx;
}

// dry: Begleitung ohne den selbst geformten Klang, also neutrale Hüllkurve und an den Effekten vorbei
function startVoice(note, t, s, level = 1, dry = false) {
  const env = dry ? NEUTRAL : shape;
  const freq = 440 * 2 ** ((note - 69) / 12), peak = s.level * level;
  const attack = env.attack === null ? 0.006 : seconds(env.attack);
  const decay = env.decay === null ? s.decay : seconds(env.decay) + 0.03, sustain = env.sustain === null ? s.sustain : env.sustain / 8;
  const carrier = new OscillatorNode(ctx, { type: s.wave, frequency: freq });
  const mod = new OscillatorNode(ctx, { type: "sine", frequency: freq * s.ratio });
  const depth = new GainNode(ctx, { gain: freq * s.depth }), amp = new GainNode(ctx, { gain: 0 });
  mod.connect(depth).connect(carrier.frequency);
  depth.gain.setTargetAtTime(freq * s.depth * 0.15, t, s.decay / 4);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(peak, t + attack);
  amp.gain.setTargetAtTime(peak * sustain, t + attack, decay / 3);
  if (s.cutoff) carrier.connect(new BiquadFilterNode(ctx, { type: "lowpass", frequency: s.cutoff })).connect(amp);
  else carrier.connect(amp);
  amp.connect(dry ? fx.out : fx.input);
  carrier.start(t); mod.start(t);
  return { carrier, mod, amp, env };
}
function endVoice(v, t) {
  const tail = v.env.release === null ? 0.06 : seconds(v.env.release) / 3;
  if (v.amp.gain.cancelAndHoldAtTime) v.amp.gain.cancelAndHoldAtTime(t); else v.amp.gain.cancelScheduledValues(t);
  v.amp.gain.setTargetAtTime(0, t, tail);
  v.carrier.stop(t + 8 * tail); v.mod.stop(t + 8 * tail);
}
export function noteOn(key, note) {
  noteOff(key); audio();
  voices.set(key, startVoice(note, ctx.currentTime, sound));
}
export function noteOff(key) {
  const v = voices.get(key);
  if (v) { voices.delete(key); endVoice(v, ctx.currentTime); }
}
export function allOff() {
  for (const key of [...voices.keys()]) noteOff(key);
  for (const v of scheduled) { v.amp.disconnect(); v.carrier.onended = null; }
  scheduled.clear();
}
// Ton mit fester Länge zu einer festen Zeit (Vorspielen, Arpeggiator, Sequencer)
export function noteAt(note, t, length, id = sound.id, level = 1, dry = false) {
  audio();
  const v = startVoice(note, t, byId(id), level, dry);
  endVoice(v, t + length);
  scheduled.add(v); v.carrier.onended = () => scheduled.delete(v);
}
export function drumAt(kind, t, level = 1) {
  audio();
  const amp = new GainNode(ctx, { gain: 0 }), long = { kick: 0.28, snare: 0.18, hat: 0.05, open: 0.16, clap: 0.2, click: 0.03 }[kind];
  const peak = level * { kick: 0.9, snare: 0.45, hat: 0.22, open: 0.2, clap: 0.7, click: 0.4 }[kind];
  // Klatschen: drei kurze Schläge dicht hintereinander, dann der Ausklang
  if (kind === "clap") for (const d of [0, 0.011, 0.022]) { amp.gain.setValueAtTime(peak, t + d); amp.gain.exponentialRampToValueAtTime(peak * 0.2, t + d + 0.01); }
  amp.gain.setValueAtTime(peak, t + (kind === "clap" ? 0.033 : 0));
  amp.gain.exponentialRampToValueAtTime(0.001, t + long);
  let src;
  if (kind === "kick" || kind === "click") {
    src = new OscillatorNode(ctx, { frequency: kind === "kick" ? 150 : 1200 });
    if (kind === "kick") src.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    src.connect(amp);
  } else {
    src = new AudioBufferSourceNode(ctx, { buffer: noise });
    src.connect(new BiquadFilterNode(ctx, kind === "clap" ? { type: "bandpass", frequency: 1500, Q: 1.2 } : { type: "highpass", frequency: kind === "snare" ? 1400 : 7000 })).connect(amp);
  }
  amp.connect(fx.out);
  src.start(t); src.stop(t + long + 0.05);
}

/* ---------- Uhr: ruft step(i, zeit) etwas im Voraus auf, show(i) genau zum Klang ---------- */
export class Clock {
  constructor(length, step, show = () => {}) { this.length = length; this.step = step; this.show = show; this.timer = 0; this.shows = new Set(); }
  get running() { return !!this.timer; }
  start() {
    this.stop(); audio();
    this.i = 0; this.at = ctx.currentTime + 0.1;
    const run = () => {
      if (ctx.currentTime > this.at + 1) this.at = ctx.currentTime + 0.05;   // nach einer Pause nicht alles nachholen
      while (this.timer && this.at < ctx.currentTime + 0.12) {
        const i = this.i++, t = this.at;
        this.at += this.length(i);
        this.step(i, t);
        const id = setTimeout(() => { this.shows.delete(id); this.show(i, t); }, Math.max(0, (t - ctx.currentTime) * 1000));
        this.shows.add(id);
      }
    };
    this.timer = setInterval(run, 25); run();
  }
  stop() { clearInterval(this.timer); this.timer = 0; for (const id of this.shows) clearTimeout(id); this.shows.clear(); }
}

/* ---------- MIDI: gespielte Tasten vom Gerät ---------- */
export const midi = { state: navigator.requestMIDIAccess ? "off" : "none", names: [], onnote: null, onchange: null };
let access = null;
function bind() {
  const inputs = [...access.inputs.values()].filter((i) => i.state === "connected");
  for (const input of inputs) input.onmidimessage = ({ data: [status, note, vel] }) => {
    const type = status & 0xf0;
    if (type === 0x90 || type === 0x80) midi.onnote?.(note, type === 0x90 && vel > 0);
  };
  midi.names = inputs.map((i) => i.name || "midi-gerät");
  midi.state = inputs.length ? "on" : "empty";
  midi.onchange?.();
}
export async function connectMidi() {
  if (!navigator.requestMIDIAccess) return;
  try {
    access ||= await navigator.requestMIDIAccess();
    access.onstatechange = bind;
    bind();
  } catch { midi.state = "blocked"; midi.onchange?.(); }
}
// schon früher erlaubt: ohne Nachfrage verbinden
navigator.permissions?.query({ name: "midi" }).then((p) => { if (p.state === "granted") connectMidi(); }).catch(() => {});
