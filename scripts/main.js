/**
 * Portfolio Navigation, Scrollspy, Hash Routing & Subtle Reveal
 * Sihle Kalolo Portfolio
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const header = document.querySelector('[data-site-header]');
const sections = Array.from(document.querySelectorAll('[data-section]'));
const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
const menuToggle = document.querySelector('[data-menu-toggle]');
const mobileNav = document.querySelector('[data-mobile-nav]');
const mobileBackdrop = document.querySelector('[data-mobile-backdrop]');
const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));

let currentActiveId = '';

/**
 * Update active state and ARIA current-location indicator across desktop and mobile nav.
 */
function setActiveNav(sectionId) {
  if (currentActiveId === sectionId) return;
  currentActiveId = sectionId;

  for (const link of navLinks) {
    const isMatch = link.dataset.navLink === sectionId;
    link.classList.toggle('is-active', isMatch);
    if (isMatch) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

/**
 * Determine which section is currently active based on header offset and bottom-of-page edge case.
 */
function computeActiveSection() {
  if (!sections.length) return '';

  const headerOffset = header ? header.getBoundingClientRect().height : 72;
  const scrollPosition = window.scrollY;
  const viewportBottom = scrollPosition + window.innerHeight;
  const docHeight = document.documentElement.scrollHeight;

  // If the visitor has scrolled to the bottom of the page, activate the final section
  if (viewportBottom >= docHeight - 8) {
    return sections[sections.length - 1].id;
  }

  // Reading line sits comfortably below the sticky header
  const readingLine = scrollPosition + headerOffset + Math.min(140, window.innerHeight * 0.22);

  // Before reaching the first section (inside hero), clear active nav state
  if (readingLine < sections[0].offsetTop) {
    return '';
  }

  let active = sections[0].id;
  for (const section of sections) {
    if (section.offsetTop <= readingLine) {
      active = section.id;
    }
  }
  return active;
}

/**
 * Scroll smoothly to a section ID (or top) while respecting reduced motion.
 */
function scrollToTarget(targetId, { updateHash = true } = {}) {
  const target = targetId ? document.getElementById(targetId) : null;
  if (!target) return;

  const behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';
  target.scrollIntoView({ behavior, block: 'start' });

  if (sections.some((section) => section.id === targetId)) {
    setActiveNav(targetId);
  } else if (targetId === 'top') {
    setActiveNav('');
  }

  if (updateHash && window.location.hash !== `#${targetId}`) {
    history.pushState(null, '', `#${targetId}`);
  }
}

/**
 * Mobile Navigation Drawer Controls
 */
function isMobileMenuOpen() {
  return menuToggle?.getAttribute('aria-expanded') === 'true';
}

function setMobileMenuOpen(open) {
  if (!menuToggle || !mobileNav || !mobileBackdrop) return;

  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  mobileNav.hidden = !open;
  mobileBackdrop.hidden = !open;
}

function closeMobileMenu({ restoreFocus = false } = {}) {
  if (!isMobileMenuOpen()) return;
  setMobileMenuOpen(false);
  if (restoreFocus && menuToggle) {
    menuToggle.focus();
  }
}

/**
 * Header scrolled state & scrollspy listener (throttled via requestAnimationFrame)
 */
let scrollTicking = false;
function handleScroll() {
  if (scrollTicking) return;
  scrollTicking = true;

  window.requestAnimationFrame(() => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    setActiveNav(computeActiveSection());
    scrollTicking = false;
  });
}

/**
 * Subtle progressive reveal for section blocks
 */
function initRevealObserver() {
  if (!revealElements.length) return;

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    for (const el of revealElements) {
      el.classList.add('is-visible');
    }
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      }
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  for (const el of revealElements) {
    observer.observe(el);
  }
}

/**
 * Interactive 6-Chapter Career Journey (Desktop Timeline + Mobile Accordion)
 */
function initStoryJourney() {
  const journey = document.querySelector('[data-story-journey]');
  if (!journey) return;

  const tabs = Array.from(journey.querySelectorAll('[data-chapter-tab]'));
  const panels = Array.from(journey.querySelectorAll('[data-chapter-panel]'));
  if (!tabs.length || tabs.length !== panels.length) return;

  const desktopQuery = window.matchMedia('(min-width: 900px)');
  let activeIndex = 0;

  function setChapterState(targetIndex, { scrollMobileIntoView = false, focusHeading = false } = {}) {
    activeIndex = Math.max(0, Math.min(tabs.length - 1, targetIndex));

    tabs.forEach((tab, idx) => {
      const isSelected = idx === activeIndex;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-expanded', String(isSelected));
    });

    panels.forEach((panel, idx) => {
      const isSelected = idx === activeIndex;
      panel.hidden = !isSelected;
      panel.classList.toggle('is-active', isSelected);
    });

    if (scrollMobileIntoView && !desktopQuery.matches) {
      const behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';
      tabs[activeIndex].scrollIntoView({ behavior, block: 'nearest' });
    }

    if (focusHeading) {
      const heading = panels[activeIndex].querySelector('.chapter-panel-title');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
  }

  function collapseAllMobile() {
    tabs.forEach((tab) => {
      tab.classList.remove('is-active');
      tab.setAttribute('aria-expanded', 'false');
    });
    panels.forEach((panel) => {
      panel.hidden = true;
      panel.classList.remove('is-active');
    });
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      const isExpanded = tab.getAttribute('aria-expanded') === 'true';
      if (!desktopQuery.matches && isExpanded) {
        collapseAllMobile();
        return;
      }
      setChapterState(idx);
    });

    tab.addEventListener('keydown', (event) => {
      let nextIdx = null;
      if (event.key === 'ArrowDown') {
        nextIdx = (idx + 1) % tabs.length;
      } else if (event.key === 'ArrowUp') {
        nextIdx = (idx - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = tabs.length - 1;
      }

      if (nextIdx === null) return;
      event.preventDefault();
      tabs[nextIdx].focus();
      if (desktopQuery.matches) {
        setChapterState(nextIdx);
      }
    });
  });

  journey.addEventListener('click', (event) => {
    const prevBtn = event.target.closest('[data-story-prev]');
    const nextBtn = event.target.closest('[data-story-next]');
    if (!prevBtn && !nextBtn) return;

    const keyboardTriggered = event.detail === 0;
    if (prevBtn && activeIndex > 0) {
      setChapterState(activeIndex - 1, {
        scrollMobileIntoView: true,
        focusHeading: keyboardTriggered,
      });
    } else if (nextBtn && activeIndex < tabs.length - 1) {
      setChapterState(activeIndex + 1, {
        scrollMobileIntoView: true,
        focusHeading: keyboardTriggered,
      });
    }
  });

  // Ensure desktop view always shows an active chapter panel when resizing from collapsed mobile
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) {
      const anyOpen = tabs.some((tab) => tab.getAttribute('aria-expanded') === 'true');
      if (!anyOpen) {
        setChapterState(activeIndex);
      }
    }
  });

  // Initialize cleanly to Chapter 1
  setChapterState(0);
}

/**
 * Initialize event listeners and initial hash state
 */
function init() {
  // Handle in-page anchor links uniformly
  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    const targetId = href.slice(1);
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    event.preventDefault();
    closeMobileMenu();
    scrollToTarget(targetId, { updateHash: true });
  });

  // Mobile toggle interactions
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      setMobileMenuOpen(!isMobileMenuOpen());
    });
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener('click', () => {
      closeMobileMenu({ restoreFocus: true });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isMobileMenuOpen()) {
      closeMobileMenu({ restoreFocus: true });
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 720 && isMobileMenuOpen()) {
      closeMobileMenu();
    }
  });

  // Support browser back/forward and manual hash changes
  window.addEventListener('hashchange', () => {
    const hashId = window.location.hash.replace(/^#/, '');
    if (hashId) {
      scrollToTarget(hashId, { updateHash: false });
    } else {
      setActiveNav('');
    }
  });

  window.addEventListener('scroll', handleScroll, { passive: true });

  initRevealObserver();
  initStoryJourney();

  // Initial state: honor direct URL hash if present, otherwise evaluate scroll position
  const initialHash = window.location.hash.replace(/^#/, '');
  if (initialHash && document.getElementById(initialHash)) {
    // Allow layout to settle before scrolling to hash target
    window.requestAnimationFrame(() => {
      scrollToTarget(initialHash, { updateHash: false });
    });
  } else {
    setActiveNav(computeActiveSection());
  }

  if (header) {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
}

init();
