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

// The same six illustrations are used on the page and in the player.
function poster(project) {
  const box = document.createElement("div");
  box.className = "poster";
  box.setAttribute("aria-hidden", "true");
  function repeat(count, content) {
    return Array.from({length: count}, (_, i) =>
      '<i style="--i:' + i + '">' + content(i) + '</i>').join("");
  }
  const art = {
    terminal: () => repeat(5, () => "<b>&gt;</b><b>_</b>"),
    type: () => '<i></i><i></i><strong></strong>',
    sound: () => repeat(42, i => '<b style="--h:' + (20 + 75 * Math.sin(i * .21) ** 2) + '%"></b>'),
    paper: () => repeat(4, () => "<b></b>"),
    keys: () => repeat(3, i => ["kh", "zh", "ng"][i]),
    signal: () => repeat(9, () => "<b></b>"),
  };
  const style = Object.hasOwn(art, project.art) ? project.art : "type";
  box.classList.add(style);
  box.innerHTML = art[style]();
  if (style === "type") box.querySelector("strong").textContent = project.title.slice(0, 1);
  return box;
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
  card.prepend(poster(project));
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

$(".cover").addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  $(".space").style.translate = (e.clientX / innerWidth - .5) * 22 + "px " + (e.clientY / innerHeight - .5) * 18 + "px";
});
