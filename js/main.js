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

  // sound toggle
  const soundBtn = document.getElementById("soundToggle");
  const showSound = () => (soundBtn.textContent = SFX.enabled ? "♪ ON" : "♪ OFF");
  showSound();
  soundBtn.addEventListener("click", () => {
    SFX.toggle();
    showSound();
    SFX.click();
  });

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
});
