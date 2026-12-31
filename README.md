# Utkarsh Maurya — Portfolio & Projects

Personal site and project index for **Utkarsh Maurya** (also known as **Naman Maurya**) — web developer, AI builder, and author from Uttar Pradesh, India.

Live GitHub Pages URL: `https://utkarshexperiment4-sys.github.io/utkarsh-maurya/`

---

## Featured Projects Covered

- **UtkForceAI** (`https://utkarshexperiment4-sys.github.io/UTKFORCEAI-/`) — Custom FastAPI + RAG + multimodal AI assistant (also embedded inside Quantum Solver Pro).
- **Quantum Solver Pro** (`https://www.quantumsolverpro.gt.tc`) — 40+ browser physics/math calculators (#1 on Google).
- **Chitrapat 2.5** (`https://u75622807-sketch.github.io/Chitrapat-New/`) — Rebuilt, zero-build ES-module cloud video-hosting PWA with Cloudinary uploads, QR share, and strict Firestore rules.
- **Tiwari Tent House** (`https://tiwaritenthouse.vercel.app/`) — Client site built under UT K4 Services (React + TypeScript on Vercel).
- **Samrat Ashoka – The Great** (`https://utkarshexperiment4-sys.github.io/Samrat-Ashoka-/`) — Static historical showcase on GitHub Pages.
- **Telegram Bots & Contact Relay** (`https://my-sweet-brother.onrender.com`) — Python/FastAPI + MongoDB bots on Render.
- **The Psychology of Indian Student** — Book & essays on student focus and mobile CLI + hardware building.

---

## Configuration (`site.config.json`)

Edit `site.config.json` and run `npm run sync-domain` to update all HTML, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`, `ads.txt`, and `assets/js/runtime-config.js`:

- `baseUrl`: Live canonical URL (`https://utkarshexperiment4-sys.github.io/utkarsh-maurya`)
- `contactEndpoint`: FastAPI Telegram relay (`https://my-sweet-brother.onrender.com/submit`)
- `googleSiteVerification`: Search Console verification token (injects `<meta name="google-site-verification">`)
- `gaMeasurementId`: GA4 Measurement ID (`G-XXXXXXXXXX`)
- `adsenseClientId`: AdSense publisher ID (`ca-pub-...`) + `adsenseSlots` (auto-generates `ads.txt` and enables subtle slots on `/writing/`)

---

## Useful Commands

```bash
npm run preview       # Serve locally on http://localhost:4173
npm run build-assets  # Regenerate PNG icons & og-card.png
npm run sync-domain   # Sync site.config.json across HTML, XML, JSON-LD & runtime-config.js
npm run audit         # Verify HTML structure, JSON-LD, SEO tags, zero <img>, zero AI buzzwords
```
