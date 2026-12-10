// Runs apart from the page, so a busy page can't delay it. Hands over the sound about every 40 ms.
class MvMicTap extends AudioWorkletProcessor {
  constructor() { super(); this.sum = 0; this.count = 0; }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel) {
      for (let i = 0; i < channel.length; i++) this.sum += channel[i] * channel[i];
      this.count += channel.length;
      if (this.count >= sampleRate * 0.04) {
        this.port.postMessage({ level: Math.sqrt(this.sum / this.count), ms: (this.count / sampleRate) * 1000 });
        this.sum = 0;
        this.count = 0;
      }
    }
    return true;
  }
}
registerProcessor("mv-mic-tap", MvMicTap);
