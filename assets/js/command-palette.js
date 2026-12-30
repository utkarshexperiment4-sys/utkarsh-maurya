import { soundEngine } from './sound-engine.js';
import { copyToClipboard, showToast } from './main.js';

function getRootPrefix() {
  return document.documentElement.dataset.root || './';
}

function buildCommands() {
  const root = getRootPrefix();
  return [
    {
      id: 'home',
      title: 'Navigate to Home',
      category: 'PAGE',
      keywords: 'home index top utkarsh maurya',
      run: () => {
        window.location.href = root;
      }
    },
    {
      id: 'about',
      title: 'Extended Biography & Press Fact Sheet',
      category: 'PAGE',
      keywords: 'about biography story naman maurya press pdf',
      run: () => {
        window.location.href = `${root}about/`;
      }
    },
    {
      id: 'projects',
      title: 'Projects & Engineering Case Studies',
      category: 'PAGE',
      keywords: 'projects case studies quantum samrat bot',
      run: () => {
        window.location.href = `${root}projects/`;
      }
    },
    {
      id: 'writing',
      title: 'Writing, Book & Technical Essays',
      category: 'PAGE',
      keywords: 'writing book essays psychology indian student termux seo',
      run: () => {
        window.location.href = `${root}writing/`;
      }
    },
    {
      id: 'quantum',
      title: 'Open Quantum Solver Pro (www.quantumsolverpro.gt.tc)',
      category: 'LIVE APP #1',
      keywords: 'quantum solver pro app physics launch live',
      run: () => {
        window.open('https://www.quantumsolverpro.gt.tc', '_blank', 'noopener');
      }
    },
    {
      id: 'google-rank',
      title: 'Verify #1 Google Rank for Quantum Solver Pro',
      category: 'VERIFY SEO',
      keywords: 'google search rank 1 verify quantum solver pro',
      run: () => {
        window.open('https://www.google.com/search?q=Quantum+Solver+Pro', '_blank', 'noopener,noreferrer');
      }
    },
    {
      id: 'samrat',
      title: 'Open Samrat Ashoka – The Great Project',
      category: 'SHOWCASE',
      keywords: 'samrat ashoka history github pages',
      run: () => {
        window.open('https://utkarshexperiment4-sys.github.io/Samrat-Ashoka-/', '_blank', 'noopener');
      }
    },
    {
      id: 'terminal',
      title: 'Focus Interactive Terminal CLI',
      category: 'ACTION',
      keywords: 'terminal cli shell whoami neofetch',
      run: () => {
        const term = document.getElementById('terminal-input');
        if (term) {
          term.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => term.focus(), 200);
        } else {
          window.location.href = `${root}#terminal`;
        }
      }
    },
    {
      id: 'copy-url',
      title: 'Copy Portfolio Canonical URL',
      category: 'CLIPBOARD',
      keywords: 'copy url share link canonical',
      run: () => {
        const canonical = document.querySelector('link[rel="canonical"]')?.href || window.location.href;
        copyToClipboard(canonical, 'Portfolio URL copied');
      }
    },
    {
      id: 'copy-summary',
      title: 'Copy Canonical Identity Summary',
      category: 'CLIPBOARD',
      keywords: 'copy bio identity summary citation',
      run: () => {
        const text =
          'Utkarsh Maurya (also known as Naman Maurya) — Web Developer, Systems Builder, and Author from Uttar Pradesh, India. Creator of Quantum Solver Pro (#1 on Google: https://www.quantumsolverpro.gt.tc).';
        copyToClipboard(text, 'Canonical identity summary copied');
      }
    },
    {
      id: 'toggle-sound',
      title: 'Toggle Micro-Sounds',
      category: 'PREFERENCE',
      keywords: 'sound audio mute unmute waveform',
      run: () => {
        const enabled = soundEngine.toggle();
        const btn = document.getElementById('sound-toggle');
        if (btn) btn.setAttribute('aria-pressed', String(enabled));
        showToast(enabled ? 'Micro-sounds enabled' : 'Micro-sounds muted');
      }
    },
    {
      id: 'toggle-contrast',
      title: 'Toggle High-Contrast Focus Mode',
      category: 'ACCESSIBILITY',
      keywords: 'contrast accessibility high focus theme',
      run: () => {
        const active = document.documentElement.classList.toggle('high-contrast');
        showToast(active ? 'High-contrast focus enabled' : 'Standard obsidian contrast restored');
      }
    }
  ];
}

function fuzzyMatch(query, target) {
  if (!query) return true;
  const q = query.toLowerCase().trim();
  const hay = target.toLowerCase();
  if (hay.includes(q)) return true;
  let qi = 0;
  for (let i = 0; i < hay.length && qi < q.length; i++) {
    if (hay[i] === q[qi]) qi++;
  }
  return qi === q.length;
}

function initCommandPalette() {
  const backdrop = document.getElementById('palette-backdrop');
  const input = document.getElementById('palette-input');
  const list = document.getElementById('palette-list');
  const closeBtn = document.getElementById('palette-close');
  if (!backdrop || !input || !list) return;

  const commands = buildCommands();
  let filtered = [...commands];
  let activeIndex = 0;
  let previousFocus = null;

  function render() {
    list.innerHTML = '';
    if (!filtered.length) {
      const empty = document.createElement('li');
      empty.style.padding = '1rem';
      empty.style.color = 'var(--text-muted)';
      empty.style.fontFamily = 'var(--font-mono)';
      empty.style.fontSize = '0.875rem';
      empty.textContent = 'No matching actions found.';
      list.appendChild(empty);
      return;
    }

    filtered.forEach((cmd, index) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-option';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(index === activeIndex));

      const left = document.createElement('span');
      left.textContent = cmd.title;
      const right = document.createElement('span');
      right.className = 'palette-option-cat';
      right.textContent = cmd.category;

      btn.appendChild(left);
      btn.appendChild(right);
      btn.addEventListener('click', () => execute(cmd));
      btn.addEventListener('mousemove', () => {
        if (activeIndex !== index) {
          activeIndex = index;
          updateSelection();
        }
      });

      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function updateSelection() {
    const options = list.querySelectorAll('.palette-option');
    options.forEach((opt, i) => {
      opt.setAttribute('aria-selected', String(i === activeIndex));
      if (i === activeIndex) {
        opt.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function execute(cmd) {
    close();
    soundEngine.playSuccess();
    cmd.run();
  }

  function open() {
    previousFocus = document.activeElement;
    filtered = [...commands];
    activeIndex = 0;
    input.value = '';
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    render();
    soundEngine.playClick();
    input.focus();
  }

  function close() {
    backdrop.hidden = true;
    document.body.style.overflow = '';
    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }
  }

  document.querySelectorAll('[data-open-palette]').forEach((trigger) => {
    trigger.addEventListener('click', open);
  });

  if (closeBtn) closeBtn.addEventListener('click', close);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  input.addEventListener('input', () => {
    const q = input.value;
    filtered = commands.filter((c) => fuzzyMatch(q, `${c.title} ${c.category} ${c.keywords}`));
    activeIndex = 0;
    render();
  });

  backdrop.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length) {
        activeIndex = (activeIndex + 1) % filtered.length;
        updateSelection();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length) {
        activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
        updateSelection();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[activeIndex]) execute(filtered[activeIndex]);
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop.hidden) open();
      else close();
    }
  });
}

document.addEventListener('DOMContentLoaded', initCommandPalette);
