/* ==========================================================================
   ESTATEHUB — SHARED HEADER, MOBILE DRAWER, FOOTER & CHROME
   ========================================================================== */

import { getSavedIds } from '../utils/storage.js';
import { resolvePath } from '../utils/formatters.js';
import { iconMarkup } from '../utils/dom.js';

function getNavLinks() {
  return [
    { key: 'home', label: 'Home', href: resolvePath('index.html'), num: '01' },
    { key: 'properties', label: 'Properties', href: resolvePath('pages/properties.html'), num: '02' },
    { key: 'about', label: 'About', href: resolvePath('pages/about.html'), num: '03' },
    { key: 'contact', label: 'Contact', href: resolvePath('pages/contact.html'), num: '04' },
  ];
}

export function renderSiteChrome({ activePage = 'home', overHero = false } = {}) {
  const headerMount = document.getElementById('site-header-mount');
  const footerMount = document.getElementById('site-footer-mount');
  const links = getNavLinks();
  const savedCount = getSavedIds().length;

  if (headerMount) {
    headerMount.innerHTML = `
      <header class="site-header ${overHero ? 'is-over-hero' : 'is-solid'}" id="site-header">
        <div class="header-inner">
          <a href="${resolvePath('index.html')}" class="brand-mark" aria-label="EstateHub Home">
            <span class="brand-mark__emblem" aria-hidden="true"></span>
            <span>EstateHub</span>
          </a>

          <nav class="primary-nav" aria-label="Primary navigation">
            ${links
              .map(
                (link) => `
              <a
                href="${link.href}"
                class="nav-link"
                ${link.key === activePage ? 'aria-current="page"' : ''}
              >${link.label}</a>
            `
              )
              .join('')}
          </nav>

          <div class="header-actions">
            <a
              href="${resolvePath('pages/properties.html?saved=true')}"
              class="saved-pill"
              aria-label="Saved properties (${savedCount})"
              id="header-saved-link"
            >
              ${iconMarkup('heart')}
              <span class="saved-pill__label">Saved</span>
              <span class="saved-pill__count tabular-nums" id="header-saved-count">${savedCount}</span>
            </a>

            <a href="${resolvePath('pages/properties.html')}" class="btn btn--primary header-cta">
              <span>Explore Properties</span>
              ${iconMarkup('arrowRight')}
            </a>

            <button
              type="button"
              class="nav-toggle"
              id="mobile-nav-open"
              aria-label="Open navigation menu"
              aria-expanded="false"
              aria-controls="mobile-drawer"
            >
              ${iconMarkup('menu')}
            </button>
          </div>
        </div>
      </header>

      <div
        class="mobile-drawer"
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation"
        aria-hidden="true"
      >
        <div class="mobile-drawer__top">
          <a href="${resolvePath('index.html')}" class="brand-mark">
            <span class="brand-mark__emblem" aria-hidden="true"></span>
            <span>EstateHub</span>
          </a>
          <button
            type="button"
            class="mobile-drawer__close"
            id="mobile-nav-close"
            aria-label="Close navigation menu"
          >
            ${iconMarkup('close')}
          </button>
        </div>

        <nav class="mobile-drawer__links" aria-label="Mobile navigation links">
          ${links
            .map(
              (link) => `
            <a
              href="${link.href}"
              class="mobile-drawer__link"
              ${link.key === activePage ? 'aria-current="page"' : ''}
            >
              <span class="mobile-drawer__num">${link.num}</span>
              <span>${link.label}</span>
            </a>
          `
            )
            .join('')}
          <a href="${resolvePath('pages/properties.html?saved=true')}" class="mobile-drawer__link">
            <span class="mobile-drawer__num">05</span>
            <span>Saved (<span id="drawer-saved-count">${savedCount}</span>)</span>
          </a>
        </nav>

        <div class="mobile-drawer__footer">
          <p class="footer-tagline">"Spaces that inspire. Places that belong."</p>
          <a href="${resolvePath('pages/properties.html')}" class="btn btn--gold">
            <span>Explore Properties</span>
            ${iconMarkup('arrowRight')}
          </a>
        </div>
      </div>
    `;
  }

  if (footerMount) {
    const year = new Date().getFullYear();
    footerMount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <a href="${resolvePath('index.html')}" class="brand-mark">
                <span class="brand-mark__emblem" aria-hidden="true"></span>
                <span>EstateHub</span>
              </a>
              <p class="footer-tagline">"Spaces that inspire. Places that belong."</p>
              <p class="footer-desc">
                An editorial showcase of architectural residences, coastal sanctuaries,
                urban penthouses, and curated commercial spaces presented for design and
                portfolio demonstration.
              </p>
            </div>

            <div>
              <h2 class="footer-heading">Navigation</h2>
              <ul class="footer-list">
                ${links
                  .map(
                    (link) => `<li><a href="${link.href}" class="footer-link">${link.label}</a></li>`
                  )
                  .join('')}
                <li>
                  <a href="${resolvePath('pages/properties.html?saved=true')}" class="footer-link">
                    Saved Properties
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 class="footer-heading">Categories</h2>
              <ul class="footer-list">
                <li><a href="${resolvePath('pages/properties.html?category=Luxury+Villas')}" class="footer-link">Luxury Villas</a></li>
                <li><a href="${resolvePath('pages/properties.html?category=Modern+Apartments')}" class="footer-link">Modern Apartments</a></li>
                <li><a href="${resolvePath('pages/properties.html?category=Family+Houses')}" class="footer-link">Family Houses</a></li>
                <li><a href="${resolvePath('pages/properties.html?category=Commercial+Spaces')}" class="footer-link">Commercial Spaces</a></li>
                <li><a href="${resolvePath('pages/properties.html?category=Beachfront+Properties')}" class="footer-link">Beachfront Properties</a></li>
              </ul>
            </div>

            <div>
              <h2 class="footer-heading">Advisory Studio (Demo)</h2>
              <ul class="footer-list">
                <li class="footer-link">480 Botanical Terrace, Suite 900</li>
                <li class="footer-link">Zurich &amp; Lisbon Representative Desk</li>
                <li><a href="mailto:advisory@estatehub-demo.example" class="footer-link">advisory@estatehub-demo.example</a></li>
                <li><a href="${resolvePath('pages/contact.html')}" class="footer-link">Schedule a Demonstration Inquiry</a></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <p>&copy; ${year} EstateHub Portfolio Showcase. Sample demonstration listings only.</p>
            <div class="footer-socials" aria-label="Social Channels">
              <a href="${resolvePath('pages/about.html')}" class="footer-link">Architecture Journal</a>
              <a href="${resolvePath('pages/properties.html')}" class="footer-link">Curated Catalogue</a>
              <a href="${resolvePath('pages/contact.html')}" class="footer-link">Studio Contact</a>
            </div>
          </div>
        </div>
      </footer>

      <button
        type="button"
        class="back-to-top"
        id="back-to-top"
        aria-label="Back to top"
      >
        ${iconMarkup('arrowUp')}
      </button>
    `;
  }

  initChromeInteractions(overHero);
}

function initChromeInteractions(overHero) {
  const header = document.getElementById('site-header');
  const openBtn = document.getElementById('mobile-nav-open');
  const closeBtn = document.getElementById('mobile-nav-close');
  const drawer = document.getElementById('mobile-drawer');
  const backToTop = document.getElementById('back-to-top');

  // Scroll state for header & back-to-top
  const syncScrollState = () => {
    const y = window.scrollY;
    if (header && overHero) {
      if (y > 48) {
        header.classList.remove('is-over-hero');
        header.classList.add('is-scrolled');
      } else {
        header.classList.add('is-over-hero');
        header.classList.remove('is-scrolled');
      }
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', y > 420);
    }
  };

  syncScrollState();
  window.addEventListener('scroll', syncScrollState, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Mobile Drawer with focus management and Escape dismissal
  if (openBtn && closeBtn && drawer) {
    const setDrawerOpen = (isOpen) => {
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      openBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';

      if (isOpen) {
        closeBtn.focus();
      } else {
        openBtn.focus();
      }
    };

    openBtn.addEventListener('click', () => setDrawerOpen(true));
    closeBtn.addEventListener('click', () => setDrawerOpen(false));

    drawer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        return;
      }
      if (e.key === 'Tab') {
        const focusables = drawer.querySelectorAll('a, button');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // Live Saved Counter sync
  const updateSavedCounters = (ids) => {
    const count = ids.length;
    const headerCount = document.getElementById('header-saved-count');
    const drawerCount = document.getElementById('drawer-saved-count');
    const headerLink = document.getElementById('header-saved-link');
    if (headerCount) headerCount.textContent = String(count);
    if (drawerCount) drawerCount.textContent = String(count);
    if (headerLink) headerLink.setAttribute('aria-label', `Saved properties (${count})`);
  };

  window.addEventListener('estatehub:saved-changed', (e) => {
    updateSavedCounters(e.detail.ids);
  });
}
