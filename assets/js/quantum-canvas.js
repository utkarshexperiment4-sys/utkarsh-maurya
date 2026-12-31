// Calm Subtle Hero Lattice Canvas
// Capped DPR (<=2), viewport-scaled nodes, IntersectionObserver & visibility pausing, reduced-motion static frame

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
  const pointer = { x: -9999, y: -9999, active: false };

  function buildNodes() {
    const count = width < 768 ? 16 : 32;
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        r: Math.random() * 1.3 + 0.9,
        accent: i % 4 === 0 ? 'sky' : 'slate'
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
    if (reducedMotion.matches) drawFrame(0);
  }

  function drawFrame(timeMs) {
    ctx.clearRect(0, 0, width, height);
    const maxDist = width < 768 ? 110 : 140;

    // Gentle horizon guide wave
    ctx.save();
    ctx.beginPath();
    const phase = timeMs * 0.0005;
    for (let x = 0; x <= width; x += 28) {
      const y = height * 0.52 + Math.sin(x * 0.0045 + phase) * 20;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!reducedMotion.matches) {
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 36 && d2 < 24000) {
            n.vx += dx * 0.00018;
            n.vy += dy * 0.00018;
          }
        }
        n.vx *= 0.992;
        n.vy *= 0.992;
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0) n.x = width;
        else if (n.x > width) n.x = 0;
        if (n.y < 0) n.y = height;
        else if (n.y > height) n.y = 0;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.14;
          ctx.strokeStyle = `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.accent === 'sky' ? 'rgba(56, 189, 248, 0.45)' : 'rgba(148, 163, 184, 0.35)';
      ctx.fill();
    }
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
    if (!rafId && isVisible && !document.hidden) rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 140);
  }, { passive: true });

  const heroSection = canvas.parentElement;
  if (heroSection && window.matchMedia('(pointer: fine)').matches) {
    heroSection.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }, { passive: true });
    heroSection.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) start();
      else stop();
    }, { threshold: 0.02 });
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
