// The audio thread's part: plays the blocks emu-worker.js sends and asks for more. The queue starts
// small, for quick keys, and grows when it runs dry.
const BLOCK = 128, START = 12 * BLOCK, MOST = 64 * BLOCK;
class Ring extends AudioWorkletProcessor {
  constructor() {
    super();
    this.queue = []; this.at = 0; this.queued = 0; this.asked = 0; this.target = START;
    this.primed = false; this.dry = 0; this.peak = 0; this.frames = 0;
    this.port.onmessage = (e) => {
      if (e.data.type !== "worker") return;
      this.worker = e.data.port;
      this.worker.onmessage = (ev) => {
        this.queue.push(ev.data);
        this.queued += ev.data.l.length;
        this.asked -= ev.data.l.length;
      };
    };
  }
  process(_in, [out]) {
    if (!this.worker) return true;
    const n = out[0].length;
    if ((this.frames += n) >= sampleRate / 2) {   // twice a second, for the status line
      this.port.postMessage({ dry: this.dry, peak: this.peak });
      this.frames = 0; this.peak = 0;
    }
    const need = this.target - this.queued - this.asked;
    if (need >= BLOCK) {
      const ask = need - need % BLOCK;
      this.asked += ask;
      this.worker.postMessage(ask);
    }
    if (!this.primed) {                 // (fill up once before playing, and again after running dry)
      if (this.queued < this.target / 2) return true;
      this.primed = true;
    }
    if (this.queued < n) {
      this.primed = false;
      this.target = Math.min(MOST, this.target + 4 * BLOCK);
      this.dry++;
      return true;
    }
    for (let i = 0; i < n;) {
      const b = this.queue[0], k = Math.min(n - i, b.l.length - this.at);
      out[0].set(b.l.subarray(this.at, this.at + k), i);
      out[1]?.set(b.r.subarray(this.at, this.at + k), i);
      i += k; this.at += k; this.queued -= k;
      if (this.at === b.l.length) { this.queue.shift(); this.at = 0; }
    }
    for (let i = 0; i < n; i++) this.peak = Math.max(this.peak, Math.abs(out[0][i]));
    return true;
  }
}
registerProcessor("ring", Ring);
