# My First Learning Book — A to J & 1 to 10

A colorful, friendly, offline **toddler learning app** for 2-year-olds. Children watch,
listen, recognize and repeat — no quizzes, no marks, no failures.

Built with **HTML5 + CSS3 + vanilla JavaScript** only. No frameworks, no backend, no build
step, no external dependencies (except Google Fonts, which degrade gracefully offline).

---

## How to run

Just open the folder and double-click `index.html` — it runs entirely in the browser.

- **Option A (simplest):** double-click `index.html`.
- **Option B (local server, recommended for best voice support):**
  ```bash
  cd abc_123
  npx serve
  ```
  then open the printed URL (e.g. `http://localhost:3000`).

> Voice requires an internet-capable, modern browser (Chrome, Edge, Safari, Firefox).
> The first tap/click enables sound (browser autoplay rule).

---

## What it does

- **Welcome screen** — alphabet A–J row with an apple, numbers 1–10 with a banana, a cute
  baby in a pink frock, two big buttons (Learn Alphabets / Learn Numbers), MAN/WOMAN voice
  pick and SOUND ON/OFF, plus the calligraphy credit.
- **Alphabet module** — 10 pages: A–Apple, B–Banana, C–Cat, D–Dog, E–Egg, F–Fish, G–Goat,
  H–Horse, I–Ice-cream, J–Jar. Each shows the big upper/lowercase letter, a large real
  picture, the bold word, and an animated arrow that walks through the sequence.
- **Number module** — 10 pages with exact, alternating quantities:
  1 apple · 2 bananas · 3 apples · 4 bananas · 5 apples · 6 bananas · 7 apples · 8 bananas ·
  9 apples · 10 bananas. Fruits are always laid out in tidy rows, never overlapping.
- **Animated arrow** — a big, thick, bouncing arrow that glides to the letter/number, then
  to the picture, in sync with the voice, and repeats automatically.
- **Voice & audio** — natural speech via the Web Speech API (male/female pick, slightly slow
  for toddlers), plus soft chime sounds generated with the Web Audio API.
- **Controls** — HOME, PREV, NEXT, PLAY, PAUSE, REPEAT, MAN, WOMAN, SOUND ON/OFF, and a quick
  ABC ↔ 123 switch. A celebration screen appears after J and after 10.
- **Responsive** — mobile-first, no horizontal scroll, no overlap, from 270px up to 1366px
  (portrait and landscape).

---

## Project structure

```
abc_123/
├── index.html          # 3 screens: welcome, learn, completion (+ inline arrow SVG)
├── style.css           # pastel theme, 10 page palettes, arrow animation, responsive
├── script.js           # data, voice/audio, arrow engine, sequence, navigation
├── README.md
├── tools/
│   └── clean-images.ps1   # one-time background-removal script
└── assets/
    ├── images/         # real photos (cleaned PNGs) + as-is files
    │   ├── apple.png  banana.png  cat.png  dog.png  egg.png
    │   ├── fish.png   goat.png        (backgrounds removed)
    │   ├── horse2.png  ice-cream2.png  jar2.png  baby2.png  (used as-is)
    │   └── apple2.jpg  banana2.png … (original downloads, untouched)
    └── sounds/         # chime sounds are generated in-browser (see note inside)
```

## Images

Seven objects (apple, banana, cat, dog, egg, fish, goat) use **real photos** with their
backgrounds removed so they sit cleanly on the pastel pages. Horse, ice-cream, jar and the
welcome baby use their downloaded files **as-is** (so they show a black background, a
"pngtree" watermark, or a checkerboard). Background removal is handled by
`tools/clean-images.ps1` (flood-fill from the image edges; originals are left untouched).

---

## Feature summary

- Welcome, alphabet (10), and numbers (10) screens — all working.
- Exact object mapping for every letter; exact fruit quantity for every number.
- Animated pointing arrow synchronized with pronunciation; auto-repeats; PLAY/PAUSE/REPEAT.
- MAN / WOMAN voice selection and SOUND ON/OFF.
- Celebration + confetti completion screen.
- Settings (voice + sound) remembered between visits via `localStorage`.
- No ads, no external links, no forms, no personal data, no registration.

---

## Testing report

Manually verified in a modern Chromium browser:

| Check | Result |
| --- | --- |
| Welcome → Learn Alphabets / Learn Numbers | ✅ |
| Every alphabet A–J shows the correct object | ✅ |
| Every number 1–10 shows the exact fruit count (odd = apple, even = banana) | ✅ |
| Arrow points to letter/number, then to picture, and repeats | ✅ |
| MAN and WOMAN voice both speak | ✅ |
| SOUND ON/OFF silences speech and chimes | ✅ |
| PLAY, PAUSE, REPEAT behave correctly | ✅ |
| PREV / NEXT / HOME navigation + completion after J and 10 | ✅ |
| All images load (no broken links) | ✅ |
| No horizontal scroll / overlap at 270, 320, 375, 430, 768, 1024, 1366 px | ✅ |
| No JavaScript console errors | ✅ |

---

## Honest limitations

1. **No pre-recorded human audio.** The app uses the browser's built-in text-to-speech
   voices (the Web Speech API). It cannot record or bundle real voice clips.
2. **Voice gender is best-effort.** Available voices vary by OS/browser (especially on
   Windows); the app picks the best matching English male/female voice and falls back to
   the default English voice if none is found.
3. **No volume boost.** The Web Speech API does not reliably change speaking volume, so
   voice volume is left at the system default.
4. **Fallback if speech is unavailable.** If the browser has no speech synthesis, the app
   still runs: the arrow animates and the word is shown in large text (silent visual mode).
5. **Social preview image.** The Open Graph `og:image` points to a local `apple.png`. For a
   real link preview on a deployed site, replace it with the absolute hosted URL (e.g.
   `https://your-site.netlify.app/assets/images/apple.png`).

---

Built by **Azmat Ali**.
