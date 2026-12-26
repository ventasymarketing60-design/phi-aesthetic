/**
 * PHI AESTHETIC - interactions
 * - Sticky header state
 * - Mobile navigation
 * - Scroll reveal animations
 * - Active section link
 * - Contact form -> mailto draft
 * - Back to top + mobile CTA visibility
 */
(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');
  const backToTop = document.getElementById('back-to-top');
  const mobileCta = document.getElementById('mobile-cta');
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const yearEl = document.getElementById('footer-year');

  // Footer year
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Header scroll state ----------
  function syncHeader() {
    if (!header) return;
    const scrolled = window.scrollY > 24;
    header.classList.toggle('scrolled', scrolled);
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // ---------- Mobile nav ----------
  function closeNav() {
    if (!nav || !toggle || !header) return;
    nav.classList.remove('open');
    header.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('nav-open');
  }

  function openNav() {
    if (!nav || !toggle || !header) return;
    nav.classList.add('open');
    header.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Cerrar menú');
    document.body.classList.add('nav-open');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      const isOpen = nav.classList.contains('open');
      if (isOpen) closeNav(); else openNav();
    });

    // Close when clicking a nav link
    nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    // Close when clicking outside
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (header && header.contains(e.target)) return;
      closeNav();
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 980) {
          closeNav();
          document.body.classList.remove('nav-open');
        }
      }, 100);
    });
  }

  // ---------- Smooth anchor offset for fixed header ----------
  function getHeaderOffset() {
    return header ? header.offsetHeight + 24 : 90;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(top, 0), behavior: prefersReduced ? 'auto' : 'smooth' });
      // Update hash without jump
      history.pushState(null, '', id);
    });
  });

  // ---------- Reveal on scroll ----------
  const revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ---------- Active nav link ----------
  const sectionIds = ['inicio', 'filosofia', 'tratamientos', 'clinica', 'nosotros', 'consulta', 'contacto'];
  const sections = sectionIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link[href^="#"]'));

  function syncActiveLink() {
    if (!sections.length || !navLinks.length) return;
    const offset = getHeaderOffset() + 120;
    let currentId = 'inicio';
    sections.forEach(function (section) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= offset && rect.bottom > offset) {
        currentId = section.id;
      }
    });
    // Map filosofia/consulta to nearest menu item
    let activeId = currentId;
    if (currentId === 'filosofia') activeId = 'clinica';
    if (currentId === 'consulta') activeId = 'contacto';

    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      const isActive = href === '#' + activeId;
      link.classList.toggle('active', isActive);
    });
  }
  window.addEventListener('scroll', syncActiveLink, { passive: true });
  syncActiveLink();

  // ---------- Back to top + mobile CTA ----------
  function syncFloating() {
    const y = window.scrollY;
    if (backToTop) backToTop.classList.toggle('visible', y > 700);
    if (mobileCta) {
      // Show after hero, hide near footer
      const footer = document.querySelector('.site-footer');
      const footerTop = footer ? footer.getBoundingClientRect().top : Infinity;
      const nearFooter = footerTop < window.innerHeight - 40;
      const show = y > 520 && !nearFooter;
      mobileCta.classList.toggle('visible', show);
    }
  }
  window.addEventListener('scroll', syncFloating, { passive: true });
  window.addEventListener('resize', syncFloating);
  syncFloating();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  // ---------- Contact form (mailto, no fake backend) ----------
  function setError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message || '';
    const field = el ? el.closest('.form-field') : null;
    if (field) field.classList.toggle('has-error', !!message);
  }

  function clearErrors() {
    ['err-name', 'err-phone', 'err-email', 'err-message', 'err-privacy'].forEach(function (id) {
      setError(id, '');
    });
    if (feedback) { feedback.textContent = ''; feedback.classList.remove('is-error'); }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();

      const name = (document.getElementById('name').value || '').trim();
      const phone = (document.getElementById('phone').value || '').trim();
      const email = (document.getElementById('email').value || '').trim();
      const interest = (document.getElementById('interest').value || '').trim();
      const message = (document.getElementById('message').value || '').trim();
      const privacy = document.getElementById('privacy').checked;

      let ok = true;
      if (name.length < 2) { setError('err-name', 'Por favor, indica tu nombre.'); ok = false; }
      if (!email) { setError('err-email', 'Por favor, indica tu correo electrónico.'); ok = false; }
      else if (!isValidEmail(email)) { setError('err-email', 'Por favor, indica un correo electrónico válido.'); ok = false; }
      if (message.length < 10) { setError('err-message', 'Por favor, escribe un mensaje un poco más detallado.'); ok = false; }
      if (!privacy) { setError('err-privacy', 'Debes aceptar la política de privacidad para continuar.'); ok = false; }

      // Phone is optional, but if provided do a light check
      if (phone && phone.replace(/\D/g, '').length < 7) {
        setError('err-phone', 'Por favor, indica un teléfono válido.');
        ok = false;
      }

      if (!ok) {
        if (feedback) {
          feedback.textContent = 'Revisa los campos marcados para poder continuar.';
          feedback.classList.add('is-error');
        }
        return;
      }

      const subject = 'Solicitud de información - ' + interest;
      const bodyLines = [
        'Hola, me gustaría solicitar información en PHI Aesthetic.',
        '',
        'Nombre: ' + name,
        'Teléfono: ' + (phone || 'No indicado'),
        'Correo electrónico: ' + email,
        'Motivo: ' + interest,
        '',
        'Mensaje:',
        message,
        '',
        '---',
        'Solicitud enviada desde la web de PHI Aesthetic.'
      ];
      const body = bodyLines.join('\n');
      const mailto = 'mailto:dr.emoreno@outlook.es'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);

      if (feedback) {
        feedback.textContent = 'Se abrirá tu aplicación de correo para enviar la solicitud.';
        feedback.classList.remove('is-error');
      }

      // Small delay so the user sees the feedback
      window.setTimeout(function () {
        window.location.href = mailto;
      }, 250);
    });
  }
})();
