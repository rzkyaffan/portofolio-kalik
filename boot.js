(() => {
  const mobile = matchMedia("(max-width: 700px)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = !!sessionStorage.getItem("booted"); } catch {}
  const short = seen || calm;
  const began = Date.now();
  const timers = [];
  let loaded = document.readyState === "complete";
  let animated = short;
  let done = false;
  let ending = false;
  let failed = 0;
  let box, log, status, tick;

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const line = text => {
    const p = document.createElement("p");
    p.textContent = text;
    log.append(p);
    return p;
  };

  function update() {
    if (!box || done) return;
    const s = Math.floor((Date.now() - began) / 1000);
    let text;
    if (loaded) text = failed ? "206 Partial Content: some files failed" : "200 OK: ready";
    else if (!navigator.onLine) text = "503 Offline: waiting for network " + s + "s";
    else if (s >= 15) text = "408 Timeout: very slow, tap to continue";
    else if (s >= 4) text = "102 Processing: slow network, waiting " + s + "s";
    else text = "102 Processing: loading" + ".".repeat(1 + s % 3);
    status.textContent = text;
    if (loaded && animated && !ending) {
      ending = true;
      later(close, failed ? 1500 : 600);
    }
  }

  function close() {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    clearInterval(tick);
    if (!box) return;
    removeEventListener("keydown", close);
    try { sessionStorage.setItem("booted", "1"); } catch {}
    document.documentElement.style.overflow = "";
    box.classList.add("out");
    setTimeout(() => box.remove(), 450);
  }

  function show() {
    const style = document.createElement("style");
    style.textContent =
      ":where(#boot-screen){position:fixed;inset:0;z-index:9999;display:grid;place-content:center;justify-items:center;gap:12px;padding:16px;background:#0b0e14;color:#e6e6e6;font:14px/1.6 Consolas,monospace;transition:opacity .4s}" +
      ":where(#boot-screen.out){opacity:0;pointer-events:none}" +
      ":where(.boot-win){width:min(520px,calc(100vw - 32px));background:#151a23;border:1px solid #2c3442;border-radius:10px}" +
      ":where(.boot-bar){display:flex;justify-content:space-between;padding:8px 14px;border-bottom:1px solid #2c3442;color:#8b95a7}" +
      ":where(.boot-log){min-height:190px;padding:10px 14px}" +
      ":where(.boot-log p){margin:0}" +
      ":where(.boot-log .ok){color:#4ade80}" +
      ":where(#boot-screen small){display:block;padding:0 14px 10px;color:#8b95a7}" +
      "@media (min-width:900px){#boot-screen .boot-win{width:min(860px,70vw);max-width:none}#boot-screen .boot-log{min-height:300px;padding:18px 24px;font-size:18px}#boot-screen .boot-bar{padding:12px 24px;font-size:16px}#boot-screen small{font-size:15px}#boot-screen .boot-win small{padding:0 24px 16px}}";
    document.head.append(style);

    box = document.createElement("div");
    box.id = "boot-screen";
    box.innerHTML = '<div class="boot-win"><div class="boot-bar">pwsh · boot<span>●●●</span></div><div class="boot-log"></div><small role="status"></small></div><small>' + (matchMedia("(hover: none)").matches ? "tap to skip" : "click or press any key to skip") + "</small>";
    document.body.prepend(box);
    document.documentElement.style.overflow = "hidden";
    log = box.querySelector(".boot-log");
    status = box.querySelector("small");
    box.addEventListener("click", close);
    addEventListener("keydown", close);
    tick = setInterval(update, 500);

    if (!short) {
      let start = 100;
      if (!mobile) {
        const cmd = line("> ");
        const text = "java Rifan.java";
        [...text].forEach((_, i) => later(() => cmd.textContent = "> " + text.slice(0, i + 1), 45 * i));
        start = 45 * text.length + 200;
      }
      ["Compiling...", "Loading coffee............ OK", "Connecting to MySQL....... OK", "Hiding bugs............... mostly"]
        .forEach((t, i) => later(() => line(t), start + i * 260));
      later(() => {
        animated = true;
        update();
      }, start + 1100);
    }
    update();
  }

  addEventListener("error", e => {
    if (e.target !== window) failed++;
  }, true);
  addEventListener("load", () => {
    loaded = true;
    update();
  });

  if (!short) show();
  else later(() => { if (!loaded) show(); }, 800);
})();
