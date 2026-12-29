import type { Module } from "./types";

export const javascriptCore: Module = {
  slug: "javascript-core",
  order: 8,
  title: "JavaScript Core",
  tagline: "The language that makes pages think",
  description:
    "Values, scope, functions, arrays and objects, the DOM, events, and asynchronous requests. The practical JavaScript you need before touching React or a backend.",
  icon: "braces",
  level: "beginner",
  lessons: [
    {
      slug: "values-and-functions",
      title: "Values, Scope & Functions",
      summary:
        "Learn how JavaScript stores values, why let and const replaced var, how functions and arrow functions differ, and what closures actually capture.",
      duration: 12,
      level: "beginner",
      objectives: [
        "Distinguish primitive types from objects and explain typeof quirks",
        "Choose between let, const, and (never) var",
        "Write function declarations, expressions, and arrow functions",
        "Predict what a closure captures",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>JavaScript has seven primitive types — <code>string</code>, <code>number</code>, <code>bigint</code>, <code>boolean</code>, <code>undefined</code>, <code>symbol</code>, and <code>null</code> — plus <strong>objects</strong> (arrays and functions included). Primitives are copied by value; objects are copied by <em>reference</em>, so two variables can point at the same array.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Values and declarations",
          code: `const title = "Tagling";     // cannot be reassigned
let count = 0;               // reassignable, block-scoped

count += 1;

typeof "hello";              // "string"
typeof 42;                   // "number"
typeof undefined;            // "undefined"
typeof null;                 // "object"  ← historical bug
Array.isArray([1, 2, 3]);    // true

// Objects are references
const a = [1, 2];
const b = a;
b.push(3);
console.log(a);              // [1, 2, 3]`,
        },
        {
          type: "text",
          html: `<p><strong>Scope</strong> decides where a variable is visible. <code>var</code> is function-scoped and hoists to the top of its function with the value <code>undefined</code>. <code>let</code> and <code>const</code> are block-scoped and sit in a <em>temporal dead zone</em> until their declaration runs — which prevents a whole class of bugs. Use <code>const</code> by default and switch to <code>let</code> only when you must reassign.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Functions and closures",
          code: `function add(a, b) {
  return a + b;
}

const double = (n) => n * 2;           // concise arrow
const nums = [1, 2, 3].map(double);    // [2, 4, 6]

// A closure: the inner function remembers the outer variable
function makeCounter(start = 0) {
  let value = start;
  return {
    increment: () => ++value,
    current: () => value,
  };
}

const counter = makeCounter(10);
counter.increment();  // 11
counter.increment();  // 12
counter.current();    // 12`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Closures capture variables, not snapshots",
          html: `<p>A closure keeps a live link to the outer binding. That is why a callback created with <code>let i</code> in a loop sees its own <code>i</code>, while callbacks sharing one <code>var i</code> all see the final value. If you need a snapshot of a value inside a closure, copy it into a new <code>const</code> first.</p>`,
        },
        {
          type: "note",
          tone: "warning",
          title: "Return early, compare strictly",
          html: `<p>Prefer <code>===</code> and <code>!==</code> over <code>==</code> so types are never silently coerced. Guard invalid input at the top of a function with an early <code>return</code> instead of nesting the happy path inside <code>if</code> blocks.</p>`,
        },
      ],
      exercise: {
        title: "Write a tiny counter factory",
        instructions:
          "Implement makeCounter(start): it returns an object with two arrow functions — add(n) which increases the private total by n and returns the new total, and value() which returns the current total. The total must not be reachable from outside except through those two methods.",
        starterCode: `function makeCounter(start = 0) {
  // your code here
}

const c = makeCounter(5);
console.log(c.add(3)); // 8
console.log(c.value()); // 8`,
        solution: `function makeCounter(start = 0) {
  let total = start;
  return {
    add: (n) => {
      total += n;
      return total;
    },
    value: () => total,
  };
}

const c = makeCounter(5);
console.log(c.add(3)); // 8
console.log(c.value()); // 8`,
        hints: [
          "Declare the running total with let inside makeCounter.",
          "Return an object whose methods are arrow functions that read and update that variable.",
          "Each call to makeCounter should create a fresh, independent total.",
        ],
      },
      keyTakeaways: [
        "const prevents reassignment, not mutation; objects are copied by reference.",
        "let and const are block-scoped; avoid var.",
        "Arrow functions inherit this and shine as short callbacks.",
        "Closures capture live bindings from their defining scope.",
      ],
      keywords: ["javascript", "values", "types", "let", "const", "scope", "functions", "arrow functions", "closures"],
    },
    {
      slug: "arrays-objects-and-es6",
      title: "Arrays, Objects & Modern Syntax",
      summary:
        "Transform lists with map, filter, reduce, and find; model data with objects; and use destructuring, spread, optional chaining, and ES modules to keep code tidy.",
      duration: 13,
      level: "beginner",
      objectives: [
        "Use map, filter, reduce, find, and some without mutating the source",
        "Read and write object properties safely with optional chaining",
        "Use destructuring, spread, and rest for cleaner data handling",
        "Split code into modules with import and export",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Most application code is shaping data: turning an API response into rows, filtering a list, or computing a total. Arrays come with methods that <strong>return new arrays</strong> instead of mutating the original, which keeps your data predictable.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "The array toolbox",
          code: `const lessons = [
  { title: "Flexbox", minutes: 14, done: true },
  { title: "Grid", minutes: 15, done: true },
  { title: "Promises", minutes: 18, done: false },
];

const titles = lessons.map((l) => l.title);            // new array of strings
const finished = lessons.filter((l) => l.done);         // subset
const totalMinutes = lessons.reduce((sum, l) => sum + l.minutes, 0); // 47
const next = lessons.find((l) => !l.done);              // { title: "Promises", … }
const allDone = lessons.every((l) => l.done);           // false
const anyDone = lessons.some((l) => l.done);            // true

// sort returns a new array when you copy first
const byLength = [...lessons].sort((a, b) => a.minutes - b.minutes);`,
        },
        {
          type: "code",
          language: "js",
          title: "Destructuring, spread, and optional chaining",
          code: `const learner = { name: "Ada", xp: 120, progress: { done: 4 } };

// Object destructuring with defaults and renaming
const { name, xp = 0, progress: { done } = {} } = learner;

// Array destructuring
const [first, second = "fallback"] = ["a"];

// Spread copies (shallow) — perfect for immutable updates
const updated = { ...learner, xp: learner.xp + 25 };
const nextList = [...lessons, { title: "SQL", minutes: 12, done: false }];

// Rest collects the leftovers
const { progress, ...profile } = learner;

// Optional chaining & nullish coalescing
const streak = learner.stats?.streak ?? 0;   // 0 when missing, not undefined`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Do not mutate state in place",
          html: `<p>In React (and any modern UI code) updating an array or object by mutation often fails to trigger a re-render. Build a new object or array with spread, <code>map</code>, or <code>filter</code> instead.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "ES modules",
          code: `// lib/math.js
export const TAX_RATE = 0.075;
export function withTax(price) {
  return price * (1 + TAX_RATE);
}
export default function formatCurrency(amount) {
  return "$" + amount.toFixed(2);
}

// app.js
import formatCurrency, { withTax, TAX_RATE } from "./lib/math.js";
console.log(formatCurrency(withTax(20)));`,
        },
      ],
      exercise: {
        title: "Board-game scoreboard",
        instructions:
          "Given the players array, build an array of strings for players with at least 10 points, sorted from highest to lowest score, each formatted as \"Name: score\". Use filter, a non-mutating sort, and map. Do not change the original array.",
        starterCode: `const players = [
  { name: "Ada", score: 12 },
  { name: "Pip", score: 7 },
  { name: "Lin", score: 18 },
];

const leaderboard = players; // replace me

console.log(leaderboard); // ["Lin: 18", "Ada: 12"]`,
        solution: `const players = [
  { name: "Ada", score: 12 },
  { name: "Pip", score: 7 },
  { name: "Lin", score: 18 },
];

const leaderboard = players
  .filter((p) => p.score >= 10)
  .sort((a, b) => b.score - a.score)
  .map((p) => p.name + ": " + p.score);

console.log(leaderboard); // ["Lin: 18", "Ada: 12"]`,
        hints: [
          "filter((p) => p.score >= 10) removes Pip.",
          "Copy before sorting so players keeps its original order: [...players].sort(...)",
          "map((p) => p.name + \": \" + p.score) formats each entry.",
        ],
      },
      keyTakeaways: [
        "map, filter, reduce, find, some, and every return values instead of mutating.",
        "Spread and destructuring make immutable updates and options objects readable.",
        "Optional chaining (?.) and nullish coalescing (??) handle missing data safely.",
        "ES modules share code explicitly with import/export.",
      ],
      keywords: ["javascript", "arrays", "objects", "map", "filter", "reduce", "destructuring", "spread", "optional chaining", "modules"],
    },
    {
      slug: "dom-events",
      title: "The DOM & Events",
      summary:
        "Select elements, create and update nodes safely, listen for user events, and use delegation so dynamic lists keep working as they change.",
      duration: 14,
      level: "intermediate",
      objectives: [
        "Select and update elements with querySelector, textContent, and classList",
        "Create and insert nodes without innerHTML injection risks",
        "Respond to events, cancel default behavior, and read form data",
        "Use event delegation on a parent element",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>The browser parses your HTML into the <strong>DOM</strong> — a tree of element objects. JavaScript can query that tree, create nodes, and listen for events. Scripts placed with <code>defer</code> (or <code>type="module"</code>) run after the HTML has been parsed, so the elements already exist.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Select, read, and update",
          code: `const list = document.querySelector("#todo-list");        // first match or null
const items = document.querySelectorAll("#todo-list li"); // static NodeList

// Safe text update: content is never parsed as HTML
document.querySelector("h1").textContent = "Today's tasks";

// Toggle classes instead of poking inline styles
const badge = document.querySelector(".badge");
badge.classList.toggle("is-done", true);

// Create and append an element
const li = document.createElement("li");
li.textContent = "Ship the landing page";
li.dataset.id = "task-42";
list.append(li);

// Read data-* attributes
li.dataset.id; // "task-42"`,
        },
        {
          type: "note",
          tone: "warning",
          title: "textContent vs innerHTML",
          html: `<p><code>textContent</code> treats your string as plain text. <code>innerHTML</code> parses it as markup — convenient for trusted templates, dangerous with anything a user typed. Setting <code>innerHTML</code> from input is the classic DOM XSS bug. Use <code>textContent</code> and <code>createElement</code> for user data.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Listen, delegate, and handle forms",
          code: `const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");

form.addEventListener("submit", (event) => {
  event.preventDefault();            // stop the full-page reload
  const text = input.value.trim();
  if (!text) return;

  const li = document.createElement("li");
  li.textContent = text;
  list.append(li);
  form.reset();
});

// Event delegation: one listener handles every current and future button
list.addEventListener("click", (event) => {
  const button = event.target.closest("button.delete");
  if (!button) return;
  button.closest("li")?.remove();
});`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Use the right element",
          html: `<p>Handlers on real <code>&lt;button&gt;</code> elements work with mouse, touch, Enter, and Space for free. A clickable <code>div</code> needs <code>tabindex</code>, a role, and keydown handling to match — so just use a button.</p>`,
        },
        {
          type: "demo",
          title: "A working mini list",
          description: "Submit adds an item, clicking an item toggles done, and the delete button removes it — all with a handful of listeners.",
          html: `<form id="f"><input id="i" placeholder="Add a topic…" aria-label="New topic"><button>Add</button></form>
<ul id="l" aria-live="polite"></ul>`,
          css: `body { font-family: system-ui; padding: 1rem; }
form { display: flex; gap: .5rem; }
input { flex: 1; padding: .45rem .6rem; border: 1px solid #9aa39e; border-radius: 8px; }
button { padding: .45rem .8rem; border: 0; border-radius: 8px; background: #0d2420; color: #fff; cursor: pointer; }
ul { list-style: none; padding: 0; margin: .75rem 0 0; display: grid; gap: .4rem; }
li { display: flex; justify-content: space-between; gap: .5rem; padding: .45rem .65rem; background: #fff; border: 1px solid #cfd6d1; border-radius: 8px; }
li.done span { text-decoration: line-through; opacity: .55; }`,
          js: `const f = document.querySelector("#f"), i = document.querySelector("#i"), l = document.querySelector("#l");
f.addEventListener("submit", (e) => {
  e.preventDefault();
  const t = i.value.trim(); if (!t) return;
  const li = document.createElement("li");
  const s = document.createElement("span"); s.textContent = t;
  const d = document.createElement("button"); d.textContent = "×"; d.setAttribute("aria-label", "Delete " + t);
  li.append(s, d); l.append(li); f.reset();
});
l.addEventListener("click", (e) => {
  const li = e.target.closest("li"); if (!li) return;
  if (e.target.tagName === "BUTTON") li.remove(); else li.classList.toggle("done");
});`,
          height: 240,
        },
      ],
      exercise: {
        title: "Count characters as you type",
        instructions:
          "Listen for the input event on #bio and write the current length into #count as \"N characters\". Also disable the submit button when the trimmed text is empty. Do not use innerHTML.",
        starterCode: `<textarea id="bio" maxlength="120"></textarea>
<p id="count">0 characters</p>
<button id="save">Save</button>

<script>
  // your code
</script>`,
        solution: `<textarea id="bio" maxlength="120"></textarea>
<p id="count">0 characters</p>
<button id="save">Save</button>

<script>
  const bio = document.querySelector("#bio");
  const count = document.querySelector("#count");
  const save = document.querySelector("#save");

  bio.addEventListener("input", () => {
    const length = bio.value.length;
    count.textContent = length + " characters";
    save.disabled = bio.value.trim().length === 0;
  });
</script>`,
        hints: [
          "Use bio.addEventListener(\"input\", …) so it updates on every keystroke.",
          "bio.value.length gives the number of characters.",
          "save.disabled = bio.value.trim().length === 0",
        ],
      },
      keyTakeaways: [
        "Use textContent and createElement for user data; avoid innerHTML with untrusted strings.",
        "classList, dataset, and hidden are safer than editing style strings.",
        "cancel default behavior with preventDefault() and read values from form controls.",
        "Event delegation keeps dynamic lists working with a single listener.",
      ],
      keywords: ["javascript", "dom", "querySelector", "events", "addEventListener", "delegation", "forms", "preventDefault"],
    },
    {
      slug: "async-and-fetch",
      title: "Async, Promises & fetch",
      summary:
        "Network requests take time. Learn how promises represent future values, how async/await makes them readable, and how to fetch data with honest loading and error states.",
      duration: 15,
      level: "intermediate",
      objectives: [
        "Explain what a Promise is and the three states it can be in",
        "Use async/await with try/catch for readable request code",
        "Check response.ok and parse JSON with fetch",
        "Run requests in parallel with Promise.all and cancel stale ones",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>JavaScript runs on a single thread. To wait for slow work — a network request, a timer, reading a file — it uses <strong>Promises</strong>: objects that represent a value that will exist later. A promise is <em>pending</em>, then either <em>fulfilled</em> with a value or <em>rejected</em> with an error. <code>async</code> and <code>await</code> let you write that flow like ordinary synchronous code.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "async/await with honest error handling",
          code: `async function loadLearners() {
  try {
    const res = await fetch("https://api.example.com/leaderboard");
    if (!res.ok) {
      throw new Error("Request failed: " + res.status);
    }
    const data = await res.json();
    return data.entries;
  } catch (error) {
    console.error("Could not load leaderboard:", error);
    throw error; // let the caller show an error state
  }
}`,
        },
        {
          type: "note",
          tone: "warning",
          title: "fetch does not reject on 404 or 500",
          html: `<p><code>fetch</code> only rejects when the network itself fails. An HTTP 404 or 500 still resolves normally, with <code>res.ok === false</code>. Always check <code>res.ok</code> before calling <code>res.json()</code>, or your UI will treat error pages as data.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Parallel work, sequencing, and cancellation",
          code: `// Parallel: start both, then await together
const [stats, lessons] = await Promise.all([
  fetch("/api/stats").then((r) => r.json()),
  fetch("/api/courses").then((r) => r.json()),
]);

// Sequential: the second request needs the first result
const user = await fetch("/api/me").then((r) => r.json());
const drafts = await fetch("/api/drafts?author=" + user.id).then((r) => r.json());

// Cancel a request that is no longer needed (e.g. stale search)
const controller = new AbortController();
fetch("/api/search?q=flex", { signal: controller.signal });
// controller.abort();  ← call when the query changes or the view closes`,
        },
        {
          type: "code",
          language: "js",
          title: "Driving UI states",
          code: `let state = "idle"; // "idle" | "loading" | "success" | "error"

async function search(query) {
  state = "loading";
  try {
    const res = await fetch("/api/search?q=" + encodeURIComponent(query));
    if (!res.ok) throw new Error("Search failed");
    const { results } = await res.json();
    state = "success";
    render(results);
  } catch {
    state = "error";
    renderError("Search is unavailable right now. Try again.");
  }
}`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Never fake success",
          html: `<p>When a request fails, show that it failed and offer a retry. A spinner that never ends or placeholder data that looks real erodes trust faster than an honest error message.</p>`,
        },
      ],
      exercise: {
        title: "Fetch with retry-friendly errors",
        instructions:
          "Complete loadQuote(): fetch the JSON, throw a descriptive Error when the response is not ok, return the parsed object on success, and rethrow so callers can show an error state. Then call it with try/catch and log either the quote text or the error message.",
        starterCode: `async function loadQuote() {
  // your code
}

try {
  const quote = await loadQuote();
  console.log(quote.text);
} catch (error) {
  console.log("Failed:", error.message);
}`,
        solution: `async function loadQuote() {
  const res = await fetch("https://api.example.com/quote");
  if (!res.ok) {
    throw new Error("Quote request failed with status " + res.status);
  }
  const data = await res.json();
  if (typeof data?.text !== "string") {
    throw new Error("Quote response was not in the expected format");
  }
  return data;
}

try {
  const quote = await loadQuote();
  console.log(quote.text);
} catch (error) {
  console.log("Failed:", error.message);
}`,
        hints: [
          "fetch resolves even for 404/500 — check res.ok and throw when it is false.",
          "await res.json() parses the body; validate at least one expected field.",
          "Re-throw or let the error propagate so the catch block runs.",
        ],
      },
      keyTakeaways: [
        "A promise is pending, then fulfilled or rejected; async/await is syntax over promises.",
        "fetch only rejects on network errors — always check res.ok.",
        "Use Promise.all for independent requests and sequential await when one depends on another.",
        "Model loading, success, and error states explicitly; never fake a successful result.",
      ],
      keywords: ["javascript", "async", "await", "promises", "fetch", "try catch", "Promise.all", "AbortController"],
    },
  ],
};
