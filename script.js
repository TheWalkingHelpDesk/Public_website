/* Theme: system preference by default; optional remembered manual override. */
(() => {
  const root = document.documentElement;
  const media = matchMedia('(prefers-color-scheme: dark)');
  const key = 'twhd-theme';
  let choice = null;
  try { const saved = localStorage.getItem(key); if (saved === 'dark' || saved === 'light') choice = saved; } catch (_) {}
  const toggle = document.getElementById('theme-toggle');
  const auto = document.getElementById('theme-auto');
  const label = document.getElementById('theme-label');
  const status = document.getElementById('theme-status');
  const effective = () => choice || (media.matches ? 'dark' : 'light');
  function apply(announce = false) {
    const theme = effective(), next = theme === 'dark' ? 'Light' : 'Dark';
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0b0d10' : '#f4f6f9';
    label.textContent = next;
    toggle.setAttribute('aria-label', `Switch to ${next.toLowerCase()} mode`);
    auto.hidden = choice === null;
    if (announce) status.textContent = `${theme === 'dark' ? 'Dark' : 'Light'} mode. ${choice === null ? 'Following device preference.' : 'Manual preference selected.'}`;
  }
  function save() { try { choice === null ? localStorage.removeItem(key) : localStorage.setItem(key, choice); } catch (_) {} }
  toggle.addEventListener('click', () => { choice = effective() === 'dark' ? 'light' : 'dark'; save(); apply(true); });
  auto.addEventListener('click', () => { choice = null; save(); apply(true); toggle.focus(); });
  media.addEventListener('change', () => { if (choice === null) apply(true); });
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) { choice = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null; apply(); } });
  apply(); toggle.parentElement.hidden = false;
})();
/* Accessible, automatic 3-image slideshow and Formspree inquiry submission. */
'use strict';
(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const dots = [...document.querySelectorAll('.dot')];
  const caption = document.getElementById('hero-caption');
  const status = document.getElementById('hero-status');
  const captions = [
    'Strategic consulting for growth, efficiency, and what’s next.',
    'Intelligent infrastructure designed around your business needs.',
    'Practical solutions that turn business challenges into clear opportunities.'
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, timer = null, paused = motion.matches;
  function show(index, announce = false) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
    caption.textContent = captions[current];
    if (announce) status.textContent = `Image ${current + 1} of ${slides.length}. ${captions[current]}`;
  }
  function schedule() {
    clearInterval(timer);
    if (!paused && !document.hidden) timer = setInterval(() => show(current + 1), 8000);
  }
  dots.forEach((dot, i) => dot.addEventListener('click', () => { paused = true; show(i, true); schedule(); }));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', event => { if (event.matches) paused = true; schedule(); });
  show(0); schedule();
  document.getElementById('year').textContent = new Date().getFullYear();
})();
(() => {
  const form = document.getElementById('consult-form');
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('form-status');
  const preview = document.documentElement.dataset.preview === 'true';
  function report(message, state) {
    status.textContent = message;
    status.dataset.state = state;
    status.focus({preventScroll:true});
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    if (!form.reportValidity()) return;
    if (preview) {
      report('Preview only — your inquiry was not sent. The deployment version uses the existing Formspree form.', 'success');
      return;
    }
    if (form.elements._gotcha.value) return;
    const data = new FormData(form);
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';
    try {
      const response = await fetch(form.action, {method:'POST', body:data, headers:{Accept:'application/json'}});
      if (!response.ok) throw new Error('Submission unsuccessful');
      form.reset();
      report('Thank you! Your consultation request has been sent. We’ll follow up by email.', 'success');
    } catch (error) {
      report('Your request could not be confirmed. Please try again or use the email link in the footer. Your entries have been kept.', 'error');
    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  });
})();
