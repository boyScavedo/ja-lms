---
title: "Form Methods & HTTP: GET, POST, PUT, PATCH, DELETE"
description: "Understand how HTML forms send data over HTTP, when to use each method, and how to simulate PUT, PATCH, and DELETE since HTML only natively supports GET and POST."
xpReward: 80
order: 5
prerequisites: ["html-basics/04-html-forms"]
expectedOutput: "Three forms on one page — a GET search form, a POST create form, and a method-override DELETE form — each sending to different endpoints, verified via browser DevTools Network tab showing the correct HTTP method on each request."
quiz:
  - question: "What is the key behavioral difference between GET and POST form submissions?"
    options:
      - "GET is encrypted, POST is plain text"
      - "GET appends data to the URL as a query string; POST sends data in the request body"
      - "GET is for forms, POST is for links"
      - "GET is faster than POST because it skips server processing"
    answer: 1
  - question: "Why do HTML forms natively support only GET and POST, not PUT or DELETE?"
    options:
      - "PUT and DELETE are too new and browsers haven't added support yet"
      - "HTML predates REST conventions; the form element was designed before PUT/DELETE semantics were common"
      - "PUT and DELETE require JavaScript and cannot work without it"
      - "Browsers block PUT and DELETE for security reasons"
    answer: 1
  - question: "What is the method override technique used to send a DELETE request from an HTML form?"
    options:
      - "Set method='DELETE' on the form tag — modern browsers support it"
      - "Send a POST request with a hidden input named _method set to DELETE, handled server-side"
      - "Use an <a> tag with method='DELETE' attribute"
      - "Add a JavaScript event listener that changes the method before submit"
    answer: 1
---

## The Problem This Solves

HTML forms can only send GET or POST requests natively. But REST APIs and web frameworks use the full spectrum of HTTP methods — GET, POST, PUT, PATCH, DELETE — to express *intent*. How do you build a form that deletes a resource, or partially updates one, when the browser won't send those methods?

Understanding this gap — and how developers bridge it — reveals how HTTP, HTML, and server frameworks interact at a fundamental level.

## How Form Submission Works Over HTTP

When you submit a form, the browser constructs an HTTP request:

```
Browser reads form:
  action="/search"
  method="get"
  fields: q="html tutorial"

HTTP request sent:
  GET /search?q=html+tutorial HTTP/1.1
  Host: example.com
```

```
Browser reads form:
  action="/users"
  method="post"
  fields: name="Alice", email="alice@example.com"

HTTP request sent:
  POST /users HTTP/1.1
  Host: example.com
  Content-Type: application/x-www-form-urlencoded

  name=Alice&email=alice%40example.com
```

## GET vs POST: When to Use Which

| Property | GET | POST |
|---|---|---|
| Data location | URL query string (`?key=value`) | Request body |
| Visibility | Visible in browser URL bar, logs, history | Not in URL |
| Bookmarkable | Yes | No |
| Idempotent | Yes — repeat safely | No — repeat may create duplicates |
| Max data | ~2000 chars (URL limit) | Unlimited |
| Use for | Search, filtering, read operations | Create, login, anything that changes state |

```html
<!-- GET — search query visible in URL: /search?q=html -->
<form action="/search" method="get">
  <label for="q">Search</label>
  <input type="text" id="q" name="q" placeholder="Search courses...">
  <button type="submit">Search</button>
</form>

<!-- POST — credentials NOT in URL -->
<form action="/login" method="post">
  <label for="email">Email</label>
  <input type="email" id="email" name="email" required>
  <label for="password">Password</label>
  <input type="password" id="password" name="password" required>
  <button type="submit">Log In</button>
</form>
```

## The PUT / PATCH / DELETE Problem

HTML only gives `<form method="get">` and `<form method="post">`. Setting `method="delete"` causes the browser to silently fall back to GET.

This is not a browser bug. The HTML form element predates REST architecture. When HTML 4 was written (1997), PUT and DELETE were rarely used from web pages.

```
HTML form method="DELETE"
        ↓
Browser ignores it
        ↓
Sends GET instead  ← ❌ wrong behavior
```

The WHATWG has a proposal (PR #11347) to add PUT, PATCH, DELETE natively — but as of 2026, browser support is not universal. The community workaround is **method override**.

## Method Override: The Workaround

Method override sends a **POST** request but includes a hidden field (`_method`) that tells the server the *intended* HTTP method. The server reads this field and routes accordingly.

```html
<!-- DELETE via method override -->
<form action="/posts/42" method="post">
  <input type="hidden" name="_method" value="DELETE">
  <button type="submit">Delete Post</button>
</form>

<!-- PUT via method override -->
<form action="/posts/42" method="post">
  <input type="hidden" name="_method" value="PUT">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="Updated Title">
  <button type="submit">Replace Post</button>
</form>

<!-- PATCH via method override -->
<form action="/posts/42" method="post">
  <input type="hidden" name="_method" value="PATCH">
  <label for="status">Status</label>
  <select id="status" name="status">
    <option value="draft">Draft</option>
    <option value="published">Published</option>
  </select>
  <button type="submit">Update Status</button>
</form>
```

Server-side, frameworks provide middleware to handle this:

```
Express (Node.js):   method-override npm package
Ruby on Rails:       built-in via rack
Django:              django-method-override or custom middleware
Laravel:             @method('DELETE') Blade directive
```

## HTTP Methods: Semantics Reference

| Method | Meaning | Safe? | Idempotent? | Has body? |
|---|---|---|---|---|
| GET | Retrieve a resource | Yes | Yes | No |
| POST | Create a new resource | No | No | Yes |
| PUT | Replace a resource entirely | No | Yes | Yes |
| PATCH | Partially update a resource | No | No | Yes |
| DELETE | Remove a resource | No | Yes | No |

**Safe** = no side effects on the server (read-only)  
**Idempotent** = calling it N times has same result as calling it once

```
PUT  /posts/42   body: {title: "X", body: "Y"}  → replace entire post
PATCH /posts/42  body: {title: "X"}             → only change the title
```

## enctype: How POST Data is Encoded

```html
<!-- Default: key=value pairs in body -->
<form method="post" enctype="application/x-www-form-urlencoded">

<!-- Required for file uploads -->
<form method="post" enctype="multipart/form-data">
  <input type="file" name="photo">
</form>

<!-- Sends raw body as plain text (rarely used) -->
<form method="post" enctype="text/plain">
```

Always use `multipart/form-data` when your form includes `<input type="file">`.

## Hands-On Exercise

Create `methods-demo.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HTTP Methods Demo</title>
  </head>
  <body>
    <h1>HTTP Methods via HTML Forms</h1>

    <!-- 1. GET — search -->
    <section>
      <h2>GET — Search</h2>
      <form action="/search" method="get">
        <label for="q">Query</label>
        <input type="text" id="q" name="q" value="html basics">
        <button type="submit">Search</button>
      </form>
      <p><em>After submit: check the URL bar — it will show <code>?q=html+basics</code></em></p>
    </section>

    <!-- 2. POST — create -->
    <section>
      <h2>POST — Create</h2>
      <form action="/posts" method="post">
        <label for="title">Title</label><br>
        <input type="text" id="title" name="title" value="My first post" required><br><br>
        <button type="submit">Create Post</button>
      </form>
    </section>

    <!-- 3. DELETE via method override -->
    <section>
      <h2>DELETE (method override)</h2>
      <form action="/posts/42" method="post">
        <input type="hidden" name="_method" value="DELETE">
        <p>Delete post #42?</p>
        <button type="submit">Delete</button>
      </form>
    </section>
  </body>
</html>
```

Open DevTools → Network tab → check "Preserve log". Submit each form.

**Expected output**: 
1. GET form: URL changes to `/search?q=html+basics`, Network shows `GET /search?q=html+basics`
2. POST form: Network shows `POST /posts` with request body `title=My+first+post`
3. DELETE form: Network shows `POST /posts/42` with request body `_method=DELETE&` (the browser sends POST; the `_method` field carries the intent to the server)

---

## References

- [Sending form data — MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Sending_and_retrieving_form_data) — How GET and POST submit data, server-side handling
- [HTTP Methods GET, POST, PUT, PATCH, DELETE — DEV Community](https://dev.to/qbentil/http-methods-get-post-put-patch-delete-1fhi) — Plain-language explanation of each HTTP method's semantics
- [Support PUT, PATCH, and DELETE in HTML Forms — Alexander Petros](https://alexanderpetros.com/triptych/form-http-methods) — Deep dive into the history and future of form methods, including the WHATWG proposal
