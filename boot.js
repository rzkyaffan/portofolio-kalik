(() => {
  const root = document.documentElement;
  const box = document.getElementById("boot-screen");
  const log = box.querySelector(".boot-log");
  const status = box.querySelector("[role=status]");
  const hint = document.getElementById("boot-hint");
  const mobile = matchMedia("(max-width: 700px)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = !!sessionStorage.getItem("booted"); } catch {}
  const short = seen || calm;
  const began = Date.now();
  const timers = [];
  let pageReady = false;
  let dataReady = false;
  let animated = short;
  let done = false;
  let ending = false;
  let failed = 0;

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const line = text => {
    const p = document.createElement("p");
    p.textContent = text;
    log.append(p);
    return p;
  };
  const ready = () => pageReady && dataReady;
  const canSkip = () => ready() || Date.now() - began >= 15000;

  function update() {
    if (done) return;
    const s = Math.floor((Date.now() - began) / 1000);
    let text;
    if (ready()) text = failed ? "206 Partial Content: some files failed" : "200 OK: ready";
    else if (!navigator.onLine) text = "503 Offline: waiting for network " + s + "s";
    else if (s >= 15) text = "408 Timeout: very slow, tap to continue";
    else if (s >= 4) text = "102 Processing: slow network, waiting " + s + "s";
    else text = "102 Processing: loading" + ".".repeat(1 + s % 3);
    status.textContent = text;
    hint.textContent = canSkip() ? (matchMedia("(hover: none)").matches ? "tap to skip" : "click or press any key to skip") : "";
    if (ready() && animated && !ending) {
      ending = true;
      later(close, failed ? 1500 : 600);
    }
  }

  function close() {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    clearInterval(tick);
    removeEventListener("keydown", skip);
    try { sessionStorage.setItem("booted", "1"); } catch {}
    root.classList.remove("booting");
    box.classList.add("out");
    setTimeout(() => box.remove(), 450);
  }

  function skip() {
    if (canSkip()) close();
  }

  box.addEventListener("click", skip);
  addEventListener("keydown", skip);
  const tick = setInterval(update, 500);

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
  } else line("> java Rifan.java");

  addEventListener("error", e => {
    if (e.target !== window) failed++;
  }, true);
  addEventListener("repos-ready", () => {
    dataReady = true;
    update();
  });
  addEventListener("load", () => {
    later(() => {
      dataReady = true;
      update();
    }, 6000);
    Promise.resolve(document.fonts && document.fonts.load("1em Anton"))
      .catch(() => {})
      .then(() => {
        pageReady = true;
        update();
      });
  });
  update();
})();
