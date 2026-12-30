import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const HTML_FILES = [
  'index.html',
  'about/index.html',
  'projects/index.html',
  'writing/index.html',
  '404.html'
];

const FORBIDDEN_PATTERNS = [
  { label: 'TODO marker', re: /\bTODO\b/ },
  { label: 'FIXME marker', re: /\bFIXME\b/ },
  { label: 'Lorem ipsum', re: /lorem\s+ipsum/i },
  { label: 'placeholder.com', re: /placeholder\.com/i },
  { label: 'unsplash.com', re: /unsplash\.com/i },
  { label: 'pexels.com', re: /pexels\.com/i },
  { label: 'inline onclick handler', re: /\sonclick\s*=/i },
  { label: 'javascript: URL', re: /href\s*=\s*["']\s*javascript:/i }
];

let failures = 0;

function pass(msg) {
  console.log(`  [PASS] ${msg}`);
}

function fail(msg) {
  failures++;
  console.error(`  [FAIL] ${msg}`);
}

function checkPngDimensions(relPath, expectedW, expectedH) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) {
    fail(`${relPath} missing on disk`);
    return;
  }
  const buf = fs.readFileSync(abs);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(sig)) {
    fail(`${relPath} is not a valid PNG signature`);
    return;
  }
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  if (w !== expectedW || h !== expectedH) {
    fail(`${relPath} dimensions ${w}x${h} !== expected ${expectedW}x${expectedH}`);
    return;
  }
  pass(`${relPath} valid PNG (${w}x${h}, ${buf.length} bytes)`);
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function auditHtml(relPath) {
  console.log(`\nAuditing HTML: ${relPath}`);
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) {
    fail(`${relPath} missing`);
    return;
  }
  const html = fs.readFileSync(abs, 'utf8');
  const pageDir = path.dirname(abs);

  // 1. Heading checks: exactly one <h1> and zero skipped heading levels
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map((m) => Number(m[1]));
  const h1Count = headings.filter((lvl) => lvl === 1).length;
  if (h1Count === 1) pass('Single <h1> verified');
  else fail(`Expected 1 <h1>, found ${h1Count}`);

  let skipped = false;
  for (let i = 1; i < headings.length; i++) {
    if (headings[i] > headings[i - 1] + 1) {
      fail(`Skipped heading level: h${headings[i - 1]} -> h${headings[i]}`);
      skipped = true;
    }
  }
  if (!skipped) pass(`Heading hierarchy clean (${headings.map((h) => `h${h}`).join(' -> ')})`);

  // 2. JSON-LD checks
  const jsonLdMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (!jsonLdMatches.length) {
    fail('Missing <script type="application/ld+json">');
  } else {
    let foundQuantumRef = false;
    jsonLdMatches.forEach((m, idx) => {
      try {
        const parsed = JSON.parse(m[1]);
        if (!parsed['@context']) fail(`JSON-LD block #${idx + 1} missing @context`);
        if (!parsed['@graph'] && !parsed['@type']) fail(`JSON-LD block #${idx + 1} missing @graph or @type`);
        const raw = JSON.stringify(parsed);
        if (raw.includes('https://www.quantumsolverpro.gt.tc')) foundQuantumRef = true;
        pass(`JSON-LD block #${idx + 1} parsed cleanly`);
      } catch (err) {
        fail(`JSON-LD block #${idx + 1} JSON.parse error: ${err.message}`);
      }
    });
    if (foundQuantumRef) pass('JSON-LD includes https://www.quantumsolverpro.gt.tc authority reference');
    else fail('JSON-LD missing https://www.quantumsolverpro.gt.tc reference');
  }

  // 3. SEO & Social Meta tags
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (titleMatch && titleMatch[1].trim().length >= 20) pass(`<title> present (${decodeEntities(titleMatch[1].trim()).length} chars)`);
  else fail('<title> missing or too short');

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch) {
    fail('<meta name="description"> missing');
  } else {
    const descLen = decodeEntities(descMatch[1]).length;
    if (descLen >= 120 && descLen <= 165) pass(`<meta name="description"> optimal (${descLen} chars)`);
    else fail(`<meta name="description"> length ${descLen} outside 120-165 chars`);
  }

  const requiredMeta = [
    { name: 'canonical link', re: /<link\s+rel="canonical"\s+href="https?:\/\/[^"]+"/i },
    { name: 'og:title', re: /<meta\s+property="og:title"\s+content="[^"]+"/i },
    { name: 'og:description', re: /<meta\s+property="og:description"\s+content="[^"]+"/i },
    { name: 'og:image', re: /<meta\s+property="og:image"\s+content="https?:\/\/[^"]+\/og-card\.png"/i },
    { name: 'twitter:card', re: /<meta\s+name="twitter:card"\s+content="summary_large_image"/i }
  ];
  for (const req of requiredMeta) {
    if (req.re.test(html)) pass(`${req.name} present`);
    else fail(`${req.name} missing or malformed`);
  }

  // 4. Zero <img> tags + verify local asset links exist on disk
  const imgMatches = [...html.matchAll(/<img\b[^>]*>/gi)];
  if (imgMatches.length === 0) pass('Zero-photo rule verified (0 <img> tags)');
  else fail(`Found ${imgMatches.length} <img> tag(s) — violates strict zero-photo rule`);

  const localRefs = [...html.matchAll(/\b(?:href|src)="(\.\.?\/[^"#?]+)"/gi)].map((m) => m[1]);
  const missingRefs = [];
  for (const ref of localRefs) {
    const resolved = path.resolve(pageDir, ref);
    const existsAsFileOrDir = fs.existsSync(resolved) || fs.existsSync(path.join(resolved, 'index.html'));
    if (!existsAsFileOrDir) missingRefs.push(ref);
  }
  if (!missingRefs.length) pass(`All ${localRefs.length} local paths resolve on disk`);
  else fail(`Broken local paths: ${missingRefs.join(', ')}`);

  // 5. Forbidden placeholders & inline handlers
  for (const pat of FORBIDDEN_PATTERNS) {
    if (pat.re.test(html)) fail(`Forbidden pattern found (${pat.label})`);
  }
  pass('Zero forbidden placeholders or inline handlers');
}

function auditDiscoveryAndAssets() {
  console.log('\nAuditing Discovery Files & Generated Brand Assets');
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
  const baseUrl = config.baseUrl.replace(/\/+$/, '');

  // sitemap.xml
  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    fail('sitemap.xml missing');
  } else {
    const sm = fs.readFileSync(sitemapPath, 'utf8');
    const expectedLocs = ['/', '/about/', '/projects/', '/writing/'].map((p) => `${baseUrl}${p}`);
    const missingLocs = expectedLocs.filter((loc) => !sm.includes(`<loc>${loc}</loc>`));
    if (missingLocs.length === 0 && sm.includes('<urlset')) pass('sitemap.xml valid & synced with site.config.json');
    else fail(`sitemap.xml missing URLs: ${missingLocs.join(', ')}`);
  }

  // robots.txt
  const robotsPath = path.join(ROOT, 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    const rob = fs.readFileSync(robotsPath, 'utf8');
    if (rob.includes(`Sitemap: ${baseUrl}/sitemap.xml`)) pass('robots.txt valid & points to sitemap.xml');
    else fail('robots.txt sitemap URL mismatch');
  } else {
    fail('robots.txt missing');
  }

  // llms.txt & humans.txt
  for (const f of ['llms.txt', 'humans.txt']) {
    const p = path.join(ROOT, f);
    if (fs.existsSync(p) && fs.readFileSync(p, 'utf8').includes('Utkarsh Maurya')) pass(`${f} present`);
    else fail(`${f} missing or incomplete`);
  }

  // site.webmanifest
  const manifestPath = path.join(ROOT, 'site.webmanifest');
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const iconsValid = Array.isArray(manifest.icons) && manifest.icons.every((ic) => fs.existsSync(path.join(ROOT, ic.src)));
    if (manifest.name && iconsValid) pass('site.webmanifest valid JSON with existing icons');
    else fail('site.webmanifest invalid or missing icon files');
  } catch (err) {
    fail(`site.webmanifest parse failure: ${err.message}`);
  }

  // PNG assets
  checkPngDimensions('assets/icons/og-card.png', 1200, 630);
  checkPngDimensions('assets/icons/icon-192.png', 192, 192);
  checkPngDimensions('assets/icons/icon-512.png', 512, 512);
}

function reportByteBudgets() {
  console.log('\nByte Budget Summary (Uncompressed Local Assets)');
  const cssDir = path.join(ROOT, 'assets/css');
  const jsDir = path.join(ROOT, 'assets/js');

  const cssFiles = fs.readdirSync(cssDir).filter((f) => f.endsWith('.css')).sort();
  const jsFiles = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort();

  let cssBytes = 0;
  for (const f of cssFiles) {
    const size = fs.statSync(path.join(cssDir, f)).size;
    cssBytes += size;
    console.log(`  CSS  ${f.padEnd(20)} ${(size / 1024).toFixed(2)} KB`);
  }

  let jsBytes = 0;
  for (const f of jsFiles) {
    const size = fs.statSync(path.join(jsDir, f)).size;
    jsBytes += size;
    console.log(`  JS   ${f.padEnd(20)} ${(size / 1024).toFixed(2)} KB`);
  }

  let htmlBytes = 0;
  for (const f of HTML_FILES) {
    const size = fs.statSync(path.join(ROOT, f)).size;
    htmlBytes += size;
    console.log(`  HTML ${f.padEnd(20)} ${(size / 1024).toFixed(2)} KB`);
  }

  console.log('  -----------------------------------------');
  console.log(`  Total CSS  : ${(cssBytes / 1024).toFixed(2)} KB (${cssBytes} bytes)`);
  console.log(`  Total JS   : ${(jsBytes / 1024).toFixed(2)} KB (${jsBytes} bytes)`);
  console.log(`  Total HTML : ${(htmlBytes / 1024).toFixed(2)} KB (${htmlBytes} bytes)`);
  console.log(`  CSS + JS   : ${((cssBytes + jsBytes) / 1024).toFixed(2)} KB`);
}

function main() {
  console.log('=== UTKARSH MAURYA PORTFOLIO — QA & SEO AUDIT ===');
  for (const htmlFile of HTML_FILES) {
    auditHtml(htmlFile);
  }
  auditDiscoveryAndAssets();
  reportByteBudgets();

  console.log(`\nAudit completed with ${failures} failure(s).`);
  if (failures > 0) process.exit(1);
}

main();
