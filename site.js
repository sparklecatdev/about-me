const $ = selector => document.querySelector(selector);
const pad = n => String(n).padStart(2, "0");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

if (location.hash === "#preview") {
  try {
    const draft = JSON.parse(sessionStorage.getItem("portfolio-preview"));
    if (draft && Array.isArray(draft.projects)) Object.assign(portfolio, draft);
  } catch {
    console.warn("Draft unavailable. Showing published content.");
  }
}

function link(element, url) {
  try {
    if (new URL(url).protocol === "https:") element.href = url;
  } catch {
    element.removeAttribute("href");
  }
}

function setMotion(off) {
  document.body.classList.toggle("still", off);
  $("#motion").textContent = off ? "Enable motion" : "Pause motion";
  $("#motion").setAttribute("aria-pressed", off);
}
motion.onchange = () => setMotion(motion.matches);
$("#motion").onclick = () => setMotion(!document.body.classList.contains("still"));
setMotion(motion.matches);

document.title = portfolio.name + " — " + portfolio.headline.replaceAll("\n", " ");
document.querySelectorAll("[data-text]").forEach(el => el.textContent = portfolio[el.dataset.text]);
document.querySelectorAll("[data-github]").forEach(el => link(el, portfolio.github));
link($("#projects .all"), portfolio.github + "?tab=repositories");

const title = $("h1");
title.setAttribute("aria-label", portfolio.headline);
let order = 0;
for (const line of portfolio.headline.split("\n")) {
  const row = document.createElement("span");
  row.setAttribute("aria-hidden", "true");
  for (const char of line) {
    const letter = document.createElement("span");
    const face = document.createElement("i");
    face.textContent = char;
    letter.append(face);
    letter.style.setProperty("--i", order++);
    row.append(letter);
  }
  title.append(row);
}

const skills = portfolio.skills.split(",").map(s => s.trim()).filter(Boolean);
$(".ticker").hidden = !skills.length;
for (let i = 0; i < 2; i++) {
  const strip = document.createElement("div");
  strip.setAttribute("aria-hidden", i > 0);
  for (const skill of skills) {
    const item = document.createElement("span");
    item.textContent = skill;
    item.insertAdjacentHTML("beforeend", '<svg viewBox="-50 -50 100 100" aria-hidden="true"><use href="#burst"/></svg>');
    strip.append(item);
  }
  $(".track").append(strip);
}

const projects = portfolio.projects.filter(p => p.title?.trim());
$(".heading sup").textContent = "(" + pad(projects.length) + ")";
const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle("visible", entry.isIntersecting);
    if (entry.isIntersecting) entry.target.classList.add("seen");
  }
}, {rootMargin: "60px"});
reveal.observe($(".cover"));

projects.forEach((project, i) => {
  const card = document.createElement("a");
  link(card, project.url);
  card.innerHTML = `<div class="meta"><span></span><span></span></div>
    <h3><span></span><svg class="up-right" viewBox="0 0 24 24" aria-hidden="true"><use href="#arrow"/></svg></h3><p></p>`;
  card.querySelector(".meta span").textContent = "/" + pad(i + 1);
  card.querySelector(".meta span:last-child").textContent = project.stack;
  card.querySelector("h3 span").textContent = project.title;
  card.querySelector("p").textContent = project.description;
  const art = poster(project);
  card.prepend(art);
  let x = 0, y = 0, zoom = 1, dx = 0, dy = 0;
  card.onpointermove = event => {
    const rect = art.getBoundingClientRect();
    x = 85 * ((event.clientX - rect.left) / rect.width - .5);
    y = 55 * ((event.clientY - rect.top) / rect.height - .5);
  };
  card.onpointerleave = () => { x = y = 0 };
  card.draw = (time, still) => {
    dx += (x - dx) * .12;
    dy += (y - dy) * .12;
    zoom += ((card.matches(":hover, :focus-visible") ? 1.13 : 1) - zoom) * .13;
    if (still) art.draw(1.42);
    else art.draw(time + i * 2, zoom, dx, dy);
  };
  new ResizeObserver(() => card.draw(1.42, true)).observe(art);
  $(".projects").append(card);
  reveal.observe(card);
});

// Fit both the default display face and longer custom headlines.
function fitTitle() {
  title.style.removeProperty("font-size");
  const width = Math.max(...Array.from(title.children, line => line.offsetWidth));
  if (width > $(".hero").clientWidth || (innerWidth > 740 && width > title.clientWidth)) {
    title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) * Math.min(title.clientWidth, $(".hero").clientWidth) / width) + "px";
  }
}
new ResizeObserver(fitTitle).observe($(".hero"));
document.fonts.ready.then(fitTitle);

const cover = $(".cover");
const sun = $(".sun");
let lastX = 0, lastY = 0, beat = 0;
function spark(x, y, distance, size, angle) {
  const star = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  star.setAttribute("viewBox", "-50 -50 100 100");
  star.setAttribute("aria-hidden", "true");
  star.classList.add("spark");
  star.innerHTML = Math.random() < .6 ? '<use href="#shine"/>' : '<use href="#burst"/>';
  Object.assign(star.style, {
    left: x - size / 2 + "px", top: y - size / 2 + "px", width: size + "px",
    color: ["var(--ink)", "var(--orange)", "var(--sticker)"][Math.floor(Math.random() * 3)]
  });
  cover.append(star);
  const dx = distance * Math.cos(angle), dy = distance * Math.sin(angle);
  star.animate([
    {transform: "scale(0)"},
    {transform: "translate(" + dx * .76 + "px," + dy * .76 + "px) rotate(50deg)", offset: .37},
    {transform: "translate(" + dx + "px," + dy + "px) scale(0) rotate(160deg)"}
  ], {duration: 400 + distance * 1.4, easing: "ease-out"}).onfinish = () => star.remove();
}

cover.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || still()) return;
  $(".space").style.translate = (e.clientX / innerWidth - .5) * 22 + "px " + (e.clientY / innerHeight - .5) * 18 + "px";
  if (Math.hypot(e.pageX - lastX, e.pageY - lastY) < 65) return;
  lastX = e.pageX;
  lastY = e.pageY;
  spark(lastX, lastY, 35, 12 + Math.random() * 12, Math.random() * 6.28);
});

function ripple() {
  title.querySelectorAll("i").forEach((letter, i) => {
    letter.animate([{}, {transform: "translateY(-.055em) rotate(-4deg)", color: "var(--orange)"}, {}],
      {duration: 410, delay: i * 42, easing: "ease-in-out"});
  });
}

$("#remix").onclick = () => {
  cover.dataset.mix = ((Number(cover.dataset.mix) || 0) + 1) % 3;
  music.scratch();
  if (still()) return;
  ripple();
  $(".cat").animate([{scale: ".72", rotate: "-30deg"}, {scale: "1.09", rotate: "6deg"}, {scale: "1", rotate: "0deg"}],
    {duration: 640, easing: "cubic-bezier(.2,.7,.22,1)"});
  const rect = $(".space").getBoundingClientRect();
  for (let i = 0; i < 36; i++) {
    spark(rect.left + rect.width / 2, rect.top + scrollY + rect.height / 2,
      rect.width * (.36 + Math.random() * .45), 14 + Math.random() * 36, i * Math.PI / 18);
  }
};

const cards = Array.from(document.querySelectorAll(".projects a"));
function galleryFrame(ms) {
  requestAnimationFrame(galleryFrame);
  if (player.open || document.body.classList.contains("still")) return;
  const time = music.time(false) ?? ms / 1000;
  if (cover.classList.contains("visible")) {
    const pulse = time * 2;
    sun.style.scale = 1 + .06 * Math.exp(-6 * (pulse % 1));
    if (Math.floor(pulse) !== beat) {
      beat = Math.floor(pulse);
      if (beat % 16 === 8) ripple();
    }
  }
  for (const card of cards) {
    if (card.classList.contains("visible")) card.draw(time, false);
  }
}
requestAnimationFrame(galleryFrame);
