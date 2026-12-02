# Cascavel Capybaras — Wikipedia-Style Franchise Page (GitHub Pages)

A zero-build, static **Wikipedia (Vector 2022)** tribute website chronicling the history, roster, statistics, highlights, and photo archive of the **Cascavel Capybaras** (*Cousins and Peeps* ESPN Fantasy Football League, 2026).

## Features
- **Authentic Wikipedia Vector 2022 Experience:** Sticky Table of Contents with active scroll-spy, Featured Article badge, right-floated franchise Infobox with custom crest and inline SVG Home/Away uniforms, Wikimedia thumbnail frames, collapsible Navbox, Categories bar, and interactive **Article / Talk / View history** tabs.
- **Appearance Controls:** Right-hand Appearance panel with persisted **Text size** (Small / Standard / Large), **Width** (Standard / Wide), and **Color theme** (Light / Dark / Automatic).
- **Verified ESPN League Statistics (2021–2026):**
  - Sortable 2026 League Standings with playoff cutoff line
  - Full 2021–2026 *Cousins and Peeps* historical timeline
  - Interactive **2026 Game Log** with expandable full **9-starter + bench Box Scores** for Weeks 1–12
  - Interactive SVG **Weekly Scoring Progression Chart** (with hover tooltips) and Positional Scoring Share bar
  - Sortable Active Week 13 Roster, 16-Round Inaugural Draft Class, Single-Game Records, Season Leaders, and Head-to-Head Records
- **Wikimedia Media Viewer & Reference Previews:** Click any crest, inline thumbnail, or Photo Gallery image to open a full-screen lightbox with keyboard navigation (`←` / `→` / `Esc`), and hover over any `[1]`–`[10]` footnote for instant reference previews.
- **Live Article Search:** Type any player, week, rival team, or section in the header search bar to jump straight to it (and auto-expand matching weekly box scores).

---

## Preview Locally

From inside `capybaras-wiki/`:

```powershell
& "c:\Users\Marc\Documents\Fantasy Football\.venv\Scripts\python.exe" -m http.server 8090
```

Then open `http://localhost:8090` in your browser (or simply double-click `index.html` — it works offline via `file://` too!).

---

## Deploy to GitHub Pages (60 Seconds)

Because this site uses pure HTML, CSS, and vanilla JavaScript with `.nojekyll` and zero build steps, GitHub Pages serves it directly:

1. Create a new public GitHub repository (for example, `cascavel-capybaras-wiki` or `<your-username>.github.io`).
2. Initialize git inside `capybaras-wiki/` and push to `main`:
   ```powershell
   cd "c:\Users\Marc\Documents\Fantasy Football\2026 Capybaras\capybaras-wiki"
   git init
   git add .
   git commit -m "Publish Cascavel Capybaras Wikipedia franchise page"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/cascavel-capybaras-wiki.git
   git push -u origin main
   ```
3. In GitHub, open **Settings → Pages → Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
4. In ~60 seconds, your live Wikipedia page will be served at:
   `https://<YOUR_USERNAME>.github.io/cascavel-capybaras-wiki/`

> **Note:** All assets (`images/`, `css/`, `js/`, `data/`) use relative paths, so the page works identically whether deployed at a repository subpath (`/cascavel-capybaras-wiki/`) or a root user site (`<username>.github.io`). No private ESPN credentials (`ESPN_S2`, `SWID`) are included anywhere in this directory.
