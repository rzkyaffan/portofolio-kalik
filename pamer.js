(() => {
  const root = document.getElementById("pamer");
  const stage = root.querySelector(".pm-stage"), orbit = root.querySelector(".pm-orbit");
  const zoom = root.querySelector(".pm-zoom"), big = zoom.querySelector(".pm-big");
  const link = zoom.querySelector("a"), close = zoom.querySelector("button");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cap = root.querySelector(".pm-cap");
  const STEP = .37;
  let items = [], pos = 0, goal = null, last = 0, frame = 0, visible = false, held = false, drag = null, moved = false, opener = null;

  const canHover = matchMedia("(hover: hover)").matches;
  const hovering = () => canHover && stage.querySelector(".pm:hover");

  const offset = i => { const n = items.length; return ((i - pos) % n + n * 1.5) % n - n / 2; };

  function place() {
    if (!items.length) return;
    const radius = items[0].offsetWidth * 3;
    items.forEach((node, i) => {
      const a = offset(i) * STEP, show = Math.abs(a) < 1.3;
      node.style.visibility = show ? "visible" : "hidden";
      if (show) node.style.transform = `translate(-50%,-50%) translate3d(${Math.sin(a) * radius}px,0,${(1 - Math.cos(a)) * radius}px) rotateY(${-a}rad)`;
    });
    const i = ((Math.round(pos) % items.length) + items.length) % items.length;
    const text = `#${String(i + 1).padStart(2, "0")} ${list[i].nama}`;
    if (cap.textContent !== text) cap.textContent = text;
  }

  function tick(now) {
    const dt = last ? Math.min(now - last, 50) : 0;
    last = now;
    if (goal !== null) {
      pos += (goal - pos) * Math.min(1, dt * .012);
      if (Math.abs(goal - pos) < .005) { pos = goal; goal = null; }
    } else if (!calm && !held && !drag && zoom.hidden && !hovering()) pos += dt * .00025;
    place();
    frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible) frame = requestAnimationFrame(tick); else place();
  }

  const DEFAULT = "img/pamer/default.jpg";
  function art(item) {
    const img = el("img");
    img.src = item.foto || DEFAULT;
    img.alt = "";
    img.onerror = () => { img.onerror = null; img.src = DEFAULT; };
    return img;
  }

  function open(item, node) {
    opener = node;
    const from = node.getBoundingClientRect();
    zoom.querySelector("h3").textContent = item.nama;
    const desc = zoom.querySelector("p");
    desc.textContent = item.desc || "";
    desc.hidden = !item.desc;
    link.hidden = !item.link;
    if (item.link) link.href = item.link;
    const img = art(item);
    const fit = () => big.style.setProperty("--r", img.naturalWidth / img.naturalHeight);
    img.addEventListener("load", fit);
    zoom.querySelector(".pm-art").replaceChildren(img);
    if (img.complete && img.naturalWidth) fit();
    zoom.hidden = false;
    stage.classList.add("zoomed");
    orbit.inert = true;
    if (!calm) {
      const to = big.getBoundingClientRect();
      const dx = from.left + from.width / 2 - to.left - to.width / 2;
      const dy = from.top + from.height / 2 - to.top - to.height / 2;
      big.animate([{ transform: `translate(${dx}px,${dy}px) scale(${from.width / to.width})`, opacity: .4 }, { transform: "none", opacity: 1 }],
        { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    close.focus({ preventScroll: true });
  }

  function shut() {
    if (zoom.hidden) return;
    zoom.hidden = true;
    stage.classList.remove("zoomed");
    orbit.inert = false;
    opener.focus({ preventScroll: true });
  }

  const list = (CONFIG.pamer || []).map((p, i) => ({ ...p, nama: p.nama || `Humble brag #${i + 1}` }));
  items = list.map((item, i) => {
    const node = el("button", "", "pm");
    node.type = "button";
    node.setAttribute("aria-label", item.nama);
    node.append(art(item));
    node.addEventListener("click", () => { if (!moved) open(item, node); });
    node.addEventListener("focus", () => { if (node.matches(":focus-visible")) { goal = pos + offset(i); if (calm) { pos = goal; goal = null; place(); } } });
    orbit.append(node);
    return node;
  });

  orbit.addEventListener("pointerdown", e => { drag = { x: e.clientX, pos }; moved = false; goal = null; });
  addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) moved = true;
    if (moved) { pos = drag.pos - dx / (items[0].offsetWidth * 1.15); place(); }
  });
  const release = () => { drag = null; held = false; };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  addEventListener("blur", release);
  orbit.addEventListener("dragstart", e => e.preventDefault());
  root.querySelectorAll(".pm-arrow").forEach(btn => {
    btn.addEventListener("pointerdown", () => held = true);
    btn.addEventListener("click", () => {
      goal = Math.round(goal ?? pos) + Number(btn.dataset.dir);
      if (calm) { pos = goal; goal = null; place(); }
    });
    btn.addEventListener("contextmenu", e => e.preventDefault());
  });
  play();

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); }).observe(stage);
  addEventListener("resize", place);
  close.addEventListener("click", shut);
  zoom.addEventListener("click", e => { if (e.target === zoom) shut(); });
  addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
})();
