import { soundEngine } from './sound-engine.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const NODES = [
  {
    id: 'utkarsh',
    label: 'Utkarsh Maurya',
    short: 'UM',
    role: 'Central Entity • Web Developer & Author',
    category: 'PRIMARY ENTITY',
    x: 340,
    y: 210,
    r: 34,
    color: '#00f0ff',
    summary:
      'Self-taught developer, systems builder, and author from Uttar Pradesh, India (also known as Naman Maurya). Engineers high-speed browser utilities, cloud automation bots, and technical SEO architectures.',
    tags: ['Uttar Pradesh, IN', 'First Principles', 'Systems Builder'],
    ctaText: 'Read Full Biography',
    ctaHref: './about/',
    external: false
  },
  {
    id: 'quantum',
    label: 'Quantum Solver Pro',
    short: '#1',
    role: 'Flagship Web App • #1 on Google',
    category: 'RANKED #1 GOOGLE',
    x: 155,
    y: 95,
    r: 26,
    color: '#10b981',
    summary:
      'Browser-native physics and scientific calculation web application engineered from scratch. Achieved the #1 organic Google ranking for "Quantum Solver Pro".',
    tags: ['www.quantumsolverpro.gt.tc', '#1 Google Rank', 'Zero Install'],
    ctaText: 'Launch Quantum Solver Pro ↗',
    ctaHref: 'https://www.quantumsolverpro.gt.tc',
    external: true
  },
  {
    id: 'ashoka',
    label: 'Samrat Ashoka',
    short: 'SA',
    role: 'Historical Digital Showcase',
    category: 'GITHUB PAGES',
    x: 525,
    y: 92,
    r: 23,
    color: '#f59e0b',
    summary:
      'Structured historical showcase presenting the legacy and edicts of Emperor Ashoka through semantic HTML5, clean editorial prose, and GitHub Pages deployment.',
    tags: ['HTML5', 'CSS3', 'GitHub Pages'],
    ctaText: 'Open Samrat Ashoka ↗',
    ctaHref: 'https://utkarshexperiment4-sys.github.io/Samrat-Ashoka-/',
    external: true
  },
  {
    id: 'telegram',
    label: 'Telegram Bot',
    short: 'BOT',
    role: 'Cloud Automation Architecture',
    category: 'PYTHON + MONGODB',
    x: 560,
    y: 230,
    r: 23,
    color: '#6366f1',
    summary:
      'Automated Telegram bot engineered in Python with persistent MongoDB document storage and continuous deployment on Render.',
    tags: ['Python', 'Telegram Bot API', 'MongoDB', 'Render'],
    ctaText: 'View Architecture Case Study',
    ctaHref: './projects/#telegram-bot',
    external: false
  },
  {
    id: 'book',
    label: 'Psychology Book',
    short: 'BK',
    role: 'The Psychology of Indian Student',
    category: 'AUTHORSHIP',
    x: 505,
    y: 345,
    r: 24,
    color: '#10b981',
    summary:
      'Authored book examining academic mindset, competitive exam conditioning, comparison loops, and student psychological resilience in India.',
    tags: ['Book', '2026', 'Student Mindset'],
    ctaText: 'Explore Book Overview',
    ctaHref: './writing/#psychology-book',
    external: false
  },
  {
    id: 'frontend',
    label: 'Frontend & SEO',
    short: 'SEO',
    role: 'Zero-Framework Architecture & Core Web Vitals',
    category: 'WEB STANDARDS',
    x: 135,
    y: 240,
    r: 23,
    color: '#00f0ff',
    summary:
      'Handcrafted semantic HTML5, fluid CSS tokens, modular ES2024 JavaScript, entity-linked JSON-LD Knowledge Graphs, and Core Web Vitals optimization.',
    tags: ['CLS 0.000', 'JSON-LD @graph', 'WCAG 2.2 AA'],
    ctaText: 'Read SEO Essay',
    ctaHref: './writing/#article-seo',
    external: false
  },
  {
    id: 'backend',
    label: 'Python & MongoDB',
    short: 'DB',
    role: 'Backend Scripting & Persistence',
    category: 'DATA & APIs',
    x: 340,
    y: 356,
    r: 22,
    color: '#6366f1',
    summary:
      'Stateless Python services paired with MongoDB schema modeling, REST endpoints, and reliable cloud deployments.',
    tags: ['Python 3', 'MongoDB', 'REST APIs'],
    ctaText: 'See Backend Case Study',
    ctaHref: './projects/#telegram-bot',
    external: false
  },
  {
    id: 'termux',
    label: 'Termux CLI',
    short: 'CLI',
    role: 'Mobile-First Linux Engineering Workflow',
    category: 'LINUX ON ANDROID',
    x: 185,
    y: 345,
    r: 23,
    color: '#00f0ff',
    summary:
      'Complete command-line software engineering inside Termux on Android—Git, Python, Node.js, local HTTP servers, and cloud shipping without a workstation.',
    tags: ['Termux', 'Git CLI', 'Linux'],
    ctaText: 'Read Termux Guide',
    ctaHref: './writing/#article-termux',
    external: false
  }
];

const EDGES = [
  ['utkarsh', 'quantum'],
  ['utkarsh', 'ashoka'],
  ['utkarsh', 'telegram'],
  ['utkarsh', 'book'],
  ['utkarsh', 'frontend'],
  ['utkarsh', 'backend'],
  ['utkarsh', 'termux'],
  ['quantum', 'frontend'],
  ['telegram', 'backend'],
  ['termux', 'frontend'],
  ['termux', 'backend']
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

  let selectedId = 'quantum';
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
    kicker.textContent = `NODE // ${node.category}`;
    top.appendChild(kicker);

    const title = document.createElement('h3');
    title.style.marginTop = '0.55rem';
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
    desc.style.marginTop = '0.85rem';
    desc.textContent = node.summary;
    top.appendChild(desc);

    const tagRow = document.createElement('div');
    tagRow.className = 'tag-row';
    tagRow.style.marginTop = '1rem';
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
    bottom.style.gap = '0.75rem';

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
    hint.textContent = 'Tip: Click, Tab, or drag any graph node to inspect connections.';
    bottom.appendChild(hint);

    inspector.appendChild(top);
    inspector.appendChild(bottom);
  }

  function updateGeometry() {
    for (const edge of edgeEls) {
      const a = byId.get(edge.aId);
      const b = byId.get(edge.bId);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - 18;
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
      if (ring) {
        ring.setAttribute('stroke-width', n.id === selectedId ? '2.8' : '1.4');
      }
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
      if (moving || draggingId) {
        settleRaf = requestAnimationFrame(step);
      } else {
        settleRaf = null;
      }
    };
    settleRaf = requestAnimationFrame(step);
  }

  function clientToSvg(clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / (rect.width || 1)) * 680;
    const y = ((clientY - rect.top) / (rect.height || 1)) * 420;
    return {
      x: Math.max(42, Math.min(638, x)),
      y: Math.max(42, Math.min(378, y))
    };
  }

  for (const n of state) {
    const g = svgEl('g', {
      class: 'kg-node',
      tabindex: '0',
      role: 'button',
      'aria-label': `${n.label}: ${n.role}`
    });

    const glow = svgEl('circle', {
      r: n.r + 7,
      fill: n.color,
      'fill-opacity': '0.12'
    });
    const body = svgEl('circle', {
      class: 'kg-ring',
      r: n.r,
      fill: '#0e0e14',
      stroke: n.color,
      'stroke-width': '1.6'
    });
    const badge = svgEl('text', {
      y: 4,
      fill: n.color,
      'font-family': 'monospace',
      'font-size': n.id === 'utkarsh' ? '14' : '11',
      'font-weight': '700',
      'text-anchor': 'middle',
      'pointer-events': 'none'
    });
    badge.textContent = n.short;

    const label = svgEl('text', {
      class: 'kg-label',
      y: n.r + 16
    });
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
        try {
          g.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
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

  selectNode('quantum', false);
}

document.addEventListener('DOMContentLoaded', initKnowledgeGraph);
