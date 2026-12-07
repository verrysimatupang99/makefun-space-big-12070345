export function createAudio() {
  let ctx = null;
  let master = null;
  let musicTimer = 0;
  let step = 0;
  const scale = [0, 3, 5, 7, 10, 12, 15];

  function ensure() {
    if (ctx) return true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, duration, type = 'sine', gain = 0.12, slide = 0) {
    if (!ensure()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), now + duration);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.018);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise(duration, gain = 0.08, filterFreq = 900) {
    if (!ensure()) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    amp.gain.value = gain;
    src.buffer = buffer;
    src.connect(filter);
    filter.connect(amp);
    amp.connect(master);
    src.start();
  }

  function music(dt, intensity = 0.5) {
    if (!ctx) return;
    musicTimer -= dt;
    if (musicTimer > 0) return;
    musicTimer = 0.42;
    const root = 73.42;
    const note = scale[step % scale.length] + (step % 4 === 3 ? 12 : 0);
    step += 1;
    tone(root * Math.pow(2, note / 12), 0.34, 'triangle', 0.018 + intensity * 0.012);
    if (step % 8 === 0) tone(root / 2, 1.2, 'sine', 0.035);
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    music,
    thrust() { noise(0.12, 0.025, 180); },
    scan() { tone(420, 0.16, 'sine', 0.05, 260); },
    chart() { tone(620, 0.2, 'triangle', 0.09, 180); tone(930, 0.32, 'sine', 0.05, -80); },
    error() { tone(145, 0.22, 'sawtooth', 0.055, -45); },
    jump() { tone(90, 0.7, 'sine', 0.12, 260); noise(0.45, 0.06, 500); },
    hit() { noise(0.22, 0.12, 260); tone(82, 0.22, 'square', 0.05, -20); },
    sample() { tone(510, 0.18, 'triangle', 0.07, 130); noise(0.12, 0.025, 1500); },
    reward() { tone(523, 0.16, 'triangle', 0.06); tone(784, 0.22, 'triangle', 0.05); tone(1046, 0.3, 'sine', 0.04); },
  };
}
