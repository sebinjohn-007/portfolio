document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     0. Dynamic Theme Switcher (Black & Red <-> Editorial Cream)
     ======================================================================== */
  const rootEl = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = themeToggle?.querySelector('.theme-label');

  const applyTheme = (theme) => {
    rootEl.setAttribute('data-theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'noir-red' ? 'Cream Mode' : 'Noir Red';
    }
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      /* Ignore storage errors in restricted contexts */
    }
  };

  let savedTheme = 'noir-red';
  try {
    savedTheme = localStorage.getItem('portfolio-theme') || 'noir-red';
  } catch {
    savedTheme = 'noir-red';
  }
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = rootEl.getAttribute('data-theme') === 'noir-red' ? 'cream' : 'noir-red';
      applyTheme(nextTheme);
    });
  }

  /* ========================================================================
     1. Mobile Navigation Toggle
     ======================================================================== */
  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.querySelector('.primary-nav');

  if (navToggle && primaryNav) {
    const closeNav = () => {
      primaryNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  /* ========================================================================
     2. Scroll Reveal (Compositor-friendly, respects reduced motion)
     ======================================================================== */
  const revealItems = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ========================================================================
     3. Active Navigation Link on Scroll
     ======================================================================== */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.primary-nav .nav-link[href^="#"]');

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ========================================================================
     4. Skills Category Filter
     ======================================================================== */
  const filterButtons = document.querySelectorAll('.filter-pill');
  const skillCards = document.querySelectorAll('.skill-card');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => btn.classList.remove('is-active'));
      button.classList.add('is-active');

      skillCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  /* ========================================================================
     5. Project Case Study Modal (<dialog>)
     ======================================================================== */
  const projectData = {
    healthsphere: {
      tag: 'HealthTech & Wellness',
      title: 'HealthSphere',
      summary:
        'A human-centered health and fitness web platform designed to make daily wellness tracking calm and motivating rather than overwhelming.',
      highlights: [
        'Interactive activity rings, heart-rate trend cards, and daily macro summaries.',
        'Accessible colour contrast and keyboard-navigable dashboard controls.',
        'Built with semantic HTML5, modular CSS Grid, and zero-dependency JavaScript.'
      ],
      repo: 'https://github.com/'
    },
    vehicle: {
      tag: 'Automotive & Diagnostics',
      title: 'Smart Vehicle Care Assistant',
      summary:
        'A proactive maintenance companion that helps drivers stay ahead of service intervals, battery health, and seasonal checkups.',
      highlights: [
        'Predictive maintenance timeline with clear urgency badges and cost estimates.',
        'Fuel efficiency and battery health gauges with clean visual hierarchy.',
        'Designed to turn complex diagnostic logs into plain-language action items.'
      ],
      repo: 'https://github.com/'
    },
    portfolio: {
      tag: 'Editorial Web Design',
      title: 'Personal Portfolio Website',
      summary:
        'An editorial-inspired personal portfolio combining warm ivory surfaces, deep forest green anchors, and expressive typography.',
      highlights: [
        'Asymmetric bento project gallery and magazine-style About section.',
        'Strict zero-framework architecture using only HTML5, CSS3, and Vanilla JS.',
        'Accessible form validation using :user-invalid, ARIA live regions, and reduced-motion support.'
      ],
      repo: 'https://github.com/'
    }
  };

  const dialog = document.getElementById('project-dialog');
  const dialogTag = document.getElementById('dialog-tag');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogSummary = document.getElementById('dialog-summary');
  const dialogList = document.getElementById('dialog-list');
  const dialogRepo = document.getElementById('dialog-repo');

  if (dialog) {
    document.querySelectorAll('.project-modal-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const project = projectData[trigger.dataset.project];
        if (!project) return;

        dialogTag.textContent = project.tag;
        dialogTitle.textContent = project.title;
        dialogSummary.textContent = project.summary;
        dialogRepo.href = project.repo;

        dialogList.innerHTML = '';
        project.highlights.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          dialogList.append(li);
        });

        dialog.showModal();
      });
    });

    dialog.querySelectorAll('.dialog-close, .dialog-close-btn').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  /* ========================================================================
     6. Copy Direct Email Button
     ======================================================================== */
  const copyBtn = document.querySelector('.copy-email-btn');
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = originalText;
        }, 2000);
      } catch {
        copyBtn.textContent = 'Use mailto';
      }
    });
  }

  /* ========================================================================
     7. Accessible Contact Form Validation (:user-invalid + ARIA Sync)
     ======================================================================== */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm) {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const flagged = new WeakSet();

    const syncAria = (el, forceShow = false) => {
      if (!el.matches?.('input, textarea')) return;
      const isInvalid = supportsUserInvalid
        ? el.matches(':user-invalid') || (forceShow && !el.validity.valid)
        : forceShow && !el.validity.valid;

      if (!supportsUserInvalid && forceShow) {
        el.classList.toggle('user-invalid-fallback', !el.validity.valid);
        el.classList.toggle('user-valid-fallback', el.validity.valid);
      }

      if (isInvalid) {
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
      }
    };

    contactForm.querySelectorAll('input, textarea').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });

    contactForm.addEventListener('blur', (e) => syncAria(e.target, true), true);
    contactForm.addEventListener('input', (e) => {
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const fields = [...contactForm.querySelectorAll('input, textarea')];
      let firstInvalid = null;

      fields.forEach((field) => {
        if (!field.validity.valid) {
          syncAria(field, true);
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        formStatus.textContent = 'Please check the highlighted fields above.';
        return;
      }

      const nameValue = contactForm.querySelector('#name').value.trim();
      formStatus.textContent = `Thanks, ${nameValue}! Your message is ready — connect this form to your email or preferred handler to deliver live.`;
      contactForm.reset();
      fields.forEach((field) => {
        field.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        syncAria(field, false);
      });
    });
  }

  /* ========================================================================
     8. Animated Hero Role Text (Respects reduced motion)
     ======================================================================== */
  const animatedRole = document.getElementById('animated-role');
  const roles = [
    'Developer & Creative Thinker',
    'Frontend & UI Craftsperson',
    'Problem Solver in C, Python & Java'
  ];

  if (animatedRole && !prefersReducedMotion) {
    let roleIndex = 0;
    setInterval(() => {
      animatedRole.classList.add('is-switching');
      setTimeout(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        animatedRole.textContent = roles[roleIndex];
        animatedRole.classList.remove('is-switching');
      }, 280);
    }, 3400);
  }

  /* ========================================================================
     9. Floating Back-to-Top Button
     ======================================================================== */
  const floatingTopBtn = document.getElementById('floating-top-btn');
  if (floatingTopBtn) {
    const toggleTopBtn = () => {
      floatingTopBtn.hidden = window.scrollY < 420;
    };

    window.addEventListener('scroll', toggleTopBtn, { passive: true });
    toggleTopBtn();

    floatingTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ========================================================================
     10. Footer Year
     ======================================================================== */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
