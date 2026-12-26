// layar boot ala terminal: sekali per sesi, bisa di-skip, mati kalau reduced motion
(() => {
  try { if (sessionStorage.getItem("booted")) return; } catch {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const box = document.createElement("div");
  box.id = "boot-screen";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<div class="boot-win"><div class="boot-bar">pwsh · boot<span>●●●</span></div><div class="boot-log"></div><small>' + (matchMedia("(hover: none)").matches ? "tap to skip" : "click or press any key to skip") + '</small></div>';
  document.body.prepend(box);
  document.documentElement.style.overflow = "hidden";

  const log = box.querySelector(".boot-log"), timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const line = text => { const p = document.createElement("p"); p.textContent = text; log.append(p); return p; };

  let done = false;
  function close() {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    removeEventListener("keydown", close);
    try { sessionStorage.setItem("booted", "1"); } catch {}
    document.documentElement.style.overflow = "";
    box.classList.add("out");
    setTimeout(() => box.remove(), 450);
  }
  box.addEventListener("click", close);
  addEventListener("keydown", close);

  const cmd = line("> "), text = "java Rifan.java";
  [...text].forEach((_, i) => later(() => cmd.textContent = "> " + text.slice(0, i + 1), 45 * i));
  const start = 45 * text.length + 200;
  ["Compiling Rifan.java...", "Loading coffee............ OK", "Connecting to MySQL....... OK", "Hiding bugs............... mostly"]
    .forEach((t, i) => later(() => line(t), start + i * 260));
  later(() => line("Build successful. Welcome!").className = "ok", start + 1100);
  later(close, start + 1700);
})();
