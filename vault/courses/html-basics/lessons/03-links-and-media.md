---
title: "Links, Images & Media Embedding"
description: "Master anchor tags, URL types, image accessibility, and embedding audio and video natively in HTML."
xpReward: 100
order: 3
prerequisites: ["html-basics/02-semantic-structure"]
expectedOutput: "A page with absolute and relative links, a responsive image with alt text, and an embedded HTML5 video — all working correctly in a browser."
quiz:
  - question: "What is the purpose of the alt attribute on an <img> element?"
    options:
      - "It sets a tooltip shown on hover"
      - "It provides a text alternative for screen readers and when the image fails to load"
      - "It is used by the browser to decide the image dimensions"
      - "It tells search engines to ignore the image"
    answer: 1
  - question: "Which anchor tag correctly opens a link in a new browser tab?"
    options:
      - "<a href='url' target='new'>Link</a>"
      - "<a href='url' open='tab'>Link</a>"
      - "<a href='url' target='_blank' rel='noopener noreferrer'>Link</a>"
      - "<a href='url' window='_blank'>Link</a>"
    answer: 2
  - question: "What is the difference between an absolute URL and a relative URL?"
    options:
      - "Absolute URLs only work on HTTPS, relative URLs work on HTTP"
      - "Absolute URLs include the full protocol and domain; relative URLs are resolved from the current page's location"
      - "Relative URLs are faster because they are shorter"
      - "There is no practical difference — browsers treat them the same"
    answer: 1
---

## The Problem This Solves

Static text on a page is limited. Readers need to navigate between pages, see images, watch explanatory videos, and listen to audio — all from within the browser, without plugins, without downloads. HTML provides native elements for all of this.

The anchor tag is specifically what makes the web a *web*: a network of connected documents. Without it, every page would be an island.

## Anchor Tags: How Links Work

```html
<a href="https://developer.mozilla.org">Visit MDN</a>
```

The `href` attribute (Hypertext REFerence) holds the destination URL. The content between the tags is what the user clicks.

### Absolute vs Relative URLs

```html
<!-- Absolute — full URL, works from anywhere -->
<a href="https://example.com/about">About Us</a>

<!-- Relative to current file — same directory -->
<a href="contact.html">Contact</a>

<!-- Relative — go up one directory -->
<a href="../index.html">Home</a>

<!-- Relative — path from site root -->
<a href="/courses/html">HTML Course</a>

<!-- Fragment — jumps to an element with id="section2" on the same page -->
<a href="#section2">Jump to Section 2</a>
```

```
Your file:  /blog/posts/article.html
Relative:   ../index.html
Resolves:   /blog/index.html
```

### Link Targets and Security

```html
<!-- opens in new tab — MUST include rel="noopener noreferrer" -->
<!-- noopener: prevents new tab from accessing window.opener (XSS risk) -->
<!-- noreferrer: doesn't send the Referer header -->
<a href="https://example.com" target="_blank" rel="noopener noreferrer">
  External Site
</a>

<!-- opens in the same tab (default) -->
<a href="/about">About</a>

<!-- mailto — opens email client -->
<a href="mailto:hello@example.com">Email us</a>

<!-- tel — opens phone dialer on mobile -->
<a href="tel:+15551234567">Call us</a>
```

### Download Links

```html
<a href="/files/report.pdf" download>Download Report</a>

<!-- suggest a filename -->
<a href="/files/data.csv" download="sales-q1-2026.csv">Download Sales Data</a>
```

## Images

```html
<img
  src="photo.jpg"
  alt="A sunset over the Pacific Ocean"
  width="800"
  height="600"
>
```

| Attribute | Required | Purpose |
|---|---|---|
| `src` | Yes | Path to the image file |
| `alt` | Yes | Text alternative — describes image for screen readers; shown if image fails |
| `width` / `height` | Recommended | Reserves layout space before image loads, prevents layout shift |

### When to leave alt empty

```html
<!-- decorative image — screen readers skip it -->
<img src="decorative-divider.svg" alt="">

<!-- never omit alt entirely — that forces screen readers to read the filename -->
```

### Responsive Images

```html
<!-- srcset: different resolutions for different screens -->
<img
  src="photo-800.jpg"
  srcset="photo-400.jpg 400w, photo-800.jpg 800w, photo-1600.jpg 1600w"
  sizes="(max-width: 600px) 400px, 800px"
  alt="Mountain landscape"
>

<!-- art direction: entirely different crops per screen size -->
<picture>
  <source media="(max-width: 600px)" srcset="photo-portrait.jpg">
  <source media="(min-width: 601px)" srcset="photo-landscape.jpg">
  <img src="photo-landscape.jpg" alt="Mountain landscape">
</picture>
```

## HTML5 Video

```html
<video width="720" height="405" controls>
  <source src="demo.mp4" type="video/mp4">
  <source src="demo.webm" type="video/webm">
  <p>Your browser doesn't support HTML5 video.
     <a href="demo.mp4">Download the video</a> instead.
  </p>
</video>
```

Multiple `<source>` elements allow the browser to pick the first format it supports. The `<p>` fallback shows in browsers that don't support `<video>` at all.

### Video attributes

```html
<video
  src="clip.mp4"
  controls       <!-- show play/pause/volume UI -->
  autoplay       <!-- start playing immediately (requires muted on most browsers) -->
  muted          <!-- required for autoplay in Chrome/Firefox -->
  loop           <!-- repeat indefinitely -->
  poster="thumb.jpg"  <!-- image shown before play -->
  preload="metadata"  <!-- load duration/dimensions but not full file -->
>
</video>
```

## HTML5 Audio

```html
<audio controls>
  <source src="podcast.mp3" type="audio/mpeg">
  <source src="podcast.ogg" type="audio/ogg">
  Your browser does not support the audio element.
</audio>
```

## Embedding External Content

```html
<!-- embed another page in a frame (YouTube, Google Maps, etc.) -->
<iframe
  src="https://www.youtube.com/embed/dQw4w9WgXcQ"
  width="560"
  height="315"
  title="Video title — required for accessibility"
  frameborder="0"
  allowfullscreen
>
</iframe>
```

## Comparison: Image Formats

| Format | Best for | Transparency | Animation |
|---|---|---|---|
| JPEG | Photos | No | No |
| PNG | Logos, icons, screenshots | Yes | No |
| GIF | Simple animation | Yes (1-bit) | Yes |
| WebP | Photos + graphics (modern) | Yes | Yes |
| SVG | Icons, logos, diagrams | Yes | Yes (CSS) |

## Hands-On Exercise

Create `media.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Links and Media</title>
  </head>
  <body>
    <h1>Links and Media Demo</h1>

    <h2>Links</h2>
    <ul>
      <li><a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">MDN (opens in new tab)</a></li>
      <li><a href="#video-section">Jump to video below</a></li>
      <li><a href="mailto:test@example.com">Send an email</a></li>
    </ul>

    <h2>Image</h2>
    <img
      src="https://via.placeholder.com/640x360"
      alt="A placeholder image showing dimensions 640 by 360"
      width="640"
      height="360"
    >

    <h2 id="video-section">Video</h2>
    <video width="640" height="360" controls>
      <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4">
      <p>Your browser does not support HTML video.</p>
    </video>
  </body>
</html>
```

Open in browser. Verify: clicking "Jump to video below" scrolls to the video, the image renders, the video has playback controls.

**Expected output**: Page renders all three sections. Clicking the internal anchor link scrolls to the video. The W3Schools sample video plays when you click the play button.

---

## References

- [The anchor element — MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a) — Complete documentation for `<a>` including all attributes and security notes
- [Responsive images — MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Responsive_images) — Deep dive into srcset, sizes, and the picture element
- [HTML5 video and audio — MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_video_and_audio) — Full guide to native media embedding
