const player = $("dialog");
const screenArea = $("#screen");
const seek = $(".controls input");
const toggle = $("#toggle");
const soundButtons = document.querySelectorAll(".sound-button");
const duration = 4 * (projects.length + 2);
const stamp = seconds => pad(Math.floor(seconds / 60)) + ":" + pad(Math.floor(seconds % 60));
seek.max = duration;
document.querySelectorAll(".runtime").forEach(el => el.textContent = stamp(duration));

function scene(index) {
  const panel = document.createElement("div");
  const project = projects[index - 1];
  if (project) {
    panel.className = "scene feature tone-" + (index % 3) + (index % 2 ? "" : " flipped");
    panel.innerHTML = '<div class="caption"><div class="credit"></div><h2></h2><p></p></div>';
    panel.querySelector(".credit").textContent = pad(index) + " / " + project.stack;
    panel.dataset.number = pad(index);
    const heading = panel.querySelector("h2");
    project.title.split(/\s+/).forEach((word, i) => {
      const part = document.createElement("span");
      part.textContent = word;
      part.style.setProperty("--i", i);
      heading.append(part, " ");
    });
    panel.querySelector("p").textContent = project.description;
    panel.append(poster(project));
  } else if (!index) {
    panel.className = "scene opening";
    panel.innerHTML = '<div class="echo" aria-hidden="true"><b></b><b></b><b></b></div>' +
      '<img src="assets/cat.svg" alt=""><h2></h2>';
    panel.querySelectorAll("b").forEach(el => el.textContent = portfolio.name);
    panel.querySelector("h2").textContent = portfolio.headline;
  } else {
    panel.className = "scene ending";
    panel.innerHTML = '<img src="assets/images/sparklecat.webp" alt=""><h2></h2><a>GitHub ↗</a>';
    panel.querySelector("h2").textContent = portfolio.name + ".dev";
    link(panel.querySelector("a"), portfolio.github);
  }
  screenArea.replaceChildren(panel);
  // A single clock drives the scene, including the looping poster graphics.
  const tracks = panel.getAnimations({subtree: true});
  for (const animation of tracks) animation.pause();
  return tracks;
}

let position = 0, segment = -1, tracks = [], playing = false, frame, origin;
function draw() {
  const index = Math.min(Math.floor(position / 4), projects.length + 1);
  if (segment !== index) {
    tracks = scene(index);
    segment = index;
  }
  for (const animation of tracks) animation.currentTime = (position - index * 4) * 1000;
  seek.value = position;
  $("time").textContent = stamp(position);
  seek.setAttribute("aria-valuetext", stamp(position) + " of " + stamp(duration));
}
function tick() {
  position = Math.min(duration, (performance.now() - origin) / 1000);
  draw();
  if (position >= duration) play(false);
  else frame = requestAnimationFrame(tick);
}
function play(on) {
  cancelAnimationFrame(frame);
  playing = on;
  if (on && position >= duration) position = 0;
  toggle.setAttribute("aria-label", on ? "Pause" : position === duration ? "Replay" : "Play");
  if (on) {
    origin = performance.now() - position * 1000;
    tick();
  } else if (player.open) draw();
  syncAudio();
}
function jump(seconds) {
  position = Math.max(0, Math.min(duration, seconds));
  play(playing && position < duration);
}

$("#start").onclick = () => {
  position = 0;
  player.showModal();
  play(true);
};
$("#close").onclick = () => player.close();
player.onclose = () => {
  play(false);
  segment = -1;
  tracks = [];
  screenArea.replaceChildren();
};
toggle.onclick = () => play(!playing);
seek.oninput = () => jump(seek.valueAsNumber);
player.onkeydown = event => {
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    jump(position + (event.key === "ArrowRight" ? 2 : -2));
  } else if (event.code === "Space" && !event.target.closest(".sound-button")) {
    play(!playing);
  } else return;
  event.preventDefault();
};
document.onvisibilitychange = () => {
  if (document.hidden && player.open) play(false);
  else syncAudio();
};

// Two bars per project at 120 BPM. Schedule a short distance ahead for smooth audio.
let audio, bus, timer, sound = false;
function note(pitch, start, length, level, wave = "sine") {
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.type = wave;
  oscillator.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(level, start + .012);
  volume.gain.exponentialRampToValueAtTime(.0001, start + length);
  oscillator.connect(volume).connect(bus);
  oscillator.start(start);
  oscillator.stop(start + length);
}
function syncAudio() {
  clearInterval(timer);
  if (!audio) return;
  if (bus) bus.gain.setTargetAtTime(0, audio.currentTime, .012);
  if (!sound || document.hidden || (player.open && !playing)) return;
  bus = audio.createGain();
  bus.connect(audio.destination);
  const offset = player.open ? position : 0;
  const start = audio.currentTime + .03 - offset;
  let step = Math.ceil(offset * 4);
  function schedule() {
    while (start + step / 4 < audio.currentTime + .12) {
      const t = start + step / 4;
      const root = [41, 40, 38, 36][Math.floor(step / 8) % 4];
      const beat = step % 8;
      const melody = [72, 76, 79, 81, 76, 74, 72, 67];
      if (beat === 0 || beat === 5) note(root, t, .68, .125, "triangle");
      if (beat === 0 || beat === 4) note(34, t, .23, .14);
      if (beat === 2 || beat === 6) note(86, t, .055, .014, "triangle");
      if ([0, 3, 6].includes(beat)) {
        const key = melody[(Math.floor(step / 8) + beat / 3) % 8];
        note(key, t, .72, .047);
        note(key + 12, t + .375, .39, .009);
      }
      step++;
    }
  }
  schedule();
  timer = setInterval(schedule, 55);
}
soundButtons.forEach(button => button.onclick = async () => {
  try {
    audio ??= new AudioContext();
    await audio.resume();
    sound = !sound;
    syncAudio();
    soundButtons.forEach(el => {
      el.setAttribute("aria-pressed", sound);
      el.querySelector("span").textContent = sound ? "Sound on" : "Sound off";
    });
  } catch {
    soundButtons.forEach(el => {
      el.disabled = true;
      el.querySelector("span").textContent = "Audio unavailable";
    });
  }
});
