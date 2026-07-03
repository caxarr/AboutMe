/* ═══════════════════════════════════════════════
   main.js — Portfolio interactivity
   ═══════════════════════════════════════════════ */

// ── Theme toggle ──────────────────────────────
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');

const STORAGE_KEY = 'portfolio-theme';

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem(STORAGE_KEY, theme);
}

// Restore saved preference; dark is the hard default (matches HTML attribute)
(function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    applyTheme(saved);
  }
  // No OS-preference fallback — dark is the intentional default
})();

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// ── Scroll: nav shadow + active link ──────────
const nav     = document.getElementById('nav');
const navLinks = document.querySelectorAll('.nav__links a');
const sections = document.querySelectorAll('section[id]');

function onScroll() {
  // Sticky nav shadow
  nav.classList.toggle('scrolled', window.scrollY > 10);

  // Active nav link highlighting
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 100) {
      current = section.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); // run once on load

// ── Fade-in on scroll (Intersection Observer) ──
const fadeEls = document.querySelectorAll('.fade-in');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  fadeEls.forEach(el => observer.observe(el));
} else {
  // Fallback: make all elements immediately visible
  fadeEls.forEach(el => el.classList.add('visible'));
}

// ── Mobile burger menu ────────────────────────
const burger     = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileLinks = document.querySelectorAll('.mobile-link');

burger.addEventListener('click', () => {
  const open = burger.classList.toggle('open');
  mobileMenu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});

// Close mobile menu on link click
mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    mobileMenu.classList.remove('open');
    burger.setAttribute('aria-expanded', false);
  });
});

// ── Contact form ──────────────────────────────
const form = document.getElementById('contactForm');

form.addEventListener('submit', e => {
  e.preventDefault();

  const nameEl    = form.querySelector('#name');
  const emailEl   = form.querySelector('#email');
  const messageEl = form.querySelector('#message');
  let valid = true;

  [nameEl, emailEl, messageEl].forEach(el => el.classList.remove('error'));

  if (!nameEl.value.trim()) {
    nameEl.classList.add('error');
    valid = false;
  }

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(emailEl.value.trim())) {
    emailEl.classList.add('error');
    valid = false;
  }

  if (!messageEl.value.trim()) {
    messageEl.classList.add('error');
    valid = false;
  }

  if (!valid) return;

  // Build mailto link as the form action (no backend needed)
  const subject  = encodeURIComponent(`[Portfolio] Message from ${nameEl.value.trim()}`);
  const body     = encodeURIComponent(
    `Name: ${nameEl.value.trim()}\nEmail: ${emailEl.value.trim()}\n\n${messageEl.value.trim()}`
  );
  window.location.href = `mailto:vladuslavrw@gmail.com?subject=${subject}&body=${body}`;
});

// ── Smooth scroll polyfill for older browsers ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});
