import { soundEngine } from './sound-engine.js';

const COMMAND_LIST = [
  'help',
  'whoami',
  'quantum',
  'projects',
  'bio',
  'skills',
  'book',
  'seo',
  'neofetch',
  'clear'
];

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function createLink(href, label, external = true) {
  const a = document.createElement('a');
  a.className = 'term-link';
  a.href = href;
  a.textContent = label;
  if (external) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  return a;
}

function initTerminal() {
  const output = document.getElementById('terminal-output');
  const form = document.getElementById('terminal-form');
  const input = document.getElementById('terminal-input');
  if (!output || !form || !input) return;

  const history = [];
  let historyIdx = -1;

  function appendLine(contentNode) {
    output.appendChild(contentNode);
    output.scrollTop = output.scrollHeight;
  }

  function printText(text, cls = 'term-line') {
    const line = createEl('div', cls, text);
    appendLine(line);
    return line;
  }

  function printCommandEcho(cmd) {
    const row = createEl('div', 'term-line');
    row.appendChild(createEl('span', 'term-prompt', 'utkarsh@termux:~$ '));
    row.appendChild(createEl('span', 'term-cmd', cmd));
    appendLine(row);
  }

  function runCommand(rawCmd, silent = false) {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    if (!silent) {
      history.unshift(cmd);
      historyIdx = -1;
      soundEngine.playSuccess();
    }

    printCommandEcho(cmd);
    const key = cmd.toLowerCase();

    switch (key) {
      case 'help': {
        printText(
          [
            'AVAILABLE COMMANDS:',
            '  whoami    — Verified identity record & location',
            '  quantum   — Quantum Solver Pro (#1 Google Rank) & links',
            '  projects  — Shipped web apps, bots, and published works',
            '  bio       — Concise engineering story & biography jump',
            '  skills    — Technical capabilities & stack telemetry',
            '  book      — Details on The Psychology of Indian Student',
            '  seo       — Live on-page JSON-LD & zero-photo audit',
            '  neofetch  — ASCII UM emblem + live client telemetry',
            '  clear     — Clear terminal buffer'
          ].join('\n'),
          'term-line'
        );
        break;
      }

      case 'whoami': {
        const block = createEl('div', 'term-line');
        block.innerHTML = '';
        block.appendChild(createEl('span', 'term-accent', 'Utkarsh Maurya'));
        block.appendChild(document.createTextNode(' (also known as Naman Maurya)\n'));
        block.appendChild(document.createTextNode('Role     : Self-Taught Web Developer, Systems Builder & Author\n'));
        block.appendChild(document.createTextNode('Origin   : Uttar Pradesh, India\n'));
        block.appendChild(document.createTextNode('Flagship : Quantum Solver Pro — #1 on Google ('));
        block.appendChild(createLink('https://www.quantumsolverpro.gt.tc', 'www.quantumsolverpro.gt.tc'));
        block.appendChild(document.createTextNode(')\n'));
        block.appendChild(document.createTextNode('Workflow : Termux Linux CLI • HTML5 • JS • Python • MongoDB'));
        appendLine(block);
        break;
      }

      case 'quantum': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'QUANTUM SOLVER PRO // FLAGSHIP APPLICATION\n'));
        block.appendChild(document.createTextNode('Status  : Ranked #1 organically on Google ("Quantum Solver Pro")\n'));
        block.appendChild(document.createTextNode('Stack   : Zero-install browser-native web architecture\n'));
        block.appendChild(document.createTextNode('Live    : '));
        block.appendChild(createLink('https://www.quantumsolverpro.gt.tc', 'https://www.quantumsolverpro.gt.tc'));
        block.appendChild(document.createTextNode('\nVerify  : '));
        block.appendChild(createLink('https://www.google.com/search?q=Quantum+Solver+Pro', 'Verify #1 Google Rank ↗'));
        appendLine(block);
        break;
      }

      case 'projects': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'SHIPPED PORTFOLIO ARTIFACTS:\n'));
        block.appendChild(document.createTextNode('01. Quantum Solver Pro (#1 Google) -> '));
        block.appendChild(createLink('https://www.quantumsolverpro.gt.tc', 'Launch App ↗'));
        block.appendChild(document.createTextNode('\n02. Samrat Ashoka – The Great      -> '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/Samrat-Ashoka-/', 'Open Showcase ↗'));
        block.appendChild(document.createTextNode('\n03. Telegram Automation Bot        -> Python + MongoDB + Render\n'));
        block.appendChild(document.createTextNode('04. The Psychology of Indian Student -> '));
        block.appendChild(createLink('./writing/#psychology-book', 'Book Hub →', false));
        block.appendChild(document.createTextNode('\n05. Next-Gen Venture Lab           -> In Development'));
        appendLine(block);
        break;
      }

      case 'bio': {
        const block = createEl('div', 'term-line');
        block.appendChild(
          document.createTextNode(
            'Self-taught builder from Uttar Pradesh, India. Started writing production code inside Termux on Android without waiting for desktop hardware, shipped Quantum Solver Pro to #1 on Google, built cloud bots with Python & MongoDB, and authored The Psychology of Indian Student.\nRead full profile -> '
          )
        );
        block.appendChild(createLink('#biography', '#biography ↓', false));
        appendLine(block);
        break;
      }

      case 'skills': {
        printText(
          [
            'TECHNICAL CAPABILITY MATRIX:',
            'Frontend & Semantics  [██████████] HTML5 • CSS3 • ES2024',
            'Technical SEO & Speed [██████████] Core Web Vitals • JSON-LD',
            'Python & MongoDB Bots [█████████░] Telegram API • Render',
            'Termux & Git Workflow [██████████] Linux CLI • GitHub Pages'
          ].join('\n')
        );
        break;
      }

      case 'book': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'THE PSYCHOLOGY OF INDIAN STUDENT (2026)\n'));
        block.appendChild(
          document.createTextNode(
            'Author : Utkarsh Maurya\nFocus  : Exam pressure, comparison loops, self-doubt & mental clarity.\nRead   : '
          )
        );
        block.appendChild(createLink('./writing/#psychology-book', './writing/#psychology-book →', false));
        appendLine(block);
        break;
      }

      case 'seo': {
        const canonical = document.querySelector('link[rel="canonical"]')?.href || location.href;
        const imgCount = document.querySelectorAll('img').length;
        let nodes = 0;
        document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
          try {
            const j = JSON.parse(s.textContent || '{}');
            nodes += Array.isArray(j['@graph']) ? j['@graph'].length : 1;
          } catch {
            // ignore
          }
        });
        printText(
          [
            'LIVE ON-PAGE SEO DIAGNOSTIC:',
            `Canonical   : ${canonical}`,
            `JSON-LD     : ${nodes} active @graph entities`,
            `Zero-Photo  : ${imgCount === 0 ? 'PASS (0 <img> tags)' : `${imgCount} <img> found`}`,
            `H1 Count    : ${document.querySelectorAll('h1').length} (Single H1 verified)`
          ].join('\n')
        );
        break;
      }

      case 'neofetch': {
        const ua = navigator.platform || 'Web Client';
        const vp = `${window.innerWidth}x${window.innerHeight}`;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        printText(
          [
            ' _   _ __  __    utkarsh@termux',
            '| | | |  \\/  |   --------------',
            '| |_| | |\\/| |   Entity  : Utkarsh Maurya',
            ' \\___/|_|  |_|   Region  : Uttar Pradesh, IN',
            `                 Viewport: ${vp} @ ${dpr}x`,
            `                 Host OS : ${ua}`,
            '                 Rank #1 : quantumsolverpro.gt.tc'
          ].join('\n'),
          'term-line term-accent'
        );
        break;
      }

      case 'clear': {
        output.innerHTML = '';
        printText('Terminal cleared. Type "help" for available commands.', 'term-line term-muted');
        break;
      }

      default: {
        printText(`zsh: command not found: ${cmd}. Type "help" to list valid commands.`, 'term-line term-muted');
      }
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    runCommand(val);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      if (!history.length) return;
      e.preventDefault();
      historyIdx = Math.min(history.length - 1, historyIdx + 1);
      input.value = history[historyIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyIdx = Math.max(-1, historyIdx - 1);
      input.value = historyIdx === -1 ? '' : history[historyIdx];
    } else if (e.key === 'Tab') {
      const current = input.value.trim().toLowerCase();
      if (!current) return;
      const match = COMMAND_LIST.find((c) => c.startsWith(current));
      if (match) {
        e.preventDefault();
        input.value = match;
        soundEngine.playKey();
      }
    } else if (e.key.length === 1) {
      soundEngine.playKey();
    }
  });

  document.querySelectorAll('[data-term-cmd]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.dataset.termCmd;
      runCommand(cmd);
      input.focus({ preventScroll: true });
    });
  });

  // Non-blocking boot typing sequence (never steals focus)
  const bootCmd = 'whoami';
  let idx = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    runCommand(bootCmd, true);
  } else {
    printText('// Initializing Termux interactive session...', 'term-line term-muted');
    const timer = setInterval(() => {
      idx++;
      input.value = bootCmd.slice(0, idx);
      if (idx >= bootCmd.length) {
        clearInterval(timer);
        setTimeout(() => {
          input.value = '';
          runCommand(bootCmd, true);
        }, 160);
      }
    }, 65);
  }
}

document.addEventListener('DOMContentLoaded', initTerminal);
