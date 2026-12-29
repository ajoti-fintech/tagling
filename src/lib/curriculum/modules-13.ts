import type { Module } from "./types";

export const react: Module = {
  slug: "react",
  order: 9,
  title: "React: Components & State",
  tagline: "Build interfaces out of small, reusable pieces",
  description:
    "Components, JSX, props, state, events, effects, data fetching, and the mental model for composing React apps that stay understandable as they grow.",
  icon: "atom",
  level: "intermediate",
  lessons: [
    {
      slug: "components-and-jsx",
      title: "Components, JSX & Props",
      summary:
        "A React app is a tree of components that return markup. Learn JSX rules, passing data with props, rendering lists with stable keys, and keeping components pure.",
      duration: 13,
      level: "beginner",
      objectives: [
        "Write function components that return JSX",
        "Translate HTML habits to JSX (className, htmlFor, expressions)",
        "Pass data and callbacks through props with TypeScript types",
        "Render lists with stable keys",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>React splits the UI into <strong>components</strong>: functions that take inputs (<code>props</code>) and return <strong>JSX</strong> — a syntax that looks like HTML inside JavaScript. React calls your components, compares the returned tree with the previous one, and updates only the parts of the real DOM that changed.</p>`,
        },
        {
          type: "code",
          language: "jsx",
          title: "A first component with typed props",
          code: `type BadgeProps = {
  label: string;
  tone?: "neutral" | "accent" | "good";
};

export function Badge({ label, tone = "neutral" }: BadgeProps) {
  return <span className={"badge badge--" + tone}>{label}</span>;
}

export default function LessonCard() {
  const title = "Flexbox";
  const done = true;

  return (
    <article className="card">
      <h2>{title}</h2>
      {done && <Badge label="Completed" tone="good" />}
      <p>Minutes: {14 * 1}</p>
    </article>
  );
}`,
        },
        {
          type: "text",
          html: `<p>JSX has a few rules that differ from HTML: use <code>className</code> instead of <code>class</code> and <code>htmlFor</code> instead of <code>for</code>; every tag must be closed (<code>&lt;img /&gt;</code>, <code>&lt;br /&gt;</code>); a component must return a single root — use a fragment <code>&lt;&gt;…&lt;/&gt;</code> to group siblings without adding a wrapper element; and anything inside braces is a JavaScript expression, not a statement.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Components must be pure",
          html: `<p>A component should compute its output only from props and state. Do not modify values that existed before the render, and never mutate props. Pure components are predictable and safe for React to re-run.</p>`,
        },
        {
          type: "code",
          language: "jsx",
          title: "Lists and keys",
          code: `const lessons = [
  { id: "css-1", title: "Cascade" },
  { id: "css-2", title: "Box model" },
  { id: "js-1", title: "Closures" },
];

export function LessonList() {
  return (
    <ul>
      {lessons.map((lesson) => (
        <li key={lesson.id}>{lesson.title}</li>
      ))}
    </ul>
  );
}`,
        },
        {
          type: "text",
          html: `<p><strong>Keys</strong> tell React which item is which between renders. Use a stable unique id from your data. Array indexes are acceptable only for static lists that never reorder, insert, or delete — otherwise state can get attached to the wrong row.</p>`,
        },
        {
          type: "note",
          tone: "info",
          title: "Composition over configuration",
          html: `<p>Pass elements as <code>children</code> to build layouts: <code>&lt;Card&gt;&lt;h3&gt;Title&lt;/h3&gt;&lt;p&gt;Body&lt;/p&gt;&lt;/Card&gt;</code>. The Card component just renders <code>{children}</code> inside its styled wrapper, so it works with any content.</p>`,
        },
      ],
      exercise: {
        title: "A reusable Tag component",
        instructions:
          "Write a Tag component that accepts children and an optional color prop (default \"ink\"). Render it inside a list of three tags using stable keys. Apply the class \"tag tag--\" followed by the color.",
        starterCode: `function Tag({ children, color = "ink" }) {
  // return a span with className "tag tag--" + color
}

const tags = [
  { id: "t1", label: "HTML", color: "vermilion" },
  { id: "t2", label: "CSS", color: "sky" },
  { id: "t3", label: "React" },
];

export default function App() {
  return <div>{/* map the tags */}</div>;
}`,
        solution: `function Tag({ children, color = "ink" }) {
  return <span className={"tag tag--" + color}>{children}</span>;
}

const tags = [
  { id: "t1", label: "HTML", color: "vermilion" },
  { id: "t2", label: "CSS", color: "sky" },
  { id: "t3", label: "React" },
];

export default function App() {
  return (
    <div>
      {tags.map((tag) => (
        <Tag key={tag.id} color={tag.color}>{tag.label}</Tag>
      ))}
    </div>
  );
}`,
        hints: [
          "Use className, not class, in JSX.",
          "Pass children between the opening and closing tags: <Tag>HTML</Tag>.",
          "When tag.color is undefined, the default parameter kicks in — no extra code needed.",
        ],
      },
      keyTakeaways: [
        "Components are functions that turn props into JSX.",
        "JSX uses className, htmlFor, self-closing tags, and fragments.",
        "Props are read-only inputs; children is just another prop.",
        "Lists need stable keys so React can track items across renders.",
      ],
      keywords: ["react", "jsx", "components", "props", "children", "keys", "lists", "fragments"],
    },
    {
      slug: "state-and-events",
      title: "State & Events",
      summary:
        "State is memory that survives a render. Use useState to make components interactive, handle events, control form inputs, and derive values instead of duplicating them.",
      duration: 14,
      level: "beginner",
      objectives: [
        "Declare and update state with useState",
        "Use functional updaters for state that depends on the previous value",
        "Build controlled form inputs",
        "Compute derived values during render instead of storing them",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Props flow down from parents and cannot be changed by the component receiving them. When a component needs to remember something over time — a counter, an open menu, what the user typed — it uses <strong>state</strong> via the <code>useState</code> hook. Calling the setter schedules a re-render with the new value.</p>`,
        },
        {
          type: "code",
          language: "jsx",
          title: "State and event handlers",
          code: `import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <section>
      <p aria-live="polite">Count: {count}</p>
      <button onClick={() => setCount((c) => c + 1)}>Add one</button>
      <button onClick={() => setCount((c) => c + 1)}>Add another</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </section>
  );
}`,
        },
        {
          type: "text",
          html: `<p>Pass a function to an event handler — <code>onClick={handleClick}</code> — not a function call. When the new state depends on the old state, use the <strong>functional updater</strong> <code>setCount((c) =&gt; c + 1)</code>. React batches updates within one event, so two calls reading the same stale <code>count</code> would otherwise both compute the same number.</p>`,
        },
        {
          type: "code",
          language: "jsx",
          title: "Controlled inputs and derived values",
          code: `import { useState } from "react";

export function SignupForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const isValid = email.includes("@") && email.includes("."); // derived

  function handleSubmit(event) {
    event.preventDefault();
    if (!isValid) return;
    setSubmitted(true);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        aria-invalid={!isValid && email.length > 0}
      />
      <button type="submit" disabled={!isValid}>Join</button>
      {submitted && <p role="status">Welcome aboard!</p>}
    </form>
  );
}`,
        },
        {
          type: "note",
          tone: "warning",
          title: "State updates are not immediate",
          html: `<p><code>setEmail(next)</code> schedules a render; the <code>email</code> variable in the current run does not change. Read from the event target or compute the next value first if you need it right away. Never mutate an array or object in state — create a new one with spread, <code>map</code>, or <code>filter</code>.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Derive, don't duplicate",
          html: `<p>If a value can be calculated from existing state or props (<code>isValid</code>, <code>filteredItems</code>, <code>total</code>), compute it during render. Storing it in another state adds a synchronization bug waiting to happen.</p>`,
        },
      ],
      exercise: {
        title: "Todo list with add and toggle",
        instructions:
          "Complete the component: typing in the input updates text; submitting adds a new todo object with a unique id and done: false using a functional state update; clicking a todo toggles its done flag with map. Clear the input after adding.",
        starterCode: `function TodoApp() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState([{ id: 1, text: "Learn useState", done: true }]);

  function addTodo(event) {
    event.preventDefault();
    // if text is empty, return
    // add { id: Date.now(), text, done: false } at the end
  }

  function toggle(id) {
    // map todos, flip done for the matching id
  }

  return (
    <form onSubmit={addTodo}>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit">Add</button>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id} onClick={() => toggle(todo.id)}>{todo.text}</li>
        ))}
      </ul>
    </form>
  );
}`,
        solution: `function TodoApp() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState([{ id: 1, text: "Learn useState", done: true }]);

  function addTodo(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setTodos((prev) => [...prev, { id: Date.now(), text: trimmed, done: false }]);
    setText("");
  }

  function toggle(id) {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)),
    );
  }

  return (
    <form onSubmit={addTodo}>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit">Add</button>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id} onClick={() => toggle(todo.id)}>{todo.text}</li>
        ))}
      </ul>
    </form>
  );
}`,
        hints: [
          "setTodos((prev) => [...prev, newTodo]) appends without mutating.",
          "Toggle returns a new object for the matching id: todo.id === id ? { ...todo, done: !todo.done } : todo.",
          "Call setText(\"\") after adding so the input clears.",
        ],
      },
      keyTakeaways: [
        "useState returns the current value and a setter that triggers a re-render.",
        "Use functional updates when the next state depends on the previous state.",
        "Controlled inputs keep React state as the single source of truth.",
        "Derive computed values during render rather than storing duplicates in state.",
      ],
      keywords: ["react", "usestate", "state", "events", "controlled inputs", "forms", "derived state"],
    },
    {
      slug: "effects-and-data",
      title: "Effects & Data Fetching",
      summary:
        "Some work happens outside rendering: fetching data, subscribing to events, timers. Learn useEffect, dependency arrays, cleanup, and fetching with loading and error states.",
      duration: 15,
      level: "intermediate",
      objectives: [
        "Identify when an effect is actually needed",
        "Control when effects run with dependency arrays",
        "Clean up subscriptions, timers, and in-flight requests",
        "Render honest loading, error, and empty states",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Rendering should be pure, but real apps need to synchronize with things outside React: network requests, browser APIs, timers. <code>useEffect</code> lets you run that code <em>after</em> React commits the render. If a value can be computed from props or state, you do not need an effect — compute it during render instead.</p>`,
        },
        {
          type: "code",
          language: "jsx",
          title: "Fetching data with cleanup",
          code: `import { useEffect, useState } from "react";

export function LessonCount() {
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | error | ready

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch("https://api.example.com/stats", { signal: controller.signal });
        if (!res.ok) throw new Error("Request failed");
        const data = await res.json();
        setStats(data);
        setStatus("ready");
      } catch (error) {
        if (error.name === "AbortError") return;
        setStatus("error");
      }
    }

    load();
    return () => controller.abort(); // cleanup when the component unmounts or deps change
  }, []); // empty array → run once after mount

  if (status === "loading") return <p>Loading stats…</p>;
  if (status === "error") return <p role="alert">Stats are unavailable right now.</p>;
  return <p>{stats.lessons} lessons, {stats.modules} modules</p>;
}`,
        },
        {
          type: "text",
          html: `<p>The <strong>dependency array</strong> controls re-running. <code>[]</code> runs once after mount. <code>[query]</code> re-runs whenever <code>query</code> changes — and the cleanup runs first, aborting the previous request so a slow earlier response can never overwrite a newer one. Omitting the array runs after every render, which is rarely what you want.</p>`,
        },
        {
          type: "table",
          head: ["You want to…", "Dependency array", "Cleanup"],
          rows: [
            ["Fetch once on mount", "[]", "Abort the request"],
            ["React to a changing value", "[value]", "Undo the previous subscription / abort the previous request"],
            ["Listen to a DOM event or interval", "[] (or relevant deps)", "removeEventListener / clearInterval"],
            ["Transform data for display", "No effect — compute during render", "—"],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: "StrictMode runs effects twice in development",
          html: `<p>In development, React intentionally mounts, unmounts, and remounts components to reveal missing cleanup. If your effect does not clean up properly you will see duplicated requests or flickering. Write cleanup and you will not notice.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Every request has three outcomes",
          html: `<p>Design for success, failure, and waiting before you wire the data. Showing a fake empty state while loading — or a spinner forever after an error — makes users think your app is broken when it is only slow or offline.</p>`,
        },
      ],
      exercise: {
        title: "Search a list by query",
        instructions:
          "Write a UserSearch component: an input bound to query; an effect with [query] dependencies that resets status to \"loading\", calls fetch(\"https://api.example.com/users?q=\" + encodeURIComponent(query)), checks res.ok, stores data.items, and on failure sets status to \"error\". Include an AbortController cleanup.",
        starterCode: `import { useEffect, useState } from "react";

export function UserSearch() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("idle");

  // add useEffect here

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {/* render loading / error / list */}
    </div>
  );
}`,
        solution: `import { useEffect, useState } from "react";

export function UserSearch() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");

    fetch("https://api.example.com/users?q=" + encodeURIComponent(query), {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Search failed");
        return res.json();
      })
      .then((data) => {
        setItems(data.items);
        setStatus("ready");
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setStatus("error");
      });

    return () => controller.abort();
  }, [query]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {status === "loading" && <p>Loading…</p>}
      {status === "error" && <p role="alert">Search is unavailable right now.</p>}
      {status === "ready" && (
        <ul>
          {items.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}`,
        hints: [
          "Put [query] in the dependency array so each keystroke triggers a new request.",
          "Return () => controller.abort() from the effect to cancel stale requests.",
          "Ignore AbortError in catch so cancelled requests do not show as failures.",
        ],
      },
      keyTakeaways: [
        "Effects synchronize React with external systems; derive everything else during render.",
        "The dependency array decides when an effect re-runs.",
        "Return a cleanup function to abort requests, clear timers, and remove listeners.",
        "Model loading, error, empty, and success states explicitly.",
      ],
      keywords: ["react", "useeffect", "data fetching", "fetch", "abortcontroller", "cleanup", "dependencies", "loading states"],
    },
    {
      slug: "thinking-in-components",
      title: "Thinking in Components",
      summary:
        "Great React code is mostly good decisions about where state lives. Learn to lift state, compose components, extract custom hooks, and follow the Rules of Hooks.",
      duration: 14,
      level: "intermediate",
      objectives: [
        "Decide where each piece of state should live",
        "Lift state up to share it between siblings",
        "Extract reusable logic into custom hooks",
        "Apply the Rules of Hooks and choose keys correctly",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Before writing a component, list the pieces of the UI and the data each one needs. Then ask one question for every changing value: <strong>which component owns it?</strong> State belongs in the closest common parent of every component that needs it, or in the component itself if nobody else cares.</p>`,
        },
        {
          type: "code",
          language: "jsx",
          title: "Lifting state up",
          code: `import { useState } from "react";

function FilterInput({ value, onChange }) {
  return (
    <input
      aria-label="Filter lessons"
      placeholder="Filter lessons…"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function LessonList({ filter }) {
  const all = ["Cascade", "Flexbox", "Grid", "Promises"];
  const visible = all.filter((title) => title.toLowerCase().includes(filter.toLowerCase()));

  return (
    <ul>
      {visible.map((title) => (
        <li key={title}>{title}</li>
      ))}
    </ul>
  );
}

export default function LessonBrowser() {
  const [filter, setFilter] = useState("");
  return (
    <>
      <FilterInput value={filter} onChange={setFilter} />
      <LessonList filter={filter} />
    </>
  );
}`,
        },
        {
          type: "text",
          html: `<p>Both children need the same <code>filter</code>, so it lives in their parent <code>LessonBrowser</code>. The input becomes controlled through props; the list receives the value read-only. Data flows down, events flow up.</p>`,
        },
        {
          type: "code",
          language: "jsx",
          title: "A custom hook",
          code: `import { useEffect, useState } from "react";

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage unavailable — keep working in memory
    }
  }, [key, value]);

  return [value, setValue];
}

// Usage: const [theme, setTheme] = useLocalStorage("tagling-theme", "light");`,
        },
        {
          type: "note",
          tone: "warning",
          title: "Rules of Hooks",
          html: `<p>Only call hooks at the <strong>top level</strong> of a component or another hook — never inside conditions, loops, or nested functions. React matches hooks by call order, so conditional hooks corrupt state. Custom hooks are just functions whose names start with <code>use</code> and that call other hooks.</p>`,
        },
        {
          type: "table",
          head: ["Smell", "Better move"],
          rows: [
            ["Two sibling components need the same value", "Lift the state to their common parent and pass value + setter down"],
            ["A component has five useState calls for one form", "Group related fields into one state object, or extract a custom hook"],
            ["Copy-pasting fetch + loading logic", "Extract a custom hook like useFetch or useLocalStorage"],
            ["Passing props through three layers that do not use them", "Compose children differently, or reach for context for truly app-wide values"],
            ["Storing filtered lists in state", "Keep the source list in state and filter during render"],
          ],
        },
      ],
      exercise: {
        title: "Design the state shape",
        instructions:
          "A shopping cart shows a list of items and a total. Currently items, itemCount, and total are three separate useState calls kept in sync by hand. Rewrite it so only the items array is state, and itemCount and total are derived during render. Add a button that increases the quantity of the first item immutably.",
        starterCode: `import { useState } from "react";

export default function Cart() {
  const [items, setItems] = useState([
    { id: 1, name: "Sticker pack", price: 4, qty: 1 },
    { id: 2, name: "Notebook", price: 9, qty: 2 },
  ]);
  const [itemCount, setItemCount] = useState(3);
  const [total, setTotal] = useState(22);

  return (
    <div>
      <p>{itemCount} items · \${total}</p>
      <button>Add one sticker pack</button>
    </div>
  );
}`,
        solution: `import { useState } from "react";

export default function Cart() {
  const [items, setItems] = useState([
    { id: 1, name: "Sticker pack", price: 4, qty: 1 },
    { id: 2, name: "Notebook", price: 9, qty: 2 },
  ]);

  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  function addStickerPack() {
    setItems((prev) =>
      prev.map((item) => (item.id === 1 ? { ...item, qty: item.qty + 1 } : item)),
    );
  }

  return (
    <div>
      <p>{itemCount} items · \${total}</p>
      <button onClick={addStickerPack}>Add one sticker pack</button>
    </div>
  );
}`,
        hints: [
          "Delete the itemCount and total useState calls — they are derived data.",
          "Compute both with items.reduce during render.",
          "Update qty by mapping to a new object for the matching id.",
        ],
      },
      keyTakeaways: [
        "State lives in the closest common parent of the components that need it.",
        "Data flows down through props; events flow up through callbacks.",
        "Extract reusable stateful logic into custom hooks that start with use.",
        "Call hooks only at the top level, and keep derived data out of state.",
      ],
      keywords: ["react", "state", "lifting state", "custom hooks", "rules of hooks", "composition", "useLocalStorage"],
    },
  ],
};
