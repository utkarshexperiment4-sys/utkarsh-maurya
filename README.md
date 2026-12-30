# Utkarsh Maurya — Official Biography, Interactive Portfolio & Technical SEO Architecture

Zero-framework, multi-page developer biography and flagship portfolio engineered for **Utkarsh Maurya** (also known as **Naman Maurya**) — Web Developer, Systems Builder, and Author from Uttar Pradesh, India, creator of **#1 Google-ranked Quantum Solver Pro** (`https://www.quantumsolverpro.gt.tc`).

---

## Architecture Highlights

- **Zero Runtime Dependencies:** Pure standards-compliant HTML5, modular CSS3 (`tokens`, `base`, `layout`, `components`, `animations`, `print`), and ES2024 JavaScript modules.
- **Zero-Photo Obsidian Aesthetic:** Built entirely with typographic scale, hairline borders, reactive HTML5 2D Canvas physics (`quantum-canvas.js`), bespoke inline SVG technical schematics, and programmatically generated PNG brand assets (`scripts/generate-assets.mjs`).
- **Interactive Shell & Knowledge Graph:** Includes an interactive developer CLI (`utkarsh@termux:~ $`), draggable/keyboard-accessible SVG Entity Knowledge Graph (`knowledge-graph.js`), `⌘K` / `Ctrl+K` Command Palette, opt-in Web Audio API micro-sounds (`sound-engine.js`), and live browser Performance Telemetry HUD (`telemetry.js`).
- **Google Top-10 SEO Ready:** Full `@graph` JSON-LD Knowledge Graph (`Person`, `ProfilePage`, `SoftwareApplication`, `Book`, `CreativeWork`, `FAQPage`, `TechArticle`, `BreadcrumbList`), strict canonicals, `sitemap.xml`, `robots.txt`, and `llms.txt`.

---

## Repository Structure

```text
/
├── site.config.json                  # Single source of truth for live baseUrl & verified profiles
├── package.json                      # Build, domain sync, preview & audit scripts
├── index.html                        # Homepage, interactive terminal, Quantum Solver Pro spotlight & biography
├── about/index.html                  # Extended biography, 5 operating principles & printable press sheet
├── projects/index.html               # Deep-dive engineering case studies with SVG architecture diagrams
├── writing/index.html                # The Psychology of Indian Student spotlight + 3 technical essays
├── 404.html                          # Interactive terminal-styled route recovery page
├── assets/css/                       # Modular design system stylesheets
├── assets/js/                        # Modular interactive ES2024 engines
├── assets/icons/                     # SVG monogram + programmatically generated PNG icons & OG card
└── scripts/                          # Zero-dependency Node tooling (assets, domain sync, QA audit)
```

---

## Quick Commands

### 1. Preview Locally
```bash
python3 -m http.server 4173
# or:
npm run preview
```
Then open `http://localhost:4173/`.

### 2. Swap Domain / Update Social Profiles
1. Edit `site.config.json`:
   - For repository GitHub Pages: `"https://utkarshexperiment4-sys.github.io/utkarsh-maurya"`
   - For user root GitHub Pages: `"https://utkarshexperiment4-sys.github.io"`
   - For custom `.is-a.dev` / `.me` / `.com`: `"https://utkarshmaurya.is-a.dev"` (and copy `CNAME.example` to `CNAME`)
   - Populate any live URLs inside `optionalProfiles` (`linkedin`, `instagram`, `medium`, `devto`, `youtube`).
2. Propagate across all HTML canonicals, OG tags, JSON-LD `@graph`, `sitemap.xml`, `robots.txt`, and `llms.txt`:
```bash
npm run sync-domain
```

### 3. Regenerate Brand PNG Assets
```bash
npm run build-assets
```

### 4. Run Full QA & SEO Audit
```bash
npm run audit
```

---

## Deploying to GitHub Pages

1. Push this repository to GitHub on branch `main`.
2. In GitHub repository settings, navigate to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, executes `node scripts/audit.mjs`, and deploys directly to GitHub Pages.
