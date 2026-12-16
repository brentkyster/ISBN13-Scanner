// ------------------------------------------------------------------
// Java runner
// Browsers can't run Java, so each program below is a line-by-line
// translation of its .java file that keeps Java's behaviour: Scanner
// input (nextLine / nextInt), int arithmetic, String.split/trim rules
// and the same exception messages the JVM prints.
// ------------------------------------------------------------------

class ProgramKilled extends Error {}

class JavaException extends Error {
  constructor(lines) {
    super(lines[0]);
    this.lines = lines;
  }
}

// A small terminal: prints output and feeds typed lines to the program like System.in
class JavaConsole {
  constructor(outEl, inputEl) {
    this.out = outEl;
    this.input = inputEl;
    this.buffer = "";   // text typed but not yet read by the program
    this.waiter = null; // resolves when new input arrives
    this.killed = false;
  }

  write(text, cls) {
    const span = document.createElement("span");
    if (cls) span.className = cls;
    span.textContent = text;
    this.out.appendChild(span);
    this.out.scrollTop = this.out.scrollHeight;
  }

  print(text) { this.write(String(text)); }
  println(text = "") { this.write(String(text) + "\n"); }

  feed(line) {
    this.write(line + "\n", "con-input");
    this.buffer += line + "\n";
    if (this.waiter) { const w = this.waiter; this.waiter = null; w(); }
  }

  kill() {
    this.killed = true;
    if (this.waiter) { const w = this.waiter; this.waiter = null; w(); }
  }

  async waitForInput() {
    this.input.disabled = false;
    this.input.focus({ preventScroll: true });
    await new Promise(resolve => (this.waiter = resolve));
    if (this.killed) throw new ProgramKilled();
  }

  // Scanner.nextLine()
  async nextLine() {
    while (!this.buffer.includes("\n")) await this.waitForInput();
    const i = this.buffer.indexOf("\n");
    const line = this.buffer.slice(0, i);
    this.buffer = this.buffer.slice(i + 1);
    return line;
  }

  // Scanner.next(): skips whitespace, waits across lines like Java does
  async nextToken() {
    for (;;) {
      this.buffer = this.buffer.replace(/^\s+/, "");
      const m = this.buffer.match(/^\S+(?=\s)/);
      if (m) {
        this.buffer = this.buffer.slice(m[0].length);
        return m[0];
      }
      await this.waitForInput();
    }
  }

  // Scanner.nextInt()
  async nextInt(className, line) {
    const token = await this.nextToken();
    if (!/^[+-]?\d+$/.test(token)) {
      // token stays unread in real Java, but the program dies anyway
      throw new JavaException([
        'Exception in thread "main" java.util.InputMismatchException',
        "\tat java.base/java.util.Scanner.throwFor(Scanner.java:977)",
        "\tat java.base/java.util.Scanner.next(Scanner.java:1632)",
        "\tat java.base/java.util.Scanner.nextInt(Scanner.java:2297)",
        "\tat java.base/java.util.Scanner.nextInt(Scanner.java:2251)",
        `\tat ${className}.main(${className}.java:${line})`,
      ]);
    }
    const value = Number(token);
    if (value > 2147483647 || value < -2147483648) {
      throw new JavaException([
        `Exception in thread "main" java.util.InputMismatchException: For input string: "${token}"`,
        "\tat java.base/java.util.Scanner.nextInt(Scanner.java:2303)",
        "\tat java.base/java.util.Scanner.nextInt(Scanner.java:2251)",
        `\tat ${className}.main(${className}.java:${line})`,
      ]);
    }
    return value;
  }
}

// ---- Java helpers -------------------------------------------------

// String.trim(): removes chars <= ' ' from both ends
function javaTrim(s) {
  return s.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
}

// String.split(regex): Java drops trailing empty strings
function javaSplit(s, sep) {
  const parts = s.split(sep);
  while (parts.length > 0 && parts[parts.length - 1] === "") parts.pop();
  return parts;
}

// Integer.parseInt
function javaParseInt(s, className, line) {
  if (/^[+-]?\d+$/.test(s)) {
    const v = Number(s);
    if (v <= 2147483647 && v >= -2147483648) return v;
  }
  throw new JavaException([
    `Exception in thread "main" java.lang.NumberFormatException: For input string: "${s}"`,
    "\tat java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)",
    `\tat java.base/java.lang.Integer.parseInt(Integer.java:${s === "" ? 504 : 527})`,
    "\tat java.base/java.lang.Integer.parseInt(Integer.java:624)",
    `\tat ${className}.main(${className}.java:${line})`,
  ]);
}

// ---- ISBN13M.java -------------------------------------------------
async function runISBN13M(sc) {
  sc.print("Enter ISBN number: ");
  const ISBN = await sc.nextLine();

  let sum = 0;

  if (ISBN.length === 13) {
    for (let i = 0; i < 12; i++) {
      const digit = ISBN.charCodeAt(i) - 48; // ISBN.charAt(i) - '0'

      if (digit < 0 || digit > 9) {
        sum = -1;
        break;
      }

      if (i % 2 === 0) sum += digit;
      else sum += digit * 3;
    }

    if (sum !== -1 && /^(978|979)$/.test(ISBN.substring(0, 3))) {
      const checkDigit = (10 - (sum % 10)) % 10;

      if (checkDigit === ISBN.charCodeAt(12) - 48) sc.println("Valid ISBN");
      else sc.println("Invalid ISBN");
    } else {
      sc.println("Invalid ISBN");
    }
  } else {
    sc.println("Invalid ISBN");
  }
}

// ---- ISBN13N.java -------------------------------------------------
async function runISBN13N(sc) {
  const ISBN = new Array(13).fill(0);
  let sum = 0;

  sc.println("(Note: Include spaces in each digit!)");
  sc.print("Enter ISBN number: ");

  for (let i = 0; i < ISBN.length; i++) {
    ISBN[i] = await sc.nextInt("ISBN13N", 17);

    while (ISBN[i] < 0 || ISBN[i] > 9) {
      sc.println("\nEnter a valid digit (0-9): ");
      sc.println("Note: Include spaces in each digit!");
      ISBN[i] = await sc.nextInt("ISBN13N", 22);
    }
  }

  sc.print("\n ISBN number: ");
  for (let i = 0; i < ISBN.length; i++) sc.print(ISBN[i]);

  for (let i = 0; i < ISBN.length - 1; i++) {
    if (i % 2 !== 0) sum += ISBN[i] * 3;
    else sum += ISBN[i];
  }

  sum = (10 - (sum % 10)) % 10;

  sc.println("\n\nChecking ISBN number...");

  if (sum === ISBN[12] && ISBN[0] === 9 && ISBN[1] === 7 && (ISBN[2] === 9 || ISBN[2] === 8)) {
    sc.println("Valid ISBN number");
  } else {
    sc.println("Invalid ISBN number");
  }
}

// ---- ISBN_Validator.java ------------------------------------------
async function runISBN_Validator(sc) {
  let sum = 0;

  sc.print("Enter ISBN: ");
  const input = await sc.nextLine();

  if (javaTrim(input) === "") {
    sc.println("The input field is empty. Exiting program.");
    return;
  }

  const ISBN = javaSplit(javaTrim(input), "-");
  const digits = new Array(13).fill(0);

  for (let i = 0; i < ISBN.length - 1; i++) {
    const value = javaParseInt(ISBN[i], "ISBN_Validator", 24);
    if (i >= digits.length) {
      throw new JavaException([
        `Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index ${i} out of bounds for length ${digits.length}`,
        "\tat ISBN_Validator.main(ISBN_Validator.java:24)",
      ]);
    }
    digits[i] = value;

    // Java int arithmetic (wraps on overflow)
    if (i % 2 !== 0) sum = (sum + Math.imul(digits[i], 3)) | 0;
    else sum = (sum + digits[i]) | 0;
  }

  sum = (10 - (sum % 10)) % 10;

  sc.println("\n\nChecking ISBN number...");

  if (sum === digits.length - 1 && digits[0] === 9 && digits[1] === 7 && (digits[2] === 9 || digits[2] === 8)) {
    sc.println("Valid ISBN number.");
  } else {
    sc.println("Invalid ISBN number.");
  }
}

// ---- Syntax highlighting (tiny, just for display) -----------------
const KEYWORDS = new Set(("import public class static void new int if else for while break return " +
  "let const function true false null String").split(" "));
const TYPES = new Set(["Scanner", "System", "Integer", "Number", "String"]);

function escapeHTML(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlight(code) {
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+\b)|([A-Za-z_$][\w$]*)/g;
  let html = "";
  let last = 0;
  let m;
  while ((m = re.exec(code))) {
    html += escapeHTML(code.slice(last, m.index));
    const t = escapeHTML(m[0]);
    if (m[1]) html += `<span class="tk-com">${t}</span>`;
    else if (m[2]) html += `<span class="tk-str">${t}</span>`;
    else if (m[3]) html += `<span class="tk-num">${t}</span>`;
    else if (KEYWORDS.has(m[4])) html += `<span class="tk-key">${t}</span>`;
    else if (TYPES.has(m[4])) html += `<span class="tk-type">${t}</span>`;
    else if (code[re.lastIndex] === "(") html += `<span class="tk-fn">${t}</span>`;
    else html += t;
    last = re.lastIndex;
  }
  return html + escapeHTML(code.slice(last));
}

// ---- Build the three Java cards -----------------------------------
const JAVA_PROGRAMS = [
  {
    name: "ISBN13M",
    title: "Version A: reads the ISBN as one String",
    hint: "Try: 9780306406157",
    run: runISBN13M,
  },
  {
    name: "ISBN13N",
    title: "Version B: reads 13 separate digits",
    hint: "Try: 9 7 8 0 3 0 6 4 0 6 1 5 7",
    run: runISBN13N,
  },
  {
    name: "ISBN_Validator",
    title: "Version C: splits the ISBN on dashes",
    hint: "Try: 9-7-8-0-3-0-6-4-0-6-1-5-7",
    run: runISBN_Validator,
  },
];

function buildJavaCards() {
  const list = document.getElementById("javaList");

  JAVA_PROGRAMS.forEach((prog, index) => {
    const card = document.createElement("div");
    card.className = "code-card java-card";
    card.innerHTML = `
      <div class="code-head">
        <span>${index + 1}. ${prog.name}.java</span>
        <span class="code-sub">${prog.title}</span>
      </div>
      <pre class="code">${highlight(JAVA_SOURCES[prog.name])}</pre>
      <div class="console">
        <div class="console-bar">
          <span>▣ Console: java ${prog.name}</span>
          <div class="console-btns">
            <button class="pixel-btn small run-btn">▶ RUN</button>
            <button class="pixel-btn small alt stop-btn" disabled>■ STOP</button>
          </div>
        </div>
        <pre class="console-out"><span class="con-sys">Press RUN to start the program. ${prog.hint}</span></pre>
        <form class="console-in">
          <span class="prompt">&gt;</span>
          <input type="text" disabled placeholder="type input and press Enter" autocomplete="off">
        </form>
      </div>`;
    list.appendChild(card);

    const out = card.querySelector(".console-out");
    const input = card.querySelector(".console-in input");
    const form = card.querySelector(".console-in");
    const runBtn = card.querySelector(".run-btn");
    const stopBtn = card.querySelector(".stop-btn");
    let current = null;

    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!current || input.disabled) return;
      SFX.key();
      const line = input.value;
      input.value = "";
      current.feed(line);
    });

    stopBtn.addEventListener("click", () => {
      SFX.click();
      if (current) current.kill();
    });

    runBtn.addEventListener("click", async () => {
      if (current) current.kill();
      SFX.run();
      out.innerHTML = "";
      const sc = new JavaConsole(out, input);
      current = sc;
      sc.write(`$ java ${prog.name}\n`, "con-sys");
      stopBtn.disabled = false;
      runBtn.textContent = "↻ RERUN";

      let exitCode = 0;
      try {
        await prog.run(sc);
      } catch (err) {
        if (err instanceof ProgramKilled) {
          if (current === sc) sc.write("\n[Program stopped]\n", "con-sys");
          return;
        }
        if (err instanceof JavaException) {
          sc.write(err.lines.join("\n") + "\n", "con-err");
          exitCode = 1;
        } else {
          throw err;
        }
      } finally {
        if (current === sc) {
          input.disabled = true;
          stopBtn.disabled = true;
        }
      }
      if (current === sc) {
        sc.write(`\nProcess finished with exit code ${exitCode}\n`, "con-sys");
        exitCode === 0 ? SFX.beep() : SFX.error();
      }
    });
  });
}
