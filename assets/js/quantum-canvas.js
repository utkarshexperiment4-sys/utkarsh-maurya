// Hero Quantum Field & Vector Lattice Canvas
// Capped DPR (<=2), viewport-scaled node density, IntersectionObserver & visibility pausing, reduced-motion static frame

(function initQuantumCanvas() {
  const canvas = document.getElementById('quantum-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let rafId = null;
  let isVisible = true;
  let scrollBoost = 0;
  const pointer = { x: -9999, y: -9999, active: false };

  function buildNodes() {
    const isMobile = width < 768;
    const count = isMobile ? 18 : 40;
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.6 + 1.1,
        accent: i % 5 === 0 ? 'emerald' : i % 3 === 0 ? 'indigo' : 'cyan'
      });
    }
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width));
    height = Math.max(420, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildNodes();
    if (reducedMotion.matches) {
      drawFrame(0);
    }
  }

  function drawOrbitalCurves(phase) {
    ctx.save();
    for (let w = 0; w < 3; w++) {
      ctx.beginPath();
      const baseY = height * (0.28 + w * 0.22);
      const amp = 22 + w * 8;
      for (let x = 0; x <= width; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.0055 + phase * (0.6 + w * 0.22) + w * 1.4) * amp +
          Math.cos(x * 0.0028 - phase * 0.35) * 10;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        w === 0
          ? 'rgba(0, 240, 255, 0.09)'
          : w === 1
            ? 'rgba(99, 102, 241, 0.08)'
            : 'rgba(16, 185, 129, 0.06)';
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFrame(timeMs) {
    ctx.clearRect(0, 0, width, height);
    const phase = timeMs * 0.001;
    drawOrbitalCurves(phase);

    const maxDist = width < 768 ? 115 : 145;
    const speedScale = 1 + scrollBoost;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!reducedMotion.matches) {
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 25 && d2 < 26000) {
            const pull = 0.00025;
            n.vx += dx * pull;
            n.vy += dy * pull;
          }
        }
        n.vx *= 0.992;
        n.vy *= 0.992;
        n.x += n.vx * speedScale;
        n.y += n.vy * speedScale;

        if (n.x < 0) n.x = width;
        else if (n.x > width) n.x = 0;
        if (n.y < 0) n.y = height;
        else if (n.y > height) n.y = 0;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.16;
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle =
        n.accent === 'emerald'
          ? 'rgba(16, 185, 129, 0.55)'
          : n.accent === 'indigo'
            ? 'rgba(99, 102, 241, 0.55)'
            : 'rgba(0, 240, 255, 0.55)';
      ctx.fill();
    }

    scrollBoost *= 0.92;
  }

  function loop(ts) {
    if (!isVisible || document.hidden || reducedMotion.matches) {
      rafId = null;
      return;
    }
    drawFrame(ts);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (reducedMotion.matches) {
      drawFrame(0);
      return;
    }
    if (!rafId && isVisible && !document.hidden) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  let resizeTimer = null;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 140);
    },
    { passive: true }
  );

  const heroSection = canvas.parentElement;
  if (heroSection && window.matchMedia('(pointer: fine)').matches) {
    heroSection.addEventListener(
      'pointermove',
      (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      },
      { passive: true }
    );
    heroSection.addEventListener(
      'pointerleave',
      () => {
        pointer.active = false;
      },
      { passive: true }
    );
  }

  let lastScrollY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const delta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(2.4, delta * 0.04);
    },
    { passive: true }
  );

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0.02 }
    );
    io.observe(canvas.parentElement);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  reducedMotion.addEventListener('change', () => {
    stop();
    resize();
    start();
  });

  resize();
  start();
})();
