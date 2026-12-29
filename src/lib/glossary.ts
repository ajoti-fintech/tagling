export interface GlossaryTerm {
  slug: string;
  term: string;
  /** One-liner shown in lists. */
  short: string;
  simple: string;
  technical: string;
  example: string;
  related: string[];
  category:
    | "Core"
    | "Semantics"
    | "Forms"
    | "Accessibility"
    | "Scripting"
    | "Components"
    | "Media"
    | "CSS"
    | "JavaScript"
    | "React"
    | "Backend"
    | "Database"
    | "Deploy";
}

export const glossaryTerms: GlossaryTerm[] = [
  {
    slug: "doctype",
    term: "DOCTYPE",
    short: "The first line that switches browsers into standards mode.",
    simple:
      "Think of it as telling the browser “read this page with modern rules, not 1995 rules.” Without it, browsers imitate ancient bugs — layouts behave unpredictably.",
    technical:
      "<!DOCTYPE html> is a required preamble, not an element. It triggers no-quirks (standards) mode per the HTML Standard. Legacy doctypes trigger quirks or limited-quirks modes with different layout and CSS rules.",
    example: `<!DOCTYPE html>\n<html lang="en">…`,
    related: ["dom", "viewport", "valid-html"],
    category: "Core",
  },
  {
    slug: "dom",
    term: "DOM",
    short: "The live object tree the browser builds from your HTML.",
    simple:
      "When the browser reads your HTML, it builds a family tree of objects in memory. JavaScript can rearrange that tree, and the page updates instantly.",
    technical:
      "The Document Object Model is a language-neutral tree interface: Document → Element → Text nodes. Parsing is tokenization → tree construction; script and CSS can mutate nodes, triggering recalculation of styles, layout, and paint.",
    example: `const el = document.querySelector("h1");\nel.textContent = "Updated live";`,
    related: ["doctype", "shadow-dom", "custom-elements"],
    category: "Core",
  },
  {
    slug: "semantic-html",
    term: "Semantic HTML",
    short: "Choosing elements that describe meaning, not appearance.",
    simple:
      "Instead of twelve <div>s, you use <nav>, <article>, and <button> — so browsers, screen readers, and search engines understand what every part of your page IS.",
    technical:
      "Semantic elements carry implicit ARIA roles and behaviors: <nav> exposes the navigation landmark, <button> is focusable and Enter/Space-operable. Semantics feed the accessibility tree, search extraction, and reader modes.",
    example: `<nav aria-label="Primary">…</nav>\n<main><article>…</article></main>`,
    related: ["landmarks", "aria", "accessibility-tree"],
    category: "Semantics",
  },
  {
    slug: "landmarks",
    term: "Landmarks",
    short: "Named regions (nav, main…) that assistive tech can jump between.",
    simple:
      "Landmarks are chapter headings for your page's layout. Screen-reader users hop between them instead of reading everything from the top.",
    technical:
      "banner (header), navigation, main, complementary (aside), contentinfo (footer), search, form, and region (labeled section) roles define landmarks. Duplicated landmarks require accessible names via aria-label/labelledby.",
    example: `<header>…</header>\n<main>…</main>\n<aside aria-label="Related">…</aside>`,
    related: ["semantic-html", "aria", "search-element"],
    category: "Semantics",
  },
  {
    slug: "aria",
    term: "ARIA",
    short: "Accessibility attributes for when HTML alone can't express a widget.",
    simple:
      "A patch language that tells screen readers things like “this div is actually a button.” Rule one: if a real element does the job, use it instead.",
    technical:
      "WAI-ARIA defines roles, states, and properties that modify the accessibility tree — never behavior. aria-label names, aria-describedby details, aria-live announces changes; incorrect ARIA creates false, broken affordances.",
    example: `<button aria-label="Close dialog">\n  <svg aria-hidden="true">…</svg>\n</button>`,
    related: ["accessibility-tree", "aria-live", "semantic-html"],
    category: "Accessibility",
  },
  {
    slug: "accessibility-tree",
    term: "Accessibility Tree",
    short: "The distilled role/name/state tree screen readers actually consume.",
    simple:
      "Behind the page you see, the browser builds a simplified summary: “button named Save, checkbox named Newsletter — checked.” That's what screen readers speak.",
    technical:
      "Computed from DOM + CSS (display:none removes nodes; aria-hidden prunes), each accessible object exposes role, accessible name (computed from content, aria-label(ledby), alt, labels), description, states, and actions.",
    example: `<button>Save</button>\n// → { role: "button", name: "Save" }`,
    related: ["aria", "alt-text", "semantic-html"],
    category: "Accessibility",
  },
  {
    slug: "alt-text",
    term: "Alt Text",
    short: "The text that replaces an image for people and machines that can't see it.",
    simple:
      "If the image can't be seen — by a screen reader or a broken connection — alt text is what replaces it. Describe the point of the image, and use alt=\"\" for pure decoration.",
    technical:
      "The alt attribute supplies the accessible name for <img> (and area). Functional images describe the action; informative images describe content; decorative images take empty alt to be pruned from the a11y tree.",
    example: `<img src="cat.jpg" alt="A tabby cat asleep on a keyboard">`,
    related: ["accessibility-tree", "figure", "responsive-images"],
    category: "Media",
  },
  {
    slug: "aria-live",
    term: "aria-live",
    short: "Makes screen readers announce content changes automatically.",
    simple:
      "For content that updates on its own — “5 results found”, “message sent” — aria-live tells screen readers to speak the change without the user hunting for it.",
    technical:
      "aria-live=\"polite\" queues announcements at natural pauses; \"assertive\" interrupts. role=\"status\" and role=\"alert\" are implicit polite/assertive live regions. Announcements fire on text mutations within the region.",
    example: `<p aria-live="polite">3 new results</p>`,
    related: ["aria", "accessibility-tree"],
    category: "Accessibility",
  },
  {
    slug: "viewport",
    term: "Viewport Meta",
    short: "Stops phones from pretending your page is a shrunken desktop site.",
    simple:
      "One line that tells mobile browsers: “lay this out at my real width.” Without it, your page renders ~980px wide and zoomed far out.",
    technical:
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> sets the layout viewport to device width at 1:1 CSS-pixel scale — the prerequisite for responsive design and media queries to behave sanely.",
    example: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`,
    related: ["doctype", "responsive-images"],
    category: "Core",
  },
  {
    slug: "fieldset",
    term: "fieldset & legend",
    short: "The correct way to group and label related form controls.",
    simple:
      "When a form asks “shipping speed?” with radio buttons, fieldset+legend ties them into one named group — screen readers announce the question with every option.",
    technical:
      "<fieldset> exposes a group role; its first <legend> becomes the group's accessible name. fieldset also supports the disabled attribute, disabling all descendant controls at once (except those inside the first legend).",
    example: `<fieldset>\n  <legend>Skill level</legend>\n  <label><input type="radio" name="lvl"> New</label>\n</fieldset>`,
    related: ["label", "aria", "valid-html"],
    category: "Forms",
  },
  {
    slug: "label",
    term: "label",
    short: "The only honest way to name a form control.",
    simple:
      "A label is the text that says what a field wants. Bind it with for/id and clicking the text focuses the field. Placeholder text is NOT a label — it vanishes when typing.",
    technical:
      "labelable elements gain their accessible name from an associated <label> (for/id or wrapping). The association also expands the click/touch target per WCAG target-size guidance.",
    example: `<label for="email">Email</label>\n<input id="email" name="email" type="email">`,
    related: ["fieldset", "aria", "autocomplete"],
    category: "Forms",
  },
  {
    slug: "autocomplete",
    term: "autocomplete",
    short: "Tokens that let browsers and password managers fill forms instantly.",
    simple:
      "autocomplete=\"email\" tells the browser exactly what a field wants, so it can fill saved values — less typing, fewer abandoned forms, happier users.",
    technical:
      "Autofill detail tokens (section-*, shipping/billing, contact types like email/tel/name, credential types like current-password/new-password/one-time-code) drive the UA autofill pipeline and are required for password managers to work reliably.",
    example: `<input type="password" autocomplete="new-password" minlength="8">`,
    related: ["label", "inputmode", "fieldset"],
    category: "Forms",
  },
  {
    slug: "inputmode",
    term: "inputmode",
    short: "Chooses the on-screen keyboard without changing the input's meaning.",
    simple:
      "For things that are digits but not math — card numbers, OTPs — inputmode=\"numeric\" pops the number pad while the field stays a normal text input.",
    technical:
      "inputmode hints the virtual keyboard: numeric, decimal, tel, email, url, search, none. Unlike type, it doesn't change validation or semantics — ideal for digit strings where type=number's spinners and math rules are wrong.",
    example: `<input inputmode="numeric" pattern="[0-9]{6}" autocomplete="one-time-code">`,
    related: ["autocomplete", "label", "valid-html"],
    category: "Forms",
  },
  {
    slug: "constraint-validation",
    term: "Constraint Validation",
    short: "The browser's built-in form validation — no framework required.",
    simple:
      "required, minlength, pattern and friends make the browser check forms for free, with localized messages, before anything reaches your server.",
    technical:
      "The HTML constraint validation API: attributes declare constraints, each control exposes validity states (valueMissing, patternMismatch…), form submission is blocked with UA messages, and CSS pseudo-classes :valid/:invalid/:user-invalid reflect state.",
    example: `<input required minlength="8" title="8+ characters">`,
    related: ["label", "inputmode", "valid-html"],
    category: "Forms",
  },
  {
    slug: "dialog-element",
    term: "<dialog>",
    short: "Native modals with focus trapping, Esc, and a backdrop — built in.",
    simple:
      "The <dialog> element is a real modal window: showModal() dims and freezes the page behind it, focus stays inside, Esc closes. No library needed.",
    technical:
      "showModal() places the dialog in the top layer, marks the document inert, traps focus, and exposes a ::backdrop pseudo-element. Forms with method=\"dialog\" close the dialog and set its returnValue; the close/cancel events fire accordingly.",
    example: `<dialog id="d">…</dialog>\n<script>d.showModal()</script>`,
    related: ["popover", "aria", "template-element"],
    category: "Core",
  },
  {
    slug: "popover",
    term: "Popover API",
    short: "Top-layer floating UI from two attributes — no JavaScript.",
    simple:
      "Tooltips, menus, toasts. Add popover to an element and popovertarget to a button; the browser handles showing, layering, and clicking-outside-to-close.",
    technical:
      "popover[=auto|manual] promotes content to the top layer with light-dismiss (auto) or script control (manual). popovertarget/action wires declarative triggers; CSS anchor positioning and the :popover-open pseudo-class complete the toolkit.",
    example: `<button popovertarget="p">Info</button>\n<div id="p" popover>Details…</div>`,
    related: ["dialog-element", "search-element", "template-element"],
    category: "Core",
  },
  {
    slug: "search-element",
    term: "<search>",
    short: "The native landmark for search forms and results.",
    simple:
      "A dedicated element that says “this region is for searching.” Screen-reader users can jump straight to it — before, we had to fake it with role=\"search\".",
    technical:
      "Standardized in 2023, <search> maps to the search landmark role. It wraps search controls and/or result regions; it's generic flow content otherwise, so it ships no default styling or behavior.",
    example: `<search>\n  <form action="/search" role="search">…</form>\n</search>`,
    related: ["landmarks", "semantic-html", "aria"],
    category: "Semantics",
  },
  {
    slug: "details-summary",
    term: "details & summary",
    short: "A native, accessible show/hide widget — accordions without JS.",
    simple:
      "Click the summary, the content opens; click again, it closes. Keyboard accessible out of the box. The classic FAQ pattern in two tags.",
    technical:
      "<details> toggles its open attribute on summary activation; content renders when open. The name attribute creates exclusive accordion groups in modern browsers, and open state is exposed to assistive tech automatically.",
    example: `<details>\n  <summary>Shipping info</summary>\n  <p>Ships in 2–3 days.</p>\n</details>`,
    related: ["dialog-element", "template-element", "popover"],
    category: "Core",
  },
  {
    slug: "template-element",
    term: "<template>",
    short: "Inert markup storage — rendered nowhere until cloned by script.",
    simple:
      "A stamp for HTML: contents are parsed but never displayed, images unfetched, scripts unrun — until JavaScript clones them into the page.",
    technical:
      "Template contents live in a separate DocumentFragment (template.content) with the host document as owner but no browsing activity. It's the vehicle for slot composition and Declarative Shadow DOM attachment.",
    example: `<template id="t"><p>Stamped!</p></template>\n<script>out.append(t.content.cloneNode(true))</script>`,
    related: ["shadow-dom", "custom-elements", "declarative-shadow-dom"],
    category: "Components",
  },
  {
    slug: "custom-elements",
    term: "Custom Elements",
    short: "Define your own HTML tags with lifecycle callbacks.",
    simple:
      "Invent <user-card>, teach the browser its class, and every <user-card> on the page comes alive. Works with every framework — or none.",
    technical:
      "customElements.define registers an HTMLElement subclass under a hyphenated name; instances upgrade when parsed or created. Lifecycle: constructor, connected/disconnectedCallback, adoptedCallback, attributeChangedCallback (with observedAttributes).",
    example: `class MyEl extends HTMLElement {\n  connectedCallback(){ this.textContent = "Hi"; }\n}\ncustomElements.define("my-el", MyEl);`,
    related: ["shadow-dom", "template-element", "dom"],
    category: "Components",
  },
  {
    slug: "shadow-dom",
    term: "Shadow DOM",
    short: "A private DOM subtree with sealed styles, inside an element.",
    simple:
      "A nutshell around your component: its styles can't leak out and the page's styles can't leak in. How <video controls> keeps its play button safe from your CSS.",
    technical:
      "element.attachShadow({mode}) creates a shadow root with its own style scoping and event retargeting; light-DOM children project through <slot>. :host, ::slotted, ::part, and CSS custom properties are the sanctioned cross-boundary styling APIs.",
    example: `const root = el.attachShadow({ mode: "open" });\nroot.innerHTML = "<style>p{color:teal}</style><p><slot></slot></p>";`,
    related: ["custom-elements", "declarative-shadow-dom", "template-element"],
    category: "Components",
  },
  {
    slug: "declarative-shadow-dom",
    term: "Declarative Shadow DOM",
    short: "Shadow roots written directly in HTML — no JavaScript needed.",
    simple:
      "Put <template shadowrootmode=\"open\"> inside an element and the parser attaches the shadow root itself. Components that work before — or without — JS.",
    technical:
      "During parsing, a template with shadowrootmode as first child is swapped for a shadow root on its parent. Serializing via getHTML({serializableShadowRoots}) round-trips it. Enables SSR of web components without hydration flashes.",
    example: `<host-el>\n  <template shadowrootmode="open">\n    <style>:host{display:block}</style><slot></slot>\n  </template>\n</host-el>`,
    related: ["shadow-dom", "template-element", "custom-elements"],
    category: "Components",
  },
  {
    slug: "responsive-images",
    term: "srcset & <picture>",
    short: "Let the browser pick the perfect image file for each screen.",
    simple:
      "Phones get small files, big screens get sharp ones. srcset offers candidates with sizes; <picture> swaps crops or formats per breakpoint.",
    technical:
      "srcset (w or x descriptors) + sizes lets the UA compute the optimal resource for the display density and layout width. <picture> sources add art direction and format negotiation (avif/webp), with <img> as the mandatory, alt-carrying fallback.",
    example: `<picture>\n  <source media="(min-width:800px)" srcset="big.jpg">\n  <img src="small.jpg" alt="Skyline" loading="lazy">\n</picture>`,
    related: ["alt-text", "figure", "progressive-enhancement"],
    category: "Media",
  },
  {
    slug: "figure",
    term: "figure & figcaption",
    short: "Images (and diagrams/code) bound to their captions, semantically.",
    simple:
      "An image plus its explanation, tied together so assistive tech announces them as one unit — and so CSS can keep them together when layouts shift.",
    technical:
      "<figure> is a sectioning-root flow container for self-contained referenced content; <figcaption> (first or last child) supplies its accessible name/description. Screen readers announce the caption in context of the figure.",
    example: `<figure>\n  <img src="chart.svg" alt="Sales doubled in 2026">\n  <figcaption>Fig 1 — Yearly revenue.</figcaption>\n</figure>`,
    related: ["alt-text", "responsive-images", "semantic-html"],
    category: "Media",
  },
  {
    slug: "iframe-sandbox",
    term: "iframe sandbox",
    short: "A capability lockdown for embedded pages — least privilege, enforced.",
    simple:
      "Running someone else's code inside your page? sandbox removes its powers: no cookies, no popups, no storage — unless you hand specific ones back.",
    technical:
      "The sandbox attribute imposes a unique opaque origin and feature flags; tokens (allow-scripts, allow-forms, allow-popups…) re-enable capabilities individually. allow-scripts+allow-same-origin together is self-defeating on your own origin — the frame can strip its sandbox.",
    example: `<iframe sandbox="allow-scripts" srcdoc="…" title="Preview"></iframe>`,
    related: ["custom-elements", "progressive-enhancement", "valid-html"],
    category: "Scripting",
  },
  {
    slug: "data-attributes",
    term: "data-* attributes",
    short: "Custom, script-visible data attached to any element.",
    simple:
      "Your own attributes: data-lesson-id=\"42\". JavaScript reads them via dataset.lessonId. Perfect for ids, state, and config scripts need.",
    technical:
      "Any attribute matching data-* is valid and exposed on HTMLElement.dataset with camelCase mapping (hyphens removed). Values are strings; they're invisible to assistive tech, so never store user-facing meaning there.",
    example: `<button data-xp="40" data-topic="forms">Complete</button>\n<script>btn.dataset.xp // "40"</script>`,
    related: ["dom", "custom-elements", "valid-html"],
    category: "Scripting",
  },
  {
    slug: "progressive-enhancement",
    term: "Progressive Enhancement",
    short: "Baseline HTML that works for everyone; JS adds polish on top.",
    simple:
      "Build the house from solid HTML bricks first. JavaScript becomes decoration, not scaffolding — so nothing collapses when scripts fail or load slowly.",
    technical:
      "A design strategy: semantic HTML delivers content and core function over the wire; CSS layers presentation; JS layers behavior. Features are detected (not browsers), so modern capabilities (dialog, popover) enhance rather than gate the experience.",
    example: `<details><summary>Works everywhere</summary>\nEven with JS disabled.</details>`,
    related: ["semantic-html", "details-summary", "valid-html"],
    category: "Core",
  },

  /* ----------------------------- CSS ----------------------------- */
  {
    slug: "cascade",
    term: "Cascade",
    short: "The algorithm that decides which CSS rule wins for an element.",
    simple:
      "When several CSS rules try to style the same thing, the browser has a fixed tie-break: where the rule came from, how specific it is, and which one was written last.",
    technical:
      "The cascade sorts competing declarations by origin & importance (user-agent, user, author, animations, !important reversed), then specificity, then order of appearance. Inheritance supplies values for inherited properties when no declaration matches.",
    example: `p { color: navy; }\n.intro { color: crimson; } /* .intro wins on <p class="intro"> */`,
    related: ["specificity", "progressive-enhancement"],
    category: "CSS",
  },
  {
    slug: "specificity",
    term: "Specificity",
    short: "A selector's weight in the cascade: ids, classes, then element types.",
    simple:
      "A rule aimed at #hero beats one aimed at .card, which beats one aimed at h1. Keeping selectors simple and flat makes styles easy to override later.",
    technical:
      "Specificity is a three-part score (A, B, C): count of ID selectors, count of class/attribute/pseudo-class selectors, count of type/pseudo-element selectors. :where() contributes (0,0,0); :is() takes its most specific argument. Inline styles beat selectors; !important reverses author origin order.",
    example: `/* (0,1,1) */ .card h3 { color: teal; }\n/* (0,2,0) */ .card .title { color: navy; } /* wins */`,
    related: ["cascade", "custom-elements"],
    category: "CSS",
  },
  {
    slug: "box-model",
    term: "Box Model",
    short: "Content, padding, border, and margin — the four layers of every element.",
    simple:
      "Every element is a rectangular box. Its content sits in the middle, then padding, a border, and margin around the outside. box-sizing: border-box makes width include padding and border.",
    technical:
      "CSS layout boxes consist of the content box, padding box, border box, and margin box. The default box-sizing: content-box applies width/height to the content box; border-box applies them to the border box, which is why most resets set *, *::before, *::after { box-sizing: border-box; }.",
    example: `.card { box-sizing: border-box; width: 320px; padding: 24px; border: 2px solid; }`,
    related: ["cascade", "flexbox"],
    category: "CSS",
  },
  {
    slug: "flexbox",
    term: "Flexbox",
    short: "One-dimensional layout for rows or columns that share space.",
    simple:
      "Put display: flex on a container and its children line up in a row (or column). You then decide how they share leftover space and how they align against each other.",
    technical:
      "The flexible box layout model arranges flex items along a main axis (flex-direction) and cross axis. justify-content distributes free space on the main axis; align-items aligns on the cross axis. flex is shorthand for flex-grow, flex-shrink, and flex-basis; gap spaces items without margins.",
    example: `.row { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }\n.row > * { flex: 1 1 16rem; }`,
    related: ["css-grid", "box-model"],
    category: "CSS",
  },
  {
    slug: "css-grid",
    term: "CSS Grid",
    short: "Two-dimensional layout with explicit rows, columns, and areas.",
    simple:
      "Grid lets you design a page as rows and columns at the same time — like a spreadsheet — and drop items into the cells you choose.",
    technical:
      "Grid layout defines tracks with grid-template-columns/rows (fr units share free space) and places items via grid-column / grid-row line numbers, named lines, or grid-template-areas. repeat(auto-fit, minmax(14rem, 1fr)) builds responsive card grids without media queries. Container queries apply the same responsive idea to a component's own width.",
    example: `.page { display: grid; grid-template-columns: 14rem minmax(0, 1fr); gap: 1rem; }\n.banner { grid-column: 1 / -1; }`,
    related: ["flexbox", "box-model"],
    category: "CSS",
  },

  /* -------------------------- JavaScript -------------------------- */
  {
    slug: "closure",
    term: "Closure",
    short: "A function that remembers the variables where it was created.",
    simple:
      "If a function is defined inside another function, it keeps access to the outer function's variables even after the outer function has returned. That is how you make private counters.",
    technical:
      "A closure is the combination of a function and its lexical environment. Inner functions capture live bindings (not value snapshots) from enclosing scopes, so variables declared with let/const in a block are captured per-iteration, while a shared var binding is captured once.",
    example: `function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}\nconst next = makeCounter();\nnext(); // 1`,
    related: ["promise", "dom"],
    category: "JavaScript",
  },
  {
    slug: "event-delegation",
    term: "Event Delegation",
    short: "One listener on a parent handles events from many current and future children.",
    simple:
      "Instead of adding a click listener to every button in a list, add one to the list and check which button the click came from. New buttons work automatically.",
    technical:
      "Because most DOM events bubble from the target up through ancestors, a single listener on a container can inspect event.target and find a matching descendant with closest(). This reduces listener count and keeps dynamic lists working without re-binding.",
    example: `list.addEventListener("click", (event) => {\n  const button = event.target.closest("button.delete");\n  if (button) button.closest("li")?.remove();\n});`,
    related: ["dom", "closure"],
    category: "JavaScript",
  },
  {
    slug: "promise",
    term: "Promise",
    short: "An object representing a value that will arrive later — or fail.",
    simple:
      "A promise is a receipt for future work, like a network request. It starts pending, then becomes fulfilled with a value or rejected with an error.",
    technical:
      "A Promise is in one of three states: pending, fulfilled, or rejected. then/catch/finally register reactions; the microtask queue runs them after the current synchronous job. Promise.all waits for all inputs or rejects with the first rejection; Promise.allSettled reports every outcome.",
    example: `fetch("/api/stats")\n  .then((res) => res.json())\n  .then((data) => console.log(data));`,
    related: ["async-await", "closure"],
    category: "JavaScript",
  },
  {
    slug: "async-await",
    term: "async / await",
    short: "Syntax that lets asynchronous promise code read like synchronous code.",
    simple:
      "Mark a function async and you can await a promise inside it: the function pauses there until the value arrives, without blocking the rest of the page.",
    technical:
      "async functions always return promises. await suspends the function's execution, yielding control to the event loop until the awaited thenable settles, then resumes with its value or throws its rejection. Use try/catch for errors and check response.ok after fetch, which only rejects on network failures.",
    example: `async function load() {\n  const res = await fetch("/api/lessons");\n  if (!res.ok) throw new Error("HTTP " + res.status);\n  return res.json();\n}`,
    related: ["promise", "rest-api"],
    category: "JavaScript",
  },
  {
    slug: "es-modules",
    term: "ES Modules",
    short: "The standard import/export system shared by browsers, Node, and bundlers.",
    simple:
      "Split code into files, export what other files need, and import it where it is used. Each module has its own scope instead of sharing globals.",
    technical:
      "ES modules are files with static import/export declarations, evaluated once with their own module scope and strict mode. exports can be named or default; imports are live read-only bindings. In browsers they load with type=\"module\" and defer by default; Node enables them via .mjs or package.json \"type\": \"module\".",
    example: `// math.js\nexport const TAX = 0.075;\n// app.js\nimport { TAX } from "./math.js";`,
    related: ["closure", "node-event-loop"],
    category: "JavaScript",
  },

  /* ----------------------------- React ----------------------------- */
  {
    slug: "react-component",
    term: "Component",
    short: "A reusable function that turns props into a piece of UI.",
    simple:
      "Think of a component as a custom LEGO brick: you give it inputs (props), and it returns the markup for that part of the page. Big screens are built by combining small components.",
    technical:
      "A React component is a JavaScript function (or class) returning React elements. Function components must be pure with respect to props and state, are named with a capital letter, and compose via JSX and the children prop.",
    example: `function Badge({ label }) {\n  return <span className="badge">{label}</span>;\n}`,
    related: ["jsx", "props", "react-state"],
    category: "React",
  },
  {
    slug: "jsx",
    term: "JSX",
    short: "HTML-like syntax inside JavaScript that compiles to element objects.",
    simple:
      "JSX lets you write markup directly in your JavaScript. It is not a string or HTML — it compiles into function calls that describe the UI.",
    technical:
      "JSX is syntactic sugar transformed (typically by the automatic runtime) into jsx() calls. It uses className/htmlFor, requires closed tags, allows one root or a fragment, and embeds JavaScript expressions in braces. React escapes embedded values by default, which protects against injection.",
    example: `const title = "Flexbox";\nconst el = <h2 className="lesson">{title} — {14} min</h2>;`,
    related: ["react-component", "props"],
    category: "React",
  },
  {
    slug: "props",
    term: "Props",
    short: "Read-only inputs passed from a parent component to a child.",
    simple:
      "Props are the arguments of a component. The parent passes data in, and the child displays it — but a child never changes its own props.",
    technical:
      "Props are a plain object passed as the first argument to a function component. They are immutable from the child's perspective; data flows down, while changes are requested upward through callback props. children is a special prop holding nested elements, enabling composition.",
    example: `<LessonCard title="Grid" minutes={15} onStart={() => open("grid")} />`,
    related: ["react-component", "react-state", "jsx"],
    category: "React",
  },
  {
    slug: "react-state",
    term: "State (useState)",
    short: "A component's private memory that triggers a re-render when it changes.",
    simple:
      "State is a value a component remembers between renders — like a counter or what you typed in a field. Calling its setter tells React to redraw the component with the new value.",
    technical:
      "useState returns [value, setValue]; setValue schedules a re-render and is not immediate. Use functional updaters setValue(prev => …) when the next value depends on the previous one, and replace arrays/objects immutably (spread, map, filter). Hooks must be called at the top level in a consistent order.",
    example: `const [count, setCount] = useState(0);\n<button onClick={() => setCount((c) => c + 1)}>Add one</button>`,
    related: ["props", "useeffect", "react-component"],
    category: "React",
  },
  {
    slug: "useeffect",
    term: "useEffect",
    short: "Run synchronization code after render — fetching, subscriptions, timers.",
    simple:
      "Some work happens outside drawing the page: loading data, listening to events, starting a timer. useEffect runs that work after React updates the screen, and can clean it up when it is no longer needed.",
    technical:
      "useEffect(setup, deps) runs after commit when deps change (or after every render when omitted, once on mount when []). setup may return a cleanup function that runs before the next effect and on unmount. AbortController is the standard cleanup for fetch; StrictMode double-invokes effects in development to expose missing cleanup.",
    example: `useEffect(() => {\n  const controller = new AbortController();\n  load(controller.signal);\n  return () => controller.abort();\n}, [query]);`,
    related: ["react-state", "async-await", "promise"],
    category: "React",
  },
  {
    slug: "keys",
    term: "Keys",
    short: "Stable identifiers that help React match list items between renders.",
    simple:
      "When you render a list, each item needs a key — like a name tag — so React knows which item is which after the list changes order or gains and loses rows.",
    technical:
      "The key prop must be unique among siblings and stable across renders, usually a database id. React uses keys during reconciliation to preserve component state and DOM nodes; array indexes are a last resort for static lists because insertions and reordering attach state to the wrong rows.",
    example: `{lessons.map((lesson) => (\n  <li key={lesson.id}>{lesson.title}</li>\n))}`,
    related: ["react-component", "jsx"],
    category: "React",
  },

  /* ---------------------------- Backend ---------------------------- */
  {
    slug: "node-event-loop",
    term: "Node Event Loop",
    short: "The loop that lets one JavaScript thread juggle thousands of connections.",
    simple:
      "Node runs your code on one thread. Slow jobs like disk reads or database calls are handed to the operating system, and Node keeps serving other requests until the results come back.",
    technical:
      "Node uses V8 for JavaScript and libuv for non-blocking I/O. The event loop processes phases (timers, pending callbacks, poll, check, close) and drains microtasks between them. Any long synchronous handler blocks every queued request, so handlers should avoid CPU-bound loops and use async I/O.",
    example: `http.createServer((req, res) => {\n  res.end(JSON.stringify({ ok: true }));\n}).listen(8787);`,
    related: ["promise", "middleware"],
    category: "Backend",
  },
  {
    slug: "middleware",
    term: "Middleware",
    short: "Functions that process a request in order before the route handler.",
    simple:
      "Imagine a request walking down a line of helpers. Each helper can inspect or change the request, answer it and stop the line, or pass it to the next helper.",
    technical:
      "In Express, middleware functions receive (req, res, next) and run in registration order. They implement cross-cutting concerns — body parsing, logging, CORS, rate limiting, authentication. Calling next() advances the chain; a 404 handler and a four-argument error handler must be registered last.",
    example: `app.use(express.json());\napp.use((req, res, next) => {\n  console.log(req.method, req.url);\n  next();\n});`,
    related: ["rest-api", "http-status-codes", "cors"],
    category: "Backend",
  },
  {
    slug: "rest-api",
    term: "REST API",
    short: "An HTTP interface organised around resources and standard methods.",
    simple:
      "REST means URLs name things (like /api/lessons) and HTTP methods say what to do with them: GET reads, POST creates, PUT replaces, DELETE removes. Every request carries what the server needs.",
    technical:
      "REST is an architectural style: stateless requests, resource-oriented URIs, uniform interface via HTTP methods and status codes, and representations (usually JSON) of resources. Well-designed endpoints validate input at the boundary, return consistent error envelopes, and make GET/PUT/DELETE idempotent.",
    example: `GET    /api/lessons          → 200 [...lessons]\nPOST   /api/quiz/submit      → 200 { score, percent }\nPUT    /api/progress/:key    → 200 { state, updatedAt }`,
    related: ["http-status-codes", "middleware", "async-await"],
    category: "Backend",
  },
  {
    slug: "http-status-codes",
    term: "HTTP Status Codes",
    short: "Three-digit numbers that tell the client how a request ended.",
    simple:
      "2xx means it worked, 4xx means the request had a problem, and 5xx means the server had a problem. Clients can react without reading any message text.",
    technical:
      "Status codes are grouped by class: 1xx informational, 2xx success (200 OK, 201 Created, 204 No Content), 3xx redirection, 4xx client error (400, 401, 403, 404, 409, 429), 5xx server error (500, 502, 503, 504). APIs should return the most specific accurate code alongside a JSON error body.",
    example: `res.status(400).json({ error: { kind: "bad_request", message: "text is required" } });`,
    related: ["rest-api", "middleware", "health-check"],
    category: "Backend",
  },
  {
    slug: "cors",
    term: "CORS",
    short: "Browser rules for which other origins may call your API and read the response.",
    simple:
      "By default a page at site-a.com cannot read responses from api.site-b.com. CORS lets the API say “site-a.com is allowed”, using response headers.",
    technical:
      "Cross-Origin Resource Sharing is enforced by browsers: cross-origin requests may be sent, but reading responses requires Access-Control-Allow-Origin to match the caller's origin. Non-simple requests trigger an OPTIONS preflight checking Access-Control-Allow-Methods and -Headers. Origin comparison is exact (scheme + host + port).",
    example: `app.use(cors({\n  origin: ["https://your-frontend.vercel.app", "http://localhost:3000"],\n  methods: ["GET", "POST", "PUT"],\n}));`,
    related: ["rest-api", "middleware", "environment-variable"],
    category: "Backend",
  },

  /* ---------------------------- Database ---------------------------- */
  {
    slug: "primary-key",
    term: "Primary Key",
    short: "The column or columns that uniquely identify each row in a table.",
    simple:
      "A primary key is a row's ID card: no two rows share one, and the database refuses to store a row without it.",
    technical:
      "A PRIMARY KEY constraint implies UNIQUE and NOT NULL and creates a unique B-tree index. Common choices are GENERATED ALWAYS AS IDENTITY integers and UUIDs (gen_random_uuid()). Composite primary keys such as (learner_id, lesson_slug) enforce uniqueness across a pair of columns.",
    example: `CREATE TABLE learners (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  display_name TEXT NOT NULL\n);`,
    related: ["foreign-key", "sql-join"],
    category: "Database",
  },
  {
    slug: "foreign-key",
    term: "Foreign Key",
    short: "A column that references the primary key of another table.",
    simple:
      "A foreign key links rows between tables and makes the database enforce the relationship: you cannot save a lesson in module “css” if that module does not exist.",
    technical:
      "A FOREIGN KEY constraint requires values to exist in the referenced column(s) or be NULL. ON DELETE options control what happens when the parent row is removed: CASCADE deletes children, RESTRICT/NO ACTION blocks the delete, SET NULL clears the reference. Foreign keys should be indexed on the child side for efficient joins and deletes.",
    example: `CREATE TABLE lessons (\n  slug TEXT PRIMARY KEY,\n  module_slug TEXT NOT NULL REFERENCES modules(slug) ON DELETE CASCADE\n);`,
    related: ["primary-key", "sql-join"],
    category: "Database",
  },
  {
    slug: "sql-join",
    term: "Join",
    short: "A query operation that combines rows from two tables on a shared column.",
    simple:
      "Data lives in separate tables, so to answer “which lessons did this learner finish?” you join completions to lessons using the lesson slug that appears in both.",
    technical:
      "JOIN (INNER) returns only rows matching the ON condition on both sides. LEFT JOIN keeps all left rows, filling right columns with NULL when unmatched — pair it with WHERE right.key IS NULL to find missing relationships. Joining multiple one-to-many tables in one query can multiply rows; aggregate in subqueries when needed.",
    example: `SELECT lr.display_name, COUNT(*) AS done\nFROM enrollments e\nJOIN learners lr ON lr.id = e.learner_id\nGROUP BY lr.id, lr.display_name;`,
    related: ["primary-key", "foreign-key", "transaction"],
    category: "Database",
  },
  {
    slug: "transaction",
    term: "Transaction",
    short: "A group of statements that succeed or fail together.",
    simple:
      "A transaction is an all-or-nothing bundle of database changes. If any step fails, every change in the bundle is undone, so you never end up half-finished.",
    technical:
      "Transactions provide atomicity, consistency, isolation, and durability (ACID). In PostgreSQL, BEGIN starts a transaction block; COMMIT makes changes durable and visible; ROLLBACK discards them. With a connection pool, run transactions on one checked-out client and always release it in finally.",
    example: `BEGIN;\nUPDATE learners SET xp = xp + 20 WHERE id = $1;\nINSERT INTO enrollments (learner_id, lesson_slug) VALUES ($1, $2);\nCOMMIT;`,
    related: ["parameterized-query", "sql-join"],
    category: "Database",
  },
  {
    slug: "parameterized-query",
    term: "Parameterized Query",
    short: "A SQL statement whose values are sent separately from the SQL text.",
    simple:
      "Instead of gluing user input into a SQL string, you write placeholders like $1 and pass the values in a separate list. The database treats them as data, never as commands.",
    technical:
      "Parameterized (prepared) statements send SQL text and bound values over separate protocol messages, so input can never change the parsed statement — eliminating SQL injection and allowing plan reuse. With node-postgres: pool.query('SELECT * FROM learners WHERE id = $1', [id]).",
    example: `await pool.query(\n  "SELECT display_name FROM learners WHERE id = $1",\n  [learnerId],\n);`,
    related: ["transaction", "rest-api"],
    category: "Database",
  },

  /* ----------------------------- Deploy ----------------------------- */
  {
    slug: "environment-variable",
    term: "Environment Variable",
    short: "Configuration supplied by the environment instead of hard-coded in source.",
    simple:
      "Settings like the database address or API URL change between your laptop and the live site. Environment variables let the same code read different settings in each place.",
    technical:
      "Environment variables are key/value strings read via process.env in Node. Hosts inject them at build and runtime; .env files supply them locally and must be git-ignored. Next.js only inlines client-exposed values prefixed NEXT_PUBLIC_ into the browser bundle, so secrets must stay unprefixed and server-only.",
    example: `const api = process.env.NEXT_PUBLIC_API_URL ?? "";\nconst db = process.env.DATABASE_URL; // server only`,
    related: ["build-step", "cors", "health-check"],
    category: "Deploy",
  },
  {
    slug: "build-step",
    term: "Build Step",
    short: "Turning source code into optimised output a server can run.",
    simple:
      "Before a site goes live, the build compiles TypeScript, bundles JavaScript, minifies CSS, and produces the files the host will actually serve.",
    technical:
      "A build is a deterministic transformation of source into deployable artifacts: next build emits pre-rendered routes and client bundles into .next; an API build bundles TypeScript into dist/index.js. Builds run in CI or on the host on every push; development watch modes and unminified output should never be served in production.",
    example: `npm run build   # compile + optimise\nnpm run start   # serve the built output`,
    related: ["environment-variable", "health-check"],
    category: "Deploy",
  },
  {
    slug: "health-check",
    term: "Health Check",
    short: "An endpoint that reports whether a service and its dependencies are working.",
    simple:
      "A health check is a status page for machines: it answers “is the API up, and can it reach the database?” so hosts and monitors know when something is wrong.",
    technical:
      "A liveness/readiness endpoint (for example GET /api/health) runs a lightweight dependency probe such as SELECT 1 and returns 200 when healthy or 503 when not, with a JSON body describing each dependency. Hosts poll it to decide whether a deploy is live and to restart unhealthy instances.",
    example: `app.get("/api/health", async (_req, res) => {\n  const ok = await checkDb();\n  res.status(ok ? 200 : 503).json({ ok, db: ok ? "up" : "down" });\n});`,
    related: ["http-status-codes", "cold-start"],
    category: "Deploy",
  },
  {
    slug: "cold-start",
    term: "Cold Start",
    short: "The delay when an idle or scaled-to-zero service has to boot before responding.",
    simple:
      "Free hosting plans often put a service to sleep when nobody visits. The first visitor after a quiet spell waits while it wakes up — that wait is a cold start.",
    technical:
      "Serverless platforms and free-tier containers boot on demand or scale to zero when idle, so the first request includes process startup, dependency initialization, and database connection setup. Mitigations include paid always-on instances, lighter bundles, reusing pooled connections, and honest loading UI; a warm-up ping only helps while it keeps the instance running.",
    example: `// first request after idle may take 30s+ on free tiers\nconst res = await fetch(apiUrl + "/api/health"); // may time out once`,
    related: ["health-check", "build-step"],
    category: "Deploy",
  },
];

export function getRelatedTerms(term: GlossaryTerm): GlossaryTerm[] {
  return term.related
    .map((slug) => glossaryTerms.find((t) => t.slug === slug))
    .filter((t): t is GlossaryTerm => Boolean(t));
}
