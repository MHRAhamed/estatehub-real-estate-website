/* ==========================================================================
   ESTATEHUB — REUSABLE PROPERTY CARD RENDERER
   ========================================================================== */

import { formatCurrency, formatAreaShort, resolvePath } from '../utils/formatters.js';
import { isSaved, toggleSaved } from '../utils/storage.js';
import { iconMarkup, showToast, attachImageFallback } from '../utils/dom.js';

export function createPropertyCard(property) {
  const article = document.createElement('article');
  article.className = 'property-card';
  article.dataset.propertyId = property.id;

  const saved = isSaved(property.id);
  const detailsHref = resolvePath(`pages/property-details.html?id=${encodeURIComponent(property.id)}`);
  const imageSrc = resolvePath(property.images[0]);

  const specsMarkup = [];
  if (property.bedrooms > 0) {
    specsMarkup.push(
      `<span class="property-card__spec">${iconMarkup('bed')}<span>${property.bedrooms} Beds</span></span>`
    );
  }
  specsMarkup.push(
    `<span class="property-card__spec">${iconMarkup('bath')}<span>${property.bathrooms} Baths</span></span>`
  );
  specsMarkup.push(
    `<span class="property-card__spec">${iconMarkup('maximize')}<span>${formatAreaShort(property.area)}</span></span>`
  );

  article.innerHTML = `
    <div class="property-card__media">
      <a href="${detailsHref}" aria-label="View ${property.title}">
        <img
          src="${imageSrc}"
          alt="${property.title} — ${property.category} in ${property.location}"
          class="property-card__img"
          width="800"
          height="600"
          loading="lazy"
          decoding="async"
        />
      </a>
      <div class="property-card__badges">
        <span class="tag">${property.category}</span>
        <span class="tag tag--status">${property.status}</span>
      </div>
      <button
        type="button"
        class="fav-btn ${saved ? 'is-active' : ''}"
        data-fav-toggle="${property.id}"
        aria-pressed="${saved}"
        aria-label="${saved ? `Remove ${property.title} from saved properties` : `Save ${property.title} to saved properties`}"
      >
        ${iconMarkup('heart')}
      </button>
    </div>

    <div class="property-card__body">
      <div class="property-card__meta-top">
        <span class="property-card__category">${property.ref}</span>
        <span class="property-card__price">${formatCurrency(property.price, property.status)}</span>
      </div>
      <h3 class="property-card__title">
        <a href="${detailsHref}">${property.title}</a>
      </h3>
      <p class="property-card__location">
        ${iconMarkup('mapPin')}
        <span>${property.location}</span>
      </p>
      <div class="property-card__specs">
        ${specsMarkup.join('')}
      </div>
    </div>

    <div class="property-card__footer">
      <a href="${detailsHref}" class="property-card__link">
        <span>View Details</span>
        ${iconMarkup('arrowRight')}
      </a>
    </div>
  `;

  attachImageFallback(article.querySelector('img'));
  return article;
}

export function bindFavouriteDelegation(container) {
  if (!container || container.dataset.favBound === 'true') return;
  container.dataset.favBound = 'true';

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-toggle]');
    if (!btn) return;
    const id = btn.dataset.favToggle;
    const { added } = toggleSaved(id);

    btn.classList.toggle('is-active', added);
    btn.setAttribute('aria-pressed', String(added));
    btn.classList.remove('is-pop');
    void btn.offsetWidth;
    btn.classList.add('is-pop');

    showToast(added ? 'Property saved to your shortlist.' : 'Property removed from shortlist.');
  });
}
