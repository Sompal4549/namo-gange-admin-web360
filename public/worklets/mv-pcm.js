// Mic sound for the pipeline call: averaged down to 16 kHz, 16-bit PCM, handed over every 40 ms (640 samples)
class MvPcm extends AudioWorkletProcessor {
  constructor() { super(); this.step = sampleRate / 16000; this.pos = 0; this.sum = 0; this.n = 0; this.out = new Int16Array(640); this.len = 0; }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel) {
      for (let i = 0; i < channel.length; i++) {
        this.sum += channel[i];
        this.n++;
        if (++this.pos >= this.step) {
          this.pos -= this.step;
          const v = Math.max(-1, Math.min(1, this.sum / this.n));
          this.out[this.len++] = v < 0 ? v * 0x8000 : v * 0x7fff;
          this.sum = 0;
          this.n = 0;
          if (this.len === this.out.length) {
            this.port.postMessage(this.out.buffer, [this.out.buffer]);
            this.out = new Int16Array(640);
            this.len = 0;
          }
        }
      }
    }
    return true;
  }
}
registerProcessor("mv-pcm", MvPcm);
