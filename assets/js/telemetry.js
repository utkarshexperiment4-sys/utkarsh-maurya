// Live Client-Side Core Web Vitals & PerformanceNavigationTiming HUD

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

  const imgCount = document.querySelectorAll('img').length;
  setVal('zero-photo', imgCount === 0 ? 'VERIFIED (0 img)' : `${imgCount} img`);

  let entityCount = 0;
  document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    try {
      const data = JSON.parse(script.textContent || '{}');
      if (Array.isArray(data['@graph'])) entityCount += data['@graph'].length;
      else if (data['@type']) entityCount += 1;
    } catch {
      // Ignore parse failures in live HUD
    }
  });
  setVal('schema-count', `${entityCount} @graph`);
}

document.addEventListener('DOMContentLoaded', () => {
  measureTelemetry();
  window.addEventListener('load', () => setTimeout(measureTelemetry, 30), { once: true });

  let resizeTimer = null;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measureTelemetry, 160);
    },
    { passive: true }
  );
});
