---
title: "HTML Forms: Inputs, Labels & Validation"
description: "Build accessible forms with every major input type, proper label associations, and built-in browser validation."
xpReward: 120
order: 4
prerequisites: ["html-basics/03-links-and-media"]
expectedOutput: "A registration form with text, email, password, number, select, textarea, checkbox, and radio inputs — all with labels, a submit button, and browser validation blocking empty required fields."
quiz:
  - question: "Why must every <input> have an associated <label>?"
    options:
      - "Labels are required for the form to submit successfully"
      - "Labels enlarge the clickable area and tell screen readers what the input is for"
      - "Browsers will not render inputs without labels"
      - "Labels are only needed for password inputs"
    answer: 1
  - question: "What does the 'name' attribute on an input do?"
    options:
      - "Sets the visible placeholder text inside the input"
      - "Controls which input is focused on page load"
      - "Becomes the key in the form data sent to the server"
      - "Sets the label text shown next to the input"
    answer: 2
  - question: "Which input type causes the browser to check that the entered value is a valid email format before submitting?"
    options:
      - "<input type='text' pattern='email'>"
      - "<input type='email'>"
      - "<input type='text' validate='email'>"
      - "<input type='string' format='email'>"
    answer: 1
---

## The Problem This Solves

Web pages were read-only until forms were introduced. Forms are how users send data *to* a server — login credentials, search queries, checkout information, messages. Without forms, the web would be a one-way broadcast medium, not an interactive platform.

Understanding forms is also essential for understanding HTTP: forms are the most visible demonstration of how HTTP methods carry different intents (fetch vs. create vs. update vs. delete).

## Core Concept: The Form Element

```html
<form action="/submit" method="post">
  <!-- inputs go here -->
  <button type="submit">Send</button>
</form>
```

| Attribute | What it does |
|---|---|
| `action` | URL that receives the form data |
| `method` | HTTP method used to send the data (`get` or `post`) |
| `enctype` | How data is encoded — important for file uploads |
| `novalidate` | Disables built-in browser validation (useful for custom JS validation) |

## Labels and Inputs: Association

Every input must have a label. Two ways to associate them:

```html
<!-- Method 1: for + id (most common) -->
<label for="username">Username</label>
<input type="text" id="username" name="username">

<!-- Method 2: wrapping (label wraps the input) -->
<label>
  Username
  <input type="text" name="username">
</label>
```

The `for` attribute matches the `id` of the input. Clicking the label focuses the input — larger click target, required for accessibility.

The `name` attribute becomes the key in the submitted data:
```
username=johndoe&email=john@example.com
```

## Input Types

```html
<!-- text -->
<input type="text" name="username" placeholder="Enter username">

<!-- email — validates format on submit -->
<input type="email" name="email" placeholder="you@example.com">

<!-- password — hides characters -->
<input type="password" name="password">

<!-- number — numeric keyboard on mobile, min/max validation -->
<input type="number" name="age" min="1" max="120">

<!-- range — slider -->
<input type="range" name="volume" min="0" max="100" value="50">

<!-- date — native date picker -->
<input type="date" name="birthday">

<!-- checkbox — true/false toggle -->
<input type="checkbox" id="agree" name="agree" value="yes">
<label for="agree">I agree to the terms</label>

<!-- radio — pick one from a group (same name = same group) -->
<input type="radio" id="small" name="size" value="S">
<label for="small">Small</label>
<input type="radio" id="large" name="size" value="L">
<label for="large">Large</label>

<!-- file upload -->
<input type="file" name="avatar" accept="image/*">

<!-- hidden — not shown to user, sent with form data -->
<input type="hidden" name="csrf_token" value="abc123">

<!-- submit button -->
<input type="submit" value="Send">
<!-- or -->
<button type="submit">Send</button>
```

## Select Dropdowns and Textarea

```html
<!-- dropdown -->
<label for="country">Country</label>
<select id="country" name="country">
  <option value="">-- Select a country --</option>
  <option value="us">United States</option>
  <option value="gb">United Kingdom</option>
  <option value="in" selected>India</option>
</select>

<!-- grouped options -->
<select name="course">
  <optgroup label="Frontend">
    <option value="html">HTML</option>
    <option value="css">CSS</option>
  </optgroup>
  <optgroup label="Backend">
    <option value="node">Node.js</option>
  </optgroup>
</select>

<!-- multi-line text -->
<label for="bio">Bio</label>
<textarea id="bio" name="bio" rows="4" cols="50">Default text here</textarea>
```

## Built-In Validation Attributes

```html
<input
  type="email"
  name="email"
  required              <!-- must not be empty -->
  minlength="5"         <!-- minimum character count -->
  maxlength="100"       <!-- maximum character count -->
  pattern="[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$"  <!-- regex -->
>

<input type="number" name="age" required min="18" max="99">
```

When `required` is set and the field is empty, the browser blocks submission and shows a native error tooltip — no JavaScript needed.

## Fieldset and Legend: Grouping

```html
<fieldset>
  <legend>Delivery Address</legend>

  <label for="street">Street</label>
  <input type="text" id="street" name="street" required>

  <label for="city">City</label>
  <input type="text" id="city" name="city" required>
</fieldset>
```

`<fieldset>` draws a visual group box. `<legend>` is the group's title — critical for screen readers to understand grouped radio buttons and checkboxes.

## Hands-On Exercise

Create `registration.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Registration Form</title>
  </head>
  <body>
    <h1>Create an Account</h1>

    <form action="/register" method="post">
      <label for="fullname">Full Name</label><br>
      <input type="text" id="fullname" name="fullname" required minlength="2"><br><br>

      <label for="email">Email</label><br>
      <input type="email" id="email" name="email" required><br><br>

      <label for="password">Password</label><br>
      <input type="password" id="password" name="password" required minlength="8"><br><br>

      <label for="age">Age</label><br>
      <input type="number" id="age" name="age" min="13" max="120" required><br><br>

      <label for="country">Country</label><br>
      <select id="country" name="country" required>
        <option value="">-- Select --</option>
        <option value="us">United States</option>
        <option value="in">India</option>
        <option value="gb">United Kingdom</option>
      </select><br><br>

      <fieldset>
        <legend>Preferred Contact</legend>
        <input type="radio" id="contact-email" name="contact" value="email">
        <label for="contact-email">Email</label>
        <input type="radio" id="contact-phone" name="contact" value="phone">
        <label for="contact-phone">Phone</label>
      </fieldset><br>

      <label for="bio">Short Bio</label><br>
      <textarea id="bio" name="bio" rows="3" maxlength="200"></textarea><br><br>

      <input type="checkbox" id="terms" name="terms" value="accepted" required>
      <label for="terms">I accept the terms and conditions</label><br><br>

      <button type="submit">Register</button>
    </form>
  </body>
</html>
```

Open in browser. Click Register without filling anything. 

**Expected output**: Browser shows a native validation tooltip on the first empty required field, blocks submission. Fill all fields and submit — browser attempts to POST to `/register` (will 404 since there's no server, but the network request proves the form worked).

---

## References

- [Web forms — Working with user data, MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms) — Complete forms module including accessibility and validation
- [The Form element — MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form) — All form attributes documented
- [HTML form method attribute — W3Schools](https://www.w3schools.com/tags/att_form_method.asp) — Quick reference for form method and action
