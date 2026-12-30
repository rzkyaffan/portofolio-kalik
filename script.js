const $ = id => document.getElementById(id);
function el(tag, text, cls) { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }

$("intro").textContent = CONFIG.intro;

$("foto").onload = e => e.target.parentElement.classList.add("has");
$("foto").onerror = e => { if (e.target.src.endsWith(".webp")) e.target.src = CONFIG.foto; else e.target.remove(); };
$("foto").src = "foto.webp";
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
document.querySelectorAll(".win").forEach(w => watch(w.querySelectorAll(".cmd, h1, .type, .dim, #tentang p, .card, .timeline li, .big, .ping")));

let ticking = false;
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  $("top").classList.toggle("show", y > innerHeight * .5);
  const mid = $("top").offsetTop + $("top").offsetHeight / 2;
  const onWhite = ["#about > header, #about > .body", "#stack", "#contact"].some(q => [...document.querySelectorAll(q)].some(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }));
  $("top").classList.toggle("on-green", !onWhite);
  $("pct").textContent = (max > 0 ? Math.min(100, Math.round(y / max * 100)) : 0) + "%";
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

const P = d => `<path fill="var(--a)" d="${d}"/>`, L = d => `<path fill="none" stroke="var(--b)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const ICONS = {
  cup: P("M20 46h60v30a20 20 0 0 1-20 20H40a20 20 0 0 1-20-20z") + `<path fill="none" stroke="var(--a)" stroke-width="9" d="M80 54h6a13 13 0 0 1 0 26h-8"/>` + L("M36 34q-9-10 0-20M54 34q-9-10 0-20") + L("M34 62v12"),
  tree: `<path fill="none" stroke="var(--a)" stroke-width="7" d="M60 34v24M28 84V58h64v26"/>` + P("M40 10h40v30H40zM10 76h36v34H10zM74 76h36v34H74z") + L("M52 25h16M20 93h16M84 93h16"),
  blocks: P("M14 62h44v44H14zM62 62h44v44H62zM38 14h44v44H38z") + L("M52 36h16M28 84h16M76 84h16"),
  web: P("M10 22h100a6 6 0 0 1 6 6v70a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V28a6 6 0 0 1 6-6z") + L("M4 44h112M45 60 30 74l15 14M75 60l15 14-15 14"),
  layers: P("M60 10 112 36 60 62 8 36z") + P("m22 56 38 19 38-19 14 7-52 26L8 63z") + P("m22 83 38 19 38-19 14 7-52 26L8 90z") + L("M44 36h32"),
  server: P("M16 16h88v26H16zM16 47h88v26H16zM16 78h88v26H16z") + L("M30 29h2M30 60h2M30 91h2M66 29h24M66 60h24M66 91h24"),
  folder: P("M10 24h36l12 14h52v66H10z") + L("M45 60 33 71l12 11M75 60l12 11-12 11")
};
function icon(name, lang) {
  const rules = [[/inherit|tree/, "tree"], [/construct|class|oop|object|encap/, "blocks"], [/overrid|overload|super|polymorph/, "layers"], [/porto|portfolio|web|site/, "web"], [/sql|database|api|server/, "server"]];
  const byLang = { Java: "cup", HTML: "web", CSS: "layers", JavaScript: "web", PHP: "server" };
  const key = (rules.find(r => r[0].test(name.toLowerCase())) || [])[1] || byLang[lang] || "folder";
  const box = el("i", "", "ico"); box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<svg viewBox="0 0 120 120">${ICONS[key]}</svg>`; return box;
}
function chainLink() {
  const link = el("strong"), mark = el("i", "", "chain");
  mark.setAttribute("aria-hidden", "true");
  mark.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-40 12 12)"><path d="M9 7.500H6a4.500 4.500 0 0 0 0 9h3M15 7.500h3a4.500 4.500 0 0 1 0 9h-3M8 12h8"/></g></svg>';
  link.append(mark, "view repo");
  return link;
}
function card(url, title, desc, meta) {
  const a = el("a", "", "card pc"); a.href = url; a.target = "_blank"; a.rel = "noopener";
  const words = title.split(/[-_ ]+/), cut = Math.ceil(words.length / 2), name = el("b", words.slice(0, cut).join(" "));
  if (words.length > 1) name.append(el("em", words.slice(cut).join(" ")));
  a.append(icon(title, meta.split(" · ")[0]), name, el("p", desc), el("span", meta), chainLink()); return a;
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
  .then(cards => { $("repos").replaceChildren(...cards); watch(cards); dispatchEvent(new Event("repos-ready")); });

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

const catBody = ["..............X...X.", "..XX..........XX.XX.", ".X............XXXXX.", ".X............XEXEX.", ".X............XXXXX.", "..X..XXXXXXXXXXXXX..", "...XXXXXXXXXXXXXX...", "....XXXXXXXXXXXX...."];
const catLegs = [["....XX.X....XX.X....", "...XX...X..XX...X..."], [".....XX......XX.....", ".....XX......XX....."]];
const pixels = (rows, top) => rows.flatMap((row, y) => [...row].map((c, x) => c === "." ? "" :
  `<rect x="${x * 4}" y="${(y + top) * 4}" width="4" height="4" fill="${c === "E" ? "#F0EDE5" : "#004643"}"/>`)).join("");
const walkers = [
  [["............XXXX....", "...........XXXEXX...", "...........XXXXXXXX.", "...........XXXX.....", ".X..........XXX.....", ".XXX...XXXXXXXX.....", ".XXXXXXXXXXXXXX.....", "..XXXXXXXXXXXX......"],
   [["......X....X........", "......XX...XX......."], [".......X..X.........", ".......XX.XX........"]]],
  [[".........X..........", ".......XXXXX........", ".......XEXEX........", ".......XXXXX........", "........XXX.........", "......XXXXXXX.......", ".....X.XXEXX.X......", ".......XXXXX........"],
   [["......XX...XX.......", ".....XX.....XX......"], ["........X.X.........", ".......XX.XX........"]]],
  [["........XXXX........", "......XXXXXXXX......", ".....XXXXXXXXXX.....", ".....XXEEXXEEXX.....", ".....XXEXXXEXXX.....", ".....XXXXXXXXXX.....", ".....XXXXXXXXXX.....", ".....XXXXXXXXXX....."],
   [[".....XXXXXXXXXX.....", ".....X..XX..XX......"], [".....XXXXXXXXXX.....", "......XX..XX..X....."]]],
  [["........X..X........", ".......X..X.........", "....................", "......XXXXXXXX......", "......XXXXXXXXXXX...", "......XXEXXEXX..X...", "......XXXXXXXXXXX...", ".......XXXXXX......."],
   [["........X..X........", ".......XX..XX......."], [".......X....X.......", "......XX....XX......"]]]
];
let walker = Math.floor(Math.random() * walkers.length);
function drawWalker() {
  const [body, legs] = walkers[walker];
  $("cat").innerHTML = pixels(body, 0) + legs.map((l, i) => `<g class="f${i}">${pixels(l, 8)}</g>`).join("");
}
drawWalker();
$("cat").addEventListener("animationiteration", e => {
  if (e.target !== e.currentTarget || e.animationName !== "run") return;
  walker = (walker + 1) % walkers.length;
  drawWalker();
});

const cast = [[catBody, catLegs], ...walkers];
const lane = $("cat").parentElement;
let laneSeen = false;
new IntersectionObserver(([entry]) => { laneSeen = entry.isIntersecting; }).observe(lane);
function parade() {
  if (!laneSeen || document.hidden) return setTimeout(parade, 2000);
  const group = document.createElement("div");
  group.className = "parade";
  group.innerHTML = [...cast].sort(() => Math.random() - .5).map(([body, legs]) =>
    `<svg viewBox="0 0 80 40">${pixels(body, 0)}${legs.map((l, i) => `<g class="f${i}">${pixels(l, 8)}</g>`).join("")}</svg>`).join("");
  $("cat").style.display = "none";
  lane.append(group);
  group.animate([{ transform: "translateX(-100%)" }, { transform: `translateX(${lane.clientWidth}px)` }],
    { duration: (lane.clientWidth + group.offsetWidth) * 7, easing: "linear", fill: "both" }).onfinish = () => {
    group.remove();
    $("cat").style.display = "";
    waitParade();
  };
}
function waitParade() { setTimeout(parade, 12000 + Math.random() * 18000); }
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) waitParade();


if (!still && matchMedia("(hover: hover)").matches) {
  document.addEventListener("pointermove", e => {
    const c = e.target.closest(".card");
    if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty("--x", x * 100 + "%"); c.style.setProperty("--y", y * 100 + "%");
    c.style.transitionDelay = "0s";
  });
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

(() => {
  const cv = $("run"), ctx = cv.getContext("2d"), H = 180, S = 4, ground = H - 18;
  const bugArt = ["X......X", ".X....X.", "..XXXX..", "XXXXXXXX", "..XXXX..", "XXXXXXXX", ".X....X."];
  const cupArt = [".X.X....", "........", "XXXXXX..", "XXXXXXXX", "XXXXXX.X", "XXXXXXXX", ".XXXX..."];
  let W = 0, playing = false, seen = false, last = 0, y = 0, vy = 0, speed = 0, dist = 0, bonus = 0, gap = 0, things = [], best = 0, endedAt = 0;
  try { best = Number(localStorage.getItem("catrun-best")) || 0; } catch {}

  const sprite = (rows, x, top) => rows.forEach((row, r) => [...row].forEach((c, i) => {
    if (c === "." ) return;
    ctx.fillStyle = c === "E" ? "#F0EDE5" : "#004643";
    ctx.fillRect(Math.round(x + i * S), Math.round(top + r * S), S, S);
  }));
  const score = () => Math.floor(dist / 12) + bonus;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#004643";
    ctx.fillRect(0, ground, W, H - ground);
    const legs = catLegs[y > 0 ? 1 : Math.floor(dist / 24) % 2];
    sprite([...catBody, ...legs], 32, ground - 40 - y);
    things.forEach(t => sprite(t.cup ? cupArt : bugArt, t.x, ground - t.lift - 28));
    if (!playing && endedAt) gameOver();
  }

  function gameOver() {
    const touch = matchMedia("(pointer: coarse)").matches;
    const font = getComputedStyle(document.body).fontFamily;
    const width = Math.min(W - 24, 320);
    ctx.fillStyle = "#004643";
    ctx.strokeStyle = "#004643";
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect((W - width) / 2, 28, width, 76, 16);
    else ctx.rect((W - width) / 2, 28, width, 76);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 22px ${font}`;
    ctx.fillText("Game over", W / 2, 53);
    ctx.font = `400 14px ${font}`;
    ctx.fillText(touch ? "Tap to restart" : "Click or press space to restart", W / 2, 82);
  }

  function finish() {
    playing = false;
    endedAt = performance.now();
    best = Math.max(best, score());
    try { localStorage.setItem("catrun-best", best); } catch {}
    $("score").textContent = `Segfault! You scored ${score()} (best: ${best}).`;
    $("start").textContent = "play again";
    draw();
  }

  function step(now) {
    if (!playing) return;
    const dt = last ? Math.min(now - last, 40) / 1000 : 0;
    last = now;
    if (seen) {
      speed = Math.min(speed + dt * 7, 560);
      dist += speed * dt;
      vy -= 1900 * dt;
      y = Math.max(0, y + vy * dt);
      if (!y) vy = 0;
      gap -= speed * dt;
      if (gap <= 0) {
        const cup = Math.random() < .2;
        things.push({ x: W, cup, lift: cup ? 56 : 0 });
        gap = 260 + Math.random() * 260;
      }
      things.forEach(t => t.x -= speed * dt);
      things = things.filter(t => {
        const hit = t.x < 100 && t.x + 32 > 44 && y < t.lift + 24 && y + 36 > t.lift;
        if (hit && t.cup) { bonus += 25; return false; }
        if (hit) playing = false;
        return t.x > -40;
      });
      $("score").textContent = `score: ${score()} | best: ${best}`;
      draw();
      if (!playing) return finish();
    }
    requestAnimationFrame(step);
  }

  function jump() { if (playing && y === 0) vy = 620; }
  function size() {
    W = cv.clientWidth;
    const d = devicePixelRatio || 1;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    draw();
  }

  function start() {
    const running = playing;
    y = vy = dist = bonus = last = 0; speed = 260; gap = 200; things = []; playing = true;
    $("start").textContent = "restart";
    cv.focus({ preventScroll: true });
    if (!running) requestAnimationFrame(step);
  }
  $("start").addEventListener("click", start);
  cv.addEventListener("click", () => { if (!playing && performance.now() - endedAt > 500) start(); });
  cv.addEventListener("pointerdown", e => { e.preventDefault(); jump(); });
  addEventListener("keydown", e => {
    if (!seen || (e.code !== "Space" && e.code !== "ArrowUp") || e.target.closest("input, textarea, button, a")) return;
    if (!playing && e.code !== "Space") return;
    e.preventDefault();
    if (playing) jump();
    else if (!e.repeat && performance.now() - endedAt > 500) start();
  });
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; last = 0; }).observe(cv);
  new ResizeObserver(size).observe(cv);
})();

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

const navBar = document.querySelector("nav");
new ResizeObserver(() => {
  document.documentElement.style.scrollPaddingTop = Math.floor(navBar.getBoundingClientRect().height) - 1 + "px";
}).observe(navBar, { box: "border-box" });
addEventListener("load", () => {
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView({ behavior: "instant" });
});
