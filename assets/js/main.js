import { soundEngine } from './sound-engine.js';

export function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  region.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

export async function copyToClipboard(text, successMsg) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    soundEngine.playSuccess();
    showToast(successMsg);
  } catch {
    showToast('Unable to copy automatically — please copy from address bar.');
  }
}

function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initScrollReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}

function initSpotlightCards() {
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (!finePointer) return;

  let activeCard = null;
  document.addEventListener(
    'pointermove',
    (e) => {
      const card = e.target.closest('.spotlight-card');
      if (!card) return;
      activeCard = card;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    },
    { passive: true }
  );

  document.addEventListener(
    'pointerout',
    (e) => {
      if (activeCard && !activeCard.contains(e.relatedTarget)) {
        activeCard.style.setProperty('--mouse-x', '-400px');
        activeCard.style.setProperty('--mouse-y', '-400px');
        activeCard = null;
      }
    },
    { passive: true }
  );
}

function initTimelineProgress() {
  const wrapper = document.getElementById('timeline-wrapper');
  if (!wrapper) return;
  let ticking = false;

  const update = () => {
    ticking = false;
    const rect = wrapper.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const total = rect.height + vh * 0.4;
    const progressed = vh * 0.72 - rect.top;
    const ratio = Math.max(0, Math.min(1, progressed / (total || 1)));
    wrapper.style.setProperty('--timeline-progress', ratio.toFixed(3));
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initMobileDrawer() {
  const toggleBtn = document.getElementById('menu-toggle');
  const closeBtn = document.getElementById('drawer-close');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggleBtn || !drawer) return;

  let previousFocus = null;

  const open = () => {
    previousFocus = document.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    soundEngine.playClick();
    if (closeBtn) closeBtn.focus();
  };

  const close = () => {
    drawer.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) drawer.hidden = true;
    }, 220);
    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isOpen) close();
    else open();
  });

  if (closeBtn) closeBtn.addEventListener('click', close);

  drawer.querySelectorAll('[data-drawer-link], [data-open-palette]').forEach((el) => {
    el.addEventListener('click', close);
  });

  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = drawer.querySelectorAll('a[href], button:not([disabled])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn[data-filter]');
  const cards = document.querySelectorAll('.project-card[data-category]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cards.forEach((card) => {
        const match = selected === 'all' || card.dataset.category === selected;
        card.hidden = !match;
      });
      soundEngine.playClick();
    });
  });
}

function initSoundToggle() {
  const btn = document.getElementById('sound-toggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const enabled = soundEngine.toggle();
    btn.setAttribute('aria-pressed', String(enabled));
    showToast(enabled ? 'Micro-sounds enabled' : 'Micro-sounds muted');
  });
}

function initCopyButtons() {
  const copyUrlBtn = document.getElementById('copy-portfolio-url');
  const copySummaryBtn = document.getElementById('copy-identity-summary');
  const printBtn = document.getElementById('print-press-sheet');

  if (copyUrlBtn) {
    copyUrlBtn.addEventListener('click', () => {
      const canonical = document.querySelector('link[rel="canonical"]')?.href || window.location.href;
      copyToClipboard(canonical, 'Portfolio URL copied to clipboard');
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', () => {
      const summary =
        'Utkarsh Maurya (also known as Naman Maurya) — Web Developer, Systems Builder, and Author from Uttar Pradesh, India. Creator of Quantum Solver Pro (#1 on Google: https://www.quantumsolverpro.gt.tc) and author of The Psychology of Indian Student.';
      copyToClipboard(summary, 'Canonical identity summary copied');
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      soundEngine.playClick();
      window.print();
    });
  }
}

function init404DeepPathFix() {
  const errHeading = document.getElementById('err-heading');
  if (!errHeading) return;
  const match = window.location.pathname.match(/^\/utkarsh-maurya\//);
  if (match) {
    document.querySelectorAll('a[href^="./"]').forEach((link) => {
      const rel = link.getAttribute('href').slice(2);
      link.setAttribute('href', `/utkarsh-maurya/${rel}`);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initScrollReveals();
  initSpotlightCards();
  initTimelineProgress();
  initMobileDrawer();
  initProjectFilters();
  initSoundToggle();
  initCopyButtons();
  init404DeepPathFix();
});
