(() => {
  const root = document.getElementById("pamer");
  const stage = root.querySelector(".pm-stage"), orbit = root.querySelector(".pm-orbit");
  const zoom = root.querySelector(".pm-zoom"), big = zoom.querySelector(".pm-big");
  const link = zoom.querySelector("a"), close = zoom.querySelector("button");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let items = [], angle = 0, last = 0, frame = 0, visible = false, hover = false, opener = null;

  function place() {
    const w = stage.clientWidth, h = stage.clientHeight;
    items.forEach(({ node, theta, y, radius }) => {
      const a = theta + angle, depth = (Math.sin(a) * radius + 1) / 2;
      const x = Math.cos(a) * radius * Math.min(w / 2 - node.offsetWidth / 2, w * .36, 540);
      const top = y * Math.min(h / 2 - node.offsetHeight / 2, h * .34);
      node.style.transform = `translate(-50%,-50%) translate(${x}px,${top}px)`;
      node.style.opacity = .55 + .45 * depth;
      node.style.zIndex = Math.round(depth * 100);
    });
  }

  function tick(now) {
    if (last && !hover && zoom.hidden) angle += Math.min(now - last, 50) * .00012;
    last = now;
    place();
    frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !calm) frame = requestAnimationFrame(tick); else place();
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
    for (const [sel, text] of [["p", item.desc], ["small", item.tag]]) {
      const node = zoom.querySelector(sel);
      node.textContent = text || "";
      node.hidden = !text;
    }
    link.hidden = !item.link;
    if (item.link) link.href = item.link;
    zoom.querySelector(".pm-art").replaceChildren(art(item));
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

  const list = (CONFIG.pamer || []).map((p, i) => ({ ...p, nama: p.nama || `Ijin tampil #${i + 1}` }));
  items = list.map((item, i) => {
    const node = el("button", "", "pm");
    node.type = "button";
    node.setAttribute("aria-label", item.nama);
    const img = art(item);
    img.addEventListener("load", () => {
      const r = img.naturalWidth / img.naturalHeight;
      node.style.setProperty("--r", r);
      node.style.setProperty("--k", Math.sqrt(r));
      place();
    });
    node.append(img);
    node.addEventListener("click", () => open(item, node));
    node.addEventListener("pointerenter", e => hover = e.pointerType === "mouse");
    node.addEventListener("pointerleave", () => hover = false);
    orbit.append(node);
    return {
      node,
      theta: i * 2.39996,
      y: ((i * 7 % list.length) + .5) / list.length * 2 - 1,
      radius: .72 + (i % 4) * .093
    };
  });
  play();

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); }).observe(stage);
  addEventListener("resize", place);
  close.addEventListener("click", shut);
  zoom.addEventListener("click", e => { if (e.target === zoom) shut(); });
  addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
})();
