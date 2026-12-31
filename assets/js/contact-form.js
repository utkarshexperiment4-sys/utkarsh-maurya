import { SITE_RUNTIME } from './runtime-config.js';
import { trackEvent } from './telemetry.js';
import { soundEngine } from './sound-engine.js';

const RATE_LIMIT_KEY = 'um_contact_last_sent';
const RATE_LIMIT_MS = 30000;
let inMemoryLastSent = 0;

function getLastSentMs() {
  try {
    const stored = Number(localStorage.getItem(RATE_LIMIT_KEY) || '0');
    return Math.max(stored, inMemoryLastSent);
  } catch {
    return inMemoryLastSent;
  }
}

function recordSentMs(ts) {
  inMemoryLastSent = ts;
  try {
    localStorage.setItem(RATE_LIMIT_KEY, String(ts));
  } catch {
    // ignore storage errors
  }
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('contact-status');
  const submitBtn = document.getElementById('contact-submit');
  if (!form || !statusEl || !submitBtn) return;

  const setStatus = (msg, variant = '') => {
    statusEl.hidden = false;
    statusEl.className = variant ? `form-status form-status--${variant}` : 'form-status';
    statusEl.textContent = msg;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const honeypot = form.querySelector('input[name="_gotcha"]')?.value?.trim() || '';
    if (honeypot) {
      setStatus('Message received.', 'ok');
      form.reset();
      return;
    }

    const now = Date.now();
    const elapsed = now - getLastSentMs();
    if (elapsed < RATE_LIMIT_MS) {
      const waitSec = Math.ceil((RATE_LIMIT_MS - elapsed) / 1000);
      setStatus(`Please wait ${waitSec}s before sending another message.`, 'warn');
      return;
    }

    const name = form.querySelector('#contact-name')?.value?.trim() || '';
    const email = form.querySelector('#contact-email')?.value?.trim() || '';
    const topic = form.querySelector('#contact-topic')?.value?.trim() || 'General';
    const message = form.querySelector('#contact-message')?.value?.trim() || '';

    if (!name || !email || !message) {
      setStatus('Please fill in your name, email, and message.', 'warn');
      return;
    }

    const endpoint = (SITE_RUNTIME.contactEndpoint || '').trim();
    if (!endpoint) {
      setStatus('Contact relay endpoint is not configured yet.', 'warn');
      return;
    }

    submitBtn.disabled = true;
    const origText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    setStatus('Sending to Telegram relay...');

    const coldStartTimer = setTimeout(() => {
      setStatus('Waking up the Render server (free tier takes ~20–45s on first request). Please keep this tab open...');
    }, 3500);

    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 65000);

    trackEvent('contact_submit_attempt', { topic });

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          topic,
          message,
          source: window.location.href
        }),
        signal: controller.signal
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      recordSentMs(Date.now());
      form.reset();
      soundEngine.playSuccess();
      setStatus('Message sent directly to Utkarsh on Telegram. Thank you!', 'ok');
      trackEvent('contact_submit_success', { topic });
    } catch (err) {
      const reason = err?.name === 'AbortError' ? 'timeout' : (err?.message || 'network');
      setStatus(
        'Could not reach the Render server right now. Please try again in a few seconds or message on Instagram (@utkarsh16144).',
        'warn'
      );
      trackEvent('contact_submit_error', { topic, reason });
    } finally {
      clearTimeout(coldStartTimer);
      clearTimeout(abortTimer);
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  });
}

document.addEventListener('DOMContentLoaded', initContactForm);
