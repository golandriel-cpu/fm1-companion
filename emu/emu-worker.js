// Runs the emulator (worklet.js, unchanged) in a Worker instead of the audio thread, and hands its
// sound to ring.js in blocks. On a phone the audio thread can sit on a slow core and has 2.9 ms for
// every 128 frames; here short hiccups are absorbed by the queue in ring.js, at the cost of latency.
globalThis.sampleRate = 44100;
let Processor;
globalThis.AudioWorkletProcessor = class { constructor() { this.port = emuPort; } };
globalThis.registerProcessor = (_name, cls) => { Processor = cls; };
// the port worklet.js talks to is the page, through this Worker
const emuPort = {
  onmessage: null,
  onmessageerror: null,
  postMessage: (m, transfer) => self.postMessage(m, transfer || []),
};
importScripts("worklet.js");
const emu = new Processor();

const BLOCK = 128;
let ring = null, wanted = 0, running = false;
// Ring asks for frames; render them a few quanta at a time so that key presses get in between
const turn = new MessageChannel();
turn.port1.onmessage = () => {
  const frames = Math.min(wanted, 4 * BLOCK);
  const l = new Float32Array(frames), r = new Float32Array(frames);
  for (let at = 0; at < frames; at += BLOCK) {
    emu.process([], [[l.subarray(at, at + BLOCK), r.subarray(at, at + BLOCK)]]);
  }
  ring.postMessage({ l, r }, [l.buffer, r.buffer]);
  wanted -= frames;
  if (wanted > 0) turn.port2.postMessage(0); else running = false;
};
self.onmessage = (e) => {
  if (e.data.type === "ring") {
    ring = e.data.port;
    ring.onmessage = (ev) => {
      wanted += ev.data;
      if (!running && wanted > 0) { running = true; turn.port2.postMessage(0); }
    };
    return;
  }
  emuPort.onmessage?.(e);
};
