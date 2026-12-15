const player = $("dialog");
const screenArea = $("#screen");
const seek = $(".controls input");
const toggle = $("#toggle");
const duration = shotLength * (projects.length + 2);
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
    panel.className = "scene feature" + (index % 2 ? "" : " flipped");
    panel.dataset.art = project.art;
    panel.innerHTML = '<div class="caption"><div class="credit"></div><h2></h2><p></p></div>';
    const caption = panel.querySelector(".caption");
    caption.querySelector(".credit").textContent = pad(index) + " / " + project.stack;
    const heading = caption.querySelector("h2");
    heading.setAttribute("aria-label", project.title);
    let letter = 0;
    for (const word of project.metric ? [project.title] : project.title.split(/\s+/)) {
      const part = document.createElement("span");
      part.setAttribute("aria-hidden", "true");
      for (const char of word) {
        const glyph = document.createElement("i");
        glyph.textContent = char === " " ? "\u00a0" : char;
        glyph.style.setProperty("--i", Math.min(letter++, 18));
        part.append(glyph);
      }
      heading.append(part);
    }
    const tag = caption.querySelector("p");
    tag.textContent = (project.metric && project.label) || project.cut || project.description;
    if (project.metric) {
      const score = document.createElement("strong");
      score.textContent = project.metric;
      tag.before(score);
    }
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
    panel.innerHTML = '<svg class="skater" viewBox="0 0 600 600" aria-hidden="true"><use href="#rider"/></svg><h2></h2><a>GitHub ↗</a>';
    panel.querySelector("h2").textContent = portfolio.name + ".dev";
    link(panel.querySelector("a"), portfolio.github);
  }
  printFrame = poster(project || {art: index ? "outro" : "intro"});
  panel.prepend(printFrame);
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
  const limit = caption ? height * (width > height ? .77 : .415) : height * .85;
  const block = caption || heading;
  block.style.scale = "";
  const score = caption?.querySelector("strong");
  if (score) {
    score.style.fontSize = "";
    if (score.scrollWidth > score.clientWidth) {
      score.style.fontSize = parseFloat(getComputedStyle(score).fontSize) * score.clientWidth / score.scrollWidth + "px";
    }
  }
  let size = parseFloat(getComputedStyle(heading).fontSize);
  for (let i = 0; i < 12 && (block.offsetHeight > limit || (caption && Array.from(heading.children).some(line => line.offsetHeight > size*1.2))); i++) {
    size *= .9;
    heading.style.fontSize = size + "px";
  }
  if (block.offsetHeight > limit) block.style.scale = limit / block.offsetHeight;
}

// Five beats for the title, three for a full-frame detail. Everything
// derives from the playhead so seeking reconstructs either shot exactly.
function camera(t,project) {
  const beats = t / beatLength;
  const detail = beats >= 5;
  printFrame.parentElement.classList.toggle("detail",detail);
  if (detail) return printFrame.draw(t,1,0,0,0,0,beats-5);
  const w = screenArea.clientWidth, h = screenArea.clientHeight;
  const portrait = w <= h;
  const size = Math.min(w * (portrait ? .93 : .48), h * (portrait ? .48 : .91));
  const hit = Math.exp(-(beats%1)*7);
  const cut = Math.max(0,1-beats/1.5)**3;
  const zoom = size / Math.min(w,h) * (1 + hit*.06 + beats*.018 + cut*2.1);
  const unit = Math.min(w,h)*zoom/600;
  const offset = (1-cut)*.25/unit;
  const spin = project.art === "stars" ? cut*2.5 : -cut*5;
  printFrame.draw(t,zoom,portrait?0:w*offset*(segment%2?1:-1),portrait?-h*offset:0,spin,cut);
}

let position = 0, segment = -1, tracks = [], playing = false, frame, origin;
function draw() {
  const index = Math.min(Math.floor(position / shotLength), projects.length + 1);
  if (segment !== index) {
    tracks = scene(index);
    segment = index;
  }
  const elapsed = position - index * shotLength;
  for (const animation of tracks) animation.currentTime = elapsed * 1000 * (index ? 1 : 4/shotLength);
  const time = still() ? 1.42 : elapsed;
  if (projects[index-1]) camera(time,projects[index-1]);
  else printFrame.draw(time);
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
  const previous = position;
  position = Math.min(duration, music.time(true) ?? (performance.now() - origin) / 1000);
  draw();
  const crossed = cue => previous < segment * shotLength + cue && position >= segment * shotLength + cue;
  const project = projects[segment-1];
  if (project?.metric && crossed(5*beatLength)) music.chime();
  if (project?.art === "keys") {
    for (let i=0; i<3; i++) {
      if (crossed((5+i)*beatLength)) {
        music.effect();
        music.chime(2+i*2);
      }
    }
  }
  if (project?.art === "sound" && crossed(5*beatLength)) music.scratch();
  if (segment <= projects.length && crossed(shotLength-.17)) music.effect(true);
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
$("#prev").onclick = () => jump((Math.min(Math.floor(position / shotLength), projects.length + 1) - 1) * shotLength);
$("#next").onclick = () => jump((Math.floor(position / shotLength) + 1) * shotLength);
toggle.onclick = () => play(!playing);
seek.oninput = () => jump(seek.valueAsNumber);
player.onkeydown = event => {
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    jump(position + (event.key === "ArrowRight" ? shotLength/2 : -shotLength/2));
  } else if (event.code === "Space" && !event.target.closest(".sound-button")) {
    play(!playing);
  } else return;
  event.preventDefault();
};
document.onvisibilitychange = () => {
  if (document.hidden && player.open) play(false);
  else music.sync();
};
