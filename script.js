const $ = id => document.getElementById(id);
function el(tag, text, cls) { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }

$("intro").textContent = CONFIG.intro;

$("foto").onload = e => e.target.parentElement.classList.add("has");
$("foto").onerror = e => { if (e.target.src.endsWith(".png")) e.target.src = CONFIG.foto; else e.target.remove(); };
$("foto").src = "foto.png";
$("ntool").textContent = CONFIG.stack.length;
CONFIG.tentang.forEach(t => $("tentang").append(el("p", t)));
CONFIG.fakta.forEach(([title, text]) => { const c = el("div", "", "card"); c.append(el("b", title), el("span", text)); $("fakta").append(c); });
CONFIG.stack.forEach(([name, icon, note]) => {
  const c = el("div", "", "card"), img = el("img");
  img.src = `https://cdn.jsdelivr.net/gh/devicons/devicon@2.16.0/icons/${icon}/${icon}-original.svg`;
  img.alt = "";
  c.append(img, el("b", name), el("span", note)); $("tech").append(c);
});
CONFIG.sosial.forEach(([name, handle, url]) => {
  const a = el("a", "", "card"); a.href = url; a.target = "_blank"; a.rel = "noopener";
  a.append(el("b", name), el("span", handle)); $("sosial").append(a);
});

let line = 0, pos = 0, dir = 1;
(function type() {
  const s = CONFIG.julukan[line];
  pos += dir; $("ketik").textContent = s.slice(0, pos);
  let wait = dir > 0 ? 40 : 18;
  if (pos === s.length) { dir = -1; wait = 1600; }
  else if (pos === 0) { dir = 1; line = (line + 1) % CONFIG.julukan.length; }
  setTimeout(type, wait);
})();

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

function typeCmd(p) {
  const text = p.dataset.cmd; let i = 0;
  (function step() { p.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(step, 35); })();
}

CONFIG.belajar.forEach(([tag, note]) => { const li = el("li"); li.append(el("b", tag), el("span", note)); $("belajar").append(li); });
document.querySelectorAll(".tape").forEach(m => {
  const track = el("div");
  for (let i = 0; i < 4; i++) m.dataset.words.split(",").forEach(w => track.append(el("span", w)));
  m.append(track);
});

const io = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
  if (isIntersecting && !target.classList.contains("on") && target.dataset.cmd) typeCmd(target);
  target.classList.toggle("on", isIntersecting);
}), { threshold: .1 });
function watch(items) {
  items.forEach((e, i) => { e.classList.add("rv"); e.style.transitionDelay = (i % 8) * 80 + "ms"; io.observe(e); });
}
document.querySelectorAll(".cmd").forEach(p => { if (!still) { p.dataset.cmd = p.textContent; p.textContent = ""; } });
document.querySelectorAll(".win").forEach(w => watch(w.querySelectorAll(".cmd, h1, .type, .dim, .boot, .actions, .visual, #tentang p, .card, .chips li, .timeline li, .big, .ping, .flow li")));

let ticking = false;
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  if (!still) {
  }
  $("top").classList.toggle("show", y > innerHeight * .5);
  $("pct").textContent = (max > 0 ? Math.min(100, Math.round(y / max * 100)) : 0) + "%";
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

function art(name) {

  let n = [...name].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = m => (n = (n * 1664525 + 1013904223) >>> 0, (n >>> 8) % m);

  const I = "#1b12d6", L = "#d7fb2e", C = "#f1f1ec", K = "#101014";
  const [sky, sun, w1, w2, w3] = [
    [I, L, C, L, K],
    [K, L, C, I, L],
    [C, I, L, I, K],
    [L, K, C, I, K]
  ][rnd(4)];
  const sx = 120 + rnd(90), sy = 20 + rnd(16), r = 11 + rnd(7);
  const wave = (base, fill) => {
    let y = base + rnd(12) - 6, d = `M0 ${y}`;
    for (let x = 0; x < 240; x += 80) {
      const next = base + rnd(20) - 10;
      d += ` C${x + 27} ${y + rnd(24) - 12} ${x + 53} ${next + rnd(24) - 12} ${x + 80} ${next}`;
      y = next;
    }
    return `<path d="${d} V80 H0Z" fill="${fill}"/>`;
  };
  const shapes = `<rect width="240" height="80" fill="${sky}"/><circle cx="${sx}" cy="${sy}" r="${r}" fill="${sun}"/>` +
    wave(46, w1) + wave(57, w2) + wave(68, w3);
  const box = el("div", "", "art");
  box.innerHTML = `<svg viewBox="0 0 240 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${shapes}</svg>`;
  box.append(el("strong", name.split(/[-_]/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase()));
  return box;
}
function card(url, title, desc, meta) {
  const a = el("a", "", "card"); a.href = url; a.target = "_blank"; a.rel = "noopener";
  a.append(art(title), el("b", title), el("p", desc), el("span", meta)); return a;
}
fetch(`https://api.github.com/users/${CONFIG.github}/repos?per_page=100&sort=pushed`)
  .then(r => { if (!r.ok) throw 0; return r.json(); })
  .then(all => {
    const own = all.filter(r => !r.fork && r.name !== CONFIG.github), count = {};
    own.forEach(r => r.language && (count[r.language] = (count[r.language] || 0) + 1));
    const tags = [`${own.length} repositories`, ...Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, c]) => `${n} × ${c}`)];
    $("nrepo").textContent = own.length;
    $("summary").replaceChildren(...tags.map(t => el("li", t)));
    return own.slice(0, 6).map(r =>
    card(r.html_url, r.name, r.description || "No description yet. The code speaks for itself (hopefully).",
      `${r.language || "misc"} · updated ${r.pushed_at.slice(0, 10)}`)); })
  .catch(() => [card(`https://github.com/${CONFIG.github}`, "See my projects", "GitHub is taking a nap. Open my profile instead.", "github.com")])
  .then(cards => { $("repos").replaceChildren(...cards); watch(cards); });

const burger = $("burger"), menu = $("menu");
function setMenu(open) { menu.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); }
burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.tagName === "A") setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

$("top").addEventListener("click", () => {
  const cmd = "cd ~/top"; let i = 0;
  (function step() {
    $("topcmd").textContent = cmd.slice(0, ++i);
    if (i < cmd.length) return setTimeout(step, still ? 0 : 30);
    scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    history.replaceState(null, "", location.pathname);
    setTimeout(() => $("topcmd").textContent = "cd ~", 900);
  })();
});

const catBody = ["..............X...X.", "..............XX.XX.", "X.............XXXXX.", "XX............XEXEX.", ".X...XXXXXXXXXXXXXX.", ".XXXXXXXXXXXXXXXXX..", "....XXXXXXXXXXXX...."];
const catLegs = [["...XX.XX....XX.XX...", "..XX...XX..XX...XX.."], ["....XXX......XXX....", "....XX.......XX....."]];
const pixels = (rows, top) => rows.flatMap((row, y) => [...row].map((c, x) => c === "." ? "" :
  `<rect x="${x * 4}" y="${(y + top) * 4}" width="4" height="4" fill="${c === "E" ? "#7d39eb" : "#c6ff33"}"/>`)).join("");
$("cat").innerHTML = pixels(catBody, 0) + catLegs.map((legs, i) => `<g class="f${i}">${pixels(legs, 7)}</g>`).join("");

function typeLoop(p, lines) {
  if (still) return;
  delete p.dataset.cmd;
  let w = 0, i = 0, del = false;
  (function tick() {
    i += del ? -1 : 1;
    p.textContent = lines[w].slice(0, i);
    let wait = del ? 40 : 90;
    if (!del && i === lines[w].length) { del = true; wait = 1800; }
    else if (del && i === 0) { del = false; w = (w + 1) % lines.length; wait = 400; }
    setTimeout(tick, wait);
  })();
}
typeLoop(document.querySelector("#about .cmd"), ["cat about.md"]);
typeLoop(document.querySelector("#contact .cmd"), ["Let's talk before I find another bug", "My inbox is open, my terminal too", "Got an idea? Let's build it", "Say hi, I reply faster than Maven builds"].map(t => `echo "${t}"`));

if (!still && matchMedia("(hover: hover)").matches) {
  document.addEventListener("pointermove", e => {
    const c = e.target.closest(".card");
    if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty("--x", x * 100 + "%"); c.style.setProperty("--y", y * 100 + "%");
    c.style.transitionDelay = "0s";
    c.style.transform = `perspective(40rem) rotateX(${(.5 - y) * 10}deg) rotateY(${(x - .5) * 10}deg)`;
  });
  document.addEventListener("pointerout", e => { const c = e.target.closest(".card"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; });
}

const jokes = ["Why do Java developers wear glasses? Because they don't C#.", "There are 10 kinds of people: those who read binary and those who don't.", "I would tell you a UDP joke, but you might not get it.", "My code doesn't have bugs. It has surprise features."];
const commands = {
  help: () => "about, skills, projects, contact, joke, sudo hire rifan, clear",
  about: () => CONFIG.intro,
  skills: () => CONFIG.stack.map(x => x[0]).join(", "),
  joke: () => jokes[Math.floor(Math.random() * jokes.length)],
  projects: () => go("#projects"),
  contact: () => go("#contact"),
  "sudo hire rifan": () => "Permission granted. Excellent choice. Scroll to contact to finish the installation."
};
function go(id) { document.querySelector(id).scrollIntoView({ behavior: still ? "auto" : "smooth" }); return "opening " + id.slice(1) + "..."; }
function run(raw) {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) return;
  if (cmd === "clear") return $("out").replaceChildren();
  const known = Object.hasOwn(commands, cmd);
  $("out").append(el("p", "> " + cmd, "me"), el("p", known ? commands[cmd]() : `"${cmd}" is not recognized. Try "help".`));
  $("out").scrollTop = $("out").scrollHeight;
}
$("in").addEventListener("keydown", e => { if (e.key === "Enter") { run($("in").value); $("in").value = ""; } });
document.querySelectorAll("[data-run]").forEach(b => b.addEventListener("click", () => run(b.dataset.run)));

$("runjava").addEventListener("click", () => {
  const lines = ["Compiling Rifan.java...", "Loading Java knowledge...", "Build successful. Rifan is now studying."]; let i = 0;
  $("result").textContent = ""; $("runjava").disabled = true;
  (function next() {
    $("result").textContent += lines[i] + "\n";
    if (++i < lines.length) setTimeout(next, 700); else $("runjava").disabled = false;
  })();
});

const logo = {
  bug: '<svg class="logo" viewBox="0 0 24 24" role="img" aria-label="bug" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 8V7a3 3 0 0 1 6 0v1M8 3l2 2M16 3l-2 2M7 12H3M21 12h-4M7 9 4 6M17 9l3-3M7 16l-3 3M17 16l3 3"/><rect x="7" y="8" width="10" height="12" rx="5" fill="currentColor"/></svg>',
  feature: '<svg class="logo" viewBox="0 0 24 24" role="img" aria-label="feature" fill="currentColor"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.800 21.1l1.4-7L2 9.300l7-.8z"/></svg>'
};
let score = 0, left = 0, clock = null, mover = null, best = 0;
const holes = Array.from({ length: 12 }, () => {
  const h = el("button", ""); h.type = "button";
  h.addEventListener("click", () => {
    const kind = h.dataset.kind;
    if (!left || !kind) return;
    score = Math.max(0, score + (kind === "bug" ? 1 : -2));
    h.dataset.kind = ""; h.textContent = kind === "bug" ? "fixed!" : "-2 oops";
    hud();
  });
  return h;
});
$("board").replaceChildren(...holes);
$("score").innerHTML = `Bug squash: hit ${logo.bug} bugs, spare ${logo.feature} features. You have 20 seconds.`;
function hud() { $("score").textContent = `time: ${left}s | bugs fixed: ${score} | best: ${best}`; }
function clearHoles() { holes.forEach(h => { h.dataset.kind = ""; h.textContent = ""; }); }
function spawn() {
  clearHoles();
  const h = holes[Math.floor(Math.random() * holes.length)], bug = Math.random() < .75;
  h.dataset.kind = bug ? "bug" : "feature"; h.innerHTML = logo[h.dataset.kind];
}
function endGame() {
  clearInterval(clock); clearInterval(mover); clearHoles(); left = 0; best = Math.max(best, score);
  $("score").textContent = `Deploy done. ${score} bugs fixed (best: ${best}). ${score >= 12 ? "Senior energy." : "The bugs are still winning."}`;
  $("start").textContent = "play again";
}
$("start").addEventListener("click", () => {
  clearInterval(clock); clearInterval(mover);
  score = 0; left = 20; $("start").textContent = "restart"; hud(); spawn();
  mover = setInterval(spawn, 850);
  clock = setInterval(() => { if (--left <= 0) endGame(); else hud(); }, 1000);
});

if (!still) {
  const box = $("in"), hints = ["type here...", "help", "about", "joke", "sudo hire rifan"];
  let w = 0, i = 0, del = false;
  (function tick() {
    const text = hints[w];
    i += del ? -1 : 1;
    box.placeholder = text.slice(0, i) + "▌";
    let wait = del ? 45 : 110;
    if (!del && i === text.length) { del = true; wait = 1200; }
    else if (del && i === 0) { del = false; w = (w + 1) % hints.length; }
    setTimeout(tick, wait);
  })();
} else $("in").placeholder = "type here: help";

const navLinks = [...document.querySelectorAll('nav a[href^="#"]')].filter(a => a.hash.length > 1 && document.querySelector(a.hash));
function markActive() {
  let current = null;
  navLinks.forEach(a => { if (document.querySelector(a.hash).getBoundingClientRect().top <= innerHeight * .4) current = a; });
  if (navLinks.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = navLinks[navLinks.length - 1];
  navLinks.forEach(a => a.classList.toggle("active", a === current));
}
addEventListener("scroll", markActive, { passive: true });
addEventListener("resize", markActive);
markActive();

const topNav = document.querySelector("nav");
const mergeNav = () => topNav.classList.toggle("atop", scrollY < 10);
addEventListener("scroll", mergeNav, { passive: true });
mergeNav();
