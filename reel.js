const player = $("dialog");
const screenArea = $("#screen");
const seek = $(".controls input");
const toggle = $("#toggle");
const duration = 4 * (projects.length + 2);
const stamp = seconds => pad(Math.floor(seconds / 60)) + ":" + pad(Math.floor(seconds % 60));
seek.max = duration;
document.querySelectorAll(".runtime").forEach(el => el.textContent = stamp(duration));

const still = () => document.body.classList.contains("still");
const scrub = $(".scrub");
scrub.style.setProperty("--count", projects.length + 2);
let printFrame;

function scene(index) {
  const panel = document.createElement("div");
  const project = projects[index - 1];
  printFrame = null;
  $(".chapter").textContent = project ? pad(index) + "  /  " + project.title : (index ? "Credits" : portfolio.name + ".dev");
  if (project) {
    panel.className = "scene feature tone-" + (index % 4) + (index % 2 ? "" : " flipped");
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
    printFrame = poster(project);
    panel.append(printFrame);
    const strip = document.createElement("div");
    strip.className = "film";
    strip.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 14; i++) {
      const label = document.createElement("span");
      label.textContent = pad(index) + "  ✳  " + project.title;
      strip.append(label);
    }
    panel.append(strip);
  } else if (!index) {
    panel.className = "scene opening";
    panel.innerHTML = '<div class="echo" aria-hidden="true"><b></b><b></b><b></b></div>' +
      '<img src="assets/cat.svg" alt=""><h2></h2>';
    panel.querySelectorAll("b").forEach(el => el.textContent = portfolio.name);
    for (const line of portfolio.headline.split("\n")) {
      const word = document.createElement("span");
      word.textContent = line;
      panel.querySelector("h2").append(word);
    }
  } else {
    panel.className = "scene ending";
    panel.innerHTML = '<img src="assets/images/sparklecat.webp" alt=""><h2></h2><a>GitHub ↗</a>';
    panel.querySelector("h2").textContent = portfolio.name + ".dev";
    link(panel.querySelector("a"), portfolio.github);
  }
  if (index <= projects.length) {
    const wipe = document.createElement("div");
    wipe.className = "wipe";
    wipe.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 7; i++) {
      const blade = document.createElement("i");
      blade.style.setProperty("--i", i);
      wipe.append(blade);
    }
    panel.append(wipe);
  }
  screenArea.replaceChildren(panel);
  fitScene();
  // A single clock drives the scene, including the looping poster graphics.
  const tracks = panel.getAnimations({subtree: true});
  for (const animation of tracks) animation.pause();
  return tracks;
}

// Make room for custom copy without shrinking the neighboring artwork.
function fitScene() {
  const caption = screenArea.querySelector(".caption");
  const heading = screenArea.querySelector("h2");
  if (!heading) return;
  heading.style.fontSize = "";
  const width = screenArea.clientWidth, height = screenArea.clientHeight;
  const limit = caption ? height * (width > height ? .79 : .47) : height * .85;
  const block = caption || heading;
  block.style.scale = "";
  let size = parseFloat(getComputedStyle(heading).fontSize);
  for (let i = 0; i < 6 && block.offsetHeight > limit; i++) {
    size *= .9;
    heading.style.fontSize = size + "px";
  }
  if (block.offsetHeight > limit) block.style.scale = limit / block.offsetHeight;
}

let position = 0, segment = -1, tracks = [], playing = false, frame, origin;
function draw() {
  const index = Math.min(Math.floor(position / 4), projects.length + 1);
  if (segment !== index) {
    tracks = scene(index);
    segment = index;
  }
  const elapsed = position - index * 4;
  for (const animation of tracks) animation.currentTime = elapsed * 1000;
  if (printFrame) {
    const punch = Math.exp(-((elapsed * 2) % 1) * 6);
    if (still()) printFrame.draw(1.42);
    else printFrame.draw(elapsed, 1 + punch * .065 + .08 * Math.sin(elapsed * Math.PI));
  }
  scrub.style.setProperty("--at", (position / duration * 100) + "%");
  seek.value = position;
  $("time").textContent = stamp(position);
  seek.setAttribute("aria-valuetext", stamp(position) + " of " + stamp(duration));
}
new ResizeObserver(() => {
  if (!player.open) return;
  fitScene();
  if (!playing) draw();
}).observe(screenArea);
function tick() {
  position = Math.min(duration, music.time(true) ?? (performance.now() - origin) / 1000);
  draw();
  if (position >= duration) play(false);
  else {
    origin = performance.now() - position * 1000;
    frame = requestAnimationFrame(tick);
  }
}
function play(on) {
  cancelAnimationFrame(frame);
  playing = on;
  if (on && position >= duration) position = 0;
  toggle.setAttribute("aria-label", on ? "Pause" : position === duration ? "Replay" : "Play");
  if (on) {
    origin = performance.now() - position * 1000;
    draw();
    frame = requestAnimationFrame(tick);
  } else if (player.open) draw();
  music.sync();
}
function jump(seconds) {
  position = Math.max(0, Math.min(duration, seconds));
  play(playing && position < duration);
}

$("#start").onclick = () => {
  position = 0;
  player.showModal();
  music.effect(true);
  play(true);
};
$("#close").onclick = () => player.close();
player.onclose = () => {
  play(false);
  segment = -1;
  tracks = [];
  screenArea.replaceChildren();
};
$("#prev").onclick = () => jump((Math.min(Math.floor(position / 4), projects.length + 1) - 1) * 4);
$("#next").onclick = () => jump((Math.floor(position / 4) + 1) * 4);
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
  else music.sync();
};
