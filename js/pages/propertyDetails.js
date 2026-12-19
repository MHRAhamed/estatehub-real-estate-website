/* ==========================================================================
   ESTATEHUB — PROPERTY DETAILS PAGE CONTROLLER
   Dynamic Property Loading, Gallery, Lightbox, Favourites, Similar & Inquiry
   ========================================================================== */

import { PROPERTIES } from '../data/properties.js';
import { createPropertyCard, bindFavouriteDelegation } from '../components/propertyCard.js';
import { formatCurrency, formatArea, resolvePath } from '../utils/formatters.js';
import { isSaved, toggleSaved } from '../utils/storage.js';
import { iconMarkup, showToast, attachImageFallback } from '../utils/dom.js';

export function initPropertyDetailsPage() {
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id');
  const property = PROPERTIES.find((p) => p.id === requestedId);

  const mainContent = document.getElementById('property-details-root');
  const missingView = document.getElementById('property-missing');

  if (!property) {
    if (mainContent) mainContent.setAttribute('hidden', '');
    if (missingView) missingView.removeAttribute('hidden');
    document.title = 'Residence Not Found — EstateHub';
    return;
  }

  document.title = `${property.title} — EstateHub`;
  renderPropertyData(property);
  initGalleryAndLightbox(property);
  initSaveButton(property);
  renderSimilarProperties(property);
  initInquiryForm(property);
}

function renderPropertyData(property) {
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setText('crumb-title', property.title);
  setText('detail-category', `${property.category} · ${property.status}`);
  setText('detail-title', property.title);
  setText('detail-location', property.location);
  setText('detail-price', formatCurrency(property.price, property.status));
  setText('detail-ref', `Ref. ${property.ref}`);
  setText('detail-description', property.description);
  setText('detail-neighborhood', property.neighborhood);
  setText('detail-architect', property.architect);
  setText('detail-year', String(property.yearBuilt));

  setText('spec-beds', property.bedrooms > 0 ? String(property.bedrooms) : 'Studio / Open');
  setText('spec-baths', String(property.bathrooms));
  setText('spec-area', formatArea(property.area));
  setText('spec-status', property.status);

  const featuresList = document.getElementById('detail-features');
  if (featuresList) {
    featuresList.textContent = '';
    property.features.forEach((feat) => {
      const li = document.createElement('li');
      li.innerHTML = `${iconMarkup('check')}<span>${feat}</span>`;
      featuresList.appendChild(li);
    });
  }

  const amenitiesList = document.getElementById('detail-amenities');
  if (amenitiesList) {
    amenitiesList.textContent = '';
    property.amenities.forEach((item) => {
      const span = document.createElement('span');
      span.className = 'filter-chip';
      span.textContent = item;
      amenitiesList.appendChild(span);
    });
  }
}

function initGalleryAndLightbox(property) {
  const mainImg = document.getElementById('gallery-main-img');
  const thumbsWrap = document.getElementById('gallery-thumbs');
  const expandBtn = document.getElementById('gallery-expand-btn');
  const lightbox = document.getElementById('eh-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  if (!mainImg || !thumbsWrap) return;

  let activeIndex = 0;
  const images = property.images.map((src) => resolvePath(src));

  const setActiveImage = (index) => {
    activeIndex = (index + images.length) % images.length;
    mainImg.classList.add('is-switching');
    setTimeout(() => {
      mainImg.src = images[activeIndex];
      mainImg.alt = `${property.title} — architectural view ${activeIndex + 1} of ${images.length}`;
      mainImg.classList.remove('is-switching');
    }, 150);

    thumbsWrap.querySelectorAll('.gallery-thumb').forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === activeIndex);
      btn.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');
    });

    if (lightbox?.open && lbImg && lbCaption) {
      lbImg.src = images[activeIndex];
      lbImg.alt = `${property.title} — expanded view ${activeIndex + 1}`;
      lbCaption.textContent = `${property.title} · Image ${activeIndex + 1} of ${images.length}`;
    }
  };

  mainImg.src = images[0];
  mainImg.alt = `${property.title} — architectural view 1 of ${images.length}`;
  attachImageFallback(mainImg);
  if (lbImg) attachImageFallback(lbImg);

  thumbsWrap.textContent = '';
  images.forEach((src, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `gallery-thumb ${idx === 0 ? 'is-active' : ''}`;
    btn.setAttribute('aria-label', `View gallery photo ${idx + 1}`);
    btn.setAttribute('aria-current', idx === 0 ? 'true' : 'false');

    const img = document.createElement('img');
    img.src = src;
    img.alt = `${property.title} thumbnail ${idx + 1}`;
    img.width = 320;
    img.height = 240;
    attachImageFallback(img);

    btn.appendChild(img);
    btn.addEventListener('click', () => setActiveImage(idx));
    thumbsWrap.appendChild(btn);
  });

  const openLightbox = () => {
    if (!lightbox || !lbImg || !lbCaption) return;
    lbImg.src = images[activeIndex];
    lbImg.alt = `${property.title} — expanded view ${activeIndex + 1}`;
    lbCaption.textContent = `${property.title} · Image ${activeIndex + 1} of ${images.length}`;
    lightbox.showModal();
  };

  expandBtn?.addEventListener('click', openLightbox);
  mainImg.addEventListener('click', openLightbox);

  lbClose?.addEventListener('click', () => lightbox?.close());
  lbPrev?.addEventListener('click', () => setActiveImage(activeIndex - 1));
  lbNext?.addEventListener('click', () => setActiveImage(activeIndex + 1));

  lightbox?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') setActiveImage(activeIndex - 1);
    if (e.key === 'ArrowRight') setActiveImage(activeIndex + 1);
  });
}

function initSaveButton(property) {
  const btn = document.getElementById('detail-save-btn');
  if (!btn) return;

  const sync = (saved) => {
    btn.classList.toggle('is-active', saved);
    btn.setAttribute('aria-pressed', String(saved));
    btn.innerHTML = `${iconMarkup('heart')}<span>${saved ? 'Saved in Shortlist' : 'Save Property'}</span>`;
  };

  sync(isSaved(property.id));

  btn.addEventListener('click', () => {
    const { added } = toggleSaved(property.id);
    sync(added);
    showToast(added ? 'Property saved to your shortlist.' : 'Property removed from shortlist.');
  });
}

function renderSimilarProperties(property) {
  const grid = document.getElementById('similar-properties-grid');
  if (!grid) return;

  const sameCategory = PROPERTIES.filter(
    (p) => p.id !== property.id && p.category === property.category
  );
  const others = PROPERTIES.filter(
    (p) => p.id !== property.id && p.category !== property.category
  );
  const related = [...sameCategory, ...others].slice(0, 3);

  const fragment = document.createDocumentFragment();
  related.forEach((item) => fragment.appendChild(createPropertyCard(item)));
  grid.appendChild(fragment);
  bindFavouriteDelegation(grid);
}

function initInquiryForm(property) {
  const form = document.getElementById('property-inquiry-form');
  const feedback = document.getElementById('property-inquiry-success');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.namedItem('name');
    const email = form.elements.namedItem('email');
    const message = form.elements.namedItem('message');

    let valid = true;

    const setError = (input, msg) => {
      const err = form.querySelector(`[data-error-for="${input.id}"]`);
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        if (err) err.textContent = msg;
        valid = false;
      } else {
        input.removeAttribute('aria-invalid');
        if (err) err.textContent = '';
      }
    };

    setError(name, name.value.trim().length < 2 ? 'Please enter your name.' : '');
    setError(
      email,
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
        ? 'Please enter a valid email address.'
        : ''
    );
    setError(
      message,
      message.value.trim().length < 8
        ? 'Please share a brief note or preferred viewing dates.'
        : ''
    );

    if (!valid) return;

    form.setAttribute('hidden', '');
    if (feedback) {
      feedback.textContent = `Demo inquiry recorded for ${property.title} (${property.ref}). As this is a frontend portfolio showcase, no live message was transmitted.`;
      feedback.removeAttribute('hidden');
    }
    showToast('Demonstration inquiry validated.');
  });
}
