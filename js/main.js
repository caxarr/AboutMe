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

// ── Contact form (Web3Forms) ──────────────────
const form = document.getElementById('contactForm');

form.addEventListener('submit', async e => {
  e.preventDefault();

  const nameEl    = form.querySelector('#name');
  const emailEl   = form.querySelector('#email');
  const messageEl = form.querySelector('#message');
  const submitBtn = form.querySelector('button[type="submit"]');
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

  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Відправка...';

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        access_key: 'b5e1a805-6439-467b-a37f-5d7d3b220318',
        subject: `Нова заявка на демо від ${nameEl.value.trim()}`,
        from_name: 'Booklyn / vr.dev',
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        message: messageEl.value.trim()
      })
    });

    const result = await response.json();

    if (result.success) {
      submitBtn.textContent = 'Заявку надіслано ✓';
      form.reset();
    } else {
      throw new Error(result.message || 'Помилка відправки');
    }
  } catch (err) {
    submitBtn.textContent = 'Помилка. Напишіть у Telegram';
  } finally {
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }, 3500);
  }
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
