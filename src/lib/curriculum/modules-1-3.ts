import type { Module } from "./types";

export const foundations: Module = {
  slug: "foundations",
  order: 1,
  title: "HTML Foundations",
  tagline: "Elements, attributes, and your first pages",
  description:
    "What HTML actually is, how elements and attributes work, and how to write headings, paragraphs, and links that browsers, search engines, and assistive technology all understand.",
  icon: "blocks",
  level: "beginner",
  lessons: [
    {
      slug: "welcome-to-html",
      title: "What HTML Is (and Isn't)",
      summary:
        "HTML is the structural language of the web. Learn what markup means, what the browser does with it, and write your first real element.",
      duration: 12,
      level: "beginner",
      objectives: [
        "Explain what HTML stands for and what it is responsible for",
        "Identify the anatomy of an HTML element",
        "Distinguish HTML's job from CSS and JavaScript",
        "Write and nest valid elements",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><strong>HTML — HyperText Markup Language</strong> — describes the <em>structure and meaning</em> of a web page. Every site you have ever visited, from a tiny blog to a huge web application, is delivered to your browser as HTML. The browser parses it into the <strong>DOM</strong> (Document Object Model), a live tree of objects it can render, style, and script.</p><p>HTML is deliberately forgiving: browsers try to repair broken markup rather than show an error. That resilience is why the web scaled — but it also means sloppy markup fails <em>silently</em>, hurting accessibility and SEO instead of crashing. This course teaches you to write HTML that is correct on purpose.</p>`,
        },
        {
          type: "note",
          tone: "info",
          title: "Separation of concerns",
          html: `<p>HTML answers <strong>"what is this?"</strong> — a heading, a paragraph, a form. CSS answers <strong>"how should it look?"</strong> JavaScript answers <strong>"how should it behave?"</strong>. Keep structure in HTML; do not pick elements for their default styling.</p>`,
        },
        {
          type: "text",
          html: `<p>An <strong>element</strong> is usually made of an opening tag, content, and a closing tag:</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Anatomy of an element",
          code: `<p class="intro">Hello, web.</p>
│  │            │             │
│  │            │             └─ Closing tag
│  │            └─ Content (text node)
│  └─ Attribute: name + value
└─ Opening tag`,
        },
        {
          type: "text",
          html: `<p>Some elements are <strong>void elements</strong> — they cannot hold content and never have a closing tag: <code>&lt;img&gt;</code>, <code>&lt;br&gt;</code>, <code>&lt;hr&gt;</code>, <code>&lt;input&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;link&gt;</code>. Elements can be <strong>nested</strong>, but tags must close in reverse order — like stacked boxes.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Correct vs. broken nesting",
          code: `<!-- ✅ Correct: inner element closes first -->
<p>The web is <strong>genuinely <em>amazing</em></strong>.</p>

<!-- ❌ Broken: <em> is closed after its parent -->
<p>The web is <strong>genuinely <em>amazing</strong></em>.</p>`,
        },
        {
          type: "demo",
          title: "Your first live markup",
          description: "This preview is rendered from the HTML below — the same way every lesson demo in this course works. Edit it freely when you open it in the Playground.",
          html: `<article>
  <h1>The web is made of documents</h1>
  <p>And documents are made of <mark>meaningful elements</mark>.</p>
  <p>HTML itself is not a programming language — it is a
     <strong>markup language</strong>: it labels content.</p>
</article>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 1.6; }
article { max-width: 34rem; }
mark { background: #ffd7a8; padding: 0 .2em; border-radius: 3px; }`,
          height: 190,
        },
        {
          type: "note",
          tone: "tip",
          title: "Ask Pip",
          html: `<p>Every lesson has a <strong>Pip</strong> panel on the right (or in the assistant drawer on mobile). Try asking: <em>"Explain the DOM like I'm 12"</em> — Pip knows which lesson you are reading. You can also open Pip from the bubble in the corner of any page, just to chat.</p>`,
        },
      ],
      exercise: {
        title: "Mark up a profile card",
        instructions:
          "Create an <article> containing an <h2> with your name, a <p> describing what you want to build on the web, and a second <p> where one important word is wrapped in <strong>. Keep the nesting valid.",
        starterCode: `<!-- Build your profile card below -->`,
        solution: `<article>
  <h2>Ada Lovelace</h2>
  <p>I want to build accessible web apps that anyone can use.</p>
  <p>My goal for this year is to master <strong>semantic HTML</strong>.</p>
</article>`,
        hints: [
          "Start with the outer <article> element and put everything inside it.",
          "Headings use h1–h6; a card title inside a page is usually h2 or h3.",
          "Make sure every opening tag is closed in reverse order.",
        ],
      },
      keyTakeaways: [
        "HTML describes structure and meaning; the browser builds the DOM from it.",
        "Elements = opening tag + content + closing tag; void elements have no content.",
        "Nest elements like boxes — never cross tag boundaries.",
        "Choose elements for meaning, not for their default look.",
      ],
      keywords: ["html basics", "dom", "element", "tag", "void element", "nesting", "markup"],
    },
    {
      slug: "attributes-deep-dive",
      title: "Attributes: Configuring Elements",
      summary:
        "Attributes add meaning and behavior to elements. Learn syntax rules, boolean attributes, global attributes, and the ones you will use daily: id, class, href, src, alt, title, lang.",
      duration: 14,
      level: "beginner",
      objectives: [
        "Write valid attribute syntax with quoted values",
        "Use boolean attributes correctly",
        "Apply core global attributes: id, class, title, lang, dir, hidden",
        "Choose between id and class appropriately",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><strong>Attributes</strong> appear inside the opening tag and configure an element. They are name/value pairs: <code>name="value"</code>. Always quote values (double quotes are the convention), and separate attributes with spaces.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Attributes in the wild",
          code: `<a href="https://developer.mozilla.org" title="MDN Web Docs">MDN</a>
<img src="cat.jpg" alt="A tabby cat asleep on a keyboard">
<input type="email" required placeholder="you@example.com">
<p lang="fr">Bonjour le monde</p>`,
        },
        {
          type: "text",
          html: `<p><strong>Boolean attributes</strong> are true when present and false when absent. Their value does not matter — <code>required</code>, <code>required=""</code>, and <code>required="required"</code> are all <em>present</em>, hence all true. Writing <code>required="false"</code> still means <strong>true</strong>, which surprises everyone once.</p>`,
        },
        {
          type: "table",
          head: ["Attribute", "Applies to", "Purpose"],
          rows: [
            ["href", "<a>, <link>", "Target URL of a link or resource"],
            ["src", "<img>, <script>, <video>", "URL of an embedded resource"],
            ["alt", "<img>", "Text alternative for assistive tech and broken images"],
            ["id", "all elements", "One unique identifier per page; anchor target"],
            ["class", "all elements", "Reusable label for styling and scripting hooks"],
            ["title", "all elements", "Advisory tooltip text (not a replacement for alt)"],
            ["lang", "all elements", "Language of the content (screen reader pronunciation)"],
            ["hidden", "all elements", "Removes element from rendering and a11y tree"],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: "id must be unique",
          html: `<p>Two elements with the same <code>id</code> break anchor links, <code>&lt;label for&gt;</code> associations, and ARIA references — the browser silently picks one. Use <code>class</code> for anything repeated.</p>`,
        },
        {
          type: "demo",
          title: "Global attributes in action",
          description: "hover the title tooltip, and notice how the hidden paragraph is not rendered at all.",
          html: `<p id="intro" class="lead" title="I am the title attribute">
  Hover me to see a <code>title</code> tooltip.
</p>
<p hidden>You cannot see me — I carry the boolean <code>hidden</code> attribute.</p>
<p dir="rtl" lang="ar">مرحبا بالعالم (dir="rtl")</p>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 1.7; }
code { background: #eee; padding: 0 .25em; border-radius: 3px; }
.lead { font-size: 1.05rem; }`,
          height: 150,
        },
      ],
      exercise: {
        title: "Fix the attributes",
        instructions:
          "The markup below has four attribute mistakes: an unquoted value, an id used twice, a boolean attribute set to \"false\", and a missing alt. Correct all four.",
        starterCode: `<img src=avatar.png id="avatar">
<a href="https://example.com" id="avatar">Profile</a>
<input type="checkbox" checked="false">
<img src="team.jpg">`,
        solution: `<img src="avatar.png" id="avatar" alt="User avatar">
<a href="https://example.com" class="avatar-link">Profile</a>
<input type="checkbox" checked>
<img src="team.jpg" alt="The whole team at the summer retreat">`,
        hints: [
          "Attribute values should be wrapped in quotes.",
          "An id may appear only once per page — give the link a class instead.",
          "Presence means true for boolean attributes; remove it or keep it bare.",
          "Every <img> needs an alt describing the image.",
        ],
      },
      keyTakeaways: [
        "Attributes configure elements; quote values and space-separate pairs.",
        "Boolean attributes are true by presence — never write attr=\"false\".",
        "id is unique per page; class is reusable.",
        "lang, dir, and hidden are essential global attributes.",
      ],
      keywords: ["attributes", "boolean attribute", "id", "class", "href", "src", "alt", "lang", "hidden attribute"],
    },
    {
      slug: "text-and-links",
      title: "Headings, Paragraphs & Links",
      summary:
        "The backbone of every document: a sane heading outline, honest paragraphs, and hyperlinks — the feature that made the web the web.",
      duration: 16,
      level: "beginner",
      objectives: [
        "Build a logical h1–h6 heading outline",
        "Use paragraphs and line breaks correctly",
        "Create internal, external, and anchor links",
        "Write link text that makes sense out of context",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Headings (<code>&lt;h1&gt;</code>–<code>&lt;h6&gt;</code>) create the document <strong>outline</strong> — the table of contents screen readers and search engines navigate by. Use exactly one <code>&lt;h1&gt;</code> per page describing its purpose, then descend levels without skipping. Never pick a heading level because you like the font size; that is CSS's job.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "A logical outline",
          code: `<h1>Pip's Travel Journal</h1>
  <h2>Lisbon</h2>
    <h3>Day one: Alfama</h3>
    <h3>Day two: Belém</h3>
  <h2>Accra</h2>
    <h3>Makola Market</h3>

<!-- ❌ Skipping levels confuses navigation:
<h1>Title</h1>  →  <h4>??</h4> -->`,
        },
        {
          type: "text",
          html: `<p>The <code>&lt;a&gt;</code> (anchor) element links documents together with its <code>href</code> attribute. Three kinds of targets cover most of the web:</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "The three link shapes",
          code: `<!-- External site -->
<a href="https://developer.mozilla.org">MDN Web Docs</a>

<!-- Another page on this site -->
<a href="/glossary">Glossary</a>

<!-- Anchor: jump to an element id on the page -->
<a href="#installation">Skip to installation</a>
…
<h2 id="installation">Installation</h2>`,
        },
        {
          type: "note",
          tone: "warning",
          title: "“Click here” is an accessibility bug",
          html: `<p>Screen reader users often list all links on a page out of context. A list of <em>"click here, click here, read more"</em> is meaningless. Write link text that describes the destination: <em>"Read the Popover API guide"</em>.</p>`,
        },
        {
          type: "text",
          html: `<p>Two more link powers: <code>target="_blank"</code> opens a new tab — always pair it with <code>rel="noopener"</code> for security — and <code>download</code> suggests the browser save the resource instead of navigating. Use <code>&lt;br&gt;</code> only for genuine line breaks (addresses, poetry), never for spacing.</p>`,
        },
        {
          type: "demo",
          title: "Links worth clicking",
          html: `<h2>Further reading</h2>
<ul>
  <li><a href="https://developer.mozilla.org/en-US/docs/Web/HTML">MDN HTML reference</a></li>
  <li><a href="#chapter-2">Jump to chapter 2</a></li>
  <li><a href="/files/html-cheatsheet.pdf" download>Download the cheatsheet (PDF)</a></li>
</ul>
<h2 id="chapter-2">Chapter 2</h2>
<p>You jumped here with an anchor link: <code>#chapter-2</code></p>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 1.8; }
a { color: #d9541e; }`,
          height: 210,
        },
      ],
      exercise: {
        title: "Build a small article",
        instructions:
          "Create an article with one h1, two h2 subsections, a paragraph in each, and — in the second paragraph — a link to https://html.spec.whatwg.org with the descriptive text “the living HTML standard”.",
        starterCode: `<!-- Your article here -->`,
        solution: `<article>
  <h1>Why I love HTML</h1>
  <h2>It is everywhere</h2>
  <p>Every website, app shell, and email starts as HTML.</p>
  <h2>It is documented</h2>
  <p>You can read <a href="https://html.spec.whatwg.org">the living HTML standard</a> for free online.</p>
</article>`,
        hints: [
          "Wrap everything in <article>.",
          "Use exactly one h1, then h2 for the two sections.",
          "The link text should describe the destination, not say “click here”.",
        ],
      },
      keyTakeaways: [
        "One h1 per page; never skip heading levels.",
        "href targets: absolute URL, site path, or #anchor.",
        "Link text must make sense on its own.",
        "Pair target=\"_blank\" with rel=\"noopener\".",
      ],
      keywords: ["headings", "h1", "paragraph", "anchor", "hyperlink", "target blank", "anchor link", "outline"],
    },
  ],
};

export const documentStructure: Module = {
  slug: "document-structure",
  order: 2,
  title: "Document Structure",
  tagline: "DOCTYPE, head metadata, and the skeleton",
  description:
    "The invisible half of every page: what goes in <head>, how the browser interprets your document, and how metadata drives search, social, and mobile rendering.",
  icon: "file-code",
  level: "beginner",
  lessons: [
    {
      slug: "anatomy-of-a-document",
      title: "Anatomy of an HTML Document",
      summary:
        "DOCTYPE, html, head, body — the four pieces every valid document needs, and the modern boilerplate professional developers actually ship.",
      duration: 14,
      level: "beginner",
      objectives: [
        "Explain what the DOCTYPE does",
        "Identify the required document elements and their order",
        "Write the modern HTML boilerplate from memory",
        "Set language and viewport correctly",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Every HTML document has a non-negotiable skeleton. It starts with the <strong>DOCTYPE</strong> — not a tag, but an instruction that switches the browser into <strong>standards mode</strong>. Without it, browsers fall back to “quirks mode”, emulating bugs from the 1990s. The modern DOCTYPE is mercifully simple: <code>&lt;!DOCTYPE html&gt;</code>.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "The modern boilerplate (ship this)",
          runnable: true,
          code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Page</title>
  </head>
  <body>
    <header>
      <p>Site header</p>
    </header>
    <main>
      <article>
        <h1>Page title</h1>
        <p>Content lives in the body.</p>
      </article>
    </main>
    <footer>
      <p>Site footer</p>
    </footer>
  </body>
</html>`,
        },
        {
          type: "list",
          items: [
            "<strong>&lt;!DOCTYPE html&gt;</strong> — forces standards-mode rendering. Always first, always exactly this.",
            "<strong>&lt;html lang=\"en\"&gt;</strong> — the root element. The lang attribute drives screen-reader pronunciation, hyphenation, and translation prompts.",
            "<strong>&lt;head&gt;</strong> — machine-facing metadata: character encoding, viewport, title, styles, scripts. Nothing here renders directly.",
            "<strong>&lt;body&gt;</strong> — the human-facing document. Everything visible lives here.",
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: "charset must be first",
          html: `<p>Put <code>&lt;meta charset="UTF-8"&gt;</code> as the <strong>first</strong> element in <code>&lt;head&gt;</code> — within the first 1024 bytes. If the browser guesses the encoding wrong, accented characters turn into sequences like <em>â€™</em> and you get a mojibake bug that is painful to debug after the fact.</p>`,
        },
        {
          type: "text",
          html: `<p>The <strong>viewport meta tag</strong> tells mobile browsers to lay the page out at the device width instead of pretending to be a 980px desktop and zooming out. Without it your site is effectively unreadable on phones — and every layout claim you make is false on mobile.</p><p>Comments (<code>&lt;!-- ... --&gt;</code>) document intent for humans and are stripped from rendering. Use them to explain <em>why</em>, not to narrate the obvious.</p>`,
        },
      ],
      exercise: {
        title: "Write the skeleton from memory",
        instructions:
          "Without copying, write a complete minimal document: DOCTYPE, html with lang=\"en\", head containing charset, viewport, and the title “My First Page”, and a body with one h1 saying “It works!”. Then run it.",
        starterCode: `<!-- Write the full document skeleton here -->`,
        solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My First Page</title>
  </head>
  <body>
    <h1>It works!</h1>
  </body>
</html>`,
        hints: [
          "DOCTYPE first, then <html lang=\"en\"> wraps everything.",
          "charset and viewport are <meta> tags inside <head>.",
          "The h1 belongs in <body>, not <head>.",
        ],
      },
      keyTakeaways: [
        "<!DOCTYPE html> triggers standards mode — always include it.",
        "<head> is machine-facing metadata; <body> is human-facing content.",
        "charset first in <head>; viewport is mandatory for mobile.",
        "lang on <html> is a one-line accessibility win.",
      ],
      keywords: ["doctype", "html head body", "boilerplate", "viewport", "charset", "document structure", "standards mode"],
    },
    {
      slug: "head-metadata",
      title: "Metadata, SEO & Social Cards",
      summary:
        "Titles, descriptions, canonical URLs, favicons, and Open Graph — how your page introduces itself to search engines, chat apps, and browser tabs.",
      duration: 15,
      level: "beginner",
      objectives: [
        "Write effective <title> and meta description",
        "Explain what the viewport, theme-color, and charset metas do",
        "Add a favicon and Open Graph / Twitter card metadata",
        "Use rel links for canonical URLs, preconnect, and stylesheets",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>The <code>&lt;head&gt;</code> is your page's passport. <strong><code>&lt;title&gt;</code></strong> names the tab, the bookmark, and the blue link in search results — put the distinctive part first on inner pages (<em>Lesson 3 · Masterclass</em>). The <strong>meta description</strong> is your 150–160 character pitch in search results; it does not directly rank, but it decides whether humans click.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "A production <head>",
          code: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <title>Popover API · Tagling</title>
  <meta name="description" content="Build native, accessible popovers
        with one attribute — no JavaScript required.">

  <!-- Browser UI -->
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <meta name="theme-color" content="#0d0d10">

  <!-- SEO -->
  <link rel="canonical" href="https://example.com/learn/popover">

  <!-- Social: Open Graph -->
  <meta property="og:title" content="Popover API · HTML Masterclass">
  <meta property="og:description" content="Native popovers, one attribute.">
  <meta property="og:type" content="article">
  <meta property="og:image" content="https://example.com/og/popover.png">
  <meta name="twitter:card" content="summary_large_image">

  <!-- Performance -->
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="/styles.css">
</head>`,
        },
        {
          type: "table",
          head: ["Element", "Who reads it", "Effect"],
          rows: [
            ["<title>", "Tabs, bookmarks, search", "Names the page everywhere"],
            ["meta description", "Search engines", "Snippet text under your link"],
            ["link rel=icon", "Browser UI", "Favicon in tabs and bookmarks"],
            ["meta theme-color", "Mobile browsers", "Colors the URL bar"],
            ["og:* properties", "WhatsApp, Slack, X, iMessage", "Preview card when shared"],
            ["link rel=canonical", "Search engines", "Consolidates duplicate URLs"],
            ["link rel=preconnect", "The network layer", "Warms up a connection early"],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: "Test your cards",
          html: `<p>Social platforms cache aggressively. After changing Open Graph tags, use each platform's debugger/validator to force a re-scrape, and always use <strong>absolute URLs</strong> for og:image.</p>`,
        },
      ],
      exercise: {
        title: "Head for a recipe page",
        instructions:
          "Write the <head> for a page at https://cook.example/jollof — a jollof rice recipe. Include charset, viewport, a strong title, a description mentioning “smoky party-style jollof”, a canonical link, and og:title/og:description.",
        starterCode: `<head>
  <!-- your metadata here -->
</head>`,
        solution: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Smoky Party Jollof Rice · Cook Example</title>
  <meta name="description" content="Step-by-step smoky party-style jollof rice: the firewood flavor, the perfect tomato base, and the crispy bottom everyone fights over.">
  <link rel="canonical" href="https://cook.example/jollof">
  <meta property="og:title" content="Smoky Party Jollof Rice">
  <meta property="og:description" content="The smoky party-style jollof recipe with the crispy bottom.">
</head>`,
        hints: [
          "Two metas must come first: charset and viewport.",
          "Keep the description under ~160 characters.",
          "canonical and og: tags live inside <head>.",
        ],
      },
      keyTakeaways: [
        "<title> and description are your search-result elevator pitch.",
        "Open Graph metadata controls link previews in chat and social apps.",
        "canonical prevents duplicate-content dilution.",
        "Favicon + theme-color polish the browser chrome.",
      ],
      keywords: ["meta tags", "seo", "open graph", "og:image", "description", "favicon", "canonical", "theme-color", "title tag"],
    },
    {
      slug: "structuring-content",
      title: "Divs, Spans, Comments & Entities",
      summary:
        "The honest role of generic containers, how to comment code that future-you will thank present-you for, and escaping reserved characters.",
      duration: 13,
      level: "beginner",
      objectives: [
        "Decide when a <div> or <span> is appropriate",
        "Write useful HTML comments",
        "Escape reserved characters with entities",
        "Understand how browsers treat whitespace",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><code>&lt;div&gt;</code> (block-level) and <code>&lt;span&gt;</code> (inline) are the <strong>generic containers</strong> — they mean nothing on their own. That is their power and their danger. Use them to group content for styling or scripting <em>when no semantic element fits</em>. If a <code>&lt;nav&gt;</code>, <code>&lt;article&gt;</code>, or <code>&lt;button&gt;</code> expresses the meaning, use that instead — you get accessibility and behavior for free.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Generic ≠ default",
          code: `<!-- Reasonable: grouping purely for a layout hook -->
<div class="pricing-grid">
  <div class="card">…</div>
  <div class="card">…</div>
</div>

<!-- Wrong: div soup reinventing real elements -->
<div class="nav">…</div>       <!-- use <nav> -->
<div onclick="save()">Save</div> <!-- use <button> — it is
     focusable, keyboard-operable, and announced correctly -->`,
        },
        {
          type: "text",
          html: `<p><strong>Entities</strong> escape characters that HTML reserves. You need them whenever literal <code>&lt;</code>, <code>&gt;</code>, or <code>&amp;</code> should appear as text — exactly what tutorials like this one do constantly.</p>`,
        },
        {
          type: "table",
          head: ["Entity", "Renders as", "Why it exists"],
          rows: [
            ["&lt; &gt;", "< >", "Reserved for tags — must be escaped in text"],
            ["&amp;", "&", "Starts every entity — escape it first"],
            ["&quot;", "\"", "Quote inside attribute values"],
            ["&nbsp;", "non-breaking space", "Keeps words/units together (10\u00a0kg)"],
            ["&copy; &trade;", "© ™", "Typographic symbols"],
            ["&hellip; &mdash;", "… —", "Proper punctuation marks"],
          ],
        },
        {
          type: "text",
          html: `<p><strong>Whitespace:</strong> HTML collapses runs of spaces, tabs, and newlines into a single space. Formatting your source is free — it never changes rendering. To show preformatted text exactly as typed, use <code>&lt;pre&gt;</code>; for a forced line break, <code>&lt;br&gt;</code>; for a thematic divider, <code>&lt;hr&gt;</code>.</p>`,
        },
        {
          type: "demo",
          title: "Entities and whitespace, live",
          html: `<p>To make a paragraph, write &lt;p&gt; in your HTML.</p>
<p>AT&amp;T sells fish &amp; chips for 5&nbsp;£ &mdash; &copy; 2026</p>
<pre>pre {
  keeps:    every   space
      and every line break;
}</pre>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 1.7; }
pre { background: #f3efe7; padding: .75rem; border-radius: 8px; }`,
          height: 200,
        },
      ],
      exercise: {
        title: "Escape the tutorial",
        instructions:
          "Write a paragraph that renders exactly: To bold text, use the <strong> tag — it means importance & emphasis. All reserved characters must be escaped so nothing is parsed as a tag.",
        starterCode: `<!-- One escape-aware paragraph -->`,
        solution: `<p>To bold text, use the &lt;strong&gt; tag &mdash; it means importance &amp; emphasis.</p>`,
        hints: [
          "< and > both need entity escapes.",
          "The ampersand before “emphasis” also needs escaping.",
          "You can write the em dash directly or as &mdash;.",
        ],
      },
      keyTakeaways: [
        "div/span are styling hooks, not meaning — prefer semantic elements.",
        "Comments explain why; they never render.",
        "Escape <, > and & with entities in text content.",
        "HTML collapses whitespace; <pre> preserves it.",
      ],
      keywords: ["div", "span", "entities", "escape", "nbsp", "comments", "whitespace", "pre", "amp lt gt"],
    },
  ],
};

export const semanticHtml: Module = {
  slug: "semantic-html",
  order: 3,
  title: "Semantic HTML",
  tagline: "Meaningful markup machines can read",
  description:
    "Landmark elements, text-level semantics, and page layouts that screen readers, search engines, and AI assistants can genuinely understand.",
  icon: "landmark",
  level: "beginner",
  lessons: [
    {
      slug: "landmark-elements",
      title: "Landmarks: The Page's Map",
      summary:
        "header, nav, main, aside, footer, article, section — the elements that give assistive technology a table of contents for your page.",
      duration: 17,
      level: "beginner",
      objectives: [
        "Use the seven landmark elements correctly",
        "Decide between article and section",
        "Label multiple navs and asides accessibly",
        "Structure a page a screen reader can navigate",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Screen reader users do not read pages top to bottom — they <strong>jump between landmarks</strong> the way sighted users scan. Semantic landmarks expose that map for free. In the age of AI search crawlers and LLM-powered assistants, properly structured content is also dramatically easier for machines to summarize and cite. Semantics are no longer just an accessibility courtesy; they are how your content stays legible to the machines that surface it.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "A landmark-complete page",
          runnable: true,
          code: `<body>
  <header>          <!-- banner: site identity, logo -->
    <nav aria-label="Primary">…</nav>
  </header>

  <main>            <!-- ONE per page: the unique content -->
    <article>       <!-- self-contained: would make sense in an RSS feed -->
      <h1>Why landmarks matter</h1>
      <section aria-labelledby="s1">
        <h2 id="s1">Navigation by proxy</h2>
        <p>…</p>
      </section>
    </article>

    <aside aria-label="Related">
      <h2>Related lessons</h2>  <!-- complementary content -->
    </aside>
  </main>

  <footer>…</footer>  <!-- content info: copyright, colophon -->
</body>`,
        },
        {
          type: "table",
          head: ["Element", "Landmark role", "Use it for"],
          rows: [
            ["<header>", "banner*", "Site or section intros (*only the page-top one is a landmark)"],
            ["<nav>", "navigation", "Major link groups; label multiples with aria-label"],
            ["<main>", "main", "The unique content — exactly one per page"],
            ["<aside>", "complementary", "Tangentially related content (sidebars, pull quotes)"],
            ["<footer>", "contentinfo*", "Copyright, colophon (*page-bottom one)"],
            ["<article>", "article", "Self-contained, redistributable items"],
            ["<section>", "region (when labeled)", "Thematic grouping WITH a heading"],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: "article vs section in one line",
          html: `<p>Would this chunk make sense on its own in a feed reader or another site? Then <code>&lt;article&gt;</code> (blog post, product card, comment). Is it just a thematic part of a larger whole? Then <code>&lt;section&gt;</code> — and give it a heading so it becomes a navigable region.</p>`,
        },
        {
          type: "demo",
          title: "Label your navs",
          description: "Two navs, each announced with a distinct name by screen readers.",
          html: `<nav aria-label="Primary">
  <a href="/learn">Learn</a> · <a href="/playground">Playground</a>
</nav>
<main>
  <h1>Course dashboard</h1>
  <p>Main content…</p>
</main>
<footer>
  <nav aria-label="Footer">
    <a href="/privacy">Privacy</a> · <a href="/rss.xml">RSS</a>
  </nav>
</footer>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 1.8; }
nav, main, footer { border: 1px dashed #b9722f; padding: .5rem .75rem; margin: .5rem 0; border-radius: 8px; }
a { color: #d9541e; }`,
          height: 230,
        },
      ],
      exercise: {
        title: "Landmark-ify the blog",
        instructions:
          "Restructure this div soup into semantic landmarks: a site header with a primary nav, a main containing an article (the post) and an aside (author bio), and a footer. Keep all text.",
        starterCode: `<div class="top">
  <div class="links"><a href="/">Home</a></div>
</div>
<div class="post">
  <h1>Learning HTML in 2026</h1>
  <p>It is still the most useful skill on the web.</p>
</div>
<div class="bio">Written by Ada, a web educator.</div>
<div class="bottom">© 2026 Ada's Blog</div>`,
        solution: `<header>
  <nav aria-label="Primary"><a href="/">Home</a></nav>
</header>
<main>
  <article>
    <h1>Learning HTML in 2026</h1>
    <p>It is still the most useful skill on the web.</p>
  </article>
  <aside aria-label="About the author">
    <p>Written by Ada, a web educator.</p>
  </aside>
</main>
<footer>© 2026 Ada's Blog</footer>`,
        hints: [
          "The site identity area becomes <header>, the copyright strip <footer>.",
          "Everything unique to this page goes inside the single <main>.",
          "The post is self-contained → article; the bio is complementary → aside with an aria-label.",
        ],
      },
      keyTakeaways: [
        "Landmarks are the navigation map for assistive tech — and for AI crawlers.",
        "One <main> per page; label repeated navs and asides.",
        "article is self-contained; section is a labeled thematic block.",
        "header/footer are landmarks only at page scope.",
      ],
      keywords: ["semantic html", "landmarks", "header nav main aside footer", "article vs section", "aria-label", "screen reader navigation"],
    },
    {
      slug: "text-level-semantics",
      title: "Text-Level Semantics",
      summary:
        "mark, time, code, kbd, abbr, blockquote — small elements that carry precise meaning for browsers, search engines, and assistive tech.",
      duration: 15,
      level: "beginner",
      objectives: [
        "Mark up highlighted, dated, and quoted content semantically",
        "Use time with a machine-readable datetime attribute",
        "Distinguish em/strong from i/b",
        "Mark up abbreviations, code, and keyboard input",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Inline elements describe <em>what kind of text this is</em>, not how it looks. <code>&lt;mark&gt;</code> marks text <strong>relevant in the current context</strong> — like search-result highlights. <code>&lt;time&gt;</code> gives dates a machine-readable form so calendars, search engines, and assistants can act on them. Getting these right is how “The event is on July 21” becomes a date your devices understand.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Meaning, inline",
          code: `<p>Search results for “markup”:</p>
<p>HTML is a <mark>markup</mark> language.</p>

<p>The meetup is
  <time datetime="2026-07-21T19:00">July 21, 2026 at 7pm</time>.
</p>

<p>Run <code>npm run dev</code>, then press
  <kbd>Ctrl</kbd> + <kbd>C</kbd> to stop.
  <abbr title="HyperText Markup Language">HTML</abbr> is declarative.</p>

<blockquote cite="https://html.spec.whatwg.org">
  <p>The HTML Standard is a living standard.</p>
  <footer>— <cite>WHATWG</cite></footer>
</blockquote>`,
        },
        {
          type: "text",
          html: `<p><strong>Emphasis vs. italics:</strong> <code>&lt;em&gt;</code> changes the <em>meaning</em> of a sentence and screen readers stress it vocally; <code>&lt;strong&gt;</code> marks importance. <code>&lt;i&gt;</code> and <code>&lt;b&gt;</code> are purely presentational moods (technical terms, taxonomic names, visual offsets) with no added voice emphasis. “You <em>must</em> not do that” means something different from “You must not do <em>that</em>” — that difference is exactly what em encodes.</p>`,
        },
        {
          type: "table",
          head: ["Element", "Meaning"],
          rows: [
            ["<mark>", "Relevance in context (search hits, corrections)"],
            ["<time datetime>", "A date/time machines can parse"],
            ["<code>", "A fragment of computer code"],
            ["<kbd>", "User (keyboard) input"],
            ["<samp>", "Sample program output"],
            ["<abbr title>", "Abbreviation with expansion"],
            ["<blockquote>", "Extended quotation from another source"],
            ["<q> + <cite>", "Inline quotation / title of a work"],
            ["<em> / <strong>", "Stress emphasis / importance"],
          ],
        },
        {
          type: "demo",
          title: "Inline semantics rendered",
          html: `<p>Your search for <q>accessible forms</q> matched
<mark>accessible form validation</mark> below.</p>
<p>Updated <time datetime="2026-03-14">March 14, 2026</time>.
Press <kbd>⌘</kbd>+<kbd>K</kbd> to open search, or read the
<abbr title="Accessible Rich Internet Applications">ARIA</abbr> guide.</p>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 1.8; }
mark { background: #ffd7a8; border-radius: 3px; padding: 0 .15em; }
kbd { background: #eee; border: 1px solid #ccc; border-bottom-width: 2px; border-radius: 4px; padding: .05em .35em; font-family: monospace; }`,
          height: 150,
        },
      ],
      exercise: {
        title: "Semantify the changelog",
        instructions:
          "Mark up this changelog entry: the word “fixed” should be marked relevant with mark; “March 3, 2026” should be a time element with a datetime; the command npm update should be code; Ctrl+R should be kbd.",
        starterCode: `<p>Release notes — fixed an issue on March 3, 2026 where
npm update failed. Press Ctrl+R to refresh.</p>`,
        solution: `<p>Release notes — <mark>fixed</mark> an issue on
<time datetime="2026-03-03">March 3, 2026</time> where
<code>npm update</code> failed. Press <kbd>Ctrl</kbd>+<kbd>R</kbd> to refresh.</p>`,
        hints: [
          "datetime uses ISO format: YYYY-MM-DD.",
          "code is for the command, kbd for the keys.",
          "mark = relevant in the current context, not just yellow styling.",
        ],
      },
      keyTakeaways: [
        "Inline elements encode meaning: mark, time, code, kbd, abbr, q, cite.",
        "time's datetime attribute is the machine-readable contract.",
        "em/strong change meaning; i/b are presentational.",
        "cite attributes and <cite> credit quotation sources.",
      ],
      keywords: ["mark element", "time element", "datetime", "code kbd abbr", "blockquote", "em vs strong", "inline semantics", "text-level"],
    },
    {
      slug: "semantic-layout-workshop",
      title: "Workshop: A Semantic Page, Start to Finish",
      summary:
        "Apply everything: build a full document with a sane outline, landmarks, and honest inline semantics — then verify it like an auditor.",
      duration: 18,
      level: "intermediate",
      objectives: [
        "Combine document skeleton, landmarks, and text semantics",
        "Audit markup for div-soup and outline problems",
        "Explain why semantics improve SEO, accessibility, and AI-readability",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Time to assemble the whole picture. Below is a complete, production-shaped page. Read it and notice three systems working together: the <strong>skeleton</strong> (doctype, head metadata), the <strong>landmark map</strong> (header → nav → main → article/section → aside → footer), and <strong>text-level meaning</strong> (time, abbr, code).</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "semantic-page.html — the whole craft in one file",
          runnable: true,
          code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>The Week in HTML · Ada's Notebook</title>
    <meta name="description" content="A weekly digest of HTML
          platform features, written accessibly.">
  </head>
  <body>
    <header>
      <nav aria-label="Primary">
        <a href="/">Notebook</a>
        <a href="/archive">Archive</a>
      </nav>
    </header>

    <main>
      <article>
        <header>
          <h1>The popover attribute shipped everywhere</h1>
          <p>Published
            <time datetime="2026-03-14">March 14, 2026</time> ·
            4 min read</p>
        </header>

        <section aria-labelledby="what">
          <h2 id="what">What changed</h2>
          <p><abbr title="HyperText Markup Language">HTML</abbr>
             now has a native popover. Open the devtools and
             inspect <code>popovertarget</code>.</p>
        </section>
      </article>

      <aside aria-label="About the author">
        <h2>About Ada</h2>
        <p>Ada teaches semantic markup.</p>
      </aside>
    </main>

    <footer>
      <p><small>© 2026 Ada's Notebook</small></p>
    </footer>
  </body>
</html>`,
        },
        {
          type: "note",
          tone: "info",
          title: "The audit checklist",
          html: `<p>For any page, ask: Is there exactly one h1 and one main? Does the heading outline descend without skips? Are navs/asides labeled when repeated? Is every interactive thing a real button or link? Would each article make sense in a feed? If all are yes, the page is semantic.</p>`,
        },
      ],
      exercise: {
        title: "Capstone mini-page",
        instructions:
          "Write the full document for “Lagos Food Guide”: proper skeleton with title/description, a header+nav, a main with one article titled “Lagos Food Guide” containing a section about “Suya spots” whose paragraph includes a <time>, and a footer.",
        starterCode: `<!-- The whole page, all three systems -->`,
        solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Lagos Food Guide</title>
    <meta name="description" content="Where to eat in Lagos: suya, jollof, and more.">
  </head>
  <body>
    <header>
      <nav aria-label="Primary"><a href="/">Guide</a></nav>
    </header>
    <main>
      <article>
        <h1>Lagos Food Guide</h1>
        <section aria-labelledby="suya">
          <h2 id="suya">Suya spots</h2>
          <p>Last visited <time datetime="2026-02-10">February 10, 2026</time>: Glover Court at night.</p>
        </section>
      </article>
    </main>
    <footer><small>© 2026 Lagos Food Guide</small></footer>
  </body>
</html>`,
        hints: [
          "Start with the five-line skeleton, then fill body with landmarks.",
          "The section gets a heading and aria-labelledby.",
          "datetime is ISO: 2026-02-10.",
        ],
      },
      keyTakeaways: [
        "Skeleton + landmarks + inline semantics = a professional page.",
        "One h1, one main, descending outline.",
        "Semantic structure serves screen readers, SEO, and AI assistants alike.",
      ],
      keywords: ["semantic layout", "workshop", "page structure", "audit", "outline", "full page example"],
    },
  ],
};
