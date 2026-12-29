import type { Module } from "./types";

export const cssLayout: Module = {
  slug: "css-layout",
  order: 7,
  title: "CSS & Layout",
  tagline: "Make it look right — and stay right on every screen",
  description:
    "How CSS actually decides which styles win, how the box model and modern units behave, and how to build dependable layouts with Flexbox, Grid, container queries, and accessible colour.",
  icon: "palette",
  level: "beginner",
  lessons: [
    {
      slug: "cascade-and-selectors",
      title: "Cascade, Specificity & Selectors",
      summary:
        "Stylesheets are a set of rules competing for every element. Learn who wins, why, and how to write selectors that stay predictable as a project grows.",
      duration: 12,
      level: "beginner",
      objectives: [
        "Explain how the cascade resolves competing declarations",
        "Compute specificity for common selectors",
        "Use :is(), :where(), and :has() with intent",
        "Keep specificity flat so styles remain easy to override",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Every element on a page is styled by a <strong>cascade</strong> of rules — from the browser's default stylesheet, from yours, and from any user styles. When two rules set the same property on the same element, the browser decides a winner in a fixed order: <strong>origin &amp; importance</strong> first, then <strong>specificity</strong>, then <strong>source order</strong> (the later rule wins).</p><p>Properties like <code>color</code> and <code>font-family</code> also <strong>inherit</strong> from parent to child; layout properties like <code>display</code> or <code>padding</code> do not.</p>`,
        },
        {
          type: "code",
          language: "css",
          title: "Selectors you should know cold",
          code: `/* Type, class, id */
p { color: #333; }
.note { background: #fff6d6; }
#hero-title { font-size: 2.5rem; }

/* Attribute + pseudo-class + pseudo-element */
a[href^="https"] { text-decoration-thickness: 2px; }
li:first-child { font-weight: 700; }
p::first-line { font-variant: small-caps; }

/* Relational selectors */
.card > h3 { margin-top: 0; }       /* direct child */
.card h3 { color: #0d2420; }        /* any descendant */

/* Logical "any of these" and "zero-specificity wrapper" */
:is(h1, h2, h3) { line-height: 1.15; }
:where(.prose h2) { margin-block: 2rem 0.5rem; }

/* "Parent that contains…" */
form:has(input:invalid) { border-color: #b42318; }`,
        },
        {
          type: "text",
          html: `<p><strong>Specificity</strong> is a three-part score <code>(ids, classes, types)</code>. <code>#hero-title</code> is <code>(1,0,0)</code>. <code>.card h3</code> is <code>(0,1,1)</code>. <code>ul li a:hover</code> is <code>(0,1,3)</code>. Inline <code>style="…"</code> beats all selectors, and <code>!important</code> flips the origin order — which is why it should be a last resort.</p><p><code>:where()</code> always contributes <strong>zero</strong> specificity, while <code>:is()</code> takes the specificity of its most specific argument. That makes <code>:where()</code> perfect for sensible defaults that are easy to override.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Keep specificity low and flat",
          html: `<p>Style with single class selectors wherever you can. Reach for IDs only for anchors and <code>aria-labelledby</code> — never to win a styling argument. When you must beat a third-party rule, wrap yours in <code>:where()</code>-free scoping or <code>@layer</code>, not another <code>!important</code>.</p>`,
        },
        {
          type: "code",
          language: "css",
          title: "Who wins?",
          code: `/* (0,2,0) */
.card .title { color: navy; }

/* (0,1,1) — loses to the rule above */
.card-title { color: crimson; }

/* (0,3,1) — beats both */
main .card .title:hover { color: seagreen; }

/* (0,0,1) — same as "p", easy to override later */
:where(p) { margin-block: 0; }`,
        },
        {
          type: "demo",
          title: "Selectors at work",
          description: "The form outline turns red while any field is invalid thanks to :has() — no JavaScript involved.",
          html: `<form class="signup">
  <label>Email <input type="email" value="not-an-email" required></label>
  <label>Name <input type="text" value="Pip" required></label>
</form>`,
          css: `body { font-family: system-ui; padding: 1rem; }
.signup { display: grid; gap: .6rem; max-width: 20rem; padding: 1rem;
  border: 2px solid #9ad0a5; border-radius: 12px; transition: border-color .2s; }
.signup:has(input:invalid) { border-color: #e0483a; }
label { display: grid; gap: .25rem; font-size: .85rem; color: #444; }
input { padding: .45rem .6rem; border: 1px solid #bbb; border-radius: 8px; }`,
          height: 210,
        },
      ],
      exercise: {
        title: "Defuse a specificity war",
        instructions:
          "Rewrite these three over-specific rules using single class selectors (and :where() if it helps) so the later `.card-title` rule can win without !important. The text color should end up crimson.",
        starterCode: `#sidebar .card h3.card-title {
  color: navy;
}

.card .card-title {
  color: teal;
}

.card-title {
  color: crimson;
}`,
        solution: `:where(sidebar .card h3.card-title) {
  color: navy;
}

:where(.card .card-title) {
  color: teal;
}

.card-title {
  color: crimson;
}`,
        hints: [
          "Specificity counts IDs, then classes, then element types.",
          ":where() contributes zero specificity, so the plain .card-title rule can come out on top.",
          "With all three rules at (0,1,0), the last one in source order wins.",
        ],
      },
      keyTakeaways: [
        "The cascade resolves conflicts by origin/importance, then specificity, then source order.",
        "Specificity is (IDs, classes/attributes/pseudo-classes, types) — keep it low and flat.",
        ":is() takes the highest specificity of its arguments; :where() always contributes zero.",
        ":has() lets you style a parent based on what it contains.",
      ],
      keywords: ["css", "cascade", "specificity", "selectors", "inheritance", "where", "is", "has", "important"],
    },
    {
      slug: "box-model-and-units",
      title: "The Box Model & Units That Scale",
      summary:
        "Every element is a box. Understand content, padding, border, and margin — plus when to use rem, em, ch, %, and viewport units — and layouts stop surprising you.",
      duration: 12,
      level: "beginner",
      objectives: [
        "Draw the CSS box model from content outward",
        "Predict sizing with content-box vs border-box",
        "Choose the right unit for text, spacing, and containers",
        "Avoid margin collapse surprises",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Every element generates a rectangular box made of four layers, from inside out: <strong>content → padding → border → margin</strong>. By default, <code>width</code> and <code>height</code> apply to the <em>content</em> box only, so a <code>width: 300px</code> box with <code>padding: 20px</code> and a <code>2px</code> border actually occupies 344px. That default is <code>box-sizing: content-box</code>.</p>`,
        },
        {
          type: "code",
          language: "css",
          title: "A sane global reset",
          code: `*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font: 1rem/1.6 system-ui, sans-serif;
}

.card {
  width: min(100%, 28rem);   /* never wider than its container */
  padding: 1.25rem 1.5rem;
  border: 1px solid #d5dcd2;
  border-radius: 0.75rem;
  margin-block: 1rem;
}`,
        },
        {
          type: "text",
          html: `<p>With <code>border-box</code>, the width you set is the final visible width — padding and border eat into the content area instead of adding to it. Almost every modern codebase sets it globally.</p><p>Units matter as much as sizing: <code>rem</code> tracks the user's root font size (respects browser accessibility settings), <code>em</code> tracks the element's own font size, <code>ch</code> approximates one character width (great for line length), and <code>%</code>, <code>vw</code>, <code>dvh</code> are relative to the containing block or viewport.</p>`,
        },
        {
          type: "table",
          head: ["Unit", "Relative to", "Best for"],
          rows: [
            ["rem", "Root font size (default 16px)", "Font sizes and spacing that respect user settings"],
            ["em", "The element's own font size", "Component-local spacing that scales with text"],
            ["ch", "Width of the \"0\" glyph", "Max line length, e.g. max-width: 65ch"],
            ["%", "Containing block", "Fluid widths and heights"],
            ["dvh / svh", "Dynamic / small viewport height", "Full-height mobile layouts that survive browser chrome"],
            ["fr", "Free space in a grid", "Grid track sizing"],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: "Margins collapse",
          html: `<p>Adjacent vertical margins between block siblings <strong>collapse</strong> into the larger of the two — a <code>2rem</code> bottom margin next to a <code>1.5rem</code> top margin produces <code>2rem</code> of gap, not <code>3.5rem</code>. Flex and Grid children do <em>not</em> collapse margins, which is one reason <code>gap</code> on a layout container is often clearer than margins on children.</p>`,
        },
        {
          type: "demo",
          title: "Same width, different box-sizing",
          description: "Both cards declare width: 220px. Only one uses border-box.",
          html: `<div class="row">
  <div class="card content">content-box</div>
  <div class="card border">border-box</div>
</div>`,
          css: `body { font-family: system-ui; padding: 1rem; }
.row { display: flex; gap: 1rem; flex-wrap: wrap; }
.card { width: 220px; padding: 1.5rem; border: 4px solid #0d2420; background: #f5c84c; font-weight: 700; }
.content { box-sizing: content-box; background: #ff5a36; color: white; }
.border { box-sizing: border-box; }`,
          height: 190,
        },
      ],
      exercise: {
        title: "Make it fit",
        instructions:
          "A card is overflowing its 320px container because it uses content-box sizing. Add the smallest fix that makes the card's total width exactly 320px while keeping the 24px padding.",
        starterCode: `*, *::before, *::after {
  /* add one declaration here */
}

.card {
  width: 320px;
  padding: 24px;
  border: 2px solid #0d2420;
  background: #eff2ea;
}`,
        solution: `*, *::before, *::after {
  box-sizing: border-box;
}

.card {
  width: 320px;
  padding: 24px;
  border: 2px solid #0d2420;
  background: #eff2ea;
}`,
        hints: [
          "Without a fix, the card is 320 + 48 + 4 = 372px wide.",
          "One declaration on the universal selector changes how width is measured.",
        ],
      },
      keyTakeaways: [
        "Every element is content + padding + border + margin.",
        "box-sizing: border-box makes width include padding and border.",
        "Use rem for text/spacing that respects user settings, ch for line length, fr for grid tracks.",
        "Vertical margins collapse; gap on flex/grid containers does not.",
      ],
      keywords: ["css", "box model", "box-sizing", "padding", "margin", "rem", "em", "units", "viewport"],
    },
    {
      slug: "flexbox",
      title: "Flexbox: One-Dimensional Layout",
      summary:
        "Flexbox distributes space and aligns items along a single axis. Learn main vs cross axis, flex-grow/shrink/basis, wrapping, and the patterns you will use every week.",
      duration: 14,
      level: "intermediate",
      objectives: [
        "Distinguish the main axis from the cross axis",
        "Control item sizing with flex-grow, flex-shrink, and flex-basis",
        "Build navigation bars, card rows, and centered heroes",
        "Use gap instead of margins between flex items",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Set <code>display: flex</code> on a container and its direct children become <strong>flex items</strong> arranged along a <strong>main axis</strong>. <code>flex-direction: row</code> (the default) makes the main axis horizontal; <code>column</code> makes it vertical. The perpendicular direction is the <strong>cross axis</strong>. Every alignment property refers to one of those two axes.</p>`,
        },
        {
          type: "code",
          language: "css",
          title: "Flexbox vocabulary",
          code: `.toolbar {
  display: flex;
  flex-direction: row;        /* main axis: left → right */
  justify-content: space-between; /* main-axis distribution */
  align-items: center;        /* cross-axis alignment */
  flex-wrap: wrap;            /* allow items to wrap to new lines */
  gap: 0.75rem;               /* spacing without margins */
}

.toolbar .search {
  flex: 1 1 16rem;            /* grow | shrink | basis */
  min-width: 0;               /* lets it shrink below content width */
}`,
        },
        {
          type: "text",
          html: `<p>The <code>flex</code> shorthand sets <code>flex-grow</code>, <code>flex-shrink</code>, and <code>flex-basis</code>. <code>flex: 1</code> means <em>grow and shrink from a 0 basis</em> (share space equally). <code>flex: auto</code> starts from the item's content size. <code>flex: none</code> means <em>do not grow or shrink</em> — useful for icons and avatars.</p>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Auto margins absorb free space",
          html: `<p>On a flex item, <code>margin-left: auto</code> pushes it (and everything after it) to the far end of the main axis. It is the cleanest way to build a nav where the logo sits left and actions sit right — no extra wrapper <code>div</code> needed.</p>`,
        },
        {
          type: "code",
          language: "css",
          title: "Three everyday patterns",
          code: `/* 1. Nav with actions pushed right */
.nav { display: flex; align-items: center; gap: 1rem; }
.nav__actions { margin-left: auto; display: flex; gap: .5rem; }

/* 2. Centered hero */
.hero { display: flex; flex-direction: column; align-items: center;
        justify-content: center; min-height: 60svh; text-align: center; }

/* 3. Responsive card row that wraps */
.cards { display: flex; flex-wrap: wrap; gap: 1rem; }
.cards > * { flex: 1 1 16rem; }`,
        },
        {
          type: "demo",
          title: "A wrapping card row",
          description: "Resize the preview area — the cards share space and wrap when they would drop below roughly 12rem.",
          html: `<div class="cards">
  <article><h3>HTML</h3><p>Structure and meaning.</p></article>
  <article><h3>CSS</h3><p>Layout and visual design.</p></article>
  <article><h3>JavaScript</h3><p>Behaviour and data.</p></article>
</div>`,
          css: `body { font-family: system-ui; padding: 1rem; background: #eff2ea; }
.cards { display: flex; flex-wrap: wrap; gap: .75rem; }
.cards > * { flex: 1 1 11rem; margin: 0; padding: 1rem; background: #fff;
  border: 2px solid #0d2420; border-radius: 10px; box-shadow: 3px 3px 0 #0d2420; }
h3 { margin: 0 0 .35rem; } p { margin: 0; color: #4a5a54; font-size: .9rem; }`,
          height: 200,
        },
      ],
      exercise: {
        title: "Sticky-footer card",
        instructions:
          "Make .panel a column flex container that fills its fixed 260px height. The footer must stay pinned to the bottom even when the body text is short. Hint: the middle element should absorb the leftover space.",
        starterCode: `<div class="panel">
  <header>Lesson 3</header>
  <p>Short description.</p>
  <footer><button>Continue</button></footer>
</div>

<style>
.panel {
  height: 260px;
  display: flex;
  /* your code */
}
</style>`,
        solution: `<div class="panel">
  <header>Lesson 3</header>
  <p>Short description.</p>
  <footer><button>Continue</button></footer>
</div>

<style>
.panel {
  height: 260px;
  display: flex;
  flex-direction: column;
}
.panel p { flex: 1; }
</style>`,
        hints: [
          "You want a vertical layout, so set flex-direction: column.",
          "Give the paragraph flex: 1 so it grows and pushes the footer down.",
        ],
      },
      keyTakeaways: [
        "justify-content works on the main axis; align-items works on the cross axis.",
        "flex is shorthand for grow, shrink, and basis — flex: 1 shares free space equally.",
        "gap handles spacing cleanly between flex items; auto margins push items apart.",
        "min-width: 0 on a flex child lets it shrink below its content width.",
      ],
      keywords: ["css", "flexbox", "display flex", "justify-content", "align-items", "flex-wrap", "gap", "layout"],
    },
    {
      slug: "grid-and-responsive",
      title: "Grid, Container Queries & Responsive Thinking",
      summary:
        "CSS Grid handles two dimensions at once. Combine it with minmax(), auto-fit, container queries, and fluid type so one layout adapts to any screen — or any component width.",
      duration: 15,
      level: "intermediate",
      objectives: [
        "Build a responsive grid without media queries",
        "Place items across grid lines intentionally",
        "Use container queries for component-level responsiveness",
        "Write accessible, themeable colour with custom properties",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Where Flexbox distributes items along one axis, <strong>CSS Grid</strong> defines rows <em>and</em> columns at once. You describe tracks with <code>grid-template-columns</code> and <code>grid-template-rows</code>, then let items auto-place or pin them to named lines. The <code>fr</code> unit divides <em>remaining</em> space after fixed tracks and gaps are accounted for.</p>`,
        },
        {
          type: "code",
          language: "css",
          title: "The responsive grid, in one line",
          code: `.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1rem;
}

/* Layout areas make page structure readable at a glance */
.dashboard {
  display: grid;
  grid-template-columns: 16rem minmax(0, 1fr);
  grid-template-areas: "side main";
}

.feature {
  grid-column: 1 / -1;   /* span every column line */
}`,
        },
        {
          type: "text",
          html: `<p><code>repeat(auto-fit, minmax(14rem, 1fr))</code> tells the grid to fit as many columns as possible, each at least 14rem wide, and stretch them to fill the row. The inner <code>min(100%, 14rem)</code> guards against overflow when the container is narrower than 14rem.</p><p><strong>Container queries</strong> take the same idea down to components: with <code>container-type: inline-size</code> on a wrapper, children respond to <em>their own container's</em> width instead of the viewport's.</p>`,
        },
        {
          type: "code",
          language: "css",
          title: "A component that adapts to its container",
          code: `.card-wrap { container-type: inline-size; }

.card { display: grid; gap: .75rem; padding: 1rem; }

@container (min-width: 28rem) {
  .card {
    grid-template-columns: 8rem 1fr;
    align-items: center;
  }
}`,
        },
        {
          type: "note",
          tone: "info",
          title: "Fluid type without magic breakpoints",
          html: `<p><code>clamp(min, preferred, max)</code> scales a value between two bounds. For example <code>font-size: clamp(1.5rem, 1rem + 2.5vw, 2.75rem)</code> grows gently with the viewport but never drops below 1.5rem or exceeds 2.75rem — and combined with rem it still respects browser zoom.</p>`,
        },
        {
          type: "demo",
          title: "Auto-fitting gallery",
          description: "Narrow the preview: the columns reflow automatically with no media queries.",
          html: `<div class="gallery">
  <figure><div class="swatch" style="background:#ff5a36"></div><figcaption>Vermilion</figcaption></figure>
  <figure><div class="swatch" style="background:#f5c84c"></div><figcaption>Butter</figcaption></figure>
  <figure><div class="swatch" style="background:#a9d5f5"></div><figcaption>Sky</figcaption></figure>
  <figure><div class="swatch" style="background:#0d2420"></div><figcaption>Ink</figcaption></figure>
</div>`,
          css: `body { font-family: system-ui; padding: 1rem; background: #eff2ea; }
.gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr)); gap: .75rem; }
figure { margin: 0; border: 2px solid #0d2420; border-radius: 10px; overflow: hidden; background: #fff; }
.swatch { height: 56px; }
figcaption { padding: .4rem .6rem; font-size: .8rem; font-weight: 600; }`,
          height: 230,
        },
      ],
      exercise: {
        title: "Holy grail, modern edition",
        instructions:
          "Turn .page into a two-column grid: a 14rem sidebar and a main column that takes the rest of the space. Give .banner full width across both columns using grid-column: 1 / -1.",
        starterCode: `<div class="page">
  <header class="banner">Tagling</header>
  <nav class="side">Lessons</nav>
  <main class="content">Welcome back.</main>
</div>

<style>
.page { display: grid; gap: 1rem; /* add columns */ }
.banner { /* span both columns */ }
</style>`,
        solution: `<div class="page">
  <header class="banner">Tagling</header>
  <nav class="side">Lessons</nav>
  <main class="content">Welcome back.</main>
</div>

<style>
.page {
  display: grid;
  grid-template-columns: 14rem minmax(0, 1fr);
  gap: 1rem;
}
.banner { grid-column: 1 / -1; }
</style>`,
        hints: [
          "grid-template-columns takes two tracks: a fixed 14rem one and a flexible one.",
          "minmax(0, 1fr) stops long content from blowing the main column wider than the screen.",
          "grid-column: 1 / -1 spans from the first column line to the last.",
        ],
      },
      keyTakeaways: [
        "Grid is two-dimensional; Flexbox is one-dimensional. They combine well.",
        "repeat(auto-fit, minmax(...)) creates responsive card grids without media queries.",
        "Container queries let a component adapt to its container, not the viewport.",
        "clamp() builds fluid type that still respects user zoom when mixed with rem.",
      ],
      keywords: ["css", "grid", "grid-template-columns", "auto-fit", "minmax", "container queries", "responsive", "clamp"],
    },
  ],
};
