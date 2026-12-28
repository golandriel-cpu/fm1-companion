"use strict";
const $ = (id) => document.getElementById(id);

/* ---------- 01 emulator ---------- */
const emu = $("emu"), frame = $("frame"), src = frame.src;
$("reload").onclick = () => { frame.src = src; };
// Springt im Emulator zu einer Stelle. Solange die Adresse sonst gleich bleibt, startet er dabei nicht neu;
// deshalb steht der Takt (mhz) schon in der Adresse, der Emulator ergänzt ihn sonst selbst.
const jump = (id) => frame.contentWindow.location.replace(`${src}#${id}`);
// Drehen und Vollbild ändern die Größe in mehreren Schritten: erst springen, wenn Ruhe ist.
let timer = 0;
const settle = () => {
  clearTimeout(timer);
  timer = setTimeout(() => jump(emu.classList.contains("on") ? "panel" : "play"), 600);
};
addEventListener("resize", () => { if (emu.classList.contains("on")) settle(); });
$("full").onclick = async () => {
  emu.classList.add("on");
  try {
    await emu.requestFullscreen({ navigationUI: "hide" });
    await screen.orientation.lock("landscape");
  } catch { /* ohne Vollbild oder Drehsperre füllt der Emulator trotzdem das Fenster */ }
  settle();
};
const leave = () => {
  if (!emu.classList.contains("on")) return;
  emu.classList.remove("on");
  if (document.fullscreenElement) document.exitFullscreen();
  settle();
};
$("exit").onclick = leave;
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) leave(); });

/* Tontest ohne Emulator über zwei Wege: hoch = Web Audio (so klingt auch die Übungstastatur),
   tief = Audiodatei (wie Musik auf jeder anderen Seite). Darunter steht, ob Chrome wirklich abspielt. */
let audio = null, fileTone = null;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

function toneFile(freq, seconds, rate = 22050) {
  const n = Math.round(rate * seconds), v = new DataView(new ArrayBuffer(44 + 2 * n));
  const text = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); v.setUint32(4, 36 + 2 * n, true); text(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, 2 * rate, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, "data"); v.setUint32(40, 2 * n, true);
  for (let i = 0; i < n; i++) {
    const fade = Math.min(1, i / 500, (n - i) / 500);
    v.setInt16(44 + 2 * i, 16000 * fade * Math.sin(2 * Math.PI * freq * i / rate), true);
  }
  return URL.createObjectURL(new Blob([v], { type: "audio/wav" }));
}

async function highTone() {
  audio ||= new AudioContext();
  await Promise.race([audio.resume(), wait(1500)]);
  if (audio.state !== "running") return `startet nicht (${audio.state})`;
  const osc = audio.createOscillator(), vol = audio.createGain(), t = audio.currentTime;
  osc.type = "triangle";
  osc.frequency.value = 880;
  vol.gain.setValueAtTime(0, t);
  vol.gain.linearRampToValueAtTime(0.5, t + 0.02);
  vol.gain.setValueAtTime(0.5, t + 1);
  vol.gain.linearRampToValueAtTime(0, t + 1.1);
  osc.connect(vol).connect(audio.destination);
  osc.start(t);
  osc.stop(t + 1.2);
  await wait(1300);
  return audio.currentTime - t > 0.5 ? "" : "bleibt stehen";
}

async function lowTone() {
  fileTone ||= new Audio(toneFile(440, 1.2));
  fileTone.currentTime = 0;
  try { await Promise.race([fileTone.play(), wait(1500)]); } catch (e) { return `startet nicht (${e.name})`; }
  await wait(1000);
  return fileTone.currentTime > 0.3 ? "" : "bleibt stehen";
}

$("beep").onclick = async () => {
  const out = $("sound"), say = (text, kind = "") => { out.hidden = false; out.textContent = text; out.className = "state " + kind; };
  $("beep").disabled = true;
  try {
    say("hoher ton …");
    const high = await highTone().catch((e) => `Fehler (${e.name})`);
    say("tiefer ton …");
    const low = await lowTone();
    if (!high && !low) say(`Chrome hat beide Töne abgespielt (${audio.sampleRate} Hz). Hast du nichts gehört, ist der Ton auf dem Weg zum Lautsprecher stumm: Medienlautstärke, Bluetooth oder stummgeschaltete Website.`, "ok");
    else say(`Hoher Ton: ${high || "abgespielt"}. Tiefer Ton: ${low || "abgespielt"}.`, "bad");
  } finally { $("beep").disabled = false; }
};

/* ---------- 02 midi ---------- */
const NAMES = ["C", "Cis", "D", "Dis", "E", "F", "Fis", "G", "Gis", "A", "Ais", "H"];
const noteName = (n) => NAMES[n % 12] + (Math.floor(n / 12) - 1);   // 60 = C4, wie am FM-1
const held = new Map();   // "quelle:kanal:note" -> Notennummer
let count = 0, clocks = 0, access = null;

function setState(text, kind = "") {
  $("state").textContent = text;
  $("state").className = "state " + kind;
}

function describe([status, a = 0, b = 0]) {
  const type = status & 0xf0;
  if (type === 0x90 && b > 0) return `${noteName(a)} an`;
  if (type === 0x80 || type === 0x90) return `${noteName(a)} aus`;
  if (type === 0xa0) return `${noteName(a)} druck ${b}`;
  if (type === 0xb0) return `regler cc ${a}: ${b}`;
  if (type === 0xc0) return `sound ${a + 1}`;
  if (type === 0xd0) return `druck ${a}`;
  if (type === 0xe0) return `tonhöhe ${((b << 7) | a) - 8192}`;
  return { 0xfa: "start", 0xfb: "weiter", 0xfc: "stopp" }[status] || "system";
}

function showHeld() {
  $("held").textContent = held.size;
  document.querySelector(".big").classList.toggle("live", held.size > 0);
}

function receive(data, source) {
  const [status, a, b] = data;
  if (status === 0xfe) return;                       // Lebenszeichen, kommt ständig
  if (status === 0xf8) { $("clock").textContent = ++clocks; return; }

  const type = status & 0xf0, channel = (status & 0x0f) + 1;
  if (type === 0x90 || type === 0x80) {
    const key = `${source}:${channel}:${a}`;
    if (type === 0x90 && b > 0) {
      held.set(key, a);
      $("bigcap").textContent = source === "test" ? "testsignal" : "letzter ton";
      $("note").textContent = noteName(a);
      $("vel").textContent = b;
      $("chan").textContent = channel;
      $("num").textContent = a;
    } else held.delete(key);
    showHeld();
  }

  $("count").textContent = ++count;
  const li = document.createElement("li"), text = document.createElement("span"), raw = document.createElement("code");
  text.textContent = (source === "test" ? "test: " : "") + describe(data);
  raw.textContent = [...data.slice(0, 4)].map((x) => x.toString(16).padStart(2, "0")).join(" ") + (data.length > 4 ? " …" : "");
  li.append(text, raw);
  const log = $("log");
  log.querySelector(".empty")?.remove();
  log.prepend(li);
  while (log.children.length > 12) log.lastChild.remove();
}

function bindInputs() {
  const inputs = [...access.inputs.values()].filter((i) => i.state === "connected");
  for (const input of inputs) input.onmidimessage = (e) => receive(e.data, input.id);
  // abgezogenes Gerät: seine gehaltenen Töne enden
  const ids = new Set(inputs.map((i) => i.id));
  for (const key of held.keys()) if (!key.startsWith("test:") && !ids.has(key.slice(0, key.lastIndexOf(":", key.lastIndexOf(":") - 1)))) held.delete(key);
  showHeld();
  if (inputs.length) setState(`verbunden: ${inputs.map((i) => i.name || "midi-gerät").join(", ")}`, "ok");
  else setState("MIDI ist erlaubt, aber kein Gerät gefunden. Stecke den FM-1 per USB-C an, er erscheint dann von selbst.");
}

$("connect").onclick = async () => {
  if (access) return bindInputs();
  setState("Warte auf deine Erlaubnis im Browser …");
  try {
    access = await navigator.requestMIDIAccess();
    access.onstatechange = bindInputs;
    bindInputs();
  } catch {
    setState("MIDI ist blockiert. Tippe in Chrome links neben der Adresse auf das Symbol, erlaube dort MIDI-Geräte und versuche es noch einmal.", "bad");
  }
};
if (!navigator.requestMIDIAccess) {
  $("connect").disabled = true;
  setState(isSecureContext ? "Dieser Browser kann kein MIDI. Öffne die Seite in Chrome." : "MIDI braucht eine sichere Adresse (https).", "bad");
}

/* Testsignal: prüft nur die Anzeige, ohne Gerät und ohne Ton */
$("demo").onclick = () => {
  $("demo").disabled = true;
  [60, 64, 67].forEach((n, i) => {
    setTimeout(() => receive([0x90, n, 100], "test"), i * 350);
    setTimeout(() => receive([0x80, n, 0], "test"), i * 350 + 300);
  });
  setTimeout(() => { $("demo").disabled = false; }, 1100);
};

$("clear").onclick = () => {
  held.clear(); showHeld(); count = clocks = 0;
  for (const id of ["vel", "chan", "num", "note"]) $(id).textContent = "--";
  $("bigcap").textContent = "letzter ton";
  $("count").textContent = $("clock").textContent = 0;
  $("log").innerHTML = '<li class="empty">Noch keine Signale.</li>';
};
