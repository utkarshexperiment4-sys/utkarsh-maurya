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
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) return;
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      list.push(trimmed);
    }
  };
  if (Array.isArray(config.socialProfiles)) {
    config.socialProfiles.forEach(pushValid);
  }
  if (config.optionalProfiles && typeof config.optionalProfiles === 'object') {
    Object.values(config.optionalProfiles).forEach(pushValid);
  }
  if (config.githubUrl) pushValid(config.githubUrl);
  if (config.flagshipProjectUrl) pushValid(config.flagshipProjectUrl);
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
    const token = `__PROTECTED_EXTERNAL_URL_${idx}__`;
    if (safeText.includes(url)) {
      placeholders.set(token, url);
      safeText = safeText.split(url).join(token);
    }
  });

  // Replace exact occurrences of oldBase followed by valid site paths, quotes, whitespace, or anchors
  const escapedOld = oldBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`${escapedOld}(?=(?:/(?:about|projects|writing|assets|sitemap\\.xml|robots\\.txt|llms\\.txt|humans\\.txt|#|$)|/|\\s|"|'|<|$))`, 'g');
  safeText = safeText.replace(pattern, newBase);

  for (const [token, originalUrl] of placeholders.entries()) {
    safeText = safeText.split(token).join(originalUrl);
  }
  return safeText;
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

function main() {
  const configPath = path.join(ROOT, 'site.config.json');
  const config = readJson(configPath);
  const newBase = normalizeBaseUrl(config.baseUrl);
  const lastModified = config.lastModified || '2026-12-30';
  const sameAsList = collectValidProfiles(config);
  const protectedUrls = [
    config.samratAshokaUrl,
    config.flagshipProjectUrl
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

  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    fs.writeFileSync(sitemapPath, syncSitemap(newBase, lastModified), 'utf8');
    updatedCount++;
  }

  const robotsPath = path.join(ROOT, 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    fs.writeFileSync(robotsPath, syncRobots(newBase), 'utf8');
    updatedCount++;
  }

  console.log(`[configure-domain] Synchronized ${updatedCount} files to baseUrl: ${newBase}`);
  console.log(`[configure-domain] Active Person.sameAs (${sameAsList.length}): ${sameAsList.join(', ')}`);
}

main();
