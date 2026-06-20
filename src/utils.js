/**
 * Utility functions for EcoTrace
 * Performance, accessibility, and code organization helpers
 */

// ── Debouncing & Throttling ──────────────────────────────────
export function debounce(func, delay) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
}

export function throttle(func, delay) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
}

// ── DOM Helpers ──────────────────────────────────────────────
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

export function qsa(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

export function ce(tag, options = {}) {
  const el = document.createElement(tag);
  Object.entries(options).forEach(([key, value]) => {
    if (key === 'className') el.className = value;
    else if (key === 'innerHTML') el.innerHTML = value;
    else if (key === 'textContent') el.textContent = value;
    else if (key === 'attributes') Object.entries(value).forEach(([k, v]) => el.setAttribute(k, v));
    else el[key] = value;
  });
  return el;
}

export function setAttributes(el, attrs) {
  Object.entries(attrs).forEach(([key, value]) => {
    el.setAttribute(key, value);
  });
}

export function addClass(el, ...classes) {
  el.classList.add(...classes);
}

export function removeClass(el, ...classes) {
  el.classList.remove(...classes);
}

export function toggleClass(el, cls, force) {
  el.classList.toggle(cls, force);
}

// ── Animation & Timing ──────────────────────────────────────
export function animateValue(from, to, duration, callback) {
  const start = Date.now();
  const diff = to - from;

  function update() {
    const elapsed = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);
    const value = from + diff * easeOutCubic(progress);
    callback(value);

    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// ── Accessibility ───────────────────────────────────────────
export function makeAccessible(el, role, ariaLabel, ariaDescribedBy) {
  if (role) el.setAttribute('role', role);
  if (ariaLabel) el.setAttribute('aria-label', ariaLabel);
  if (ariaDescribedBy) el.setAttribute('aria-describedby', ariaDescribedBy);
}

export function announceToScreenReader(message) {
  const announcement = ce('div', {
    className: 'sr-only',
    textContent: message,
    attributes: { 'role': 'status', 'aria-live': 'polite' }
  });
  document.body.appendChild(announcement);
  setTimeout(() => announcement.remove(), 1000);
}

// ── Data Formatting ────────────────────────────────────────────
export function formatCO2(kg, decimals = 1) {
  return kg.toFixed(decimals);
}

export function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDateLong(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function percentChange(oldVal, newVal) {
  if (oldVal === 0) return newVal > 0 ? 100 : 0;
  return Math.round(((newVal - oldVal) / oldVal) * 100);
}

// ── Color Utilities ─────────────────────────────────────────
export function getCategoryColor(category) {
  const colors = {
    'Transport': '#22d3ee',
    'Food': '#4ade80',
    'Energy': '#f59e0b',
    'Shopping': '#f87171',
    'Other': '#818cf8'
  };
  return colors[category] || '#6b7280';
}

export function getCategoryIcon(category) {
  const icons = {
    'Transport': '🚗',
    'Food': '🥦',
    'Energy': '⚡',
    'Shopping': '🛍️',
    'Other': '♻️'
  };
  return icons[category] || '📊';
}

// ── CSV Export ───────────────────────────────────────────────
export function exportToCSV(data, filename = 'data.csv') {
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => 
      headers.map(h => {
        const val = row[h];
        return typeof val === 'string' && val.includes(',') 
          ? `"${val}"` 
          : val;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = ce('a', { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

// ── JSON Export ─────────────────────────────────────────────
export function exportToJSON(data, filename = 'data.json') {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = ce('a', { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

// ── Cache (simple in-memory) ────────────────────────────────
const cache = new Map();

export function cacheSet(key, value, ttl = 5000) {
  cache.set(key, { value, expires: Date.now() + ttl });
}

export function cacheGet(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() > item.expires) {
    cache.delete(key);
    return null;
  }
  return item.value;
}

export function cacheClear() {
  cache.clear();
}
