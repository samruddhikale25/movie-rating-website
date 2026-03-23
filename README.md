# 🎬 CineVault

A portfolio-grade movie listing and rating website built with React, no build step required.

---

## 🚀 Quick Start

```bash
# Option A — instant (no install)
npx serve .

# Option B — Python
python3 -m http.server 8080

# Option C — VS Code Live Server
# Right-click index.html → Open with Live Server
```

Then open **http://localhost:3000** (or 8080).

> ⚠️ Must be served over HTTP — `file://` won't work because Babel fetches `script.js` via XHR.

---

## 📁 File Structure

```
CineVault/
├── index.html      ← App shell (41 lines — links CSS + JS)
├── style.css       ← All styles (22 sections, fully responsive)
├── script.js       ← All React components + data
├── README.md       ← This file
└── images/         ← (optional) local poster images — see below
```

---

## 🖼️ Poster Image Strategy

Images use a **three-tier fallback** — the card layout never breaks:

| Tier | Source | When used |
|------|--------|-----------|
| 1 | `movie.poster` — TMDB `/t/p/w500/` URL | Always tried first |
| 2 | `movie.posterFallback` — picsum.photos | If Tier 1 fails |
| 3 | `<div class="poster-placeholder">` | If both URLs fail |

### Using local images instead

1. Create an `images/` folder next to `index.html`
2. Drop your poster JPGs in: `images/oppenheimer.jpg`, etc.
3. In `script.js`, change each movie's `posterFallback`:

```js
// Before (picsum CDN)
posterFallback: "https://picsum.photos/seed/oppenheimer/500/750",

// After (local file)
posterFallback: "images/oppenheimer.jpg",
```

You can also set `poster` to a local path to skip TMDB entirely:

```js
poster: "images/oppenheimer.jpg",
posterFallback: null,   // nothing to fall back to
```

### Image sizing rules (enforced by CSS)

```css
.card-poster {
  aspect-ratio: 2 / 3;   /* 500×750 px — standard movie poster ratio */
  overflow: hidden;
}

.card-poster img {
  position: absolute; inset: 0;   /* zero layout shift */
  width: 100%; height: 100%;
  object-fit: cover;               /* fills without distortion */
  object-position: center top;     /* keeps faces at top of frame */
}
```

Any image format (JPG, PNG, WebP) and any resolution works — CSS handles the rest.
Recommended local size: **500×750 px** at 72–96 dpi (≈ 60-120 KB).

---

## ✨ Features

- 12 movies with real TMDB posters + backdrops
- 1–5 star rating system (hover preview, click to set, green dot indicator)
- Blended community average (your vote + critic baseline)
- Movie detail modal (backdrop hero, stats, synopsis, cast, rating widget)
- Trailer modal → opens YouTube
- Watchlist toggle + Web Share API
- Search by title
- Filter by genre (9 chips) + year dropdown
- Sort: Top Rated / Newest / A–Z
- Shimmer skeleton loaders
- Slide-in toast notifications
- Fully responsive: 2 → 3 → 4 → 5 → 6 column grid
- Keyboard accessible (Tab, Enter, Space, Escape)
- No build step, no dependencies to install

---

## 🌐 Deployment

### Netlify (30 seconds)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag the `CineVault/` folder onto the page
3. Done — live URL instantly

### GitHub Pages
```bash
git init && git add . && git commit -m "CineVault"
git remote add origin https://github.com/YOUR_USER/cinevault.git
git push -u origin main
# Enable Pages in repo Settings → Pages → Deploy from branch: main
```

### Vercel
```bash
npx vercel --yes
```

---

## 🛠️ Production Upgrade Path

For a production site, swap Babel Standalone for a proper build:

```bash
npm create vite@latest cinevault -- --template react
# Copy script.js contents into src/App.jsx
# Copy style.css into src/App.css
npm run build   # outputs optimised bundle to dist/
```

---

*Built with React 18 + DM Sans + Bebas Neue + TMDB image CDN*
