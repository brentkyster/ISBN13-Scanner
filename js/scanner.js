// ------------------------------------------------------------------
// Check an ISBN, show the result, and look the book up online.
// ------------------------------------------------------------------

function checkISBN(raw) {
  const resultBox = document.getElementById("resultBox");
  const bookBox = document.getElementById("bookBox");
  const result = validateISBN(raw);

  bookBox.innerHTML = "";
  resultBox.innerHTML = "";

  const stamp = document.createElement("div");
  stamp.className = "stamp " + (result.valid ? "ok" : "bad");
  stamp.textContent = result.valid ? "VALID" : "INVALID";

  const shown = document.createElement("p");
  shown.className = "result-isbn";
  shown.textContent = result.valid ? formatISBN(result.isbn) : (raw.trim() || "(empty)");

  const msg = document.createElement("p");
  msg.className = "result-msg";
  msg.textContent = result.message;

  resultBox.append(stamp, shown, msg);

  if (result.valid) {
    SFX.success();
    lookUpBook(result.isbn);
  } else {
    SFX.error();
  }
  return result;
}

// Open Library first, then Google Books as a backup
async function lookUpBook(isbn) {
  const bookBox = document.getElementById("bookBox");
  bookBox.innerHTML = '<p class="loading">Searching the shelves<span class="dots"></span></p>';

  let book = null;
  try {
    book = await fromOpenLibrary(isbn);
    if (!book) book = await fromGoogleBooks(isbn);
  } catch (err) {
    try { book = await fromGoogleBooks(isbn); } catch (e) { book = null; }
  }

  // ignore old lookups if the user already checked another ISBN
  if (!document.getElementById("resultBox").textContent.includes(formatISBN(isbn))) return;

  if (!book) {
    bookBox.innerHTML = "";
    const p = document.createElement("p");
    p.className = "not-found";
    p.textContent = "The ISBN is valid, but no book with this number was found in Open Library or Google Books.";
    bookBox.appendChild(p);
    return;
  }

  SFX.page();
  renderBook(book, isbn);
}

async function fromOpenLibrary(isbn) {
  const res = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);
  if (!res.ok) throw new Error("Open Library error");
  const data = await res.json();
  const b = data["ISBN:" + isbn];
  if (!b) return null;
  return {
    title: b.title + (b.subtitle ? ": " + b.subtitle : ""),
    authors: (b.authors || []).map(a => a.name).join(", "),
    publisher: (b.publishers || []).map(p => p.name).join(", "),
    date: b.publish_date || "",
    pages: b.number_of_pages || "",
    cover: b.cover ? (b.cover.large || b.cover.medium) : "",
    link: (b.url || `https://openlibrary.org/isbn/${isbn}`).replace("http:", "https:"),
    source: "Open Library",
  };
}

async function fromGoogleBooks(isbn) {
  const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`);
  if (!res.ok) throw new Error("Google Books error");
  const data = await res.json();
  if (!data.items || data.items.length === 0) return null;
  const v = data.items[0].volumeInfo;
  return {
    title: v.title + (v.subtitle ? ": " + v.subtitle : ""),
    authors: (v.authors || []).join(", "),
    publisher: v.publisher || "",
    date: v.publishedDate || "",
    pages: v.pageCount || "",
    cover: v.imageLinks ? (v.imageLinks.thumbnail || "").replace("http:", "https:") : "",
    link: v.infoLink || "",
    source: "Google Books",
  };
}

function renderBook(book, isbn) {
  const bookBox = document.getElementById("bookBox");
  bookBox.innerHTML = "";

  const card = document.createElement("div");
  card.className = "book-card";

  const cover = document.createElement("div");
  cover.className = "book-cover";
  if (book.cover) {
    const img = document.createElement("img");
    img.src = book.cover;
    img.alt = "Cover of " + book.title;
    cover.appendChild(img);
  } else {
    cover.innerHTML = "<span>NO<br>COVER</span>";
  }

  const info = document.createElement("div");
  info.className = "book-info";

  const rows = [
    ["Title", book.title],
    ["Author", book.authors || "Unknown"],
    ["Publisher", book.publisher || "Unknown"],
    ["Published", book.date || "Unknown"],
    ["Pages", book.pages || "Unknown"],
    ["ISBN-13", formatISBN(isbn)],
  ];
  for (const [label, value] of rows) {
    const row = document.createElement("p");
    const b = document.createElement("b");
    b.textContent = label + ": ";
    row.append(b, document.createTextNode(value));
    info.appendChild(row);
  }

  if (book.link) {
    const a = document.createElement("a");
    a.href = book.link;
    a.target = "_blank";
    a.rel = "noopener";
    a.className = "pixel-btn small";
    a.textContent = "View on " + book.source + " ↗";
    info.appendChild(a);
  }

  card.append(cover, info);
  bookBox.appendChild(card);
}

// ------------------------------------------------------------------
// Barcode scanning (camera or photo)
// Uses the browser's BarcodeDetector when it supports EAN-13,
// otherwise the ZXing library.
// ------------------------------------------------------------------

const BarcodeScanner = (() => {
  const video = () => document.getElementById("cameraVideo");
  const status = msg => (document.getElementById("cameraStatus").textContent = msg);

  let stream = null;
  let running = false;
  let zxingReader = null;
  let nativeDetector = null;

  async function getNativeDetector() {
    if (nativeDetector !== null) return nativeDetector;
    nativeDetector = false;
    if ("BarcodeDetector" in window) {
      try {
        const formats = await BarcodeDetector.getSupportedFormats();
        if (formats.includes("ean_13")) {
          nativeDetector = new BarcodeDetector({ formats: ["ean_13", "upc_a"] });
        }
      } catch (e) { /* not supported */ }
    }
    return nativeDetector;
  }

  function getZXing() {
    if (!window.ZXing) return null;
    if (!zxingReader) {
      const hints = new Map();
      hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13]);
      hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
      zxingReader = new ZXing.BrowserMultiFormatReader(hints);
    }
    return zxingReader;
  }

  function found(code) {
    SFX.beep();
    stop();
    status(`Scanned barcode: ${code}`);
    document.getElementById("isbnInput").value = code;
    checkISBN(code);
  }

  function setUI(on) {
    document.getElementById("startCamera").disabled = on;
    document.getElementById("stopCamera").disabled = !on;
    document.getElementById("cameraIdle").style.display = on ? "none" : "";
    document.querySelector(".camera-box").classList.toggle("live", on);
  }

  async function start() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      status("This browser can't open the camera here. Open the site from https:// or localhost, or use UPLOAD PHOTO.");
      SFX.error();
      return;
    }

    const native = await getNativeDetector();
    const zx = native ? null : getZXing();
    if (!native && !zx) {
      status("Barcode reader could not load (check your internet connection). You can still type the ISBN.");
      SFX.error();
      return;
    }

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
    } catch (err) {
      status("Camera permission was denied or no camera was found. (" + err.name + ")");
      SFX.error();
      return;
    }

    const v = video();
    v.srcObject = stream;
    await v.play();
    running = true;
    setUI(true);
    status("Scanning… hold the barcode inside the box.");

    if (native) {
      const loop = async () => {
        if (!running) return;
        try {
          const codes = await native.detect(v);
          if (codes.length > 0) return found(codes[0].rawValue);
        } catch (e) { /* frame not ready */ }
        requestAnimationFrame(loop);
      };
      loop();
    } else {
      zx.decodeFromVideoElementContinuously(v, (result) => {
        if (result && running) found(result.getText());
      });
    }
  }

  function stop() {
    running = false;
    if (zxingReader) zxingReader.reset();
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
    const v = video();
    v.pause();
    v.srcObject = null;
    setUI(false);
  }

  async function fromFile(file) {
    if (!file) return;
    status("Reading photo…");
    const url = URL.createObjectURL(file);
    try {
      const native = await getNativeDetector();
      if (native) {
        const bitmap = await createImageBitmap(file);
        const codes = await native.detect(bitmap);
        if (codes.length > 0) return found(codes[0].rawValue);
      }
      const zx = getZXing();
      if (zx) {
        const result = await zx.decodeFromImageUrl(url);
        return found(result.getText());
      }
      throw new Error("no reader");
    } catch (e) {
      status("No barcode found in that photo. Try a sharper, closer picture of the barcode.");
      SFX.error();
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return { start, stop, fromFile };
})();
