import { soundEngine } from './sound-engine.js';

const COMMAND_LIST = [
  'help',
  'whoami',
  'utkforce',
  'quantum',
  'chitrapat',
  'clients',
  'projects',
  'bio',
  'skills',
  'book',
  'contact',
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

  function appendLine(node) {
    output.appendChild(node);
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
            'Available commands:',
            '  whoami     — Name, location, and focus',
            '  utkforce   — UtkForceAI assistant & RAG backend',
            '  quantum    — Quantum Solver Pro (#1 on Google)',
            '  chitrapat  — Cloud video-hosting PWA platform',
            '  clients    — Tiwari Tent House & UT K4 client sites',
            '  projects   — Full list of shipped projects',
            '  bio        — Short story (Termux + hardware + web)',
            '  skills     — Tools & stack I actually use',
            '  book       — The Psychology of Indian Student',
            '  contact    — Jump to the Telegram contact form',
            '  neofetch   — Quick system summary',
            '  clear      — Clear screen'
          ].join('\n')
        );
        break;
      }

      case 'whoami': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'Utkarsh Maurya'));
        block.appendChild(document.createTextNode(' (Naman Maurya)\n'));
        block.appendChild(document.createTextNode('Focus    : Web apps, AI tools, Telegram bots, hardware tinkering\n'));
        block.appendChild(document.createTextNode('Location : Uttar Pradesh, India\n'));
        block.appendChild(document.createTextNode('Builds   : '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/UTKFORCEAI-/', 'UtkForceAI'));
        block.appendChild(document.createTextNode(' • '));
        block.appendChild(createLink('https://www.quantumsolverpro.gt.tc', 'Quantum Solver Pro'));
        block.appendChild(document.createTextNode(' • '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/Chitrapat/', 'Chitrapat'));
        appendLine(block);
        break;
      }

      case 'utkforce':
      case 'ai': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'UtkForceAI — Custom AI Assistant\n'));
        block.appendChild(document.createTextNode('Stack   : FastAPI, RAG context retrieval, Gemini 2.5 Flash, OpenRouter, OpenAI\n'));
        block.appendChild(document.createTextNode('Role    : Handles multimodal image + physics queries & runs inside Quantum Solver Pro\n'));
        block.appendChild(document.createTextNode('Launch  : '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/UTKFORCEAI-/', 'https://utkarshexperiment4-sys.github.io/UTKFORCEAI-/'));
        appendLine(block);
        break;
      }

      case 'quantum': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'Quantum Solver Pro\n'));
        block.appendChild(document.createTextNode('What    : Browser physics & math formula engine (40+ calculators + UtkForceAI widget)\n'));
        block.appendChild(document.createTextNode('Rank    : #1 on Google for "Quantum Solver Pro"\n'));
        block.appendChild(document.createTextNode('App     : '));
        block.appendChild(createLink('https://www.quantumsolverpro.gt.tc', 'https://www.quantumsolverpro.gt.tc'));
        block.appendChild(document.createTextNode('\nGoogle  : '));
        block.appendChild(createLink('https://www.google.com/search?q=Quantum+Solver+Pro', 'Verify #1 Rank ↗'));
        appendLine(block);
        break;
      }

      case 'chitrapat': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'Chitrapat — Cloud Video Platform (PWA)\n'));
        block.appendChild(document.createTextNode('Stack   : Vanilla JS, Firebase Firestore, Cloudinary XHR upload + Service Worker\n'));
        block.appendChild(document.createTextNode('Live    : '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/Chitrapat/', 'https://utkarshexperiment4-sys.github.io/Chitrapat/'));
        appendLine(block);
        break;
      }

      case 'clients':
      case 'tent': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'Client & Web Builds (UT K4 Services)\n'));
        block.appendChild(document.createTextNode('1. Tiwari Tent House (React + TypeScript + WhatsApp) -> '));
        block.appendChild(createLink('https://tiwaritenthouse.vercel.app/', 'tiwaritenthouse.vercel.app ↗'));
        block.appendChild(document.createTextNode('\n2. Samrat Ashoka – The Great (Static web archive)    -> '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/Samrat-Ashoka-/', 'Open Showcase ↗'));
        appendLine(block);
        break;
      }

      case 'projects': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'Shipped Work:\n'));
        block.appendChild(document.createTextNode('1. UtkForceAI              -> '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/UTKFORCEAI-/', 'Launch ↗'));
        block.appendChild(document.createTextNode('\n2. Quantum Solver Pro (#1) -> '));
        block.appendChild(createLink('https://www.quantumsolverpro.gt.tc', 'Launch ↗'));
        block.appendChild(document.createTextNode('\n3. Chitrapat Video PWA     -> '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/Chitrapat/', 'Open ↗'));
        block.appendChild(document.createTextNode('\n4. Tiwari Tent House       -> '));
        block.appendChild(createLink('https://tiwaritenthouse.vercel.app/', 'Open ↗'));
        block.appendChild(document.createTextNode('\n5. Samrat Ashoka           -> '));
        block.appendChild(createLink('https://utkarshexperiment4-sys.github.io/Samrat-Ashoka-/', 'Open ↗'));
        block.appendChild(document.createTextNode('\n6. Telegram Render Bots    -> FastAPI / Python + MongoDB\n'));
        block.appendChild(document.createTextNode('7. The Psychology of Indian Student -> '));
        block.appendChild(createLink('./writing/#psychology-book', 'Book Page →', false));
        appendLine(block);
        break;
      }

      case 'bio': {
        const block = createEl('div', 'term-line');
        block.appendChild(
          document.createTextNode(
            'I started building web apps and Python bots on an Android phone in Termux—fixing circuits and hardware when things broke offline, and shipping web tools online. Read more -> '
          )
        );
        block.appendChild(createLink('#biography', '#biography ↓', false));
        appendLine(block);
        break;
      }

      case 'skills': {
        printText(
          [
            'Tools & Stack:',
            'Frontend   : HTML5, CSS3, Vanilla JS, React, TypeScript, PWAs',
            'AI & Data  : FastAPI, RAG, Gemini / OpenRouter APIs, scikit-learn, MongoDB, Firestore',
            'Automation : Python, Telegram Bot API, Node.js, Render',
            'Workflow   : Termux (Android Linux), Git, GitHub, Cloudflare Workers, Vercel, Hardware repair'
          ].join('\n')
        );
        break;
      }

      case 'book': {
        const block = createEl('div', 'term-line');
        block.appendChild(createEl('span', 'term-accent', 'The Psychology of Indian Student\n'));
        block.appendChild(
          document.createTextNode(
            'A look at exam stress, coaching pressure, comparison, and staying sane as a student in India.\nRead overview -> '
          )
        );
        block.appendChild(createLink('./writing/#psychology-book', './writing/#psychology-book →', false));
        appendLine(block);
        break;
      }

      case 'contact': {
        const block = createEl('div', 'term-line');
        block.appendChild(document.createTextNode('Direct Telegram bot relay is wired below at '));
        block.appendChild(createLink('#contact', '#contact ↓', false));
        appendLine(block);
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        break;
      }

      case 'neofetch': {
        const vp = `${window.innerWidth}x${window.innerHeight}`;
        const host = navigator.platform || 'Browser';
        printText(
          [
            ' _   _ __  __    utkarsh@termux',
            '| | | |  \\/  |   --------------',
            '| |_| | |\\/| |   Base     : Uttar Pradesh, IN',
            ' \\___/|_|  |_|   Projects : UtkForceAI, Quantum Solver Pro, Chitrapat',
            `                 Viewport : ${vp} (${host})`,
            '                 Contact  : Telegram bot ready (#contact)'
          ].join('\n'),
          'term-line term-accent'
        );
        break;
      }

      case 'clear': {
        output.innerHTML = '';
        printText('Cleared. Type "help" for commands.', 'term-line term-muted');
        break;
      }

      default: {
        printText(`command not found: ${cmd}. Try "help".`, 'term-line term-muted');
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
      runCommand(chip.dataset.termCmd);
      input.focus({ preventScroll: true });
    });
  });

  // Quick non-blocking boot output
  const bootCmd = 'whoami';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    runCommand(bootCmd, true);
  } else {
    let idx = 0;
    const timer = setInterval(() => {
      idx++;
      input.value = bootCmd.slice(0, idx);
      if (idx >= bootCmd.length) {
        clearInterval(timer);
        setTimeout(() => {
          input.value = '';
          runCommand(bootCmd, true);
        }, 120);
      }
    }, 50);
  }
}

document.addEventListener('DOMContentLoaded', initTerminal);
