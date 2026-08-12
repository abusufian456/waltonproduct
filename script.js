/* ============================================================
   WALTON PREMIUM REFRIGERATOR — Scroll Engine & Interactions
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ========================================================
     1. NAVIGATION — Scroll styling & active section
     ======================================================== */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  const navItems = document.querySelectorAll('[data-nav]');
  const sections = document.querySelectorAll('.section[id]');

  // Scroll-reactive nav background
  const handleNavScroll = () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  };

  // Active section highlighting
  const handleActiveSection = () => {
    const scrollY = window.scrollY + window.innerHeight / 3;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navItems.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  // Throttled scroll handler
  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        handleNavScroll();
        handleActiveSection();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  // Mobile menu toggle
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu on link click
    navItems.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ========================================================
     2. SCROLL REVEAL FALLBACK (IntersectionObserver)
     For browsers without CSS scroll-driven animations (Firefox)
     ======================================================== */
  const supportsScrollDriven = CSS.supports(
    '(animation-timeline: view()) and (animation-range: entry)'
  );

  if (!supportsScrollDriven) {
    const revealElements = document.querySelectorAll(
      '.reveal, .reveal-scale, .reveal-left, .reveal-right'
    );

    if (revealElements.length > 0) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.15,
          rootMargin: '0px 0px -50px 0px',
        }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ========================================================
     3. ANIMATED COUNTERS
     Numbers count up when entering viewport
     ======================================================== */
  const counterElements = document.querySelectorAll('[data-counter]');

  if (counterElements.length > 0) {
    const animateCounter = (el) => {
      const target = parseFloat(el.dataset.counter);
      const isNegative = target < 0;
      const absTarget = Math.abs(target);
      const isDecimal = absTarget % 1 !== 0;
      const duration = 1800;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out expo curve
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = absTarget * eased;

        let display;
        if (isDecimal) {
          display = current.toFixed(1);
        } else {
          display = Math.round(current).toString();
        }

        el.textContent = (isNegative ? '-' : '') + display;

        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counterElements.forEach((el) => counterObserver.observe(el));
  }

  /* ========================================================
     4. HERO PARALLAX EFFECT
     Subtle parallax on hero image during scroll
     ======================================================== */
  const heroImage = document.querySelector('.hero__image');
  const heroSection = document.querySelector('.hero');

  if (heroImage && heroSection) {
    // Only apply JS parallax if CSS scroll-driven animations not supported
    // or as a complement for the hero specifically
    const handleHeroParallax = () => {
      const scrollY = window.scrollY;
      const sectionHeight = heroSection.offsetHeight;

      if (scrollY <= sectionHeight) {
        const progress = scrollY / sectionHeight;
        const translateY = progress * 80;
        const scale = 1 - progress * 0.1;
        heroImage.style.transform = `translateY(${translateY}px) scale(${scale})`;
      }
    };

    let heroTicking = false;
    window.addEventListener('scroll', () => {
      if (!heroTicking) {
        requestAnimationFrame(() => {
          handleHeroParallax();
          heroTicking = false;
        });
        heroTicking = true;
      }
    }, { passive: true });
  }

  /* ========================================================
     5. HERO TEXT STAGGERED ENTRANCE
     Animate hero text elements on load
     ======================================================== */
  const heroTextElements = document.querySelectorAll(
    '.hero__badge, .hero__title, .hero__subtitle, .hero__actions'
  );

  heroTextElements.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.15 + 0.3}s, 
                           transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.15 + 0.3}s`;

    // Trigger on next frame to ensure transition runs
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
    });
  });

  /* ========================================================
     6. SPECS TABLE ROW STAGGER
     Animate table rows with cascading delay
     ======================================================== */
  const specRows = document.querySelectorAll('.specs__table tbody tr');

  if (specRows.length > 0 && !supportsScrollDriven) {
    specRows.forEach((row, i) => {
      row.style.opacity = '0';
      row.style.transform = 'translateY(20px)';
      row.style.transition = `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.05}s, 
                              transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.05}s`;
    });

    const specTable = document.querySelector('.specs__table-wrap');
    if (specTable) {
      const specObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              specRows.forEach((row) => {
                row.style.opacity = '1';
                row.style.transform = 'translateY(0)';
              });
              specObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2 }
      );

      specObserver.observe(specTable);
    }
  }

  /* ========================================================
     7. SMOOTH SCROLL (with offset for fixed nav)
     ======================================================== */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      const navHeight = nav ? nav.offsetHeight : 0;
      const targetPosition = targetEl.offsetTop - navHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth',
      });
    });
  });

  /* ========================================================
     8. PREFERS REDUCED MOTION CHECK
     Disable all JS animations if user prefers
     ======================================================== */
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion) {
    // Make all elements visible immediately
    document.querySelectorAll(
      '.reveal, .reveal-scale, .reveal-left, .reveal-right'
    ).forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.transition = 'none';
    });

    // Show hero text immediately
    heroTextElements.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.transition = 'none';
    });

    // Show spec rows immediately
    specRows.forEach((row) => {
      row.style.opacity = '1';
      row.style.transform = 'none';
      row.style.transition = 'none';
    });

    // Show counter final values immediately
    counterElements.forEach((el) => {
      el.textContent = el.dataset.counter;
    });
  }

  // Initial calls
  handleNavScroll();
  handleActiveSection();
});
