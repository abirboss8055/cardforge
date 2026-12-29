# CardForge

A zero-backend, browser-based animated greeting card and promotional offer studio. Build cards for upcoming holidays, personal milestones, and flash sales with live Canvas animations, countdown timers, English and Bengali typography, magic share links, and PNG/WebP/video exports.

![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas-E34F26?style=flat-square&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-UI-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Architecture](https://img.shields.io/badge/Backend-Zero_Server-10B981?style=flat-square)

**Live Application:** [https://heyabir.bro.bd/cardforge/](https://heyabir.bro.bd/cardforge/)

---

## Overview

Instead of building a single-use holiday page, **CardForge** pairs a theme-driven HTML5 Canvas engine with an auto-sorting event calendar so it stays useful throughout the year. All rendering, share-link encoding, and file exports happen directly inside the browser with no database or sign-up required.

## Key Features

* **Auto-Updating Event Calendar:** Automatically highlights and sorts upcoming occasions, including New Year 2027, Shab-e-Barat *(tentative)*, Valentine's Day, Shaheed Day, Eid-ul-Fitr *(tentative)*, Independence Day, Pohela Boishakh, Eid-ul-Adha *(tentative)*, Durga Puja, Victory Day, and Christmas. Fixed annual events roll over to the following year after they pass.
* **Anytime / Evergreen Modes:** Includes **Birthday**, **Wedding / Anniversary**, **Flash Sale / Promo**, and **Custom Event** presets with editable dates and colors.
* **Greeting & Store Promo Modes:** Switch between personal greeting cards and promotional offer cards featuring a local brand logo uploader, dashed coupon code box, live countdown pill, and CTA button.
* **English & Bengali Typography:** Styled with `Inter`, `Playfair Display`, and `Noto Sans Bengali` across headlines, messages, and signatures.
* **8 Canvas Particle Animations & Motifs:** Fireworks & Bokeh, Glowing Lanterns, Floating Hearts, Drifting Petals, Celebration Confetti, Light Rays & Sparks, Warm Embers & Orbs, and Falling Snow—paired with starfield, crescent moon, and rotating alpona background motifs.
* **Magic Share Links & Reveal Screen:** Encodes text, theme colors, countdown settings, and animation choices into a Unicode-safe Base64URL hash (`#c=...`). Opening the link shows a tap-to-open reveal curtain with an optional Web Audio chime.
* **Multi-Format Exports:** Supports **1:1** (`1080x1080`), **9:16** (`1080x1920`), and **16:9** (`1280x720`) static **PNG** and **WebP** downloads, plus a 6-second animated video loop recorded via `MediaRecorder` (`canvas.captureStream(30)`).

## Limitations & Browser Notes

* **Share Link Previews:** Static hosting serves one generic Open Graph preview thumbnail in messaging apps before a recipient opens the link.
* **Local Logos:** Uploaded brand logos are rendered in PNG, WebP, and video exports, and are kept out of share link URLs to stay compact.
* **Video Export Formats:** Native `MediaRecorder` output varies by browser—CardForge automatically selects `.mp4` where supported and falls back to `.webm` (typically on Chromium and Firefox). Keep the browser tab visible while recording.

## Repository Structure

```text
cardforge/
├── index.html          # Studio UI and tap-to-open receiver view
├── css/
│   └── theme.css       # Theme palette, form styling, and reveal transitions
├── js/
│   ├── events.js       # 2027+ calendar, evergreen themes, ratios, and effects
│   ├── renderer.js     # HTML5 Canvas animation loop, motifs, and countdowns
│   ├── share.js        # Base64URL hash links, Web Audio chime, and exports
│   └── app.js          # Studio state, event sorting, logo upload, and UI wiring
└── README.md           # Project documentation
