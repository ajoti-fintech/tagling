import type { Module } from "./types";

export const modernHtml: Module = {
  slug: "modern-html",
  order: 8,
  title: "Modern HTML",
  tagline: "Dialog, popover, search & the new primitives",
  description:
    "The elements that retired whole JavaScript libraries: native dialogs, attribute-driven popovers, disclosure widgets, and the search landmark.",
  icon: "sparkles",
  level: "intermediate",
  lessons: [
    {
      slug: "details-and-dialog",
      title: "Disclosure & Dialog, Natively",
      summary:
        "details/summary for accordions and the dialog element for modals — focus trapping, backdrop, and Esc handling included, zero libraries.",
      duration: 16,
      level: "intermediate",
      objectives: [
        "Build accessible accordions with details/summary",
        "Open modals with dialog.showModal()",
        "Style the ::backdrop and handle close events",
        "Know when dialog beats role=\"dialog\" divs",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>The <code>&lt;dialog&gt;</code> element represents a modal or non-modal dialog. Call <code>showModal()</code> and the browser gives you what JS libraries sold for years: <strong>focus trapping</strong>, <strong>Esc to close</strong>, a <strong>::backdrop</strong>, and inert background content — all announced correctly to assistive technology. <code>show()</code> opens it non-modally. Add <code>method="dialog"</code> to a form inside, and submitting closes the dialog with the button's value in <code>returnValue</code>.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "A real modal in a dozen lines",
          runnable: true,
          code: `<button id="open">Delete account</button>

<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete your account?</h2>
  <p>This permanently removes your progress. There's no undo.</p>
  <form method="dialog">
    <button value="cancel">Keep my account</button>
    <button value="confirm">Yes, delete it</button>
  </form>
</dialog>

<script>
  const dlg = document.getElementById('confirm');
  document.getElementById('open').onclick = () => dlg.showModal();
  dlg.addEventListener('close', () => {
    console.log('returnValue:', dlg.returnValue);
  });
</script>`,
        },
        {
          type: "code",
          language: "css",
          title: "Styling the backdrop",
          code: `dialog::backdrop {
  background: rgb(10 10 12 / 0.55);
  backdrop-filter: blur(3px);
}
dialog[open] {
  border: 0;
  border-radius: 14px;
  padding: 1.5rem;
  max-width: 26rem;
}`,
        },
        {
          type: "text",
          html: `<p>For show/hide content that is <em>not</em> modal, <code>&lt;details&gt;</code> and <code>&lt;summary&gt;</code> build a natively accessible disclosure widget — FAQs, filters, “advanced options” — with keyboard support and correct announcements out of the box. The <code>name</code> attribute links multiple details into an exclusive accordion (only one open at a time), shipping in modern browsers.</p>`,
        },
        {
          type: "demo",
          title: "details/summary — no JS at all",
          html: `<details>
  <summary>What does the course cost?</summary>
  <p>The core curriculum is free, forever.</p>
</details>
<details name="faq">
  <summary>Do I need to know JavaScript first?</summary>
  <p>No — this course starts from zero.</p>
</details>
<details name="faq">
  <summary>Is there a certificate?</summary>
  <p>Complete the mastery exam to earn one.</p>
</details>`,
          css: `body { font-family: system-ui; padding: 1rem; }
details { border: 1px solid #ccc; border-radius: 8px; padding: .6rem .9rem; margin: .5rem 0; }
summary { font-weight: 600; cursor: pointer; }`,
          height: 230,
        },
      ],
      exercise: {
        title: "Settings dialog",
        instructions:
          "Create a button “Open settings” and a dialog containing an h2 “Settings”, one paragraph, and a form with method=\"dialog\" whose button says “Done”. Wire showModal() in a script.",
        starterCode: `<!-- Button + dialog + script -->`,
        solution: `<button id="open">Open settings</button>
<dialog id="settings">
  <h2>Settings</h2>
  <p>Adjust your learning preferences here.</p>
  <form method="dialog">
    <button>Done</button>
  </form>
</dialog>
<script>
  const d = document.getElementById('settings');
  document.getElementById('open').onclick = () => d.showModal();
</script>`,
        hints: [
          "method=\"dialog\" makes the form close the dialog on submit.",
          "showModal() traps focus; show() does not.",
        ],
      },
      keyTakeaways: [
        "dialog.showModal() = focus trap + Esc + backdrop, natively.",
        "form method=\"dialog\" closes and sets returnValue.",
        "details/summary replaces accordion widgets; name makes them exclusive.",
      ],
      keywords: ["dialog element", "showModal", "backdrop", "details summary", "accordion", "modal", "method dialog"],
    },
    {
      slug: "popover-and-search",
      title: "The Popover API & the search Element",
      summary:
        "Tooltips, menus, and toasts with two attributes — and the long-missing landmark that finally names your search region.",
      duration: 14,
      level: "intermediate",
      objectives: [
        "Create popovers with popover and popovertarget",
        "Explain light-dismiss and the top layer",
        "Choose popovertargetaction values",
        "Mark up search UIs with the search element",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>The <strong>Popover API</strong> puts elements in the <strong>top layer</strong> — above everything, no z-index wars — with <strong>light dismiss</strong> (click outside or press Esc to close) built in. Declaratively: give the floating element the <code>popover</code> attribute and an id; point a button at it with <code>popovertarget</code>. No JavaScript required for the basic behavior.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Popover, zero JS",
          runnable: true,
          code: `<button popovertarget="my-popover">Toggle Popover</button>

<div id="my-popover" popover>
  Popover content! Click outside or press Esc to dismiss.
</div>

<!-- pick the action explicitly when needed -->
<button popovertarget="menu" popovertargetaction="show">Open menu</button>
<button popovertarget="menu" popovertargetaction="hide">Close menu</button>

<div id="menu" popover>
  <a href="/profile">Profile</a>
  <a href="/settings">Settings</a>
</div>`,
        },
        {
          type: "text",
          html: `<p><code>popovertargetaction</code> accepts <code>toggle</code> (default), <code>show</code>, and <code>hide</code>. <code>popover="manual"</code> opts out of light dismiss for toasts you control in script. Because popovers render in the top layer, you position them with the new <strong>anchor positioning</strong> CSS or absolute offsets.</p>`,
        },
        {
          type: "text",
          html: `<p>The <code>&lt;search&gt;</code> element (standardized in 2023) represents a <strong>search landmark</strong>: a container for search controls or search results. Before it existed, the only options were a generic div or <code>role="search"</code>. Now the semantics are native — screen readers can jump straight to your search… like the one in this app's navigation.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "The search landmark",
          code: `<search>
  <form action="/search" role="search">
    <label for="q">Search lessons</label>
    <input type="search" id="q" name="q" placeholder="dialog, forms, ARIA…">
    <button>Search</button>
  </form>
</search>`,
        },
        {
          type: "demo",
          title: "Try the popover",
          description: "Fully declarative — inspect the button: no event listeners.",
          html: `<button popovertarget="tip">What's a landmark?</button>
<div id="tip" popover>
  A landmark is a page region (nav, main, search…) that assistive
  technologies can jump to directly.
</div>`,
          css: `body { font-family: system-ui; padding: 1rem; }
[popover] { border: 1px solid #bbb; border-radius: 10px; padding: .8rem 1rem; max-width: 22rem; box-shadow: 0 10px 30px rgb(0 0 0 / 0.18); }
button { padding: .4rem .8rem; }`,
          height: 120,
        },
      ],
      exercise: {
        title: "Build a help popover",
        instructions:
          "Create a button “Why semantic HTML?” that toggles a popover containing a one-sentence answer. Then wrap a small search form (label + search input + button) in the <search> element.",
        starterCode: `<!-- Popover + search landmark -->`,
        solution: `<button popovertarget="why">Why semantic HTML?</button>
<div id="why" popover>
  Semantic markup lets screen readers, search engines, and AI
  assistants understand your content's structure and meaning.
</div>

<search>
  <form action="/search" role="search">
    <label for="q">Search</label>
    <input type="search" id="q" name="q">
    <button>Go</button>
  </form>
</search>`,
        hints: [
          "The popover needs popover and an id; the button needs popovertarget.",
          "<search> wraps the form or the results region.",
        ],
      },
      keyTakeaways: [
        "popover + popovertarget = top-layer UI with light dismiss, no JS.",
        "popovertargetaction: toggle (default), show, or hide.",
        "The <search> element gives search UIs a native landmark.",
      ],
      keywords: ["popover api", "popovertarget", "top layer", "light dismiss", "search element", "landmark"],
    },
    {
      slug: "templates-slots-inert",
      title: "Templates, Slots & Inert UI",
      summary:
        "The <template> element for inert markup on demand, slot for composition, hidden=\"until-found\" for searchable collapsed content, and inert for disabling whole subtrees.",
      duration: 14,
      level: "advanced",
      objectives: [
        "Stamp reusable markup with <template>",
        "Compose content with <slot>",
        "Make collapsed content findable with hidden=\"until-found\"",
        "Disable subtrees with inert",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><code>&lt;template&gt;</code> holds markup that <strong>never renders</strong> until you clone it with JavaScript — its contents are parsed but not displayed, its images are not fetched, and its scripts do not run. It is the browser's built-in "HTML snippet store" and the backbone of Web Components.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "template + slot composition",
          runnable: true,
          code: `<template id="toast-template">
  <div class="toast">
    <slot name="message">Default message</slot>
  </div>
</template>

<!-- Slots come alive inside shadow roots (next module);
     template stamping works anywhere: -->
<div id="toasts"></div>

<script>
  const tpl = document.getElementById('toast-template');
  const copy = tpl.content.cloneNode(true);
  document.getElementById('toasts').append(copy);
</script>`,
        },
        {
          type: "text",
          html: `<p>Two attributes quietly fixed old UX wars. <code>hidden="until-found"</code> hides content visually but lets the browser's <strong>find-in-page</strong> reveal it automatically — perfect for collapsed FAQ answers. <code>inert</code> disables an entire subtree: no clicks, no focus, no find-in-page, no screen-reader access — the correct way to freeze a page behind a custom overlay (though <code>&lt;dialog&gt;</code> does this for you when modal).</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "until-found and inert",
          code: `<details>
  <summary>Refund policy</summary>
  <!-- find-in-page for "refund" opens this automatically -->
</details>
<div hidden="until-found">
  Refunds are available for 30 days — find me with Ctrl+F!
</div>

<div inert>
  <button>I cannot be clicked or focused</button>
</div>`,
        },
      ],
      exercise: {
        title: "Stamp three toasts",
        instructions:
          "Create a template containing a <p class=\"note\">Hello</p>, then use a script to stamp it twice into a div#out. (Stamping = template.content.cloneNode(true) then append.)",
        starterCode: `<template id="t">
  <!-- content -->
</template>
<div id="out"></div>
<script>
  // stamp twice
</script>`,
        solution: `<template id="t">
  <p class="note">Hello</p>
</template>
<div id="out"></div>
<script>
  const t = document.getElementById('t');
  document.getElementById('out').append(t.content.cloneNode(true));
  document.getElementById('out').append(t.content.cloneNode(true));
</script>`,
        hints: [
          "template content lives at template.content, a DocumentFragment.",
          "cloneNode(true) is a deep copy you can append.",
        ],
      },
      keyTakeaways: [
        "<template> stores inert markup for later stamping.",
        "hidden=\"until-found\" makes collapsed content findable.",
        "inert disables interaction and a11y for whole subtrees.",
      ],
      keywords: ["template element", "slot", "inert attribute", "hidden until-found", "document fragment", "cloneNode"],
    },
  ],
};

export const interactiveApis: Module = {
  slug: "interactive-apis",
  order: 10,
  title: "HTML & Scripting",
  tagline: "Loading scripts and giving elements behavior",
  description:
    "How scripts load without blocking, custom data attributes, editable and draggable content — where HTML hands off to JavaScript.",
  icon: "braces",
  level: "advanced",
  lessons: [
    {
      slug: "script-loading",
      title: "Script Loading: defer, async, module",
      summary:
        "Where the script tag goes, how defer/async/module change execution timing, and why 'just put it at the end of body' is no longer the answer.",
      duration: 13,
      level: "intermediate",
      objectives: [
        "Explain parser blocking and why it matters",
        "Choose between defer, async, and type=\"module\"",
        "Use noscript honestly",
        "Avoid inline-script CSP pitfalls",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>A classic <code>&lt;script src&gt;</code> in the head <strong>blocks the parser</strong>: rendering stops while the file downloads and executes. Two attributes fix that, each with a different contract. <code>async</code> downloads in parallel and executes <em>the moment it arrives</em> — order not guaranteed; for independent scripts (analytics). <code>defer</code> downloads in parallel but executes <em>after parsing, in order, before DOMContentLoaded</em> — for scripts that touch the DOM. <code>type="module"</code> defers by default and adds strict mode, top-level await, and real imports.</p>`,
        },
        {
          type: "table",
          head: ["Attribute", "Downloads", "Executes", "Order kept?"],
          rows: [
            ["(none)", "Blocks parsing", "Immediately — blocks", "Yes (because blocking)"],
            ["async", "Parallel", "As soon as downloaded", "❌ No"],
            ["defer", "Parallel", "After parse, pre-DOMContentLoaded", "✅ Yes"],
            ["type=\"module\"", "Parallel", "Deferred (like defer)", "✅ Yes"],
          ],
        },
        {
          type: "code",
          language: "html",
          title: "The modern default",
          code: `<head>
  <!-- App code: modern, deferred, importable -->
  <script type="module" src="/js/app.js"></script>

  <!-- Independent third party: async so our page never waits -->
  <script async src="https://analytics.example/script.js"></script>

  <!-- Legacy bundle that needs the DOM but not modules -->
  <script defer src="/js/legacy.js"></script>
</head>
<body>
  <noscript>
    <p>This course's playground needs JavaScript —
       the lessons read fine without it.</p>
  </noscript>
</body>`,
        },
        {
          type: "note",
          tone: "warning",
          title: "CSP and inline scripts",
          html: `<p>Production sites increasingly deploy a Content-Security-Policy that disallows inline <code>&lt;script&gt;</code> — a powerful XSS defense. Prefer external module files, and never build features that secretly depend on inline handlers like <code>onclick=""</code> surviving a strict CSP.</p>`,
        },
      ],
      exercise: {
        title: "Pick the right loading mode",
        instructions:
          "Three scripts need correct tags: analytics.js (independent), app.js (needs the DOM, is a module), charts.js (depends on app.js's deferred execution and is also a module). Write the three script tags.",
        starterCode: `<!-- three script tags -->`,
        solution: `<script async src="/js/analytics.js"></script>
<script type="module" src="/js/app.js"></script>
<script type="module" src="/js/charts.js"></script>`,
        hints: [
          "Independent + lowest priority → async.",
          "Modules are deferred automatically and keep order.",
        ],
      },
      keyTakeaways: [
        "Parser-blocking scripts are a performance bug.",
        "async for independent; defer (or module) for DOM-touching scripts.",
        "type=\"module\" is the modern default: deferred, strict, importable.",
      ],
      keywords: ["script tag", "defer async", "type module", "parser blocking", "noscript", "csp", "script loading"],
    },
    {
      slug: "data-attributes-editing",
      title: "data-*, contenteditable & Friends",
      summary:
        "Custom data attributes with the dataset API, plus the behavioral attributes: contenteditable, draggable, spellcheck, and enterkeyhint.",
      duration: 14,
      level: "advanced",
      objectives: [
        "Store per-element data with data-* and read it via dataset",
        "Make regions editable with contenteditable — and know the UX traps",
        "Enable dragging with draggable and the Drag & Drop API",
        "Tune keyboards with enterkeyhint and spellcheck",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><strong>Custom data attributes</strong> (<code>data-*</code>) let HTML carry app state without abusing class or id. In JavaScript, they appear on <code>element.dataset</code> with camelCase keys: <code>data-lesson-id="42"</code> → <code>el.dataset.lessonId</code>. Use them for ids, state flags, config — anything your scripts need that isn't presentation. (Storing user-facing content there is wrong; assistive tech can't see data attributes.)</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "data-* ↔ dataset",
          code: `<button class="lesson-complete"
        data-lesson-id="forms/validation"
        data-xp="40">
  Mark complete
</button>

<script>
  const btn = document.querySelector('.lesson-complete');
  console.log(btn.dataset.lessonId); // "forms/validation"
  btn.dataset.attempted = "true";     // creates data-attempted
</script>`,
        },
        {
          type: "text",
          html: `<p>Three behavioral attributes worth knowing: <code>contenteditable</code> makes an element user-editable (rich-text editors start here — but you then own selection handling, sanitization, and undo, which is why teams reach for editor libraries). <code>draggable="true"</code> opts an element into the native Drag & Drop API. And <code>enterkeyhint</code> / <code>spellcheck</code> tune the mobile keyboard's action key and whether the browser red-underlines input.</p>`,
        },
        {
          type: "demo",
          title: "Edit this note",
          description: "The card below is contenteditable — click and type. The chat input uses enterkeyhint=\"send\".",
          html: `<blockquote contenteditable="true" spellcheck="true">
  This quote is editable. Click me and type.
</blockquote>
<label>Message
  <input type="text" enterkeyhint="send" placeholder="Type and hit enter…">
</label>`,
          css: `body { font-family: system-ui; padding: 1rem; }
blockquote { border-left: 4px solid #d9541e; margin: 0 0 1rem; padding: .5rem 1rem; background: #faf6ef; }
label { display: block; font-size: .9rem; }
input { padding: .35rem .5rem; }`,
          height: 160,
        },
      ],
      exercise: {
        title: "Track attempts",
        instructions:
          "Add data-topic=\"forms\" and data-attempts=\"1\" to a button, then write a script that reads attempts via dataset, adds 1, and writes it back.",
        starterCode: `<button id="try">Try again</button>
<script>
  // read, increment, write back
</script>`,
        solution: `<button id="try" data-topic="forms" data-attempts="1">Try again</button>
<script>
  const b = document.getElementById('try');
  b.dataset.attempts = String(Number(b.dataset.attempts) + 1);
</script>`,
        hints: [
          "dataset values are always strings — convert before arithmetic.",
          "dataset.attempts maps to data-attempts; camelCase maps hyphenated names.",
        ],
      },
      keyTakeaways: [
        "data-* + dataset attach script-visible data to elements.",
        "contenteditable is a starting point, not a text editor.",
        "draggable, enterkeyhint, spellcheck refine interactivity.",
      ],
      keywords: ["data attributes", "dataset", "contenteditable", "draggable", "spellcheck", "enterkeyhint", "drag and drop"],
    },
    {
      slug: "sandboxed-embedding",
      title: "Embedding & the Sandbox Security Model",
      summary:
        "Deep dive: iframe sandbox tokens, referer and permission policies, srcdoc, and why this course's playground runs your code in one.",
      duration: 15,
      level: "advanced",
      objectives: [
        "Enumerate iframe sandbox tokens and their effects",
        "Distinguish allow-scripts from allow-same-origin — and never combine naively",
        "Use srcdoc for inline previews",
        "Apply least-privilege embedding to real projects",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>An <code>&lt;iframe&gt;</code> is a nested browsing context — a page inside your page. When the embedded content is <strong>untrusted</strong> (user code, third-party widgets), the <code>sandbox</code> attribute restricts it. Present with <em>no value</em>, everything is disabled; each token re-enables one capability. This is exactly how the playground in this app renders your code: scripts allowed, origin access denied.</p>`,
        },
        {
          type: "table",
          head: ["Token", "Re-enables"],
          rows: [
            ["allow-scripts", "JavaScript execution"],
            ["allow-same-origin", "Same-origin access (cookies, storage, parent DOM if same site)"],
            ["allow-forms", "Form submission"],
            ["allow-popups", "window.open / target=_blank"],
            ["allow-modals", "alert/confirm/prompt"],
            ["allow-downloads", "Triggered downloads"],
          ],
        },
        {
          type: "code",
          language: "html",
          title: "Running untrusted markup — the correct pattern",
          code: `<iframe
  title="Code preview"
  sandbox="allow-scripts"
  srcdoc="<!DOCTYPE html><p>User code runs here</p>">
</iframe>

<!--
  ⚠️ allow-scripts + allow-same-origin together let framed
  content REMOVE its own sandbox if it shares your origin.
  Keep untrusted code origin-isolated: allow-scripts alone
  places it in an opaque origin with no storage/cookie access.
-->`,
        },
        {
          type: "text",
          html: `<p><code>srcdoc</code> supplies the document inline instead of a URL — no network fetch, and the sandbox still applies. Combine sandboxing with <code>referrerpolicy="no-referrer"</code> on third-party embeds to avoid leaking your URLs, and reach for the <code>allow</code> attribute (Permissions Policy) to decide whether the frame may use camera, geolocation, or fullscreen.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Look at this very app",
          html: `<p>Open the Playground and inspect the preview: it is an iframe with sandbox="allow-scripts" fed by srcdoc. Your preview code can run, but it cannot read this app's storage, cookies, or DOM. That is least privilege, in production.</p>`,
        },
      ],
      exercise: {
        title: "Sandbox a widget",
        instructions:
          "Embed https://widgets.example/calculator in an iframe titled “Calculator widget” that may run scripts and submit forms — nothing else. Add referrerpolicy=\"no-referrer\".",
        starterCode: `<!-- sandboxed embed -->`,
        solution: `<iframe
  src="https://widgets.example/calculator"
  title="Calculator widget"
  sandbox="allow-scripts allow-forms"
  referrerpolicy="no-referrer"
  width="400" height="300">
</iframe>`,
        hints: [
          "Tokens are space-separated inside sandbox.",
          "Title is required for accessibility — screen readers announce it.",
        ],
      },
      keyTakeaways: [
        "sandbox with no tokens disables everything; add back only what youneed.",
        "Never loosely combine allow-scripts and allow-same-origin.",
        "srcdoc renders inline markup under the same restrictions.",
        "referrerpolicy and allow= tighten privacy and capabilities.",
      ],
      keywords: ["iframe", "sandbox", "srcdoc", "allow-scripts", "same-origin", "security", "embed"],
    },
  ],
};

export const webComponents: Module = {
  slug: "web-components",
  order: 11,
  title: "Web Components",
  tagline: "Custom elements, Shadow DOM, encapsulation",
  description:
    "Build your own HTML elements: custom element lifecycle, Shadow DOM encapsulation, slots, and Declarative Shadow DOM without a build step.",
  icon: "component",
  level: "advanced",
  lessons: [
    {
      slug: "custom-elements",
      title: "Custom Elements",
      summary:
        "Define <my-element> with a hyphen, extend HTMLElement, and hook the lifecycle: constructor, connectedCallback, attributeChangedCallback.",
      duration: 16,
      level: "advanced",
      objectives: [
        "Define and register a custom element",
        "Use connectedCallback and disconnectedCallback",
        "Reflect attributes with attributeChangedCallback",
        "Understand when custom elements beat frameworks",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><strong>Custom elements</strong> let you add new tags to HTML itself. The rules: the name must contain a hyphen (<code>&lt;user-card&gt;</code>), the class extends <code>HTMLElement</code>, and <code>customElements.define()</code> registers it. From then on, the browser upgrades every matching tag — whether written in HTML or created later by script. They are real DOM nodes: framework-agnostic, SSR-friendly, and permanent (once defined, a name can never be redefined).</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "Define and use",
          code: `class MyElement extends HTMLElement {
  // Runs when an instance is created — no DOM access yet
  constructor() { super(); }

  // Runs every time the element enters the document
  connectedCallback() {
    this.innerHTML = "<button>Click</button>";
  }

  // Cleanup: listeners, timers, observers
  disconnectedCallback() { /* … */ }

  // React to whitelisted attributes
  static observedAttributes = ["label"];
  attributeChangedCallback(name, oldV, newV) { /* … */ }
}
customElements.define('my-element', MyElement);`,
        },
        {
          type: "code",
          language: "html",
          title: "Using it",
          code: `<my-element label="Save"></my-element>

<!-- Unknown-but-valid upgrade path: it renders as a plain
     element until the definition loads, then "upgrades". -->`,
        },
        {
          type: "note",
          tone: "info",
          title: "Why hyphenated names?",
          html: `<p>The hyphen guarantees your element can never collide with a future HTML standard element — the spec will never add a hyphenated tag. It is a permanent namespace for authors.</p>`,
        },
      ],
      exercise: {
        title: "A greeting element",
        instructions:
          "Define <hello-world> that, when connected, sets its textContent to “Hello, web components!”. Then place two of them in the HTML.",
        starterCode: `<script>
  // define the element
</script>

<!-- use it twice -->`,
        solution: `<script>
  class HelloWorld extends HTMLElement {
    connectedCallback() {
      this.textContent = "Hello, web components!";
    }
  }
  customElements.define('hello-world', HelloWorld);
</script>

<hello-world></hello-world>
<hello-world></hello-world>`,
        hints: [
          "connectedCallback is where you touch the DOM, not the constructor.",
          "Names need a hyphen: hello-world, not helloworld.",
        ],
      },
      keyTakeaways: [
        "customElements.define registers hyphenated element classes.",
        "connectedCallback runs on insertion; that's where you build.",
        "observedAttributes + attributeChangedCallback = reactive attributes.",
      ],
      keywords: ["custom elements", "customelements.define", "connectedCallback", "observedattributes", "web components", "hyphen"],
    },
    {
      slug: "shadow-dom",
      title: "Shadow DOM: True Encapsulation",
      summary:
        "Attach a shadow root, stop style leaks in both directions, and project children with slots — the encapsulation CSS always wanted.",
      duration: 17,
      level: "advanced",
      objectives: [
        "Attach open vs. closed shadow roots",
        "Explain style encapsulation both directions",
        "Project light DOM children with slots",
        "Style hosts with :host and ::slotted",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><strong>Shadow DOM</strong> gives a component its own private DOM tree: <code>this.attachShadow({ mode: 'open' })</code>. Styles inside do not leak out; page styles do not leak in (inherited properties like font do cross — by design). Children the author wrote (“light DOM”) are <strong>projected</strong> into <code>&lt;slot&gt;</code> placeholders inside the shadow tree. This is how <code>&lt;video controls&gt;</code> has a whole UI your CSS can't restyle.</p>`,
        },
        {
          type: "code",
          language: "js",
          title: "A counter with sealed styles",
          code: `class XCounter extends HTMLElement {
  connectedCallback() {
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.innerHTML = \`
      <style>
        :host { display: inline-block; }
        button {
          padding: .4rem .8rem;
          border-radius: 8px;
          /* immune to page styles — and vice versa */
        }
      </style>
      <button>Clicked <span id="n">0</span> times.
        Extra label: <slot></slot></button>
    \`;
    const n = shadow.getElementById('n');
    shadow.querySelector('button').onclick = () => {
      n.textContent = String(Number(n.textContent) + 1);
    };
  }
}
customElements.define('x-counter', XCounter);`,
        },
        {
          type: "code",
          language: "html",
          title: "Slots project author content",
          code: `<x-counter>🎉</x-counter>
<!-- The emoji stays in light DOM but RENDERS inside the
     shadow button, where <slot> sits. -->
<style>
  :root { color-scheme: light; }
  ::slotted(span) { color: orange; }  /* — only top-level
     slotted children are stylable from outside */
</style>`,
        },
        {
          type: "text",
          html: `<p>Style hooks across the boundary: <code>:host</code> styles the element itself from inside; <code>::slotted()</code> targets projected children; CSS custom properties cross the boundary freely and are the standard theming API; <code>::part()</code> exposes chosen inner pieces. Keep the default <code>mode: 'open'</code> (inspectable via <code>el.shadowRoot</code>) — 'closed' hides the root and provides false security while breaking legitimate tooling.</p>`,
        },
      ],
      exercise: {
        title: "Encapsulated badge",
        instructions:
          "Create <user-badge> whose shadow root renders a styled <span>Badge:</span> followed by a <slot>, and place “Pro Member” inside the element when you use it.",
        starterCode: `<script>
  class UserBadge extends HTMLElement {
    connectedCallback() {
      // shadow + styles + slot
    }
  }
  customElements.define('user-badge', UserBadge);
</script>
<user-badge>Pro Member</user-badge>`,
        solution: `<script>
  class UserBadge extends HTMLElement {
    connectedCallback() {
      const s = this.attachShadow({ mode: 'open' });
      s.innerHTML = \`
        <style>
          span { background: #111; color: #ffb347; padding: .1rem .4rem; border-radius: 4px; font-size: .75rem; }
        </style>
        <span>Badge:</span> <slot></slot>\`;
    }
  }
  customElements.define('user-badge', UserBadge);
</script>
<user-badge>Pro Member</user-badge>`,
        hints: [
          "Everything visual goes in the shadow root; author text goes through the slot.",
          "Don't forget super() isn't needed without a constructor — only when you write one.",
        ],
      },
      keyTakeaways: [
        "attachShadow creates a private, style-sealed DOM tree.",
        "Slots project author content into the shadow structure.",
        ":host, ::slotted, CSS variables and ::part are the styling bridges.",
      ],
      keywords: ["shadow dom", "attachshadow", "slot", "encapsulation", ":host", "::slotted", "shadow root"],
    },
    {
      slug: "declarative-shadow-dom",
      title: "Declarative Shadow DOM",
      summary:
        "Shadow roots in pure markup with <template shadowroot> — server-renderable web components and zero-JS encapsulation.",
      duration: 13,
      level: "advanced",
      objectives: [
        "Write shadow roots declaratively with template shadowrootmode",
        "Render components server-side without a hydration step",
        "Combine DSD with slots for progressive enhancement",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Classic shadow DOM required JavaScript to attach roots — meaning custom elements were blank boxes until scripts ran. <strong>Declarative Shadow DOM (DSD)</strong> fixes that: a <code>&lt;template shadowrootmode="open"&gt;</code> as the first child of an element is <em>parsed directly into a shadow root</em> by the HTML parser. Encapsulation, slots, and scoped styles — with <strong>zero JavaScript</strong>, better performance, and real server-side rendering for components.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Shadow DOM, no JavaScript",
          runnable: true,
          code: `<host-element>
  <!-- Parsed straight into shadow root -->
  <template shadowrootmode="open">
    <style>
      :host { display: block; }
      .card { border: 1px solid #c8a15a; border-radius: 10px;
              padding: .8rem 1rem; background: #fff8ec; }
    </style>
    <div class="card">
      Shipped from the server as plain HTML —
      <slot>with projected light DOM</slot>
    </div>
  </template>

  <!-- Light DOM child: flows into the slot -->
  and my text arrived in the slot.
</host-element>`,
        },
        {
          type: "text",
          html: `<p>The older <code>shadowroot</code> spelling appeared in early implementations; <code>shadowrootmode</code> is the current standard attribute. On the server, you stream the template as normal HTML and the browser does the attachment during parsing — no hydration flash, no empty components, and Lunar-fast first paint. If a script later does <code>attachShadow</code> on the same host, guard with <code>element.shadowRoot || attachShadow(...)</code> so DSD hosts aren't double-shadowed.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Progressive enhancement sweet spot",
          html: `<p>DSD for the baseline visual shell + a small module that adds behavior after load = components that look right instantly and become interactive a heartbeat later. This is the architecture modern component libraries are converging on.</p>`,
        },
      ],
      exercise: {
        title: "Declarative tip card",
        instructions:
          "Build a <tip-card> host with a declarative open shadow root: a style making .tip italic with a left border, and a <blockquote class=\"tip\"><slot></slot></blockquote>. Put “Escape < with &lt;” as the light-DOM content. (Write &lt; as &amp;lt; inside your text.)",
        starterCode: `<tip-card>
  <!-- template shadowrootmode="open" with style + slot -->
  Escape < with &lt;
</tip-card>`,
        solution: `<tip-card>
  <template shadowrootmode="open">
    <style>
      .tip { font-style: italic; border-left: 3px solid #d9541e; padding-left: .6rem; margin: 0; }
    </style>
    <blockquote class="tip"><slot></slot></blockquote>
  </template>
  Escape &lt; with &amp;lt;
</tip-card>`,
        hints: [
          "The template must be the FIRST child of the host.",
          "slot pulls the light-DOM text into the shadow blockquote.",
        ],
      },
      keyTakeaways: [
        "template shadowrootmode=\"open\" attaches a shadow root during parsing.",
        "DSD = SSR-able components with zero-JS first paint.",
        "Guard scripted attachShadow against DSD hosts.",
      ],
      keywords: ["declarative shadow dom", "shadowrootmode", "template shadowroot", "ssr web components", "dsd"],
    },
  ],
};

export const mastery: Module = {
  slug: "mastery",
  order: 16,
  title: "Full-Stack Capstone",
  tagline: "Performance, structured data & shipping the whole stack",
  description:
    "The professional layer: resource hints, image priorities, JSON-LD structured data, and a final capstone that assembles your markup, styles, scripts, API and database into one shipped project.",
  icon: "trophy",
  level: "advanced",
  lessons: [
    {
      slug: "html-performance",
      title: "HTML-Level Performance",
      summary:
        "The head controls the network: preload, preconnect, fetchpriority, lazy loading, and decoding — speed you can declare.",
      duration: 15,
      level: "advanced",
      objectives: [
        "Prioritize the hero image with fetchpriority and preload",
        "Warm connections with preconnect and dns-prefetch",
        "Defer below-the-fold media natively",
        "Prevent layout shift with dimensions and aspect-ratio",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Performance starts in markup, before any bundler. The browser discovers resources in HTML order; <strong>resource hints</strong> let you override that priority. <code>preconnect</code> warms TLS to an origin you'll need (fonts, CDNs). <code>preload</code> force-fetches a late-discovered critical asset (a hero referenced in CSS, a font file). On the <code>&lt;img&gt;</code> itself: <code>fetchpriority="high"</code> for the LCP image, <code>loading="lazy"</code> + <code>decoding="async"</code> for everything below the fold, and always width/height to hold layout steady.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "A head that ships fast",
          code: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Fast by declaration</title>

  <!-- Warm the origin before CSS asks for fonts -->
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="dns-prefetch" href="https://fonts.gstatic.com">

  <!-- LCP hero lives in CSS → tell the browser now -->
  <link rel="preload" as="image" href="/hero.avif" fetchpriority="high">

  <link rel="stylesheet" href="/styles.css">
  <script type="module" src="/app.js"></script>
</head>
<body>
  <img src="/small-below-fold.webp" alt="Lesson illustration"
       loading="lazy" decoding="async" width="640" height="360">
</body>`,
        },
        {
          type: "list",
          items: [
            "preload only what is truly critical and otherwise discovered late — overuse starves the parser.",
            "fetchpriority=\"high\" belongs on ONE image (your LCP), not the gallery.",
            "loading=\"lazy\" on iframes and images below the fold; never on the hero.",
            "width/height (or aspect-ratio in CSS) reserves space → zero CLS.",
            "Modern formats first: avif/webp sources inside <picture>.",
          ],
        },
      ],
      exercise: {
        title: "Prioritize correctly",
        instructions:
          "Fix this gallery: the FIRST image is the hero (needs fetchpriority high, must NOT be lazy); the other two are below the fold (lazy + async decoding). Keep all alts.",
        starterCode: `<img src="hero.webp" alt="Course dashboard overview" width="1200" height="630">
<img src="shot-2.webp" alt="Playground view" width="640" height="360">
<img src="shot-3.webp" alt="Quiz results" width="640" height="360">`,
        solution: `<img src="hero.webp" alt="Course dashboard overview" width="1200" height="630" fetchpriority="high">
<img src="shot-2.webp" alt="Playground view" width="640" height="360" loading="lazy" decoding="async">
<img src="shot-3.webp" alt="Quiz results" width="640" height="360" loading="lazy" decoding="async">`,
        hints: [
          "Lazy-loading the LCP image is a classic performance regression.",
          "fetchpriority and loading are independent attributes.",
        ],
      },
      keyTakeaways: [
        "Resource hints let markup steer the network.",
        "One fetchpriority=\"high\" image; everything else lazy.",
        "Dimensions on media = no layout shift.",
      ],
      keywords: ["performance", "preload", "preconnect", "fetchpriority", "lazy loading", "decoding async", "lcp", "cls"],
    },
    {
      slug: "structured-data",
      title: "Structured Data & Rich Results",
      summary:
        "JSON-LD in a script tag: teach search engines your content is a Course, an FAQ, or a HowTo — and earn the rich snippets.",
      duration: 14,
      level: "advanced",
      objectives: [
        "Embed JSON-LD in the document head",
        "Model a Course and FAQPage with schema.org types",
        "Validate structured data before shipping",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Semantic HTML tells machines your page's <em>structure</em>; <strong>structured data</strong> tells them its <em>entities</em>. The standard vocabulary is <strong>schema.org</strong>, the standard transport is <strong>JSON-LD</strong> in a <code>&lt;script type="application/ld+json"&gt;</code> block in the head. Search engines use it to build rich results — course carousels, FAQ dropdowns, breadcrumbs, event cards. It is declarative, invisible to users, and additive: great HTML first, JSON-LD as the amplifier.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "A course, machine-readable",
          code: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Course",
  "name": "Tagling: From First Tag to Full Stack",
  "description": "Hands-on school for HTML, CSS, JavaScript, React, Node, PostgreSQL and deployment, with Pip as your tutor.",
  "provider": {
    "@type": "Organization",
    "name": "Tagling"
  },
  "hasCourseInstance": {
    "@type": "CourseInstance",
    "courseMode": "online",
    "courseWorkload": "PT10H"
  }
}
</script>`,
        },
        {
          type: "text",
          html: `<p>Rules of the road: the JSON-LD must describe content that <em>is actually on the page</em> (marking up invisible “fake FAQs” violates guidelines). Keep it in the head for clarity, though body is legal. And always run the page through a rich-results validator before shipping — JSON has no comments and no trailing commas, so author it carefully or generate it from data.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "FAQ page rich results",
          code: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "Is the course free?",
    "acceptedAnswer": {
      "@type": "Answer",
      "text": "The core HTML curriculum is completely free."
    }
  }]
}
</script>`,
        },
      ],
      exercise: {
        title: "Describe a lesson",
        instructions:
          "Write JSON-LD describing a LearningResource named “The Popover API” that teaches “HTML popovers”, with learningResourceType \"Lesson\".",
        starterCode: `<script type="application/ld+json">
  <!-- your JSON here -->
</script>`,
        solution: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "LearningResource",
  "name": "The Popover API",
  "teaches": "HTML popovers",
  "learningResourceType": "Lesson"
}
</script>`,
        hints: [
          "Valid JSON only: double quotes, no comments, no trailing commas.",
          "@context is always https://schema.org.",
        ],
      },
      keyTakeaways: [
        "JSON-LD in the head declares page entities for machines.",
        "Only mark up what is genuinely on the page.",
        "Validate with rich-results tooling before shipping.",
      ],
      keywords: ["structured data", "json-ld", "schema.org", "rich results", "seo", "course schema", "faqpage"],
    },
    {
      slug: "capstone",
      title: "Capstone: Ship the Whole Stack",
      summary:
        "Assemble a production-grade full-stack project from every module, then audit it with the checklist professionals actually use.",
      duration: 25,
      level: "advanced",
      objectives: [
        "Assemble skeleton, semantics, styles, behaviour, forms, media, and metadata in one page",
        "Connect the page to a real API backed by PostgreSQL",
        "Run the ten-point professional markup audit and the ship checklist",
        "Use Pip's code review as a second pair of eyes",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>You now hold the whole craft: markup, CSS, JavaScript, React, an Express API, PostgreSQL and a deployment pipeline. The capstone is to ship <strong>one small full-stack project</strong> — a study tracker, a reading list, a booking page for a friend's studio — and then run the professional rituals on it. First, the <strong>markup audit</strong> on every page before it ships:</p>`,
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Skeleton: doctype, lang, charset-first, viewport, title, description.",
            "Landmarks: one main, labeled navs, header/footer at page scope.",
            "Outline: one h1, no skipped levels.",
            "Text: dates use time, quotes use blockquote/q, abbreviations use abbr.",
            "Media: alt decided per scenario, width/height set, hero prioritized.",
            "Forms: every control labeled, correct type/inputmode/autocomplete, fieldset groups.",
            "Interaction: everything reachable and operable by keyboard, focus visible.",
            "Modern primitives: dialog for modals, details for disclosure, search for search.",
            "Embedding: third-party frames sandboxed with least privilege.",
            "Machines: Open Graph, canonical, and JSON-LD for what is really on the page.",
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: "Your graduation exercise",
          html: `<p>Paste your pages and API snippets into the <strong>Code Review</strong> tool and compare Pip's notes against this checklist — where do they disagree, and who is right? Then run the ship checklist on your live URLs. Finish with the <strong>Mastery Exam</strong>: a timed, mixed-subject quiz across every module. Completing the exam is what marks the course mastered on your dashboard.</p>`,
        },
        {
          type: "text",
          html: `<p>Tags look small until you look closely. They are the contract between you and every browser, crawler, screen reader and user that will ever touch your work — and the same discipline scales from a single <code>&lt;h1&gt;</code> to a deployed app with a database. Start with one page. Ship it. — <em>Pip</em></p>`,
        },
      ],
      exercise: {
        title: "Final assembly",
        instructions:
          "In the Playground, assemble a complete page for “Studio Ada — Web Craft”: full skeleton with metadata, a semantic layout containing a services section and a contact form (two labeled fields with autocomplete), one prioritized hero image, and a dialog for “Book a call”. This is intentionally open-ended — use the reviewer on your result.",
        starterCode: `<!DOCTYPE html>
<html lang="en">
<!-- Build it all -->
</html>`,
        solution: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Studio Ada — Web Craft</title>
  <meta name="description" content="Boutique studio building fast, accessible websites.">
</head>
<body>
  <header>
    <nav aria-label="Primary">
      <a href="#services">Services</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <img src="/hero.webp" alt="The Studio Ada team at work" width="1200" height="630" fetchpriority="high">
    <h1>Studio Ada — Web Craft</h1>
    <section id="services" aria-labelledby="svc-h">
      <h2 id="svc-h">Services</h2>
      <p>Semantic, accessible, fast websites.</p>
    </section>
    <section id="contact" aria-labelledby="ct-h">
      <h2 id="ct-h">Contact</h2>
      <form>
        <label for="n">Name</label>
        <input id="n" name="name" autocomplete="name" required>
        <label for="e">Email</label>
        <input id="e" type="email" name="email" autocomplete="email" required>
        <button type="submit">Send</button>
      </form>
    </section>
  </main>
  <footer><small>© 2026 Studio Ada</small></footer>
</body>
</html>`,
        hints: [
          "Work top to bottom: skeleton → landmarks → content → forms.",
          "Run the ten-point audit when done, then ask the AI reviewer.",
        ],
      },
      keyTakeaways: [
        "A repeatable audit turns craft into habit.",
        "AI review + your checklist are complementary, not interchangeable.",
        "The mastery exam certifies the course in your dashboard.",
      ],
      keywords: ["capstone", "audit", "final project", "mastery", "production checklist"],
    },
  ],
};
