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
  const listEl = document.getElementById('category-index-list');
  const previewImg = document.getElementById('category-preview-img');
  const previewCaption = document.getElementById('category-preview-caption');
  if (!listEl) return;

  const fragment = document.createDocumentFragment();

  const updatePreview = (cat, activeRow) => {
    listEl.querySelectorAll('.category-index__row').forEach((row) => {
      row.classList.toggle('is-active', row === activeRow);
    });
    if (!previewImg) return;
    const nextSrc = resolvePath(cat.image);
    if (previewImg.getAttribute('src') === nextSrc) return;

    previewImg.classList.add('is-switching');
    setTimeout(() => {
      previewImg.src = nextSrc;
      previewImg.alt = `${cat.name} — ${cat.description}`;
      if (previewCaption) {
        previewCaption.textContent = `${cat.index} · ${cat.name}`;
      }
      previewImg.classList.remove('is-switching');
    }, 150);
  };

  PROPERTY_CATEGORIES.forEach((cat, idx) => {
    const count = PROPERTIES.filter((p) => p.category === cat.name).length;
    const href = resolvePath(`pages/properties.html?category=${encodeURIComponent(cat.name)}`);
    const row = document.createElement('a');
    row.href = href;
    row.className = `category-index__row ${idx === 0 ? 'is-active' : ''}`;
    row.dataset.batchItem = '';

    row.innerHTML = `
      <span class="category-index__num">${cat.index}</span>
      <div>
        <h3 class="category-index__name">${cat.name}</h3>
        <p class="category-index__desc">${cat.description}</p>
      </div>
      <div class="category-index__meta">
        <span class="tabular-nums">${count} ${count === 1 ? 'Residence' : 'Residences'}</span>
        ${iconMarkup('arrowRight')}
      </div>
    `;

    row.addEventListener('mouseenter', () => updatePreview(cat, row));
    row.addEventListener('focus', () => updatePreview(cat, row));
    fragment.appendChild(row);
  });

  listEl.appendChild(fragment);

  if (previewImg && PROPERTY_CATEGORIES[0]) {
    previewImg.src = resolvePath(PROPERTY_CATEGORIES[0].image);
    previewImg.alt = `${PROPERTY_CATEGORIES[0].name} — ${PROPERTY_CATEGORIES[0].description}`;
    attachImageFallback(previewImg);
    if (previewCaption) {
      previewCaption.textContent = `${PROPERTY_CATEGORIES[0].index} · ${PROPERTY_CATEGORIES[0].name}`;
    }
  }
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
