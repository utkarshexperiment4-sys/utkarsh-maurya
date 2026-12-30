# SEO Launch Playbook — Ranking "Utkarsh Maurya" in Google Top 10

This checklist converts technical architecture into verified organic search authority once the site is pushed live to GitHub Pages.

---

## Step 1: Sync Your Exact Production URL

Before enabling Search Console, verify `site.config.json` matches the live domain where this repository is served:

- Project repo URL: `https://utkarshexperiment4-sys.github.io/utkarsh-maurya`
- User root repo (`utkarshexperiment4-sys.github.io`): `https://utkarshexperiment4-sys.github.io`
- Custom domain (`utkarshmaurya.is-a.dev` or `.me`): `https://utkarshmaurya.is-a.dev`

Run:
```bash
npm run sync-domain
npm run audit
git add -A && git commit -m "chore: sync canonical domain" && git push origin main
```

---

## Step 2: Verify in Google Search Console & Bing Webmaster Tools

1. Open [Google Search Console](https://search.google.com/search-console/) and add your exact URL-prefix property (e.g., `https://utkarshexperiment4-sys.github.io/utkarsh-maurya/`).
2. Verify ownership using the HTML file method or HTML `<meta name="google-site-verification" ...>` tag.
3. Submit your sitemap URL:
   - `sitemap.xml` (e.g., `https://utkarshexperiment4-sys.github.io/utkarsh-maurya/sitemap.xml`)
4. Use **URL Inspection → Request Indexing** manually for all 4 canonical pages:
   - `/`
   - `/about/`
   - `/projects/`
   - `/writing/`
5. Import your verified Google Search Console property directly into [Bing Webmaster Tools](https://www.bing.com/webmasters/) (which also feeds DuckDuckGo and ChatGPT/Copilot search indexes).

---

## Step 3: The #1 Authority Backlink Move (CRITICAL)

Your live app **`https://www.quantumsolverpro.gt.tc`** already ranks **#1 on Google**. Linking directly from `Quantum Solver Pro` back to your portfolio transfers real entity authority and establishes unambiguous authorship in Google's Knowledge Graph.

Paste the clean footer link and `<script type="application/ld+json">` block below inside `www.quantumsolverpro.gt.tc` (replace `PORTFOLIO_URL` if using a custom domain):

### Footer Attribution HTML (Dofollow)
```html
<p class="creator-credit">
  Engineered by
  <a href="https://utkarshexperiment4-sys.github.io/utkarsh-maurya/" rel="author">Utkarsh Maurya</a>
  — Web Developer &amp; Systems Builder
</p>
```

### Cross-Domain Author JSON-LD for `www.quantumsolverpro.gt.tc`
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Quantum Solver Pro",
  "url": "https://www.quantumsolverpro.gt.tc",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web Browser",
  "author": {
    "@type": "Person",
    "name": "Utkarsh Maurya",
    "alternateName": "Naman Maurya",
    "url": "https://utkarshexperiment4-sys.github.io/utkarsh-maurya/",
    "sameAs": [
      "https://github.com/utkarshexperiment4-sys",
      "https://utkarshexperiment4-sys.github.io/utkarsh-maurya/"
    ]
  }
}
</script>
```

Also add a link from `https://utkarshexperiment4-sys.github.io/Samrat-Ashoka-/` footer back to `https://utkarshexperiment4-sys.github.io/utkarsh-maurya/`.

---

## Step 4: Consistent Cross-Platform Entity Signals

1. **GitHub Profile (`github.com/utkarshexperiment4-sys`):**
   - Set **Website** field in GitHub profile settings to your exact portfolio `baseUrl`.
   - Create/update your `utkarshexperiment4-sys/utkarshexperiment4-sys` profile `README.md` mentioning **Utkarsh Maurya (Naman Maurya)**, **Uttar Pradesh, India**, linking to this portfolio and `https://www.quantumsolverpro.gt.tc`.
2. **Technical Syndication (Dev.to / Medium):**
   - Cross-post one essay from `/writing/` (such as the Termux or #1 Google SEO guide) on Dev.to or Medium, and **set the canonical URL field** in the publishing settings to point directly to `https://utkarshexperiment4-sys.github.io/utkarsh-maurya/writing/#article-seo`.
3. **Optional Profile Expansion:**
   - As you create or finalize public profiles (LinkedIn, Instagram, YouTube), add their exact URLs inside `site.config.json` under `optionalProfiles` and run `npm run sync-domain` so `Person.sameAs` automatically updates everywhere.

---

## Step 5: Optional Free Domain Upgrade (`is-a.dev` / `.me`)

1. Register a clean developer subdomain such as `utkarshmaurya.is-a.dev` via `is-a.dev` (or claim a free `.me` domain with GitHub Student Developer Pack).
2. Copy `CNAME.example` to `CNAME`, keeping only your custom hostname on line 1 (no `https://`).
3. Update `"baseUrl"` in `site.config.json` to `"https://utkarshmaurya.is-a.dev"` and run `npm run sync-domain && npm run audit`.
4. Commit and push to `main`.
