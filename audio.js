// Afterhours is a 16-bar loop. Web Audio lets the player seek on the same
// clock as the visual cuts, including when a longer project list wraps.
const music = (() => {
  const buttons = document.querySelectorAll(".sound-button");
  let context, master, track, source, start, cycle, noise;
  let enabled = false, loading = false;
  function sync() {
    if (!context) return;
    const now = context.currentTime;
    if (source) {
      master.gain.setTargetAtTime(0, now, .009);
      source.stop(now + .06);
      source = null;
    }
    if (!track || !enabled || document.hidden || (player.open && !playing)) return;
    master = context.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(.65, now + .045);
    master.connect(context.destination);
    source = context.createBufferSource();
    source.buffer = track;
    source.loop = true;
    source.loopEnd = 32;
    source.connect(master);
    const offset = player.open ? position : 0;
    start = now - offset;
    cycle = player.open;
    source.start(now, offset % 32);
  }
  function time(inReel) {
    return source && cycle === inReel && context.state === "running" ? context.currentTime - start : null;
  }

  // Short filtered noise transients for the buttons and the print change.
  let lastClick = -1;
  function effect(sweep = false) {
    if (!enabled || !noise) return;
    const now = context.currentTime;
    if (!sweep && now - lastClick < .09) return;
    lastClick = now;
    const clip = context.createBufferSource();
    clip.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = sweep ? 1 : 3;
    filter.frequency.value = sweep ? 280 : 3200;
    filter.frequency.exponentialRampToValueAtTime(sweep ? 4600 : 820, now + (sweep ? .17 : .028));
    const volume = context.createGain();
    volume.gain.value = .0001;
    volume.gain.exponentialRampToValueAtTime(sweep ? .21 : .3, now + (sweep ? .09 : .002));
    volume.gain.exponentialRampToValueAtTime(.0001, now + (sweep ? .35 : .048));
    clip.connect(filter).connect(volume).connect(context.destination);
    clip.start();
    clip.stop(now + (sweep ? .36 : .05));
  }

  // Scrub back and forth over a beat of the actual record.
  function scratch() {
    if (!source) return;
    const now = context.currentTime;
    const rate = track.sampleRate;
    const sample = track.getChannelData(0);
    const buffer = context.createBuffer(1, rate * .48, rate);
    const data = buffer.getChannelData(0);
    const offset = Math.floor(time(false) ?? 0) % 32;
    for (let i = 0; i < data.length; i++) {
      const f = i / data.length;
      const phase = f * Math.PI * 4;
      const at = (offset + .13 + .115 * Math.cos(phase)) * rate;
      data[i] = sample[Math.floor(at)] * Math.sin(phase) * (1 - f * f);
    }
    const clip = context.createBufferSource();
    clip.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 340;
    const gain = context.createGain();
    gain.gain.value = .58;
    clip.connect(filter).connect(gain).connect(context.destination);
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(.22, now, .025);
    master.gain.setTargetAtTime(.65, now + .39, .045);
    clip.start();
  }

  // Use the RMS level of each sixteenth note for the seek bar.
  function waveform() {
    const canvas = document.createElement("canvas");
    const count = duration * 8;
    canvas.width = count * 4;
    canvas.height = 32;
    const pen = canvas.getContext("2d");
    const samples = track.getChannelData(0);
    const step = track.sampleRate / 8;
    for (let i = 0; i < count; i++) {
      const start = i % 256 * step;
      let energy = 0;
      for (let j = 0; j < step; j += 8) energy += samples[Math.floor(start + j)] ** 2;
      const height = Math.min(32, 3 + Math.sqrt(energy * 8 / step) * 82);
      pen.fillRect(4 * i, (32 - height) / 2, i % 32 === 31 ? 1 : 2.8, height);
    }
    scrub.style.setProperty("--wave", "url(" + canvas.toDataURL() + ")");
    scrub.classList.add("waveform");
  }

  function label(message) {
    buttons.forEach(button => {
      button.setAttribute("aria-pressed", enabled);
      button.querySelector("span").textContent = message;
    });
  }
  buttons.forEach(button => button.onclick = async () => {
    if (loading) return;
    try {
      loading = true;
      context ??= new AudioContext();
      await context.resume();
      if (!track) {
        label("Loading…");
        const response = await fetch("assets/afterhours.mp3");
        if (!response.ok) throw new Error("Track unavailable");
        track = await context.decodeAudioData(await response.arrayBuffer());
        noise = context.createBuffer(1, context.sampleRate * .4, context.sampleRate);
        waveform();
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      enabled = !enabled;
      label(enabled ? "Sound on" : "Sound off");
      sync();
    } catch {
      enabled = false;
      label("Retry sound");
    } finally {
      loading = false;
    }
  });
  document.addEventListener("pointerover", event => {
    const target = event.target.closest("a,button,h1 i");
    if (target && !target.contains(event.relatedTarget) && !player.open) effect();
  });
  return {sync, time, effect, scratch};
})();
