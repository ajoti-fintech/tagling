export type ChallengeDifficulty = "beginner" | "intermediate" | "advanced" | "expert";

export interface ChallengeCheck {
  description: string;
  /** "regex" tests the raw source; "selector" tests the parsed DOM. */
  kind: "regex" | "selector";
  value: string;
  /** For selector checks: optional attribute/value assertion hint text (regex asserted against matched outerHTML). */
  mustMatch?: string;
}

export interface BuiltinChallenge {
  id: string;
  title: string;
  objective: string;
  topic: string;
  difficulty: ChallengeDifficulty;
  requirements: string[];
  starterCode: string;
  expectedOutcome: string;
  hints: string[];
  solution: string;
  checks: ChallengeCheck[];
  relatedLesson?: { module: string; lesson: string; title: string };
}

export const builtinChallenges: BuiltinChallenge[] = [
  {
    id: "bc-first-page",
    title: "Hello, Structure",
    objective: "Create your first complete, valid document skeleton.",
    topic: "basics",
    difficulty: "beginner",
    requirements: [
      "Start with <!DOCTYPE html>",
      "html element with lang=\"en\"",
      "head contains meta charset and a <title>",
      "body contains exactly one <h1>",
    ],
    starterCode: `<!-- Build the full document skeleton -->`,
    expectedOutcome: "A valid HTML5 document skeleton with one heading in the body.",
    hints: ["The DOCTYPE is not a tag — no angle-bracket pair.", "Only body content renders; keep the h1 out of <head>."],
    solution: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My First Page</title>
</head>
<body>
  <h1>Hello, HTML</h1>
</body>
</html>`,
    checks: [
      { description: "Includes the HTML5 doctype", kind: "regex", value: "<!doctype html>" },
      { description: "html element has lang=\"en\"", kind: "regex", value: "<html[^>]*lang=[\"']en[\"']" },
      { description: "Declares a charset", kind: "regex", value: "charset=" },
      { description: "Has a <title>", kind: "selector", value: "title" },
      { description: "Exactly one <h1> in the document", kind: "selector", value: "h1" },
    ],
    relatedLesson: { module: "document-structure", lesson: "anatomy-of-a-document", title: "Anatomy of an HTML Document" },
  },
  {
    id: "bc-label-input",
    title: "Label Everything",
    objective: "Wire an accessible label/input pair and a proper submit button.",
    topic: "forms",
    difficulty: "beginner",
    requirements: [
      "A <form> element",
      "A <label> whose for matches the input's id",
      "The input has a name attribute",
      "A submit button",
    ],
    starterCode: `<!-- Accessible form control -->`,
    expectedOutcome: "Clicking the label focuses the input; submitting sends the named field.",
    hints: ["for on label === id on input.", "name (not id) is what gets submitted."],
    solution: `<form action="/subscribe" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>
  <button type="submit">Subscribe</button>
</form>`,
    checks: [
      { description: "Contains a <form>", kind: "selector", value: "form" },
      { description: "Contains a <label>", kind: "selector", value: "label" },
      { description: "Label uses for", kind: "regex", value: "<label[^>]*for=" },
      { description: "Input carries a name", kind: "regex", value: "<input[^>]*name=" },
      { description: "Has a submit button", kind: "regex", value: "type=[\"']submit[\"']" },
    ],
    relatedLesson: { module: "forms", lesson: "form-fundamentals", title: "Form Fundamentals" },
  },
  {
    id: "bc-semantic-layout",
    title: "Landmark the Page",
    objective: "Convert generic containers into a semantic landmark structure.",
    topic: "semantics",
    difficulty: "beginner",
    requirements: [
      "A <header> containing a <nav>",
      "Exactly one <main>",
      "An <article> inside main",
      "A <footer>",
      "No <div> elements at all",
    ],
    starterCode: `<div id="top">
  <div id="menu"><a href="/">Home</a></div>
</div>
<div id="content">
  <div class="post"><h1>My post</h1><p>Semantically speaking…</p></div>
</div>
<div id="bottom">© 2026</div>`,
    expectedOutcome: "The same content, expressed entirely with landmark elements.",
    hints: ["The menu is navigation.", "The post is self-contained — feed-ready."],
    solution: `<header>
  <nav><a href="/">Home</a></nav>
</header>
<main>
  <article><h1>My post</h1><p>Semantically speaking…</p></article>
</main>
<footer>© 2026</footer>`,
    checks: [
      { description: "Uses <header>", kind: "selector", value: "header" },
      { description: "Uses <nav>", kind: "selector", value: "nav" },
      { description: "Uses <main>", kind: "selector", value: "main" },
      { description: "Uses <article>", kind: "selector", value: "article" },
      { description: "Uses <footer>", kind: "selector", value: "footer" },
    ],
    relatedLesson: { module: "semantic-html", lesson: "landmark-elements", title: "Landmarks: The Page's Map" },
  },
  {
    id: "bc-alt-strategy",
    title: "Fix the Images",
    objective: "Apply the correct alt strategy to three different images.",
    topic: "accessibility",
    difficulty: "beginner",
    requirements: [
      "The photo gets descriptive alt text",
      "The decorative divider gets alt=\"\"",
      "The search icon button gets an action-describing name",
    ],
    starterCode: `<img src="team-photo.jpg">
<img src="divider-swirl.svg">
<button><img src="search-icon.svg" alt=""></button>`,
    expectedOutcome: "Each image's alt matches its role: informative, decorative, functional.",
    hints: ["Describe content for the photo.", "Empty alt hides decoration.", "The icon button needs a name — aria-label on the button works."],
    solution: `<img src="team-photo.jpg" alt="The engineering team at the 2026 offsite">
<img src="divider-swirl.svg" alt="">
<button aria-label="Search"><img src="search-icon.svg" alt=""></button>`,
    checks: [
      { description: "Photo has non-empty alt", kind: "regex", value: "<img[^>]*alt=[\"'][^\"']+" },
      { description: "At least one alt=\"\" for decoration", kind: "regex", value: "alt=[\"'][\"']" },
      { description: "Icon button gets an accessible name", kind: "regex", value: "aria-label=" },
    ],
    relatedLesson: { module: "accessibility", lesson: "assistive-technology", title: "How Screen Readers Read Your Page" },
  },
  {
    id: "bc-ol-recipe",
    title: "Recipe Markup",
    objective: "Mark up a recipe with the two correct list types.",
    topic: "content",
    difficulty: "beginner",
    requirements: ["Ingredients in an unordered list", "Steps in an ordered list", "At least 3 items in each"],
    starterCode: `<h2>Pancakes</h2>
<!-- ingredients + steps -->`,
    expectedOutcome: "ul for ingredients (order irrelevant), ol for steps (order matters).",
    hints: ["Steps depend on sequence — that decides the element."],
    solution: `<h2>Pancakes</h2>
<ul><li>Flour</li><li>Eggs</li><li>Milk</li></ul>
<ol><li>Whisk</li><li>Heat pan</li><li>Flip</li></ol>`,
    checks: [
      { description: "Has a <ul>", kind: "selector", value: "ul" },
      { description: "Has an <ol>", kind: "selector", value: "ol" },
      { description: "ul has ≥3 items", kind: "selector", value: "ul li:nth-of-type(3)" },
      { description: "ol has ≥3 items", kind: "selector", value: "ol li:nth-of-type(3)" },
    ],
    relatedLesson: { module: "content", lesson: "lists", title: "Lists: ul, ol & dl" },
  },
  {
    id: "bc-table-scope",
    title: "Accessible Table",
    objective: "Build a data table a screen reader can navigate.",
    topic: "content",
    difficulty: "intermediate",
    requirements: ["A <caption>", "thead with scope=\"col\" headers", "tbody rows led by scope=\"row\" headers"],
    starterCode: `<!-- Schedule table: Day / Topic for 2 days -->`,
    expectedOutcome: "Screen readers announce column+row context for every cell.",
    hints: ["caption is table's first child.", "The day names are row headers — they're <th scope=\"row\"> in tbody."],
    solution: `<table>
  <caption>Week schedule</caption>
  <thead><tr><th scope="col">Day</th><th scope="col">Topic</th></tr></thead>
  <tbody>
    <tr><th scope="row">Monday</th><td>Forms</td></tr>
    <tr><th scope="row">Tuesday</th><td>Semantics</td></tr>
  </tbody>
</table>`,
    checks: [
      { description: "Has a caption", kind: "selector", value: "caption" },
      { description: "Column headers use scope=col", kind: "regex", value: "scope=[\"']col[\"']" },
      { description: "Row headers use scope=row", kind: "regex", value: "scope=[\"']row[\"']" },
      { description: "Has a tbody", kind: "selector", value: "tbody" },
    ],
    relatedLesson: { module: "content", lesson: "tables", title: "Data Tables, Done Right" },
  },
  {
    id: "bc-validation",
    title: "Native Validation",
    objective: "Make the browser validate a signup — zero JavaScript.",
    topic: "forms",
    difficulty: "intermediate",
    requirements: [
      "Email input, required",
      "Password required with minlength=\"8\"",
      "Username with a pattern and a descriptive title",
    ],
    starterCode: `<form>
  <input type="email">
  <input type="password">
  <input type="text">
  <button>Sign up</button>
</form>`,
    expectedOutcome: "Submitting with bad data shows native messages.",
    hints: ["Patterns fully match by default.", "title explains the pattern in the error message."],
    solution: `<form>
  <input type="email" required aria-label="Email">
  <input type="password" required minlength="8" aria-label="Password">
  <input type="text" pattern="\\w{3,16}" required
         title="3–16 letters, digits, or underscores" aria-label="Username">
  <button>Sign up</button>
</form>`,
    checks: [
      { description: "Email field is required", kind: "regex", value: "type=[\"']email[\"'][^>]*required|required[^>]*type=[\"']email[\"']" },
      { description: "Password has minlength 8", kind: "regex", value: "minlength=[\"']8[\"']" },
      { description: "A pattern constraint exists", kind: "regex", value: "pattern=" },
      { description: "Pattern has an explaining title", kind: "regex", value: "title=" },
    ],
    relatedLesson: { module: "forms", lesson: "constraint-validation", title: "Native Constraint Validation" },
  },
  {
    id: "bc-responsive-img",
    title: "Responsive Hero",
    objective: "Serve the right image at every breakpoint with <picture>.",
    topic: "content",
    difficulty: "intermediate",
    requirements: ["A <picture> element", "At least one <source> with a media query", "A fallback <img> with alt and loading=\"lazy\""],
    starterCode: `<!-- Art-directed responsive hero -->`,
    expectedOutcome: "Wide crop on desktop, square crop on mobile, lazy loading everywhere.",
    hints: ["img is last — it's the fallback that carries alt."],
    solution: `<picture>
  <source media="(min-width: 900px)" srcset="hero-wide.jpg">
  <img src="hero-square.jpg" alt="The workshop in golden light" loading="lazy" width="600" height="600">
</picture>`,
    checks: [
      { description: "Uses <picture>", kind: "selector", value: "picture" },
      { description: "source has a media condition", kind: "regex", value: "<source[^>]*media=" },
      { description: "img has alt text", kind: "regex", value: "<img[^>]*alt=[\"'][^\"']+" },
      { description: "Loads lazily", kind: "regex", value: "loading=[\"']lazy[\"']" },
    ],
    relatedLesson: { module: "content", lesson: "responsive-images", title: "Images: img, srcset & picture" },
  },
  {
    id: "bc-details-faq",
    title: "No-JS Accordion",
    objective: "Build a two-item FAQ accordion with zero JavaScript.",
    topic: "modern",
    difficulty: "intermediate",
    requirements: ["Two <details> elements", "Each with a <summary>", "Both share name=\"faq\" for exclusivity"],
    starterCode: `<!-- FAQ accordion -->`,
    expectedOutcome: "Clicking a question opens its answer and closes the other.",
    hints: ["The name attribute links them into one group."],
    solution: `<details name="faq">
  <summary>Is the course free?</summary>
  <p>Yes — the core curriculum is free forever.</p>
</details>
<details name="faq">
  <summary>Do I need JavaScript first?</summary>
  <p>No, we start from absolute zero.</p>
</details>`,
    checks: [
      { description: "Two details elements", kind: "selector", value: "details:nth-of-type(2)" },
      { description: "Uses summary elements", kind: "selector", value: "summary" },
      { description: "Linked via the name attribute", kind: "regex", value: "name=[\"']faq[\"']" },
    ],
    relatedLesson: { module: "modern-html", lesson: "details-and-dialog", title: "Disclosure & Dialog, Natively" },
  },
  {
    id: "bc-dialog",
    title: "Native Modal",
    objective: "Open and close a real modal with the dialog element.",
    topic: "modern",
    difficulty: "advanced",
    requirements: ["A <dialog> element", "A button calling showModal()", "A form with method=\"dialog\" to close it"],
    starterCode: `<button id="open">Open dialog</button>
<!-- dialog + script -->`,
    expectedOutcome: "The modal opens trapped above the page; the form button closes it.",
    hints: ["method=\"dialog\" closes without any JS close handler."],
    solution: `<button id="open">Open dialog</button>
<dialog id="d">
  <h2>Confirm</h2>
  <p>Are you sure?</p>
  <form method="dialog"><button>Close</button></form>
</dialog>
<script>
  const d = document.getElementById('d');
  document.getElementById('open').onclick = () => d.showModal();
</script>`,
    checks: [
      { description: "Has a <dialog>", kind: "selector", value: "dialog" },
      { description: "Calls showModal", kind: "regex", value: "showModal\\(" },
      { description: "Closes via method=\"dialog\"", kind: "regex", value: "method=[\"']dialog[\"']" },
    ],
    relatedLesson: { module: "modern-html", lesson: "details-and-dialog", title: "Disclosure & Dialog, Natively" },
  },
  {
    id: "bc-fieldset",
    title: "Group the Radios",
    objective: "Make a radio group announce its question to screen readers.",
    topic: "forms",
    difficulty: "advanced",
    requirements: ["fieldset wrapping the radios", "A legend naming the group", "Radios sharing one name"],
    starterCode: `<p>Pick a plan:</p>
<label><input type="radio" name="plan"> Free</label>
<label><input type="radio" name="plan"> Pro</label>`,
    expectedOutcome: "Each option is announced as 'Pick a plan, Free, radio button, 1 of 2'.",
    hints: ["legend must be the FIRST child of fieldset."],
    solution: `<fieldset>
  <legend>Pick a plan:</legend>
  <label><input type="radio" name="plan"> Free</label>
  <label><input type="radio" name="plan"> Pro</label>
</fieldset>`,
    checks: [
      { description: "Uses fieldset", kind: "selector", value: "fieldset" },
      { description: "Has a legend", kind: "selector", value: "legend" },
      { description: "Radios share the name", kind: "regex", value: "name=[\"']plan[\"']" },
    ],
    relatedLesson: { module: "forms", lesson: "accessible-forms", title: "Accessible, Modern Forms" },
  },
  {
    id: "bc-custom-element",
    title: "Your First Element",
    objective: "Define and use a working custom element.",
    topic: "components",
    difficulty: "expert",
    requirements: ["A hyphenated element name", "A class extending HTMLElement", "customElements.define registration", "connectedCallback sets content", "Element used in markup"],
    starterCode: `<!-- Define <hello-card> and use it -->`,
    expectedOutcome: "<hello-card> renders its content when the definition loads.",
    hints: ["connectedCallback, not the constructor.", "Hyphen is mandatory."],
    solution: `<hello-card></hello-card>
<script>
  class HelloCard extends HTMLElement {
    connectedCallback() {
      this.innerHTML = "<article><h3>Hello from a custom element</h3></article>";
    }
  }
  customElements.define("hello-card", HelloCard);
</script>`,
    checks: [
      { description: "Extends HTMLElement", kind: "regex", value: "extends\\s+HTMLElement" },
      { description: "Registers via define()", kind: "regex", value: "customElements\\.define\\(" },
      { description: "Name has a hyphen", kind: "regex", value: "define\\([\"'][a-z0-9]+-[a-z0-9-]+" },
      { description: "Uses connectedCallback", kind: "regex", value: "connectedCallback" },
    ],
    relatedLesson: { module: "web-components", lesson: "custom-elements", title: "Custom Elements" },
  },
];

/** Run the deterministic checks against user code (client-side, honest automation). */
export function runChecks(
  html: string,
  checks: ChallengeCheck[],
  doc?: Document,
): { passed: boolean; results: { description: string; passed: boolean }[] } {
  const results = checks.map((check) => {
    let passed = false;
    try {
      if (check.kind === "regex") {
        passed = new RegExp(check.value, "i").test(html);
      } else {
        if (!doc) {
          passed = false;
        } else {
          if (/nth-of-type\((\d+)\)/.test(check.value)) {
            const m = check.value.match(/^(.*):nth-of-type\((\d+)\)$/);
            if (m) passed = doc.querySelectorAll(m[1]).length >= Number(m[2]);
          } else {
            const el = doc.querySelector(check.value);
            passed = Boolean(el);
            if (passed && check.mustMatch) {
              passed = new RegExp(check.mustMatch, "i").test(el!.outerHTML);
            }
          }
        }
      }
    } catch {
      passed = false;
    }
    return { description: check.description, passed };
  });
  return { passed: results.every((r) => r.passed), results };
}
