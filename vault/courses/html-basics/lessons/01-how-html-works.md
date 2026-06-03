---
title: "How HTML Works: Documents, Elements & Attributes"
description: "Understand what HyperText Markup Language actually is, how browsers parse it, and how elements and attributes compose a document."
xpReward: 100
order: 1
prerequisites: []
expectedOutput: "A valid HTML5 file that opens in a browser and displays a heading, paragraph, and a styled attribute — confirmed by viewing it in a browser tab."
quiz:
  - question: "What does the 'HyperText' part of HTML refer to?"
    options:
      - "Text that is displayed in a large font"
      - "Links that connect documents to one another"
      - "Text that is processed faster than normal text"
      - "A special encoding format for web servers"
    answer: 1
  - question: "Which part of an HTML element contains extra metadata not shown as visible content?"
    options:
      - "The tag name"
      - "The inner text"
      - "An attribute"
      - "A comment node"
    answer: 2
  - question: "A browser encounters an unknown HTML tag it has never seen. What does it do?"
    options:
      - "Throws a parse error and stops rendering"
      - "Skips the tag and renders nothing inside it"
      - "Treats it as an inline element and renders its content"
      - "Redirects to an error page"
    answer: 2
---

## The Problem This Solves

Before HTML, sharing documents over a network meant sending raw files — PDFs, Word docs, plain text. Each format required its own reader, and linking between documents was impossible at the file level. You could not click a word in one document and jump to another.

HTML was invented to solve exactly this: a universal format that any browser on any machine could render, and where documents could *link to each other*. That linking — HyperText — is the core idea the entire web is built on.

## Core Concept: What HTML Actually Is

HTML is not a programming language. It has no loops, no conditions, no functions. It is a **markup language**: a set of annotations you add to text to tell a browser what role each piece of content plays.

```
Plain text:           Hello, world.
HTML markup:          <p>Hello, world.</p>
```

The browser reads those annotations and builds a tree of objects in memory called the **DOM** (Document Object Model). That tree is what gets rendered on screen.

```
HTML source                     DOM tree
─────────────────────           ──────────────────
<html>                          html
  <head>                        ├── head
    <title>Page</title>         │   └── title "Page"
  </head>                       └── body
  <body>                            ├── h1 "Hello"
    <h1>Hello</h1>                  └── p "World"
    <p>World</p>
  </body>
</html>
```

The browser parses top-to-bottom. Tags are case-insensitive (`<P>` = `<p>`), but lowercase is the universal convention.

## Anatomy of an Element

```
 opening tag     content     closing tag
     │               │            │
     ▼               ▼            ▼
  <p class="intro">Hello</p>
       ─────────
           │
       attribute
       name="value"
```

- **Opening tag** — `<tagname>` signals the start
- **Closing tag** — `</tagname>` signals the end
- **Attribute** — lives inside the opening tag, adds metadata
- **Void elements** — some elements have no content and no closing tag: `<img>`, `<input>`, `<br>`, `<hr>`

```html
<!-- void element — self-closing, no </img> needed -->
<img src="photo.jpg" alt="A mountain landscape">
```

## The HTML5 Document Skeleton

Every valid HTML5 page has this structure:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Page</title>
  </head>
  <body>
    <!-- visible content goes here -->
  </body>
</html>
```

| Part | Purpose |
|---|---|
| `<!DOCTYPE html>` | Tells browser: "parse this as HTML5, not old quirks mode" |
| `<html lang="en">` | Root element; `lang` helps screen readers and search engines |
| `<head>` | Metadata — not visible on screen |
| `<meta charset="UTF-8">` | Character encoding; prevents garbled text |
| `<meta name="viewport">` | Makes layout work on mobile screens |
| `<title>` | Tab title + SEO title |
| `<body>` | Everything the user sees |

## How the Browser Parses HTML

```
1. Receive bytes from server
        ↓
2. Decode bytes → characters (UTF-8)
        ↓
3. Tokenize characters → tokens (<p>, "Hello", </p>)
        ↓
4. Build DOM tree from tokens
        ↓
5. Fetch linked resources (CSS, JS, images)
        ↓
6. Calculate layout (box positions, sizes)
        ↓
7. Paint pixels to screen
```

HTML is **fault-tolerant by design**. Browsers do not crash on bad HTML — they guess what you meant. This is why invalid HTML often still "works", but produces unpredictable results across different browsers.

## Comparison: Block vs Inline Elements

| Type | Behaviour | Common examples |
|---|---|---|
| Block | Starts on a new line, takes full width | `<div>`, `<p>`, `<h1>`–`<h6>`, `<ul>`, `<section>` |
| Inline | Flows inside text, only as wide as content | `<span>`, `<a>`, `<strong>`, `<em>`, `<img>` |

```html
<p>This is a <strong>block</strong> element containing <em>inline</em> elements.</p>
```

## Hands-On Exercise

Create a file called `index.html` and paste this content:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My First HTML Page</title>
  </head>
  <body>
    <h1>Hello, HTML</h1>
    <p>This document was built with <strong>markup</strong>, not code.</p>
    <p>Here is a link: <a href="https://developer.mozilla.org">MDN Web Docs</a></p>
    <img src="https://via.placeholder.com/200x100" alt="Placeholder image">
  </body>
</html>
```

Open it in a browser (double-click or drag into a browser tab).

**Expected output**: A page with a bold heading "Hello, HTML", a paragraph with the word "markup" in bold, a clickable link to MDN, and a placeholder image — all rendered without any CSS.

**Verify**: Open browser DevTools (F12), go to the Elements tab. Confirm the DOM tree matches the structure you wrote.

---

## References

- [HTML: HyperText Markup Language — MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML) — Complete reference for every HTML element and attribute
- [Basic HTML syntax — MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax) — Step-by-step breakdown of elements, attributes, and document structure
- [Introduction to HTML — W3Schools](https://www.w3schools.com/html/html_intro.asp) — Quick visual overview with live try-it examples
