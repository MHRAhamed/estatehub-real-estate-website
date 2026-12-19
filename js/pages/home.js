/* ==========================================================================
   ESTATEHUB — HOMEPAGE CONTROLLER
   Featured Properties, Category Mosaic, Hero Search & Testimonial Carousel
   ========================================================================== */

import { PROPERTIES, PROPERTY_CATEGORIES, TESTIMONIALS } from '../data/properties.js';
import { createPropertyCard, bindFavouriteDelegation } from '../components/propertyCard.js';
import { resolvePath } from '../utils/formatters.js';
import { iconMarkup, attachImageFallback } from '../utils/dom.js';

export function initHomePage() {
  renderFeaturedProperties();
  renderCategories();
  initHeroSearch();
  initTestimonials();
  attachFallbackToStaticImages();
}

function attachFallbackToStaticImages() {
  document.querySelectorAll('img').forEach(attachImageFallback);
}

function renderFeaturedProperties() {
  const grid = document.getElementById('featured-properties-grid');
  if (!grid) return;

  const featured = PROPERTIES.filter((p) => p.featured).slice(0, 6);
  const fragment = document.createDocumentFragment();

  featured.forEach((property) => {
    const card = createPropertyCard(property);
    card.dataset.batchItem = '';
    fragment.appendChild(card);
  });

  grid.appendChild(fragment);
  bindFavouriteDelegation(grid);
}

function renderCategories() {
  const container = document.getElementById('category-mosaic');
  if (!container) return;

  const layoutClasses = [
    'category-tile--hero',
    'category-tile--tall',
    'category-tile--third',
    'category-tile--third',
    'category-tile--third',
  ];

  const fragment = document.createDocumentFragment();

  PROPERTY_CATEGORIES.forEach((cat, idx) => {
    const count = PROPERTIES.filter((p) => p.category === cat.name).length;
    const href = resolvePath(`pages/properties.html?category=${encodeURIComponent(cat.name)}`);
    const tile = document.createElement('a');
    tile.href = href;
    tile.className = `category-tile ${layoutClasses[idx] || ''}`;
    tile.dataset.batchItem = '';

    tile.innerHTML = `
      <img
        src="${resolvePath(cat.image)}"
        alt="${cat.name} — ${cat.description}"
        class="category-tile__img"
        width="1000"
        height="750"
        loading="lazy"
        decoding="async"
      />
      <div class="category-tile__scrim" aria-hidden="true"></div>
      <div class="category-tile__content">
        <div>
          <span class="category-tile__index">${cat.index}</span>
          <h3 class="category-tile__title">${cat.name}</h3>
          <p class="category-tile__count">${count} Curated ${count === 1 ? 'Residence' : 'Residences'}</p>
        </div>
        <span class="category-tile__arrow" aria-hidden="true">
          ${iconMarkup('arrowRight')}
        </span>
      </div>
    `;

    attachImageFallback(tile.querySelector('img'));
    fragment.appendChild(tile);
  });

  container.appendChild(fragment);
}

function initHeroSearch() {
  const form = document.getElementById('hero-search-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const params = new URLSearchParams();

    const location = String(formData.get('location') || '').trim();
    const category = String(formData.get('category') || '').trim();
    const maxPrice = String(formData.get('maxPrice') || '').trim();

    if (location) params.set('q', location);
    if (category) params.set('category', category);
    if (maxPrice) params.set('maxPrice', maxPrice);

    const query = params.toString();
    const target = resolvePath(`pages/properties.html${query ? `?${query}` : ''}`);
    window.location.href = target;
  });
}

function initTestimonials() {
  const quoteEl = document.getElementById('testimonial-quote');
  const authorEl = document.getElementById('testimonial-author');
  const roleEl = document.getElementById('testimonial-role');
  const indexEl = document.getElementById('testimonial-index');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');

  if (!quoteEl || !authorEl || !roleEl || !prevBtn || !nextBtn) return;

  let currentIndex = 0;

  const updateSlide = (nextIdx) => {
    currentIndex = (nextIdx + TESTIMONIALS.length) % TESTIMONIALS.length;
    const item = TESTIMONIALS[currentIndex];

    quoteEl.classList.add('is-fading');
    setTimeout(() => {
      quoteEl.textContent = `“${item.quote}”`;
      authorEl.textContent = item.author;
      roleEl.textContent = item.role;
      if (indexEl) {
        indexEl.textContent = `0${currentIndex + 1} / 0${TESTIMONIALS.length}`;
      }
      quoteEl.classList.remove('is-fading');
    }, 180);
  };

  prevBtn.addEventListener('click', () => updateSlide(currentIndex - 1));
  nextBtn.addEventListener('click', () => updateSlide(currentIndex + 1));
}
