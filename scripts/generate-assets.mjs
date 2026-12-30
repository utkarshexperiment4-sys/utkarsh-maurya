import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../assets/icons');

// ============================================================================
// Pure Node PNG Encoder (RGBA 8-bit, zlib compressed, zero dependencies)
// ============================================================================
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = data.length;
  const out = Buffer.allocUnsafe(12 + len);
  out.writeUInt32BE(len, 0);
  out.write(type, 4, 4, 'ascii');
  data.copy(out, 8);
  const crc = crc32(out.subarray(4, 8 + len));
  out.writeUInt32BE(crc, 8 + len);
  return out;
}

function encodePNG(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.allocUnsafe((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 1; // Sub filter for superior compression on gradients
    const srcOff = y * stride;
    for (let x = 0; x < stride; x++) {
      const left = x >= 4 ? rgba[srcOff + x - 4] : 0;
      raw[rowStart + 1 + x] = (rgba[srcOff + x] - left) & 0xff;
    }
  }

  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

// ============================================================================
// Analytic Signed-Distance & Anti-Aliased Vector Canvas
// ============================================================================
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

class Canvas2D {
  constructor(width, height) {
    this.w = width;
    this.h = height;
    this.buf = new Uint8ClampedArray(width * height * 4);
  }

  fillBg(r, g, b) {
    for (let i = 0; i < this.buf.length; i += 4) {
      this.buf[i] = r;
      this.buf[i + 1] = g;
      this.buf[i + 2] = b;
      this.buf[i + 3] = 255;
    }
  }

  blendPixel(x, y, r, g, b, a) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0.001) return;
    const idx = (y * this.w + x) * 4;
    const alpha = clamp(a, 0, 1);
    const inv = 1 - alpha;
    this.buf[idx] = Math.round(this.buf[idx] * inv + r * alpha);
    this.buf[idx + 1] = Math.round(this.buf[idx + 1] * inv + g * alpha);
    this.buf[idx + 2] = Math.round(this.buf[idx + 2] * inv + b * alpha);
    this.buf[idx + 3] = 255;
  }

  radialGlow(cx, cy, radius, r, g, b, maxAlpha) {
    const x0 = Math.max(0, Math.floor(cx - radius));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + radius));
    const y0 = Math.max(0, Math.floor(cy - radius));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + radius));
    const invR2 = 1 / (radius * radius);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = (dx * dx + dy * dy) * invR2;
        if (d2 >= 1) continue;
        const falloff = Math.pow(1 - Math.sqrt(d2), 2.1);
        this.blendPixel(x, y, r, g, b, maxAlpha * falloff);
      }
    }
  }

  fillRoundRect(x, y, w, h, rad, r, g, b, alpha = 1) {
    const x0 = Math.max(0, Math.floor(x - 1));
    const x1 = Math.min(this.w - 1, Math.ceil(x + w + 1));
    const y0 = Math.max(0, Math.floor(y - 1));
    const y1 = Math.min(this.h - 1, Math.ceil(y + h + 1));
    const cx = x + w / 2;
    const cy = y + h / 2;
    const hx = w / 2 - rad;
    const hy = h / 2 - rad;
    for (let py = y0; py <= y1; py++) {
      const dy = Math.abs(py - cy) - hy;
      for (let px = x0; px <= x1; px++) {
        const dx = Math.abs(px - cx) - hx;
        const qx = Math.max(dx, 0);
        const qy = Math.max(dy, 0);
        const d = Math.hypot(qx, qy) + Math.min(Math.max(dx, dy), 0) - rad;
        const cov = 1 - smoothstep(-0.7, 0.7, d);
        if (cov > 0) this.blendPixel(px, py, r, g, b, cov * alpha);
      }
    }
  }

  strokeRoundRect(x, y, w, h, rad, thickness, r, g, b, alpha = 1) {
    const x0 = Math.max(0, Math.floor(x - thickness - 2));
    const x1 = Math.min(this.w - 1, Math.ceil(x + w + thickness + 2));
    const y0 = Math.max(0, Math.floor(y - thickness - 2));
    const y1 = Math.min(this.h - 1, Math.ceil(y + h + thickness + 2));
    const cx = x + w / 2;
    const cy = y + h / 2;
    const hx = w / 2 - rad;
    const hy = h / 2 - rad;
    const halfT = thickness / 2;
    for (let py = y0; py <= y1; py++) {
      const dy = Math.abs(py - cy) - hy;
      for (let px = x0; px <= x1; px++) {
        const dx = Math.abs(px - cx) - hx;
        const qx = Math.max(dx, 0);
        const qy = Math.max(dy, 0);
        const d = Math.abs(Math.hypot(qx, qy) + Math.min(Math.max(dx, dy), 0) - rad) - halfT;
        const cov = 1 - smoothstep(-0.7, 0.7, d);
        if (cov > 0) this.blendPixel(px, py, r, g, b, cov * alpha);
      }
    }
  }

  fillCircle(cx, cy, rad, r, g, b, alpha = 1) {
    const x0 = Math.max(0, Math.floor(cx - rad - 2));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rad + 2));
    const y0 = Math.max(0, Math.floor(cy - rad - 2));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + rad + 2));
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      for (let px = x0; px <= x1; px++) {
        const d = Math.hypot(px - cx, dy) - rad;
        const cov = 1 - smoothstep(-0.7, 0.7, d);
        if (cov > 0) this.blendPixel(px, py, r, g, b, cov * alpha);
      }
    }
  }

  strokeCapsule(ax, ay, bx, by, radius, r, g, b, alpha = 1) {
    const minX = Math.max(0, Math.floor(Math.min(ax, bx) - radius - 2));
    const maxX = Math.min(this.w - 1, Math.ceil(Math.max(ax, bx) + radius + 2));
    const minY = Math.max(0, Math.floor(Math.min(ay, by) - radius - 2));
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(ay, by) + radius + 2));
    const vx = bx - ax;
    const vy = by - ay;
    const lenSq = vx * vx + vy * vy || 1e-6;
    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const wx = px - ax;
        const wy = py - ay;
        const h = clamp((wx * vx + wy * vy) / lenSq, 0, 1);
        const dist = Math.hypot(wx - vx * h, wy - vy * h) - radius;
        const cov = 1 - smoothstep(-0.7, 0.7, dist);
        if (cov > 0) this.blendPixel(px, py, r, g, b, cov * alpha);
      }
    }
  }

  strokePolyline(points, radius, r, g, b, alpha = 1) {
    for (let i = 0; i < points.length - 1; i++) {
      this.strokeCapsule(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], radius, r, g, b, alpha);
    }
  }
}

// ============================================================================
// Geometric Vector Glyph Dictionary (Normalized 0..1 Box, Smooth Subdivided Arcs)
// ============================================================================
function arc(cx, cy, rx, ry, startDeg, endDeg, steps = 12) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((startDeg + (endDeg - startDeg) * (i / steps)) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}

const GLYPHS = {
  A: [[[0, 1], [0.46, 0], [0.54, 0], [1, 1]], [[0.18, 0.66], [0.82, 0.66]]],
  B: [[[0, 1], [0, 0], [0.62, 0], ...arc(0.62, 0.24, 0.3, 0.24, -90, 90, 10), [0, 0.48]], [[0.62, 0.48], ...arc(0.64, 0.74, 0.34, 0.26, -90, 90, 10), [0, 1]]],
  C: [[...arc(0.55, 0.5, 0.5, 0.5, -42, -318, 18)]],
  D: [[[0, 0], [0, 1], [0.48, 1], ...arc(0.48, 0.5, 0.5, 0.5, 90, -90, 16), [0, 0]]],
  E: [[[0.92, 0], [0, 0], [0, 1], [0.92, 1]], [[0, 0.48], [0.76, 0.48]]],
  F: [[[0.92, 0], [0, 0], [0, 1]], [[0, 0.5], [0.76, 0.5]]],
  G: [[...arc(0.52, 0.5, 0.48, 0.5, -35, -355, 20), [0.55, 0.52]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.48], [1, 0.48]]],
  I: [[[0.5, 0], [0.5, 1]], [[0.2, 0], [0.8, 0]], [[0.2, 1], [0.8, 1]]],
  J: [[[0.82, 0], [0.82, 0.68], ...arc(0.44, 0.68, 0.38, 0.32, 0, 175, 12)]],
  K: [[[0, 0], [0, 1]], [[0.95, 0], [0.04, 0.54]], [[0.28, 0.4], [0.98, 1]]],
  L: [[[0, 0], [0, 1], [0.88, 1]]],
  M: [[[0, 1], [0, 0], [0.5, 0.6], [1, 0], [1, 1]]],
  N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
  O: [[...arc(0.5, 0.5, 0.48, 0.5, 0, 360, 22)]],
  P: [[[0, 1], [0, 0], [0.62, 0], ...arc(0.62, 0.27, 0.34, 0.27, -90, 90, 12), [0, 0.54]]],
  Q: [[...arc(0.5, 0.5, 0.48, 0.5, 0, 360, 22)], [[0.62, 0.64], [1.02, 1.05]]],
  R: [[[0, 1], [0, 0], [0.6, 0], ...arc(0.6, 0.26, 0.34, 0.26, -90, 90, 12), [0, 0.52]], [[0.52, 0.52], [0.98, 1]]],
  S: [[...arc(0.5, 0.25, 0.44, 0.25, -20, -255, 14), ...arc(0.5, 0.74, 0.46, 0.26, -90, 165, 14)]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  U: [[[0, 0], [0, 0.65], ...arc(0.5, 0.65, 0.5, 0.35, 180, 0, 14), [1, 0]]],
  V: [[[0, 0], [0.5, 1], [1, 0]]],
  W: [[[0, 0], [0.24, 1], [0.5, 0.34], [0.76, 1], [1, 0]]],
  X: [[[0, 0], [1, 1]], [[1, 0], [0, 1]]],
  Y: [[[0, 0], [0.5, 0.52], [1, 0]], [[0.5, 0.52], [0.5, 1]]],
  Z: [[[0, 0], [1, 0], [0, 1], [1, 1]]],
  '0': [[...arc(0.5, 0.5, 0.44, 0.5, 0, 360, 20)], [[0.2, 0.8], [0.8, 0.2]]],
  '1': [[[0.26, 0.18], [0.54, 0], [0.54, 1]], [[0.24, 1], [0.84, 1]]],
  '2': [[...arc(0.5, 0.28, 0.42, 0.28, 195, 385, 14), [0.06, 1], [0.96, 1]]],
  '3': [[...arc(0.46, 0.25, 0.42, 0.25, 205, 450, 12)], [...arc(0.46, 0.74, 0.44, 0.26, -90, 160, 12)]],
  '4': [[[0.74, 1], [0.74, 0], [0.06, 0.7], [0.96, 0.7]]],
  '5': [[[0.88, 0], [0.16, 0], [0.12, 0.44], ...arc(0.52, 0.7, 0.42, 0.3, -110, 155, 14)]],
  '6': [[...arc(0.54, 0.25, 0.4, 0.25, -35, -180, 10), [0.08, 0.7], ...arc(0.5, 0.72, 0.42, 0.28, 180, -180, 16)]],
  '7': [[[0.06, 0], [0.94, 0], [0.36, 1]]],
  '8': [[...arc(0.5, 0.24, 0.38, 0.24, 0, 360, 16)], [...arc(0.5, 0.74, 0.44, 0.26, 0, 360, 16)]],
  '9': [[...arc(0.48, 0.28, 0.42, 0.28, 0, 360, 16)], [[0.9, 0.28], [0.9, 0.7], ...arc(0.46, 0.74, 0.42, 0.26, 0, 155, 10)]],
  '#': [[[0.34, 0.05], [0.22, 0.95]], [[0.78, 0.05], [0.66, 0.95]], [[0.08, 0.36], [0.94, 0.36]], [[0.04, 0.68], [0.9, 0.68]]],
  '(': [[...arc(0.75, 0.5, 0.45, 0.54, 120, 240, 12)]],
  ')': [[...arc(0.25, 0.5, 0.45, 0.54, -60, 60, 12)]],
  '-': [[[0.18, 0.52], [0.82, 0.52]]],
  '.': [[[0.45, 0.92], [0.55, 0.92]]],
  ',': [[[0.5, 0.88], [0.36, 1.08]]],
  '/': [[[0.18, 1], [0.82, 0]]],
  ':': [[[0.48, 0.32], [0.52, 0.32]], [[0.48, 0.82], [0.52, 0.82]]],
  '•': [[...arc(0.5, 0.52, 0.14, 0.14, 0, 360, 10)]]
};

function measureText(text, charW, tracking) {
  let width = 0;
  const upper = text.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    const ch = upper[i];
    if (ch === ' ') {
      width += charW * 0.55 + tracking;
      continue;
    }
    const widthFactor = ch === '.' || ch === ':' || ch === 'I' ? 0.52 : ch === '•' ? 0.6 : 1;
    width += charW * widthFactor + (i < upper.length - 1 ? tracking : 0);
  }
  return width;
}

function drawText(canvas, text, x, y, charW, charH, tracking, strokeR, r, g, b, alpha = 1) {
  let cursorX = x;
  const upper = text.toUpperCase();
  for (const ch of upper) {
    if (ch === ' ') {
      cursorX += charW * 0.55 + tracking;
      continue;
    }
    const paths = GLYPHS[ch];
    const widthFactor = ch === '.' || ch === ':' || ch === 'I' ? 0.52 : ch === '•' ? 0.6 : 1;
    if (paths) {
      const w = charW * widthFactor;
      for (const stroke of paths) {
        const pts = stroke.map(([px, py]) => [cursorX + px * w, y + py * charH]);
        canvas.strokePolyline(pts, strokeR, r, g, b, alpha);
      }
      cursorX += w + tracking;
    } else {
      cursorX += charW * 0.6 + tracking;
    }
  }
  return cursorX;
}

function drawMonogram(canvas, x, y, size) {
  const s = size / 32;
  const stroke = Math.max(1.2, 2.05 * (size / 64));
  // Card backing
  canvas.fillRoundRect(x, y, size, size, size * 0.22, 8, 9, 14, 0.95);
  canvas.strokeRoundRect(x, y, size, size, size * 0.22, Math.max(1.4, size * 0.03), 255, 255, 255, 0.2);

  // U path
  const uPts = [
    [x + 6.5 * s, y + 9.5 * s],
    [x + 6.5 * s, y + 18.2 * s],
    ...arc(x + 10.5 * s, y + 18.2 * s, 4.0 * s, 4.2 * s, 180, 0, 12),
    [x + 14.5 * s, y + 9.5 * s]
  ];
  canvas.strokePolyline(uPts, stroke, 245, 245, 247, 1);

  // M path in cyan
  const mPts = [
    [x + 17.2 * s, y + 22.4 * s],
    [x + 17.2 * s, y + 9.5 * s],
    [x + 21.35 * s, y + 16.2 * s],
    [x + 25.5 * s, y + 9.5 * s],
    [x + 25.5 * s, y + 22.4 * s]
  ];
  canvas.strokePolyline(mPts, stroke, 0, 240, 255, 1);

  // Emerald rank node
  canvas.fillCircle(x + 25.5 * s, y + 6.6 * s, Math.max(1.3, 1.45 * s), 16, 185, 129, 1);
}

// ============================================================================
// Asset Generators
// ============================================================================
function generateIcon(size, filename) {
  const c = new Canvas2D(size, size);
  c.fillBg(3, 3, 5);
  c.radialGlow(size * 0.25, size * 0.2, size * 0.75, 99, 102, 241, 0.18);
  c.radialGlow(size * 0.8, size * 0.8, size * 0.7, 0, 240, 255, 0.16);
  const pad = Math.round(size * 0.1);
  drawMonogram(c, pad, pad, size - pad * 2);

  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, encodePNG(size, size, c.buf));
  console.log(`[generate-assets] Wrote ${outPath} (${size}x${size})`);
}

function generateOgCard() {
  const W = 1200;
  const H = 630;
  const c = new Canvas2D(W, H);
  c.fillBg(3, 3, 5);

  // Atmospheric obsidian lighting
  c.radialGlow(210, 140, 480, 99, 102, 241, 0.22);
  c.radialGlow(980, 460, 460, 0, 240, 255, 0.14);
  c.radialGlow(980, 140, 320, 16, 185, 129, 0.08);

  // Subtle architectural vector grid lines
  for (let gx = 96; gx < W; gx += 96) {
    c.strokeCapsule(gx, 32, gx, H - 32, 0.5, 255, 255, 255, 0.035);
  }
  for (let gy = 96; gy < H; gy += 96) {
    c.strokeCapsule(32, gy, W - 32, gy, 0.5, 255, 255, 255, 0.035);
  }

  // Outer obsidian precision card frame
  c.fillRoundRect(42, 42, W - 84, H - 84, 22, 10, 10, 16, 0.84);
  c.strokeRoundRect(42, 42, W - 84, H - 84, 22, 1.5, 255, 255, 255, 0.16);

  // Quantum harmonic waveform decoration on right side
  for (let wave = 0; wave < 3; wave++) {
    const pts = [];
    const baseY = 265 + wave * 34;
    const steps = 110;
    for (let t = 0; t <= steps; t++) {
      const px = 758 + (t / steps) * 356;
      const py = baseY + Math.sin((t / steps) * Math.PI * 4.5 + wave * 1.1) * (22 - wave * 4);
      pts.push([px, py]);
    }
    const col = wave === 0 ? [0, 240, 255] : wave === 1 ? [16, 185, 129] : [99, 102, 241];
    c.strokePolyline(pts, 1.55, col[0], col[1], col[2], 0.42 - wave * 0.08);
    c.fillCircle(pts[28][0], pts[28][1], 3.2, col[0], col[1], col[2], 0.75);
    c.fillCircle(pts[82][0], pts[82][1], 3.2, col[0], col[1], col[2], 0.75);
  }

  // Top row: UM Monogram + Location Signal
  drawMonogram(c, 84, 86, 86);
  drawText(c, 'UTTAR PRADESH, INDIA', 194, 118, 13, 18, 5, 1.5, 168, 174, 192, 0.9);

  // Emerald Rank #1 Verification Pill on Top Right (measured width so zero overflow)
  const pillText = 'GOOGLE #1: QUANTUM SOLVER PRO';
  const pillCharW = 10;
  const pillTrack = 2.8;
  const pillTextW = measureText(pillText, pillCharW, pillTrack);
  const pillW = Math.round(pillTextW + 62);
  const pillX = 1114 - pillW;
  c.fillRoundRect(pillX, 96, pillW, 44, 22, 16, 185, 129, 0.14);
  c.strokeRoundRect(pillX, 96, pillW, 44, 22, 1.2, 16, 185, 129, 0.48);
  c.fillCircle(pillX + 24, 118, 5.2, 16, 185, 129, 1);
  drawText(c, pillText, pillX + 42, 111, pillCharW, 14, pillTrack, 1.35, 110, 231, 183, 1);

  // Monumental Primary Title: UTKARSH MAURYA
  drawText(c, 'UTKARSH', 86, 226, 52, 66, 12, 4.4, 245, 245, 247, 1);
  drawText(c, 'MAURYA', 86, 314, 52, 66, 12, 4.4, 0, 240, 255, 1);

  // Positioning Subhead
  drawText(c, 'WEB DEVELOPER • BUILDER • AUTHOR', 88, 422, 16, 22, 5.5, 1.9, 212, 214, 226, 0.95);

  // Divider hairline
  c.strokeCapsule(86, 474, W - 86, 474, 0.6, 255, 255, 255, 0.12);

  // Bottom Proof Line & Domain
  drawText(c, 'CREATOR OF QUANTUM SOLVER PRO (#1 ON GOOGLE)', 88, 502, 13.5, 19, 4, 1.6, 16, 185, 129, 0.96);
  drawText(c, 'WWW.QUANTUMSOLVERPRO.GT.TC', 88, 538, 12, 16, 4, 1.35, 148, 156, 178, 0.9);

  const outPath = path.join(OUT_DIR, 'og-card.png');
  fs.writeFileSync(outPath, encodePNG(W, H, c.buf));
  console.log(`[generate-assets] Wrote ${outPath} (${W}x${H})`);
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  generateIcon(192, 'icon-192.png');
  generateIcon(512, 'icon-512.png');
  generateOgCard();
}

main();
