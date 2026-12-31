import { soundEngine } from './sound-engine.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const NODES = [
  {
    id: 'utkarsh',
    label: 'Utkarsh Maurya',
    short: 'UM',
    role: 'Web Developer, AI & Systems Builder',
    category: 'DEVELOPER',
    x: 340,
    y: 210,
    r: 33,
    color: '#38bdf8',
    summary:
      'Self-taught builder from Uttar Pradesh, India (also known as Naman Maurya). Builds fast web apps, AI assistants, Telegram bots, and repairs electronics/hardware.',
    tags: ['Uttar Pradesh, IN', 'Termux CLI', 'Hardware & Software'],
    ctaText: 'Read Biography',
    ctaHref: './about/',
    external: false
  },
  {
    id: 'utkforce',
    label: 'UtkForceAI',
    short: 'AI',
    role: 'Custom AI Assistant (RAG + Multimodal)',
    category: 'AI PLATFORM',
    x: 155,
    y: 92,
    r: 26,
    color: '#38bdf8',
    summary:
      'FastAPI AI assistant supporting RAG context retrieval, image + text prompts, Gemini 2.5 Flash, OpenRouter open models, and OpenAI. Embedded directly inside Quantum Solver Pro.',
    tags: ['FastAPI', 'RAG', 'Gemini / OpenRouter'],
    ctaText: 'Launch UtkForceAI ↗',
    ctaHref: 'https://utkarshexperiment4-sys.github.io/UTKFORCEAI-/',
    external: true
  },
  {
    id: 'quantum',
    label: 'Quantum Solver Pro',
    short: '#1',
    role: 'Physics & Formula Engine (#1 Google)',
    category: 'WEB APP',
    x: 520,
    y: 92,
    r: 25,
    color: '#10b981',
    summary:
      'Browser-based physics and math calculator with 40+ formulas and the embedded UtkForceAI Physics Assistant. Ranks #1 organically on Google.',
    tags: ['40+ Formulas', '#1 on Google', 'Zero Install'],
    ctaText: 'Open Quantum Solver Pro ↗',
    ctaHref: 'https://www.quantumsolverpro.gt.tc',
    external: true
  },
  {
    id: 'chitrapat',
    label: 'Chitrapat 2.5',
    short: 'VID',
    role: 'Rebuilt Cloud Video PWA',
    category: 'VIDEO PWA 2.5',
    x: 565,
    y: 225,
    r: 24,
    color: '#38bdf8',
    summary:
      'Cleanly rebuilt 2.5 version of my video-hosting PWA: modular ES6 code, drag-and-drop Cloudinary uploads with speed/cancel support, QR sharing, Firestore rules, and offline demo fallback.',
    tags: ['PWA 2.5', 'ES Modules', 'Cloudinary + Firestore'],
    ctaText: 'Open Chitrapat 2.5 ↗',
    ctaHref: 'https://u75622807-sketch.github.io/Chitrapat-New/',
    external: true
  },
  {
    id: 'clients',
    label: 'Tiwari Tent House',
    short: 'WEB',
    role: 'Client Work (UT K4 Services)',
    category: 'CLIENT BUILD',
    x: 510,
    y: 345,
    r: 23,
    color: '#f59e0b',
    summary:
      'Live business website built under UT K4 Services using React and TypeScript with service showcase galleries and instant WhatsApp booking.',
    tags: ['React + TS', 'Vercel', 'UT K4 Services'],
    ctaText: 'Visit Tiwari Tent House ↗',
    ctaHref: 'https://tiwaritenthouse.vercel.app/',
    external: true
  },
  {
    id: 'telegram',
    label: 'Telegram Bots',
    short: 'BOT',
    role: 'Python / FastAPI + MongoDB on Render',
    category: 'AUTOMATION',
    x: 340,
    y: 358,
    r: 23,
    color: '#818cf8',
    summary:
      'Automated Telegram bots and form-relay services running Python/FastAPI and MongoDB on Render—including the live contact relay wired into this site.',
    tags: ['Python', 'FastAPI', 'MongoDB', 'Render'],
    ctaText: 'Message via Bot ↓',
    ctaHref: '#contact',
    external: false
  },
  {
    id: 'book',
    label: 'Psychology Book',
    short: 'BK',
    role: 'The Psychology of Indian Student',
    category: 'WRITING',
    x: 170,
    y: 342,
    r: 23,
    color: '#10b981',
    summary:
      'Book and essays on student mindset, exam stress, coaching pressure, and building genuine focus without burning out.',
    tags: ['Book', 'Student Mindset', 'Essays'],
    ctaText: 'Read Overview',
    ctaHref: './writing/#psychology-book',
    external: false
  },
  {
    id: 'termux',
    label: 'Termux & Hardware',
    short: 'CLI',
    role: 'Mobile CLI + Electronics Tinkering',
    category: 'FOUNDATION',
    x: 120,
    y: 225,
    r: 22,
    color: '#94a3b8',
    summary:
      'Shipping production code directly from Termux on Android alongside practical electronics repair and circuit debugging.',
    tags: ['Termux', 'Git', 'Circuit Repair'],
    ctaText: 'Read Story',
    ctaHref: './about/',
    external: false
  }
];

const EDGES = [
  ['utkarsh', 'utkforce'],
  ['utkarsh', 'quantum'],
  ['utkarsh', 'chitrapat'],
  ['utkarsh', 'clients'],
  ['utkarsh', 'telegram'],
  ['utkarsh', 'book'],
  ['utkarsh', 'termux'],
  ['utkforce', 'quantum'],
  ['termux', 'telegram'],
  ['termux', 'chitrapat']
];

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function initKnowledgeGraph() {
  const svg = document.getElementById('kg-svg');
  const inspector = document.getElementById('kg-inspector');
  if (!svg || !inspector) return;

  const state = NODES.map((n) => ({
    ...n,
    ax: n.x,
    ay: n.y,
    vx: 0,
    vy: 0
  }));
  const byId = new Map(state.map((n) => [n.id, n]));

  let selectedId = 'utkforce';
  let draggingId = null;
  let settleRaf = null;

  const edgesLayer = svgEl('g', { class: 'kg-edges-layer' });
  const nodesLayer = svgEl('g', { class: 'kg-nodes-layer' });
  svg.appendChild(edgesLayer);
  svg.appendChild(nodesLayer);

  const edgeEls = EDGES.map(([aId, bId]) => {
    const path = svgEl('path', { class: 'kg-edge' });
    edgesLayer.appendChild(path);
    return { aId, bId, el: path };
  });

  const nodeEls = new Map();

  function renderInspector(node) {
    inspector.innerHTML = '';

    const top = document.createElement('div');
    const kicker = document.createElement('span');
    kicker.className = 'signal-kicker';
    kicker.textContent = node.category;
    top.appendChild(kicker);

    const title = document.createElement('h3');
    title.style.marginTop = '0.5rem';
    title.textContent = node.label;
    top.appendChild(title);

    const role = document.createElement('p');
    role.style.fontFamily = 'var(--font-mono)';
    role.style.fontSize = '0.8125rem';
    role.style.color = 'var(--accent-emerald)';
    role.style.marginTop = '0.25rem';
    role.textContent = node.role;
    top.appendChild(role);

    const desc = document.createElement('p');
    desc.style.marginTop = '0.8rem';
    desc.textContent = node.summary;
    top.appendChild(desc);

    const tagRow = document.createElement('div');
    tagRow.className = 'tag-row';
    tagRow.style.marginTop = '0.9rem';
    node.tags.forEach((t) => {
      const pill = document.createElement('span');
      pill.className = 'tag-pill';
      pill.textContent = t;
      tagRow.appendChild(pill);
    });
    top.appendChild(tagRow);

    const bottom = document.createElement('div');
    bottom.style.display = 'flex';
    bottom.style.flexDirection = 'column';
    bottom.style.gap = '0.65rem';

    const cta = document.createElement('a');
    cta.className = 'btn btn-primary';
    cta.href = node.ctaHref;
    cta.textContent = node.ctaText;
    if (node.external) {
      cta.target = '_blank';
      cta.rel = 'noopener noreferrer';
    }
    bottom.appendChild(cta);

    const hint = document.createElement('span');
    hint.style.fontFamily = 'var(--font-mono)';
    hint.style.fontSize = '0.75rem';
    hint.style.color = 'var(--text-muted)';
    hint.textContent = 'Click or drag any node to see how projects connect.';
    bottom.appendChild(hint);

    inspector.appendChild(top);
    inspector.appendChild(bottom);
  }

  function updateGeometry() {
    for (const edge of edgeEls) {
      const a = byId.get(edge.aId);
      const b = byId.get(edge.bId);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - 16;
      edge.el.setAttribute('d', `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`);

      const connected = edge.aId === selectedId || edge.bId === selectedId;
      edge.el.classList.toggle('is-active', connected);
      edge.el.classList.toggle('is-dimmed', !connected);
    }

    const neighborIds = new Set([selectedId]);
    for (const [aId, bId] of EDGES) {
      if (aId === selectedId) neighborIds.add(bId);
      if (bId === selectedId) neighborIds.add(aId);
    }

    for (const n of state) {
      const g = nodeEls.get(n.id);
      if (!g) continue;
      g.setAttribute('transform', `translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`);
      g.classList.toggle('is-dimmed', !neighborIds.has(n.id));
      const ring = g.querySelector('.kg-ring');
      if (ring) ring.setAttribute('stroke-width', n.id === selectedId ? '2.5' : '1.4');
    }
  }

  function selectNode(id, playAudio = true) {
    const node = byId.get(id);
    if (!node) return;
    selectedId = id;
    updateGeometry();
    renderInspector(node);
    if (playAudio) soundEngine.playClick();
  }

  function startSpringSettle() {
    if (settleRaf) return;
    const step = () => {
      let moving = false;
      for (const n of state) {
        if (n.id === draggingId) continue;
        const dx = n.ax - n.x;
        const dy = n.ay - n.y;
        n.vx = (n.vx + dx * 0.08) * 0.78;
        n.vy = (n.vy + dy * 0.08) * 0.78;
        n.x += n.vx;
        n.y += n.vy;
        if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25 || Math.abs(n.vx) > 0.1 || Math.abs(n.vy) > 0.1) {
          moving = true;
        } else {
          n.x = n.ax;
          n.y = n.ay;
          n.vx = 0;
          n.vy = 0;
        }
      }
      updateGeometry();
      if (moving || draggingId) settleRaf = requestAnimationFrame(step);
      else settleRaf = null;
    };
    settleRaf = requestAnimationFrame(step);
  }

  function clientToSvg(clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / (rect.width || 1)) * 680;
    const y = ((clientY - rect.top) / (rect.height || 1)) * 420;
    return { x: Math.max(42, Math.min(638, x)), y: Math.max(42, Math.min(378, y)) };
  }

  for (const n of state) {
    const g = svgEl('g', {
      class: 'kg-node',
      tabindex: '0',
      role: 'button',
      'aria-label': `${n.label}: ${n.role}`
    });

    const glow = svgEl('circle', { r: n.r + 5, fill: n.color, 'fill-opacity': '0.09' });
    const body = svgEl('circle', {
      class: 'kg-ring',
      r: n.r,
      fill: '#0e0e14',
      stroke: n.color,
      'stroke-width': '1.5'
    });
    const badge = svgEl('text', {
      y: 4,
      fill: n.color,
      'font-family': 'monospace',
      'font-size': n.id === 'utkarsh' ? '13' : '10.5',
      'font-weight': '700',
      'text-anchor': 'middle',
      'pointer-events': 'none'
    });
    badge.textContent = n.short;

    const label = svgEl('text', { class: 'kg-label', y: n.r + 16 });
    label.textContent = n.label;

    g.appendChild(glow);
    g.appendChild(body);
    g.appendChild(badge);
    g.appendChild(label);

    g.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      draggingId = n.id;
      selectNode(n.id, true);
      if (g.setPointerCapture) {
        try { g.setPointerCapture(e.pointerId); } catch {}
      }
      startSpringSettle();
    });

    g.addEventListener('pointermove', (e) => {
      if (draggingId !== n.id) return;
      const pt = clientToSvg(e.clientX, e.clientY);
      n.x = pt.x;
      n.y = pt.y;
      updateGeometry();
    });

    const release = () => {
      if (draggingId === n.id) {
        draggingId = null;
        startSpringSettle();
      }
    };
    g.addEventListener('pointerup', release);
    g.addEventListener('pointercancel', release);

    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectNode(n.id, true);
      }
    });

    g.addEventListener('focus', () => selectNode(n.id, false));
    nodesLayer.appendChild(g);
    nodeEls.set(n.id, g);
  }

  selectNode('utkforce', false);
}

document.addEventListener('DOMContentLoaded', initKnowledgeGraph);
