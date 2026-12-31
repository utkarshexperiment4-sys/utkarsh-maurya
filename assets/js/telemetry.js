import { SITE_RUNTIME } from './runtime-config.js';

function initGA4() {
  const gaId = (SITE_RUNTIME.gaMeasurementId || '').trim();
  if (!gaId) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', gaId, { anonymize_ip: true });
}

export function trackEvent(eventName, params = {}) {
  const payload = {
    event: eventName,
    page: window.location.pathname,
    ts: new Date().toISOString(),
    ...params
  };

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  const endpoint = (SITE_RUNTIME.analyticsEndpoint || '').trim();
  if (endpoint) {
    try {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: 'application/json' });
        navigator.sendBeacon(endpoint, blob);
      } else {
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: true
        }).catch(() => {});
      }
    } catch {
      // Never disrupt user interaction on telemetry errors
    }
  }
}

function classifyOutbound(url) {
  const lower = url.toLowerCase();
  if (lower.includes('utkforceai')) return 'UtkForceAI';
  if (lower.includes('quantumsolverpro')) return 'Quantum Solver Pro';
  if (lower.includes('chitrapat')) return 'Chitrapat 2.5';
  if (lower.includes('tiwaritenthouse')) return 'Tiwari Tent House';
  if (lower.includes('samrat-ashoka')) return 'Samrat Ashoka';
  if (lower.includes('github.com')) return 'GitHub';
  if (lower.includes('instagram.com')) return 'Instagram';
  return 'External';
}

function initOutboundTracking() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (!/^https?:\/\//i.test(href)) return;
    try {
      const parsed = new URL(href);
      if (parsed.origin === window.location.origin) return;
      trackEvent('outbound_click', {
        target_label: classifyOutbound(href),
        target_url: href
      });
    } catch {
      // ignore invalid URL
    }
  });
}

function initAdSlots() {
  const clientId = (SITE_RUNTIME.adsenseClientId || '').trim();
  const slots = document.querySelectorAll('.ad-slot[data-ad-slot]');
  if (!slots.length) return;

  if (!clientId) {
    slots.forEach((slot) => { slot.hidden = true; });
    return;
  }

  const slotMap = SITE_RUNTIME.adsenseSlots || {};
  slots.forEach((slot) => {
    const key = slot.dataset.adSlot;
    const slotId = key === 'writing-top' ? slotMap.writingTop : slotMap.writingBottom;
    if (!slotId) {
      slot.hidden = true;
      return;
    }
    const ins = slot.querySelector('ins.adsbygoogle');
    if (ins) {
      ins.setAttribute('data-ad-client', clientId);
      ins.setAttribute('data-ad-slot', slotId);
      slot.hidden = false;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense script still loading or blocked
      }
    }
  });
}

function measureTelemetry() {
  const hud = document.getElementById('telemetry-hud');
  if (!hud) return;

  const setVal = (key, value) => {
    const el = hud.querySelector(`[data-tel="${key}"]`);
    if (el) el.textContent = value;
  };

  const nav = performance.getEntriesByType('navigation')[0];
  if (nav) {
    const domInteractive = Math.max(1, Math.round(nav.domInteractive));
    setVal('dom-interactive', `${domInteractive} ms`);
    const loadMs =
      nav.loadEventEnd > 0
        ? Math.round(nav.loadEventEnd)
        : nav.domContentLoadedEventEnd > 0
          ? Math.round(nav.domContentLoadedEventEnd)
          : domInteractive;
    setVal('page-load', `${Math.max(1, loadMs)} ms`);
  } else {
    setVal('dom-interactive', 'Fast');
    setVal('page-load', 'Fast');
  }

  setVal('dom-nodes', String(document.querySelectorAll('*').length));
  setVal('viewport', `${window.innerWidth} × ${window.innerHeight}`);

  let entityCount = 0;
  document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    try {
      const data = JSON.parse(script.textContent || '{}');
      if (Array.isArray(data['@graph'])) entityCount += data['@graph'].length;
      else if (data['@type']) entityCount += 1;
    } catch {
      // ignore
    }
  });
  setVal('schema-count', `${entityCount} entities`);
}

document.addEventListener('DOMContentLoaded', () => {
  initGA4();
  initOutboundTracking();
  initAdSlots();
  measureTelemetry();
  trackEvent('page_view', { page_title: document.title });

  window.addEventListener('load', () => setTimeout(measureTelemetry, 30), { once: true });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(measureTelemetry, 160);
  }, { passive: true });
});
