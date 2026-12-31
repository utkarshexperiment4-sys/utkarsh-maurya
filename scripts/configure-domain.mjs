import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function normalizeBaseUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    throw new Error('site.config.json must define a non-empty "baseUrl".');
  }
  return rawUrl.trim().replace(/\/+$/, '');
}

function collectValidProfiles(config) {
  const seen = new Set();
  const list = [];
  const pushValid = (val) => {
    if (typeof val !== 'string') return;
    const trimmed = val.trim();
    if (!trimmed || !/^https?:\/\//i.test(trimmed)) return;
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      list.push(trimmed);
    }
  };
  if (Array.isArray(config.socialProfiles)) config.socialProfiles.forEach(pushValid);
  if (config.optionalProfiles && typeof config.optionalProfiles === 'object') {
    Object.values(config.optionalProfiles).forEach(pushValid);
  }
  [
    config.githubUrl,
    config.utkforceAiUrl,
    config.flagshipProjectUrl,
    config.chitrapatUrl,
    config.tiwariTentHouseUrl,
    config.samratAshokaUrl,
    config.instagramUrl
  ].forEach(pushValid);
  return list;
}

function detectCurrentBaseUrl(indexHtml) {
  const canonicalMatch = indexHtml.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canonicalMatch) return null;
  return canonicalMatch[1].replace(/\/+$/, '');
}

function rewriteSiteUrls(text, oldBase, newBase, protectedUrls) {
  if (!oldBase || oldBase === newBase) return text;
  const placeholders = new Map();
  let safeText = text;

  protectedUrls.forEach((url, idx) => {
    if (!url) return;
    const clean = url.replace(/\/+$/, '');
    const token = `__PROTECTED_EXTERNAL_URL_${idx}__`;
    if (safeText.includes(clean)) {
      placeholders.set(token, clean);
      safeText = safeText.split(clean).join(token);
    }
  });

  const escapedOld = oldBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `${escapedOld}(?=(?:/(?:about|projects|writing|assets|sitemap\\.xml|robots\\.txt|llms\\.txt|humans\\.txt|ads\\.txt|#|$)|/|\\s|"|'|<|$))`,
    'g'
  );
  safeText = safeText.replace(pattern, newBase);

  for (const [token, originalUrl] of placeholders.entries()) {
    safeText = safeText.split(token).join(originalUrl);
  }
  return safeText;
}

function replaceMarkedSection(html, key, innerContent) {
  const start = `<!-- CONFIG:${key}_START -->`;
  const end = `<!-- CONFIG:${key}_END -->`;
  const startIdx = html.indexOf(start);
  const endIdx = html.indexOf(end);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return html;
  const block = innerContent ? `${start}\n  ${innerContent}\n  ${end}` : `${start}${end}`;
  return html.slice(0, startIdx) + block + html.slice(endIdx + end.length);
}

function syncHeadHooks(html, config) {
  const gsc = (config.googleSiteVerification || '').trim();
  const ga = (config.gaMeasurementId || '').trim();
  const adsense = (config.adsenseClientId || '').trim();

  const gscTag = gsc ? `<meta name="google-site-verification" content="${gsc}">` : '';
  const gaTag = ga
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga)}"></script>`
    : '';
  const adsTag = adsense
    ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsense)}" crossorigin="anonymous"></script>`
    : '';

  let out = replaceMarkedSection(html, 'GOOGLE_VERIFICATION', gscTag);
  out = replaceMarkedSection(out, 'GA4', gaTag);
  out = replaceMarkedSection(out, 'ADSENSE', adsTag);
  return out;
}

function syncJsonLdBlocks(html, sameAsList, config) {
  return html.replace(
    /(<script\s+type="application\/ld\+json">\s*)([\s\S]*?)(\s*<\/script>)/gi,
    (_, open, jsonBody, close) => {
      try {
        const parsed = JSON.parse(jsonBody);
        const updatePersonNode = (node) => {
          if (!node || typeof node !== 'object') return;
          if (node['@type'] === 'Person') {
            node.name = config.personName;
            if (config.alternateName) {
              node.alternateName = [
                config.alternateName,
                `${config.personName} Web Developer`
              ];
            }
            if (config.jobTitle) node.jobTitle = config.jobTitle;
            node.sameAs = sameAsList;
          }
        };

        if (Array.isArray(parsed['@graph'])) {
          parsed['@graph'].forEach(updatePersonNode);
        } else {
          updatePersonNode(parsed);
        }
        return `${open}${JSON.stringify(parsed, null, 2)}${close}`;
      } catch {
        return `${open}${jsonBody}${close}`;
      }
    }
  );
}

function syncSitemap(baseUrl, lastModified) {
  const routes = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/about/', changefreq: 'monthly', priority: '0.9' },
    { path: '/projects/', changefreq: 'weekly', priority: '0.9' },
    { path: '/writing/', changefreq: 'weekly', priority: '0.85' }
  ];
  const entries = routes
    .map(
      (r) => `  <url>
    <loc>${baseUrl}${r.path}</loc>
    <lastmod>${lastModified}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

function syncRobots(baseUrl) {
  return `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
}

function syncRuntimeConfig(config, baseUrl) {
  const payload = {
    baseUrl,
    contactEndpoint: (config.contactEndpoint || '').trim(),
    analyticsEndpoint: (config.analyticsEndpoint || '').trim(),
    gaMeasurementId: (config.gaMeasurementId || '').trim(),
    adsenseClientId: (config.adsenseClientId || '').trim(),
    adsenseSlots: config.adsenseSlots || {}
  };
  const outPath = path.join(ROOT, 'assets/js/runtime-config.js');
  const content = `// Auto-generated from site.config.json via scripts/configure-domain.mjs\nexport const SITE_RUNTIME = ${JSON.stringify(payload, null, 2)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
}

function syncAdsTxt(config) {
  const adsense = (config.adsenseClientId || '').trim();
  const adsTxtPath = path.join(ROOT, 'ads.txt');
  if (!adsense) {
    if (fs.existsSync(adsTxtPath)) fs.unlinkSync(adsTxtPath);
    return;
  }
  const pubId = adsense.replace(/^ca-/i, '');
  fs.writeFileSync(adsTxtPath, `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`, 'utf8');
}

function main() {
  const configPath = path.join(ROOT, 'site.config.json');
  const config = readJson(configPath);
  const newBase = normalizeBaseUrl(config.baseUrl);
  const lastModified = config.lastModified || '2026-12-31';
  const sameAsList = collectValidProfiles(config);
  const protectedUrls = [
    config.samratAshokaUrl,
    config.flagshipProjectUrl,
    config.utkforceAiUrl,
    config.chitrapatUrl,
    config.tiwariTentHouseUrl,
    config.contactEndpoint
  ].filter(Boolean);

  const htmlFiles = [
    'index.html',
    'about/index.html',
    'projects/index.html',
    'writing/index.html',
    '404.html'
  ];

  const indexPath = path.join(ROOT, 'index.html');
  let detectedOldBase = null;
  if (fs.existsSync(indexPath)) {
    detectedOldBase = detectCurrentBaseUrl(fs.readFileSync(indexPath, 'utf8'));
  }

  let updatedCount = 0;

  for (const relPath of htmlFiles) {
    const absPath = path.join(ROOT, relPath);
    if (!fs.existsSync(absPath)) continue;
    let content = fs.readFileSync(absPath, 'utf8');
    if (detectedOldBase) {
      content = rewriteSiteUrls(content, detectedOldBase, newBase, protectedUrls);
    }
    content = syncHeadHooks(content, config);
    content = syncJsonLdBlocks(content, sameAsList, config);
    fs.writeFileSync(absPath, content, 'utf8');
    updatedCount++;
  }

  const textFiles = ['llms.txt', 'humans.txt'];
  for (const relPath of textFiles) {
    const absPath = path.join(ROOT, relPath);
    if (!fs.existsSync(absPath)) continue;
    let content = fs.readFileSync(absPath, 'utf8');
    if (detectedOldBase) {
      content = rewriteSiteUrls(content, detectedOldBase, newBase, protectedUrls);
    }
    fs.writeFileSync(absPath, content, 'utf8');
    updatedCount++;
  }

  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), syncSitemap(newBase, lastModified), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), syncRobots(newBase), 'utf8');
  syncRuntimeConfig(config, newBase);
  syncAdsTxt(config);

  console.log(`[configure-domain] Synchronized ${updatedCount + 3} files to baseUrl: ${newBase}`);
  console.log(`[configure-domain] Active Person.sameAs (${sameAsList.length}): ${sameAsList.join(', ')}`);
}

main();
