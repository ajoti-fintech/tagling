import type { Module } from "./types";

export const content: Module = {
  slug: "content",
  order: 4,
  title: "Content: Lists, Tables & Media",
  tagline: "Structured content and responsive media",
  description:
    "Lists, data tables, responsive images, and native audio/video — the workhorse content elements, done accessibly.",
  icon: "layout-list",
  level: "beginner",
  lessons: [
    {
      slug: "lists",
      title: "Lists: ul, ol & dl",
      summary:
        "Unordered, ordered, and description lists — including nesting, reversed numbering, and when each list type is semantically correct.",
      duration: 12,
      level: "beginner",
      objectives: [
        "Choose between ul, ol, and dl",
        "Nest lists correctly",
        "Use start, reversed, and type on ordered lists",
        "Mark up term/definition pairs with dl/dt/dd",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Lists are everywhere — navigation, recipes, search results, FAQs. The rule: if order matters, <code>&lt;ol&gt;</code> (steps, rankings); if not, <code>&lt;ul&gt;</code>; for name/value groups, the criminally underused <strong>description list</strong> <code>&lt;dl&gt;</code> with <code>&lt;dt&gt;</code> (term) and <code>&lt;dd&gt;</code> (description). A nested list goes <em>inside</em> the <code>&lt;li&gt;</code> it belongs to — never directly inside the parent list.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "All three list types",
          code: `<ul>
  <li>Semantic markup
    <ul><li>Landmarks</li></ul>   <!-- nested INSIDE the li -->
  </li>
  <li>Responsive media</li>
</ul>

<ol start="3" reversed>
  <li>Bronze medal</li>
  <li>Silver medal</li>
  <li>Gold medal</li>
</ol>

<dl>
  <dt>HTML</dt>
  <dd>Defines structure and meaning.</dd>
  <dt>CSS</dt>
  <dd>Defines presentation.</dd>
</dl>`,
        },
        {
          type: "note",
          tone: "tip",
          title: "Menus are lists too",
          html: `<p>A navigation menu is a list of links. <code>&lt;ul&gt;</code> inside <code>&lt;nav&gt;</code> gives screen readers a count of the items and a sensible reading order for free.</p>`,
        },
        {
          type: "demo",
          title: "Lists rendered",
          html: `<p>Top 3 (reversed numbering):</p>
<ol start="3" reversed>
  <li>Suya</li>
  <li>Jollof</li>
  <li>Egusi</li>
</ol>
<dl>
  <dt><code>start</code></dt><dd>First number of an ol</dd>
  <dt><code>reversed</code></dt><dd>Counts down instead of up</dd>
</dl>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 1.8; }
dl { display: grid; grid-template-columns: auto 1fr; gap: .25rem 1rem; }
dt { font-weight: 600; }`,
          height: 230,
        },
      ],
      exercise: {
        title: "Recipe markup",
        instructions:
          "Mark up a recipe: an h3 “Pancakes”, a ul of 3 ingredients, and an ol of 3 steps. Then add a dl defining “Mise en place” as “Preparing ingredients before cooking.”",
        starterCode: `<!-- Recipe here -->`,
        solution: `<h3>Pancakes</h3>
<ul>
  <li>Flour</li>
  <li>Eggs</li>
  <li>Milk</li>
</ul>
<ol>
  <li>Whisk the batter.</li>
  <li>Heat the pan.</li>
  <li>Flip once bubbles appear.</li>
</ol>
<dl>
  <dt>Mise en place</dt>
  <dd>Preparing ingredients before cooking.</dd>
</dl>`,
        hints: [
          "Ingredients have no order → ul; steps depend on order → ol.",
          "Terms and definitions belong in a dl.",
        ],
      },
      keyTakeaways: [
        "ol when order matters, ul otherwise, dl for term/description pairs.",
        "Nested lists live inside an li.",
        "start/reversed customize ordered lists without CSS.",
      ],
      keywords: ["ul ol dl", "list", "ordered list", "description list", "nested list", "start reversed"],
    },
    {
      slug: "tables",
      title: "Data Tables, Done Right",
      summary:
        "table, caption, thead, tbody, th with scope — structure tables so screen readers can announce row and column context.",
      duration: 16,
      level: "intermediate",
      objectives: [
        "Build an accessible data table",
        "Use caption, thead, tbody, and tfoot",
        "Associate headers with data cells via scope and col/rowspan",
        "Know when a table is the wrong tool",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Tables are for <strong>tabular data</strong> — schedules, prices, comparison matrices. They are <em>not</em> for page layout (that era ended; CSS grid won). An accessible table gives every data cell a header context: <code>&lt;th scope="col"&gt;</code> for column headers, <code>&lt;th scope="row"&gt;</code> for row headers, and a <code>&lt;caption&gt;</code> naming the table.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "An accessible pricing table",
          code: `<table>
  <caption>
    Course pricing — billed yearly
  </caption>
  <thead>
    <tr>
      <th scope="col">Plan</th>
      <th scope="col">Price</th>
      <th scope="col">Quizzes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Starter</th>
      <td>$0</td>
      <td>Core</td>
    </tr>
    <tr>
      <th scope="row">Pro</th>
      <td>$49</td>
      <td>All + AI review</td>
    </tr>
    <tr>
      <th scope="row">Team</th>
      <td colspan="2">Contact us — site license</td>
    </tr>
  </tbody>
</table>`,
        },
        {
          type: "text",
          html: `<p>Screen readers announce tables by walking cells and reading the associated <code>&lt;th&gt;</code> for each one (“Plan: Pro, Price: $49”). Without scope, that context is lost. <code>colspan</code> and <code>rowspan</code> merge cells — use them sparingly, because merges make header association harder for everyone.</p>`,
        },
        {
          type: "demo",
          title: "The table, rendered",
          html: `<table>
  <caption>Course pricing — billed yearly</caption>
  <thead>
    <tr><th scope="col">Plan</th><th scope="col">Price</th><th scope="col">Quizzes</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Starter</th><td>$0</td><td>Core</td></tr>
    <tr><th scope="row">Pro</th><td>$49</td><td>All + AI review</td></tr>
    <tr><th scope="row">Team</th><td colspan="2">Contact us</td></tr>
  </tbody>
</table>`,
          css: `body { font-family: system-ui; padding: 1rem; }
table { border-collapse: collapse; width: 100%; }
caption { font-weight: 600; text-align: left; margin-bottom: .5rem; }
th, td { border: 1px solid #ccc; padding: .5rem .75rem; text-align: left; }
thead th { background: #f3efe7; }
tbody th { background: #faf8f4; }`,
          height: 230,
        },
      ],
      exercise: {
        title: "Build a schedule table",
        instructions:
          "Create a table with caption “Week 1 schedule”, column headers Day and Topic, and two rows whose first cells are row headers: Monday/HTML skeleton, Wednesday/Semantic landmarks.",
        starterCode: `<!-- Your schedule table -->`,
        solution: `<table>
  <caption>Week 1 schedule</caption>
  <thead>
    <tr><th scope="col">Day</th><th scope="col">Topic</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Monday</th><td>HTML skeleton</td></tr>
    <tr><th scope="row">Wednesday</th><td>Semantic landmarks</td></tr>
  </tbody>
</table>`,
        hints: [
          "caption must be the first child of table.",
          "Column headers get scope=\"col\", row headers scope=\"row\".",
        ],
      },
      keyTakeaways: [
        "Tables are for data; layout belongs to CSS.",
        "caption names the table; th scope links headers to cells.",
        "thead/tbody/tfoot give structure and print behavior.",
      ],
      keywords: ["table", "thead tbody", "th scope", "caption", "colspan rowspan", "accessible tables", "data table"],
    },
    {
      slug: "responsive-images",
      title: "Images: img, srcset & picture",
      summary:
        "Responsive images that look sharp on every screen and don't waste a byte: srcset, sizes, the picture element, lazy loading, and alt text that actually helps.",
      duration: 16,
      level: "intermediate",
      objectives: [
        "Write effective alt text (and know when alt=\"\" is correct)",
        "Serve resolution variants with srcset and sizes",
        "Art-direct crops with the picture element",
        "Lazy-load images below the fold",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>One image file cannot serve a 320px phone and a 5K monitor well. HTML's responsive image features let the <em>browser</em> pick the right file. <code>srcset</code> offers candidates; <code>sizes</code> tells the browser how wide the image will render so it can do the math. The <code>&lt;picture&gt;</code> element goes further — <strong>art direction</strong> — different crops or formats for different conditions.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "picture: sources first, img last (the fallback)",
          code: `<picture>
  <source media="(min-width: 1200px)" srcset="large.jpg">
  <source media="(min-width: 800px)"  srcset="medium.jpg">
  <img src="small.jpg" alt="City skyline at dusk" loading="lazy"
       width="800" height="450">
</picture>

<!-- Resolution switching for a fluid image -->
<img src="hero-800.jpg"
     srcset="hero-800.jpg 800w,
             hero-1600.jpg 1600w,
             hero-2400.jpg 2400w"
     sizes="(max-width: 600px) 100vw, 50vw"
     alt="Students collaborating over a laptop">`,
        },
        {
          type: "note",
          tone: "warning",
          title: "alt is not a caption",
          html: `<p><code>alt</code> replaces the image when it cannot be seen — by a screen reader, or a broken link. Describe function and content: “A tabby cat asleep on a keyboard”, not “image1.jpg”. For purely decorative images, use <code>alt=""</code> (empty, but <em>present</em>) so assistive tech skips it. Need visible caption text? Use <code>&lt;figure&gt;</code> with <code>&lt;figcaption&gt;</code>.</p>`,
        },
        {
          type: "text",
          html: `<p>Two performance gifts: <code>loading="lazy"</code> defers offscreen images until they approach the viewport, and explicit <code>width</code>/<code>height</code> attributes let the browser reserve space, preventing layout shift (CLS). Add <code>fetchpriority="high"</code> to your hero image to speed up Largest Contentful Paint.</p>`,
        },
      ],
      exercise: {
        title: "Responsive hero",
        instructions:
          "Write a picture element that serves hero-wide.jpg above 900px, otherwise falls back to hero-square.jpg with alt “Close-up of the workshop bench”, lazy loading, and width/height so the layout doesn't jump.",
        starterCode: `<!-- Your responsive image -->`,
        solution: `<picture>
  <source media="(min-width: 900px)" srcset="hero-wide.jpg">
  <img src="hero-square.jpg"
       alt="Close-up of the workshop bench"
       loading="lazy" width="600" height="600">
</picture>`,
        hints: [
          "source elements come first; img is the mandatory fallback.",
          "The alt text lives on the img, never on source.",
        ],
      },
      keyTakeaways: [
        "srcset + sizes let the browser choose the best file.",
        "picture = art direction; img is always the fallback.",
        "alt text describes content/function; decorative images get alt=\"\".",
        "loading=\"lazy\" + width/height = fast and stable.",
      ],
      keywords: ["img", "srcset", "sizes", "picture element", "alt text", "lazy loading", "responsive images", "figure figcaption"],
    },
    {
      slug: "audio-video-embeds",
      title: "Audio, Video & Embeds",
      summary:
        "Native media elements with captions, the track element, and embedding other documents with iframe — including the sandbox attribute you must know.",
      duration: 15,
      level: "intermediate",
      objectives: [
        "Embed video and audio with controls and fallbacks",
        "Add captions/subtitles with the track element",
        "Choose sensible preload and poster values",
        "Embed external documents safely with iframes",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Modern browsers play media natively — no plugins. The <code>&lt;video&gt;</code> and <code>&lt;audio&gt;</code> elements accept multiple <code>&lt;source&gt;</code> children (the browser uses the first it can play) and fallback content for ancient browsers. Modern codecs and HDR streams can be declared with the <code>codecs</code> parameter in the MIME type so browsers know before downloading.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Video with captions and a codec declaration",
          code: `<video controls width="800" poster="poster.jpg" preload="metadata">
  <source src="video.hdr.mp4"
          type='video/mp4; codecs="hvc1.2.4.L123.00"'>
  <source src="video.webm" type="video/webm">
  <track kind="captions" src="captions.vtt" srclang="en"
         label="English" default>
  Sorry, your browser doesn't support embedded video.
</video>

<audio controls preload="metadata">
  <source src="episode-1.ogg" type="audio/ogg">
  <source src="episode-1.mp3" type="audio/mpeg">
</audio>`,
        },
        {
          type: "text",
          html: `<p><strong>Captions are not optional garnish.</strong> The <code>&lt;track&gt;</code> element with <code>kind="captions"</code> serves deaf and hard-of-hearing viewers — and everyone watching muted on a train. Use <code>preload="metadata"</code> so pages do not download whole videos on load, and always set a <code>poster</code> for video.</p>`,
        },
        {
          type: "text",
          html: `<p>The <code>&lt;iframe&gt;</code> embeds one document inside another — maps, videos, payment widgets. It is also a security boundary: the <code>sandbox</code> attribute restricts what the framed document may do (scripts, forms, popups), and <code>loading="lazy"</code> works here too. The playground in this very app renders your code in a sandboxed iframe with <code>allow-scripts</code> and no same-origin access — the correct pattern whenever you run untrusted markup.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "A safely sandboxed iframe",
          code: `<iframe
  src="https://example.com/widget"
  title="Interactive chart widget"
  sandbox="allow-scripts"
  loading="lazy"
  width="600" height="400">
</iframe>`,
        },
      ],
      exercise: {
        title: "Podcast episode",
        instructions:
          "Mark up an audio player for episode.mp3 (MPEG) with controls, preload=\"metadata\", and a fallback sentence. Then embed a sandboxed iframe titled “Episode transcript” pointing at /transcript.html with only scripts allowed.",
        starterCode: `<!-- Audio + transcript iframe -->`,
        solution: `<audio controls preload="metadata">
  <source src="episode.mp3" type="audio/mpeg">
  Your browser doesn't support the audio element.
</audio>

<iframe src="/transcript.html"
        title="Episode transcript"
        sandbox="allow-scripts"
        width="600" height="300">
</iframe>`,
        hints: [
          "source carries src and type; fallback text is a child of audio.",
          "sandbox=\"allow-scripts\" permits scripts but nothing else — no same-origin.",
        ],
      },
      keyTakeaways: [
        "Multiple <source> elements give format fallbacks; track adds captions.",
        "preload=\"metadata\" and poster keep media pages fast.",
        "iframe sandbox is a security boundary — allow the minimum.",
      ],
      keywords: ["video element", "audio element", "track captions", "source", "iframe sandbox", "embed", "poster preload"],
    },
  ],
};

export const forms: Module = {
  slug: "forms",
  order: 5,
  title: "Forms & Validation",
  tagline: "Controls, validation, and honest UX",
  description:
    "Forms are where users give you their data — and trust. Learn every input type, native validation, and the accessible fieldset patterns.",
  icon: "clipboard-list",
  level: "intermediate",
  lessons: [
    {
      slug: "form-fundamentals",
      title: "Form Fundamentals",
      summary:
        "form, label, input, button — the four elements that make or break every signup, checkout, and search box on the web.",
      duration: 16,
      level: "beginner",
      objectives: [
        "Structure a form with method, action, and named controls",
        "Associate labels with controls via for/id and wrapping",
        "Choose between button types",
        "Group controls with fieldset and legend",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>A form collects named values and submits them. Only controls with a <code>name</code> attribute are sent. The most repeated accessibility bug on the web is the unlabeled input: placeholder text is <strong>not</strong> a label — it disappears while typing, has poor contrast, and many screen readers ignore it. Use a real <code>&lt;label&gt;</code> bound by <code>for</code>/<code>id</code>; clicking the label then focuses the control, doubling the hit area.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Labels, names, and the button trio",
          code: `<form action="/register" method="post">
  <label for="username">Username</label>
  <input id="username" name="username" type="text">

  <!-- Wrapping also associates, without for/id -->
  <label>
    <input type="checkbox" name="terms" value="yes">
    I accept the terms
  </label>

  <button type="submit">Create account</button>
  <button type="reset">Clear</button>
  <button type="button" onclick="preview()">Preview</button>
</form>`,
        },
        {
          type: "note",
          tone: "warning",
          title: "The default button type is submit",
          html: `<p>A bare <code>&lt;button&gt;</code> inside a form <strong>submits it</strong>. Any in-form button that just toggles UI must say <code>type="button"</code> — this single fact prevents a whole category of “the page reloaded itself” bugs.</p>`,
        },
        {
          type: "text",
          html: `<p>Group related controls with <code>&lt;fieldset&gt;</code> and name the group with <code>&lt;legend&gt;</code> — screen readers announce the legend for every control inside, which is how a radio group like “Shipping: Standard / Express” makes sense. You will build on this in the accessible-forms lesson.</p>`,
        },
        {
          type: "demo",
          title: "Click the label",
          description: "Try it: clicking “Newsletter” toggles the checkbox. That is label association working.",
          html: `<form>
  <fieldset>
    <legend>Preferences</legend>
    <label for="news">Newsletter</label>
    <input id="news" type="checkbox" name="newsletter">
    <br><br>
    <label for="freq">Frequency</label>
    <select id="freq" name="frequency">
      <option value="weekly">Weekly</option>
      <option value="monthly">Monthly</option>
    </select>
    <br><br>
    <button type="submit">Save</button>
  </fieldset>
</form>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 1.7; }
fieldset { border: 1px solid #bbb; border-radius: 8px; padding: .75rem 1rem; }
legend { padding: 0 .4rem; font-weight: 600; }`,
          height: 210,
        },
      ],
      exercise: {
        title: "Login form",
        instructions:
          "Build a login form posting to /session: labeled email input (name=\"email\"), labeled password input (name=\"password\"), a checkbox labeled “Remember me”, and a submit button that says “Sign in”.",
        starterCode: `<form action="/session" method="post">
  <!-- controls here -->
</form>`,
        solution: `<form action="/session" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>

  <label for="password">Password</label>
  <input id="password" name="password" type="password" required>

  <label for="remember">
    <input id="remember" name="remember" type="checkbox">
    Remember me
  </label>

  <button type="submit">Sign in</button>
</form>`,
        hints: [
          "Every input needs a name, or its value is never submitted.",
          "for on the label must match the input's id.",
        ],
      },
      keyTakeaways: [
        "Only named controls submit.",
        "label for/id beats placeholder in every dimension.",
        "Buttons default to type=\"submit\" — say what you mean.",
        "fieldset/legend give groups an accessible name.",
      ],
      keywords: ["form", "label", "input", "button type", "fieldset legend", "checkbox", "name attribute"],
    },
    {
      slug: "input-types",
      title: "The Input Type Zoo",
      summary:
        "email, number, date, range, color, search and friends — plus datalist, textarea, and select. The right type gives you free keyboards and free validation.",
      duration: 15,
      level: "beginner",
      objectives: [
        "Pick the correct input type for common data",
        "Use datalist for suggestions",
        "Control mobile keyboards with inputmode",
        "Know how type changes validation and UX",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><code>type</code> is the highest-leverage attribute in forms. <code>type="email"</code> gives mobile users an @-key keyboard and the browser a built-in format check. <code>type="number"</code> brings a numeric keypad and min/max/step constraints. <code>type="date"</code> ships a native date picker. All of this is free — before a line of JavaScript.</p>`,
        },
        {
          type: "table",
          head: ["Type", "You get"],
          rows: [
            ["email / url / tel", "Format validation + optimized keyboards"],
            ["number / range", "Numeric entry, min/max/step; range renders a slider"],
            ["date / time / month / week", "Native pickers, locale-aware values"],
            ["color", "A native color picker, hex value"],
            ["search", "Rounded styling + clear button in some browsers"],
            ["file", "File picker; accept filters types"],
            ["hidden", "Submitted but invisible (tokens, ids)"],
          ],
        },
        {
          type: "code",
          language: "html",
          title: "Types, datalist, inputmode",
          code: `<label for="qty">Tickets</label>
<input id="qty" name="qty" type="number" min="1" max="8" step="1">

<label for="accent">Accent color</label>
<input id="accent" name="accent" type="color" value="#e14e0f">

<label for="framework">Framework</label>
<input id="framework" list="frameworks" placeholder="Type to filter…">
<datalist id="frameworks">
  <option value="Astro"></option>
  <option value="Next.js"></option>
  <option value="SvelteKit"></option>
</datalist>

<!-- Numeric keyboard, but validated as text (OTP, card numbers) -->
<label for="otp">One-time code</label>
<input id="otp" inputmode="numeric" pattern="[0-9]{6}" autocomplete="one-time-code">`,
        },
        {
          type: "note",
          tone: "tip",
          title: "inputmode ≠ type=number",
          html: `<p>For values that are <em>digits but not quantities</em> — card numbers, OTPs, phone numbers — keep <code>type="text"</code> (or tel) and set <code>inputmode="numeric"</code>. You get the right keyboard without number-input quirks like spinner arrows and exponent notation.</p>`,
        },
        {
          type: "demo",
          title: "A sampler",
          html: `<label>Volume <input type="range" min="0" max="10" value="4"></label><br>
<label>Birthday <input type="date"></label><br>
<label>Pick <input list="opts" placeholder="Filter…"></label>
<datalist id="opts">
  <option value="Apples"></option><option value="Oranges"></option>
</datalist>`,
          css: `body { font-family: system-ui; padding: 1rem; line-height: 2.2; }`,
          height: 160,
        },
      ],
      exercise: {
        title: "Booking widget",
        instructions:
          "Create three labeled controls: a date input named “checkin”, a number input named “guests” allowing 1–6, and a text input for “city” with a datalist of two cities (Lagos, Abuja).",
        starterCode: `<!-- Booking controls -->`,
        solution: `<label for="checkin">Check-in</label>
<input id="checkin" name="checkin" type="date">

<label for="guests">Guests</label>
<input id="guests" name="guests" type="number" min="1" max="6">

<label for="city">City</label>
<input id="city" name="city" list="cities">
<datalist id="cities">
  <option value="Lagos"></option>
  <option value="Abuja"></option>
</datalist>`,
        hints: [
          "min/max belong on the number input.",
          "datalist connects via the input's list attribute.",
        ],
      },
      keyTakeaways: [
        "The right type = free keyboard + free validation.",
        "datalist offers suggestions while allowing free text.",
        "inputmode shapes the keyboard without changing semantics.",
      ],
      keywords: ["input types", "email number date range color", "datalist", "inputmode", "textarea select", "file input"],
    },
    {
      slug: "constraint-validation",
      title: "Native Constraint Validation",
      summary:
        "required, minlength, pattern, and the CSS :valid/:invalid hooks — validate without a framework, and style the states honestly.",
      duration: 16,
      level: "intermediate",
      objectives: [
        "Apply required, min/maxlength, min/max, and pattern",
        "Style valid/invalid states with user-valid pseudo-classes",
        "Use novalidate deliberately",
        "Write patterns that match user intent",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Browsers validate forms natively via <strong>constraint validation</strong>. Declare constraints as attributes and submission is blocked with a localized message when they fail: <code>required</code>, <code>minlength</code>/<code>maxlength</code>, <code>min</code>/<code>max</code>, <code>step</code>, <code>type</code> itself, and <code>pattern</code> — a regex the value must <em>fully</em> match.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "Declare constraints, get messages free",
          code: `<label for="email">Email</label>
<input id="email" type="email" required autocomplete="email">

<label for="pw">Password (8+ chars)</label>
<input id="pw" type="password" required minlength="8"
       autocomplete="new-password">

<label for="handle">Handle (letters, digits, underscore)</label>
<input id="handle" pattern="[a-zA-Z0-9_]{3,16}" required
       title="3–16 letters, digits, or underscores">

<label for="age">Age</label>
<input id="age" type="number" min="13" max="120">`,
        },
        {
          type: "code",
          language: "css",
          title: "Style the states (without yelling on page load)",
          code: `/* Only flag AFTER the user has interacted */
input:user-invalid {
  border-color: #c0392b;
  background: #fdf1ef;
}
input:user-valid {
  border-color: #1e8e3e;
}
/* :user-invalid is supported in modern browsers;
   :invalid fires on page load for empty required fields */`,
        },
        {
          type: "note",
          tone: "info",
          title: "pattern needs a title",
          html: `<p>The default message for a failed <code>pattern</code> is “Please match the requested format” — useless. Add a <code>title</code> describing the expected format; browsers append it to the message.</p>`,
        },
        {
          type: "text",
          html: `<p><code>novalidate</code> on the form disables the native UI so you can drive validation yourself — legitimately useful with a custom accessible error summary, but then you own everything: messages, focus management, announcements. Rule of thumb: native first, custom only when you can out-build the browser.</p>`,
        },
        {
          type: "demo",
          title: "Try to submit empty",
          html: `<form>
  <label>Code <input required pattern="[A-Z]{2}-[0-9]{4}"
    title="Two letters, a dash, four digits — e.g. AB-1234"
    placeholder="AB-1234"></label>
  <button>Validate</button>
</form>`,
          css: `body { font-family: system-ui; padding: 1rem; }
input:user-invalid { border: 2px solid #c0392b; }
input:user-valid { border: 2px solid #1e8e3e; }
input { padding: .3rem .5rem; }`,
          height: 120,
        },
      ],
      exercise: {
        title: "Validate the signup",
        instructions:
          "Add constraints: email required; password required with minlength 8; username required with a pattern of 3–16 word characters (\\w{3,16}) and a helpful title.",
        starterCode: `<label for="e">Email</label>
<input id="e" type="email">
<label for="p">Password</label>
<input id="p" type="password">
<label for="u">Username</label>
<input id="u" type="text">`,
        solution: `<label for="e">Email</label>
<input id="e" type="email" required>
<label for="p">Password</label>
<input id="p" type="password" required minlength="8">
<label for="u">Username</label>
<input id="u" type="text" required pattern="\\w{3,16}"
     title="3–16 letters, digits, or underscores">`,
        hints: [
          "required is a boolean attribute.",
          "Remember the title — otherwise the message is cryptic.",
        ],
      },
      keyTakeaways: [
        "Constraint attributes give free, localized validation.",
        "Always pair pattern with an explanatory title.",
        ":user-invalid styles failures only after interaction.",
        "novalidate means you own the whole UX.",
      ],
      keywords: ["validation", "required", "pattern regex", "minlength", "user-invalid", "novalidate", "constraint validation"],
    },
    {
      slug: "accessible-forms",
      title: "Accessible, Modern Forms",
      summary:
        "autocomplete, inputmode, fieldset architecture, and error messages that screen readers announce — the 2026-grade form checklist.",
      duration: 17,
      level: "advanced",
      objectives: [
        "Use autocomplete tokens to unlock autofill",
        "Architect radio/checkbox groups with fieldset/legend",
        "Wire accessible error messages with aria-describedby",
        "Apply the full modern-form checklist",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>The difference between a form people abandon and a form people finish is rarely styling — it is <strong>friction</strong>. <code>autocomplete</code> tokens let browsers fill known values instantly (<code>email</code>, <code>given-name</code>, <code>family-name</code>, <code>postal-code</code>, <code>cc-number</code>, <code>one-time-code</code>, <code>new-password</code>, <code>current-password</code>). Correct tokens also feed password managers. This is pure HTML and it measurably lifts completion rates.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "A modern signup, fully wired",
          runnable: true,
          code: `<form id="signup" novalidate>
  <label for="email">Email</label>
  <input type="email" id="email" name="email" required
         autocomplete="email" inputmode="email"
         aria-describedby="email-hint">
  <p id="email-hint">We'll only send lesson updates.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password"
         required minlength="8" autocomplete="new-password">

  <fieldset>
    <legend>Skill level</legend>
    <label><input type="radio" name="level" value="new"> Beginner</label>
    <label><input type="radio" name="level" value="mid"> Intermediate</label>
    <label><input type="radio" name="level" value="pro"> Advanced</label>
  </fieldset>

  <button type="submit">Create account</button>
</form>`,
        },
        {
          type: "text",
          html: `<p>For <strong>error messages</strong>, the robust pattern: put the message in an element with an <code>id</code>, reference it from the input with <code>aria-describedby</code>, mark the field <code>aria-invalid="true"</code> while invalid, and if you build a summary at the top, give it <code>role="alert"</code> (or focus it) so screen readers announce it immediately.</p>`,
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Every control has a visible <label> bound by for/id — no exceptions.",
            "Correct type + inputmode for every field.",
            "autocomplete token on anything the browser could know.",
            "Groups use fieldset/legend, not a stray <p>.",
            "Errors are tied with aria-describedby and announced.",
            "Submit, reset, and UI buttons declare their type.",
            "Keyboard-only walkthrough: every field reachable, focus visible.",
            "Text and focus indicators pass contrast (4.5:1 / 3:1).",
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: "Practice it",
          html: `<p>Paste a form you're working on into the <strong>AI Code Reviewer</strong> — the accessibility section of the review checks exactly this list.</p>`,
        },
      ],
      exercise: {
        title: "Checkout contact block",
        instructions:
          "Build a fieldset “Contact” with legend, containing labeled inputs for full name (autocomplete=\"name\") and a Nigerian phone number (type tel, autocomplete=\"tel-national\", inputmode=\"tel\"), plus an email with autocomplete. All required.",
        starterCode: `<!-- Contact fieldset -->`,
        solution: `<fieldset>
  <legend>Contact</legend>

  <label for="name">Full name</label>
  <input id="name" name="name" type="text" required autocomplete="name">

  <label for="phone">Phone</label>
  <input id="phone" name="phone" type="tel" required
         autocomplete="tel-national" inputmode="tel">

  <label for="email">Email</label>
  <input id="email" name="email" type="email" required autocomplete="email">
</fieldset>`,
        hints: [
          "autocomplete=\"name\" covers full names; tel-national skips the country code.",
          "The legend is the first child of fieldset.",
        ],
      },
      keyTakeaways: [
        "autocomplete + inputmode remove most form friction.",
        "Errors: aria-describedby + aria-invalid + announced summaries.",
        "fieldset/legend is the only correct way to label groups.",
        "Keyboard-only walking is the cheapest a11y audit there is.",
      ],
      keywords: ["accessible forms", "autocomplete", "aria-describedby", "aria-invalid", "fieldset", "form errors", "inputmode"],
    },
  ],
};

export const accessibility: Module = {
  slug: "accessibility",
  order: 6,
  title: "Accessibility",
  tagline: "Build for every human",
  description:
    "How assistive technology actually consumes your HTML: the accessibility tree, ARIA used sparingly and correctly, and keyboard-first design.",
  icon: "accessibility",
  level: "intermediate",
  lessons: [
    {
      slug: "assistive-technology",
      title: "How Screen Readers Read Your Page",
      summary:
        "The accessibility tree, names and roles, alt text strategy, and why semantic HTML is 80% of accessibility.",
      duration: 15,
      level: "intermediate",
      objectives: [
        "Explain what the accessibility tree is",
        "Describe how accessible names and roles are computed",
        "Write alt text for the four common image scenarios",
        "Find semantic wins before reaching for ARIA",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Browsers build two trees from your HTML: the <strong>DOM</strong> you know, and the <strong>accessibility tree</strong> — a distilled version exposing each object's <em>role</em> (button, heading, link), <em>name</em> (“Save changes”), and <em>state</em> (checked, expanded). Screen readers speak that tree. Every element choice you make is literally an API for assistive technology.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "What the a11y tree hears — and what it doesn't",
          code: `<button>Save changes</button>
<!-- role: button · name: "Save changes" · focusable ✅ -->

<div onclick="save()" class="btn pretty">Save changes</div>
<!-- role: generic · name: (none) · not focusable ❌
     A screen-reader user may never know this exists. -->

<img src="chart.png" alt="Revenue doubled from 2024 to 2026">
<!-- role: img · name: the alt text ✅ -->

<img src="decorative-swirl.svg" alt="">
<!-- alt="" → removed from the a11y tree entirely (correct
     for decoration) ✅ -->`,
        },
        {
          type: "table",
          head: ["Image scenario", "alt strategy"],
          rows: [
            ["Informative (photo, chart)", "Describe content & purpose: “Revenue doubled…”"],
            ["Functional (icon in a button)", "Describe the action: “Search”, not “magnifying glass”"],
            ["Decorative (dividers, flourishes)", "alt=\"\" — present and empty"],
            ["Complex (infographics)", "Short alt + long description nearby in text"],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: "The 80/20 of accessibility",
          html: `<p>Semantic elements, one h1, labeled controls, real buttons and links, alt text — this handful of habits covers the large majority of WebAIM's annual top accessibility errors. None of it requires ARIA or JavaScript.</p>`,
        },
      ],
      exercise: {
        title: "Fix the silent button",
        instructions:
          "Rewrite this so a screen reader user can find and activate it: <div class=\"icon-btn\" onclick=\"openSearch()\"></div>. The button opens search; give it a proper element and an accessible name.",
        starterCode: `<div class="icon-btn" onclick="openSearch()"></div>`,
        solution: `<button type="button" class="icon-btn"
        onclick="openSearch()" aria-label="Open search">
  <svg aria-hidden="true"><!-- magnifier icon --></svg>
</button>`,
        hints: [
          "A real button is focusable and Enter/Space operable for free.",
          "Icon-only buttons need aria-label (or visible text); mark the icon svg aria-hidden.",
        ],
      },
      keyTakeaways: [
        "Screen readers consume the accessibility tree: role, name, state.",
        "Semantic HTML is an API for assistive technology.",
        "alt text is scenario-dependent; decoration gets alt=\"\".",
      ],
      keywords: ["accessibility", "a11y", "screen reader", "accessibility tree", "alt text", "accessible name", "aria-hidden"],
    },
    {
      slug: "aria-basics",
      title: "ARIA: The First Rule",
      summary:
        "The first rule of ARIA is don't use ARIA. When you do need it: labels, live regions, expanded states, and the roles that fill genuine gaps.",
      duration: 16,
      level: "advanced",
      objectives: [
        "State the first rule of ARIA and apply it",
        "Name elements with aria-label and aria-labelledby",
        "Announce dynamic changes with live regions",
        "Expose state with aria-expanded/pressed/selected",
      ],
      blocks: [
        {
          type: "text",
          html: `<p><strong>ARIA (Accessible Rich Internet Applications)</strong> is a patch layer for when HTML cannot express something. The first rule: <em>don't use ARIA if a native element does the job</em>. <code>&lt;button&gt;</code> beats <code>&lt;div role="button" tabindex="0"&gt;</code> every time — the div version must re-implement focus, key handling, and name computation by hand, and usually forgets one.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "ARIA that earns its place",
          code: `<!-- 1. Naming an icon-only button -->
<button aria-label="Close dialog">
  <svg aria-hidden="true">…</svg>
</button>

<!-- 2. Announcing dynamic updates politely -->
<p aria-live="polite" id="status">
  3 new results
</p>

<!-- 3. Exposing expand/collapse state -->
<button aria-expanded="false" aria-controls="filter-panel">
  Filters
</button>
<div id="filter-panel" hidden>…</div>

<!-- 4. Referencing visible text as a name -->
<h2 id="billing-h">Billing</h2>
<section aria-labelledby="billing-h">…</section>`,
        },
        {
          type: "table",
          head: ["Need", "Reach for"],
          rows: [
            ["Name an icon-only control", "aria-label (invisible) or aria-labelledby (visible text exists)"],
            ["Announce async updates", "aria-live=\"polite\" region (assertive only for urgent)"],
            ["Associate hint/error text", "aria-describedby=\"id\""],
            ["Expose toggle state", "aria-expanded / aria-pressed / aria-selected"],
            ["Mark current page nav item", "aria-current=\"page\""],
            ["Build a true modal", "role=\"dialog\" + aria-modal — or just use <dialog>"],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: "ARIA changes the tree, not the behavior",
          html: `<p><code>role="button"</code> does not make a div clickable or focusable — it only <em>claims</em> it is a button to assistive tech. Bad ARIA is worse than no ARIA: it makes confident false promises.</p>`,
        },
      ],
      exercise: {
        title: "Live search status",
        instructions:
          "Mark up a status area that announces “Showing 12 of 240 lessons” without stealing focus, and an aria-current marker on the current nav link (“Course”).",
        starterCode: `<nav>
  <a href="/">Home</a>
  <a href="/course">Course</a>
</nav>
<p>Showing 12 of 240 lessons</p>`,
        solution: `<nav>
  <a href="/">Home</a>
  <a href="/course" aria-current="page">Course</a>
</nav>
<p aria-live="polite" role="status">Showing 12 of 240 lessons</p>`,
        hints: [
          "aria-live=\"polite\" waits for a pause; role=\"status\" is a polite live region too.",
          "aria-current=\"page\" marks the active navigation item.",
        ],
      },
      keyTakeaways: [
        "First rule: prefer native HTML over ARIA.",
        "aria-label/labelledby give names; aria-describedby adds details.",
        "aria-live announces updates; keep it polite.",
        "ARIA describes behavior — it never creates it.",
      ],
      keywords: ["aria", "aria-label", "aria-live", "aria-expanded", "roles", "accessible name", "first rule of aria"],
    },
    {
      slug: "keyboard-and-focus",
      title: "Keyboards, Focus & Motion",
      summary:
        "Tab order, focus indicators, skip links, and honoring reduced-motion — the disciplines that make pages operable for everyone.",
      duration: 14,
      level: "intermediate",
      objectives: [
        "Predict and test tab order",
        "Never remove focus outlines without replacement",
        "Implement a skip link",
        "Respect prefers-reduced-motion",
      ],
      blocks: [
        {
          type: "text",
          html: `<p>Many users — motor-impaired users, blind users, power users — drive the web entirely by keyboard. The contract is simple: every interactive element must be <strong>reachable by Tab</strong>, <strong>operable by Enter/Space (and arrows where idiomatic)</strong>, and <strong>visibly focused</strong>. Native elements honor this out of the box; custom widgets must rebuild it deliberately. DOM order is tab order — structure your source in the order it should be used.</p>`,
        },
        {
          type: "code",
          language: "html",
          title: "The skip link — first focusable thing on the page",
          code: `<body>
  <a href="#main" class="skip-link">Skip to main content</a>
  <header>… long navigation …</header>
  <main id="main" tabindex="-1">
    <h1>Lesson</h1>
  </main>
</body>`,
        },
        {
          type: "code",
          language: "css",
          title: "Visible focus, honoring motion preferences",
          code: `.skip-link {
  position: absolute;
  transform: translateY(-200%);
}
.skip-link:focus { transform: none; }      /* reveal on Tab */

:focus-visible {                          /* keyboard focus only */
  outline: 3px solid #e14e0f;
  outline-offset: 2px;
}
/* NEVER: outline: none — without a visible replacement */

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    scroll-behavior: auto;
  }
}`,
        },
        {
          type: "note",
          tone: "info",
          title: "tabindex rules of thumb",
          html: `<p><code>tabindex="0"</code> adds an element to natural tab order; <code>tabindex="-1"</code> makes it focusable only programmatically (like the skip-link target). Positive values (1, 2, 3…) hijack the order and are considered an anti-pattern — fix the DOM order instead.</p>`,
        },
      ],
      exercise: {
        title: "Keyboard-safe card actions",
        instructions:
          "This card has a div \"button\". Make it keyboard-operable the correct way, and add a :focus-visible style.",
        starterCode: `<div class="action" onclick="enroll()">Enroll now</div>`,
        solution: `<button type="button" class="action" onclick="enroll()">
  Enroll now
</button>

<style>
.action:focus-visible {
  outline: 3px solid #e14e0f;
  outline-offset: 2px;
}
</style>`,
        hints: [
          "The honest fix is the native element, not role + tabindex + keydown handlers.",
          "focus-visible shows the ring for keyboard users, not mouse clicks.",
        ],
      },
      keyTakeaways: [
        "Everything interactive: reachable, operable, visibly focused.",
        "DOM order is tab order; avoid positive tabindex.",
        "Skip links save keyboard users dozens of Tabs per page.",
        "prefers-reduced-motion is a user need, not a preference.",
      ],
      keywords: ["keyboard navigation", "focus visible", "tabindex", "skip link", "reduced motion", "focus management"],
    },
  ],
};
