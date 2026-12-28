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
let sound = SOUNDS[0], ctx = null, bus = null;
const voices = new Map();
export const currentSound = () => sound.id;
export const setSound = (id) => { sound = SOUNDS.find((s) => s.id === id) || sound; };

export function noteOn(key, note) {
  noteOff(key);
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    bus = new DynamicsCompressorNode(ctx, { threshold: -10, ratio: 12, attack: 0.003, release: 0.15 });
    bus.connect(ctx.destination);
  }
  if (ctx.state !== "running") ctx.resume();
  const s = sound, t = ctx.currentTime, freq = 440 * 2 ** ((note - 69) / 12);
  const carrier = new OscillatorNode(ctx, { type: s.wave, frequency: freq });
  const mod = new OscillatorNode(ctx, { type: "sine", frequency: freq * s.ratio });
  const depth = new GainNode(ctx, { gain: freq * s.depth });
  const amp = new GainNode(ctx, { gain: 0 });
  mod.connect(depth).connect(carrier.frequency);
  depth.gain.setTargetAtTime(freq * s.depth * 0.15, t, s.decay / 4);
  amp.gain.linearRampToValueAtTime(s.level, t + 0.006);
  amp.gain.setTargetAtTime(s.level * s.sustain, t + 0.006, s.decay / 3);
  if (s.cutoff) carrier.connect(new BiquadFilterNode(ctx, { type: "lowpass", frequency: s.cutoff })).connect(amp);
  else carrier.connect(amp);
  amp.connect(bus);
  carrier.start(t); mod.start(t);
  voices.set(key, { carrier, mod, amp });
}
export function noteOff(key) {
  const v = voices.get(key);
  if (!v) return;
  voices.delete(key);
  const t = ctx.currentTime;
  if (v.amp.gain.cancelAndHoldAtTime) v.amp.gain.cancelAndHoldAtTime(t); else v.amp.gain.cancelScheduledValues(t);
  v.amp.gain.setTargetAtTime(0, t, 0.06);
  v.carrier.stop(t + 0.5); v.mod.stop(t + 0.5);
}
export function allOff() { for (const key of [...voices.keys()]) noteOff(key); }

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
