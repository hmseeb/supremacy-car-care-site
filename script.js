/* ============================================================
   Supremacy Car Care — Main JavaScript
   ============================================================ */

(function () {
  'use strict';

  /* ---- Helpers ---- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ============================================================
     1. HEADER — scroll effect
     ============================================================ */
  const header = $('#site-header');

  function updateHeader() {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ============================================================
     2. MOBILE NAV toggle
     ============================================================ */
  const navToggle = $('#nav-toggle');
  const navLinks = $('#nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close nav when a link is clicked
    $$('.nav-link, .nav-cta', navLinks).forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close nav on outside click
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target) && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ============================================================
     3. ACTIVE NAV LINK on scroll (intersection observer)
     ============================================================ */
  const sections = $$('section[id]');
  const navLinkEls = $$('.nav-link');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinkEls.forEach(link => {
            const href = link.getAttribute('href');
            if (href === `#${id}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    },
    { rootMargin: '-50% 0px -50% 0px' }
  );

  sections.forEach(section => sectionObserver.observe(section));

  /* ============================================================
     4. SCROLL REVEAL — fade in elements on scroll
     ============================================================ */
  const revealTargets = $$(
    '.service-card, .trust-item, .testimonial-card, .contact-item, .about-content, .about-images'
  );

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealTargets.forEach((el, i) => {
    el.classList.add('reveal-init');
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    revealObserver.observe(el);
  });

  /* Add reveal styles dynamically (avoids flash when JS is disabled) */
  const style = document.createElement('style');
  style.textContent = `
    .reveal-init {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity 0.55s ease, transform 0.55s ease;
    }
    .reveal-init.revealed {
      opacity: 1;
      transform: translateY(0);
    }
    @media (prefers-reduced-motion: reduce) {
      .reveal-init { opacity: 1; transform: none; }
    }
    .nav-link.active { color: #c8a84b !important; }
  `;
  document.head.appendChild(style);

  /* ============================================================
     5. CONTACT FORM — client-side handling
     ============================================================ */
  const form = $('#contact-form');
  const formSuccess = $('#form-success');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Basic validation
      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      let valid = true;

      [name, email].forEach(field => {
        if (!field.value.trim()) {
          field.style.borderColor = '#e55';
          valid = false;
        } else {
          field.style.borderColor = '';
        }
      });

      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.style.borderColor = '#e55';
        valid = false;
      }

      if (!valid) return;

      // Simulate submission
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      setTimeout(() => {
        form.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        if (formSuccess) {
          formSuccess.hidden = false;
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          setTimeout(() => { formSuccess.hidden = true; }, 6000);
        }
      }, 1200);
    });

    // Clear error state on input
    $$('input, textarea, select', form).forEach(field => {
      field.addEventListener('input', () => {
        field.style.borderColor = '';
      });
    });
  }

  /* ============================================================
     6. FOOTER YEAR — auto-update
     ============================================================ */
  const footerYear = $('#footer-year');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  /* ============================================================
     7. STICKY CTA — hide when header/footer visible
     ============================================================ */
  const stickyCta = $('#sticky-cta');
  const footerEl = $('.site-footer');

  if (stickyCta && footerEl) {
    const ctaObserver = new IntersectionObserver(
      ([entry]) => {
        stickyCta.style.display = entry.isIntersecting ? 'none' : '';
      },
      { threshold: 0.1 }
    );
    ctaObserver.observe(footerEl);
  }

  /* ============================================================
     8. SMOOTH SCROLL for anchor links (polyfill for older Safari)
     ============================================================ */
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href').slice(1);
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

})();
