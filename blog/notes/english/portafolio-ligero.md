# A portfolio under 10 KB per page

> *Why I swapped a React SPA for static HTML and CSS, and what I gained along the way.*

## Contents

1. [Context](#context)
2. [The decision](#the-decision)
3. [How it works under the hood](#how-it-works-under-the-hood)
4. [The images](#the-images)
5. [The trade-off](#the-trade-off)
6. [Result](#result)
7. [What I take away](#what-i-take-away)

---

## Context

My portfolio was a React SPA with animations, cards and color screenshots. It worked, but telling who I am and what I’ve built didn’t need a framework: it needed clear, fast text.

| Approach | How it loads | Result |
| :--- | :--- | :--- |
| **React SPA** | Downloads React bundle, router and dependencies before painting text; toggles rely on client state | >150 KB of JS/assets for static text |
| **Static HTML + CSS** | Plain HTML + 1 CSS + <1 KB gzipped JS; language and dark mode resolve in CSS before first paint | ~4–7 KB gzipped pages and ~0.1s first paint |

## The decision

I rewrote it as a **static multi-page** site with Vite: plain HTML, a single CSS file with editorial typography (`Lora` with `display=swap`) and under 1 KB gzipped JavaScript. I removed React, TypeScript and runtime dependencies.

## How it works under the hood

Language switches without a framework using two `<input type="radio">` controls and the CSS [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) selector. A one-line inline script in `<head>` reads `localStorage` and applies both language and light/dark theme before first paint so it never flickers:

```css
/* Pure CSS language toggle (no framework, no re-render) */
body:has(#lang-es:checked) [lang='en'],
body:has(#lang-en:checked) [lang='es'] {
  display: none;
}
```

```js
/* Flicker-free light/dark theme (inline in <head>) */
var t = localStorage.getItem('portfolio-theme');
if (t === 'dark' || (!t && matchMedia('(prefers-color-scheme:dark)').matches))
  document.documentElement.dataset.theme = 'dark';
```

## The images

Screenshots are shown in black and white, newspaper style. If the browser was going to paint them grey, there was no point downloading them in color: I converted them to **grayscale WebP** at their real size. They went from 150 KB to **72 KB**. With `width` and `height` on every image, the page doesn’t jump while loading (CLS 0).

## The trade-off

> **What you give up by skipping a framework or template engine:** there are no shared compile-time components, so changing the header means updating each `.html` file. With ~9 pages that cost is tiny compared to maintaining a dependency tree; if the blog ever grows past 50+ posts, moving to a static generator like Astro or Eleventy would make sense.

## Result

Text pages weigh **~4–7 KB gzipped**, total JS is **~1.6 KB (~0.8 KB gzipped)**, and main content renders in ~0.1s locally.

## What I take away

The tool should match the problem. For a backend engineer who sells performance (like in [From 5s to 0.1s](dashboards-5s.md)), a light website is proof too.
