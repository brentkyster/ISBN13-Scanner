// Page wiring: forms, tabs, sounds, navigation

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("isbnInput");

  // manual check
  document.getElementById("isbnForm").addEventListener("submit", e => {
    e.preventDefault();
    checkISBN(input.value);
  });

  input.addEventListener("keydown", e => {
    if (e.key.length === 1 || e.key === "Backspace") SFX.key();
  });

  document.querySelectorAll(".sample").forEach(btn => {
    btn.addEventListener("click", () => {
      input.value = btn.dataset.isbn;
      checkISBN(btn.dataset.isbn);
    });
  });

  // manual / camera tabs
  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t === tab));
      document.querySelectorAll(".mode").forEach(m =>
        m.classList.toggle("active", m.classList.contains("mode-" + tab.dataset.mode)));
      if (tab.dataset.mode !== "camera") BarcodeScanner.stop();
    });
  });

  document.getElementById("startCamera").addEventListener("click", () => { SFX.click(); BarcodeScanner.start(); });
  document.getElementById("stopCamera").addEventListener("click", () => { SFX.click(); BarcodeScanner.stop(); });
  document.getElementById("barcodeFile").addEventListener("change", e => {
    BarcodeScanner.fromFile(e.target.files[0]);
    e.target.value = "";
  });

  // click sounds on anything marked data-sfx
  document.querySelectorAll("[data-sfx='click']").forEach(el =>
    el.addEventListener("click", () => SFX.click()));

  // background music: browsers only allow audio after the visitor interacts,
  // so it starts on the first click / key press / touch
  const music = document.getElementById("bgMusic");
  music.volume = 0.35;
  const startMusic = () => {
    music.play().catch(() => {}); // no file yet, or blocked: just stay quiet
    ["pointerdown", "keydown", "touchstart"].forEach(ev => document.removeEventListener(ev, startMusic));
  };
  ["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, startMusic));

  // Logic section: Java cards + the live JavaScript source
  buildJavaCards();
  const jsSource = [validateISBN, formatISBN]
    .map(fn => fn.toString()
      .split("\n")
      .filter(line => !line.trim().startsWith("//"))
      .join("\n"))
    .join("\n\n");
  document.getElementById("jsCode").innerHTML = highlight(jsSource);

  // highlight the nav link of the section on screen
  const links = document.querySelectorAll(".nav a");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(a => a.classList.toggle("current", a.getAttribute("href") === "#" + entry.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll(".section").forEach(s => observer.observe(s));

  setupAnimations();
});

// ------------------------------------------------------------------
// Animations: typewriter titles, scroll reveals, floating dust
// ------------------------------------------------------------------
function setupAnimations() {
  // split each section title into letters so they can pop in one by one
  document.querySelectorAll(".title-plate h1").forEach(h1 => {
    const text = h1.textContent;
    h1.setAttribute("aria-label", text);
    h1.textContent = "";
    let i = 0;
    text.split(" ").forEach((word, w) => {
      if (w > 0) h1.appendChild(document.createTextNode(" "));
      const wordSpan = document.createElement("span");
      wordSpan.className = "word";
      wordSpan.setAttribute("aria-hidden", "true");
      for (const ch of word) {
        const span = document.createElement("span");
        span.className = "ch";
        span.style.setProperty("--i", i++);
        span.textContent = ch;
        wordSpan.appendChild(span);
      }
      h1.appendChild(wordSpan);
    });
  });

  // things that animate in when scrolled into view
  const groups = [
    [".title-plate", ""],
    [".scanner-grid > .panel:first-child", "reveal-left"],
    [".scanner-grid > .panel:last-child", "reveal-right"],
    [".step-badge", "reveal-left"],
    [".step > .panel", ""],
    [".java-card", ""],
    [".how-grid > .panel", ""],
    [".isbn-parts", ""],
    [".dev-card", ""],
  ];
  const items = [];
  groups.forEach(([selector, extra]) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add("reveal");
      if (extra) el.classList.add(extra);
      // cards in a grid come in one after another
      if (selector === ".dev-card" || selector === ".how-grid > .panel") {
        el.style.setProperty("--delay", (i % 4) * 0.12 + "s");
      }
      items.push(el);
    });
  });

  // show anything that has scrolled into view
  let pending = false;
  const revealVisible = () => {
    pending = false;
    const bottom = window.innerHeight * 0.92;
    items.forEach(el => {
      if (el.classList.contains("in")) return;
      const box = el.getBoundingClientRect();
      if (box.top < bottom && box.bottom > 0) el.classList.add("in");
    });
    if (items.every(el => el.classList.contains("in"))) {
      window.removeEventListener("scroll", queueReveal);
      window.removeEventListener("resize", queueReveal);
    }
  };
  const queueReveal = () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(revealVisible);
    }
  };
  window.addEventListener("scroll", queueReveal, { passive: true });
  window.addEventListener("resize", queueReveal);
  window.addEventListener("load", revealVisible);
  revealVisible();

  // a few specks of dust floating up through each section
  document.querySelectorAll(".section").forEach(section => {
    const layer = document.createElement("div");
    layer.className = "dust-layer";
    for (let i = 0; i < 8; i++) {
      const d = document.createElement("span");
      d.className = "dust";
      d.style.left = Math.random() * 100 + "%";
      d.style.setProperty("--s", (Math.random() < 0.7 ? 4 : 6) + "px");
      d.style.setProperty("--t", 10 + Math.random() * 12 + "s");
      d.style.setProperty("--d", -Math.random() * 20 + "s");
      d.style.setProperty("--x", (Math.random() * 80 - 40).toFixed(0) + "px");
      layer.appendChild(d);
    }
    section.prepend(layer);
  });

  // pause the looping animations of sections that aren't on screen
  const visibility = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle("offscreen", !entry.isIntersecting));
  });
  document.querySelectorAll(".section").forEach(section => visibility.observe(section));
}
