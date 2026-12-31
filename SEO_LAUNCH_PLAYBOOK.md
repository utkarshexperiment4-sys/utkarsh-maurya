# Launch & Search Playbook (`utkarsh-maurya`)

## 1. Enable Search Console, GA4 & AdSense in `site.config.json`

Fill these three fields in `site.config.json`, then run `npm run sync-domain && npm run audit`:

- `"googleSiteVerification"`: Verification token from Google Search Console (`<meta name="google-site-verification" ...>` auto-injected on every page)
- `"gaMeasurementId"`: Your GA4 Measurement ID (e.g. `"G-XXXXXXXXXX"` — auto-injects `gtag.js` and activates `page_view`, `outbound_click`, and `contact_submit` events)
- `"adsenseClientId"`: Your AdSense Publisher ID (e.g. `"ca-pub-XXXXXXXXXXXXXXXX"` — injects AdSense `<script>`, creates `/ads.txt`, and reveals the subtle ad slots on `/writing/` once `adsenseSlots` IDs are also set)

---

## 2. Verify & Index in Google Search Console

1. Open Google Search Console and add property `https://utkarshexperiment4-sys.github.io/utkarsh-maurya/`.
2. Verify via the HTML meta tag populated by `googleSiteVerification`.
3. Submit `https://utkarshexperiment4-sys.github.io/utkarsh-maurya/sitemap.xml`.
4. Request indexing for `/`, `/about/`, `/projects/`, and `/writing/`.

---

## 3. Link Back From Your Live Apps

Add a small author credit linking to `https://utkarshexperiment4-sys.github.io/utkarsh-maurya/` from:
- `https://www.quantumsolverpro.gt.tc`
- `https://utkarshexperiment4-sys.github.io/UTKFORCEAI-/`
- `https://u75622807-sketch.github.io/Chitrapat-New/`
- `https://utkarshexperiment4-sys.github.io/Samrat-Ashoka-/`
- Your GitHub profile website field (`https://github.com/utkarshexperiment4-sys`)

Example footer snippet:
```html
<p>Built by <a href="https://utkarshexperiment4-sys.github.io/utkarsh-maurya/" rel="author">Utkarsh Maurya</a></p>
```
