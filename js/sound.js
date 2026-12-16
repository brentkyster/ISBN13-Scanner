// 8-bit sound effects made with the Web Audio API (no audio files needed).
const SFX = (() => {
  let ctx = null;
  let enabled = true;
  try { enabled = localStorage.getItem("pixel-sfx") !== "off"; } catch (e) {}

  function audio() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // play a list of [frequency, duration] notes one after another
  function notes(list, type = "square", volume = 0.06) {
    if (!enabled) return;
    const ac = audio();
    let t = ac.currentTime;
    for (const [freq, dur] of list) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur * 0.9;
    }
  }

  // short noise burst, like turning a page
  function page() {
    if (!enabled) return;
    const ac = audio();
    const len = Math.floor(ac.sampleRate * 0.12);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();
    filter.type = "bandpass";
    filter.frequency.value = 2400;
    gain.gain.value = 0.12;
    src.buffer = buffer;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  }

  return {
    click: () => notes([[660, 0.05]]),
    key: () => notes([[1200, 0.02]], "square", 0.025),
    success: () => notes([[523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.2]]),
    error: () => notes([[220, 0.12], [165, 0.25]], "sawtooth", 0.05),
    beep: () => notes([[1568, 0.12]], "square", 0.07),
    run: () => notes([[392, 0.06], [523, 0.06], [659, 0.1]]),
    page,
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem("pixel-sfx", enabled ? "on" : "off"); } catch (e) {}
      return enabled;
    },
  };
})();
