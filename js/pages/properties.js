/* ==========================================================================
   ESTATEHUB — PROPERTIES DISCOVERY PAGE CONTROLLER
   Search, Multi-Facet Filtering, Sorting, Active Chips, Saved Filter & Load More
   ========================================================================== */

import { PROPERTIES } from '../data/properties.js';
import { createPropertyCard, bindFavouriteDelegation } from '../components/propertyCard.js';
import { getSavedIds } from '../utils/storage.js';
import { debounce, formatCurrency } from '../utils/formatters.js';
import { iconMarkup } from '../utils/dom.js';
import { refreshScrollTriggers } from '../utils/motion.js';

const PAGE_SIZE = 6;

const DEFAULT_FILTERS = {
  q: '',
  category: '',
  status: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  sort: 'featured',
  saved: false,
};

export function initPropertiesPage() {
  const form = document.getElementById('properties-filter-form');
  const grid = document.getElementById('properties-grid');
  const countEl = document.getElementById('properties-count');
  const chipsEl = document.getElementById('active-filters');
  const emptyEl = document.getElementById('properties-empty');
  const sortSelect = document.getElementById('sort-select');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const loadMoreWrap = document.getElementById('load-more-wrap');
  const resetBtn = document.getElementById('reset-filters-btn');
  const emptyResetBtn = document.getElementById('empty-reset-btn');
  const mobileOpenBtn = document.getElementById('mobile-filter-open');
  const mobileCloseBtn = document.getElementById('mobile-filter-close');
  const filterDrawer = document.getElementById('filter-drawer');
  const advToggle = document.getElementById('advanced-filter-toggle');
  const advPanel = document.getElementById('portfolio-advanced-panel');

  if (!form || !grid) return;

  advToggle?.addEventListener('click', () => {
    const isHidden = advPanel?.hasAttribute('hidden');
    if (isHidden) {
      advPanel.removeAttribute('hidden');
      advToggle.setAttribute('aria-expanded', 'true');
    } else {
      advPanel?.setAttribute('hidden', '');
      advToggle.setAttribute('aria-expanded', 'false');
    }
  });

  let state = readFiltersFromURL();
  let visibleLimit = PAGE_SIZE;

  syncControlsToState();
  bindFavouriteDelegation(grid);

  const applyAndRender = ({ resetLimit = true } = {}) => {
    if (resetLimit) visibleLimit = PAGE_SIZE;
    syncURLToState();

    const filtered = getFilteredAndSorted(state);
    const total = filtered.length;
    const slice = filtered.slice(0, visibleLimit);

    grid.textContent = '';

    if (total === 0) {
      emptyEl?.removeAttribute('hidden');
      loadMoreWrap?.setAttribute('hidden', '');
    } else {
      emptyEl?.setAttribute('hidden', '');
      const fragment = document.createDocumentFragment();
      slice.forEach((property) => {
        fragment.appendChild(createPropertyCard(property));
      });
      grid.appendChild(fragment);

      if (loadMoreWrap) {
        if (visibleLimit < total) {
          loadMoreWrap.removeAttribute('hidden');
        } else {
          loadMoreWrap.setAttribute('hidden', '');
        }
      }
    }

    if (countEl) {
      const label = total === 1 ? 'property' : 'properties';
      countEl.textContent = state.saved
        ? `${total} saved ${label}`
        : `${total} ${label} available`;
    }

    renderActiveChips();
    refreshScrollTriggers();
  };

  function renderActiveChips() {
    if (!chipsEl) return;
    chipsEl.textContent = '';

    const entries = [];
    if (state.q) entries.push({ key: 'q', label: `Search: "${state.q}"` });
    if (state.category) entries.push({ key: 'category', label: state.category });
    if (state.status) entries.push({ key: 'status', label: state.status });
    if (state.minPrice) entries.push({ key: 'minPrice', label: `Min ${formatCurrency(Number(state.minPrice))}` });
    if (state.maxPrice) entries.push({ key: 'maxPrice', label: `Max ${formatCurrency(Number(state.maxPrice))}` });
    if (state.bedrooms) entries.push({ key: 'bedrooms', label: `${state.bedrooms}+ Beds` });
    if (state.saved) entries.push({ key: 'saved', label: 'Saved Shortlist Only' });

    if (entries.length === 0) {
      chipsEl.setAttribute('hidden', '');
      return;
    }

    chipsEl.removeAttribute('hidden');
    entries.forEach(({ key, label }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip';
      btn.dataset.clearKey = key;
      btn.innerHTML = `<span>${label}</span>${iconMarkup('close')}`;
      btn.setAttribute('aria-label', `Remove filter ${label}`);
      chipsEl.appendChild(btn);
    });
  }

  function syncControlsToState() {
    const qInput = form.elements.namedItem('q');
    const catSelect = form.elements.namedItem('category');
    const statusSelect = form.elements.namedItem('status');
    const minInput = form.elements.namedItem('minPrice');
    const maxInput = form.elements.namedItem('maxPrice');
    const bedsSelect = form.elements.namedItem('bedrooms');
    const savedCheck = form.elements.namedItem('saved');

    if (qInput) qInput.value = state.q;
    if (catSelect) catSelect.value = state.category;
    if (statusSelect) statusSelect.value = state.status;
    if (minInput) minInput.value = state.minPrice;
    if (maxInput) maxInput.value = state.maxPrice;
    if (bedsSelect) bedsSelect.value = state.bedrooms;
    if (savedCheck) savedCheck.checked = state.saved;
    if (sortSelect) sortSelect.value = state.sort;
  }

  function readControlsIntoState() {
    const fd = new FormData(form);
    state = {
      ...state,
      q: String(fd.get('q') || '').trim(),
      category: String(fd.get('category') || ''),
      status: String(fd.get('status') || ''),
      minPrice: String(fd.get('minPrice') || '').trim(),
      maxPrice: String(fd.get('maxPrice') || '').trim(),
      bedrooms: String(fd.get('bedrooms') || ''),
      saved: fd.get('saved') === 'on',
    };
  }

  function resetAllFilters() {
    state = { ...DEFAULT_FILTERS };
    syncControlsToState();
    applyAndRender({ resetLimit: true });
  }

  function readFiltersFromURL() {
    const params = new URLSearchParams(window.location.search);
    return {
      q: params.get('q') || '',
      category: params.get('category') || '',
      status: params.get('status') || '',
      minPrice: params.get('minPrice') || '',
      maxPrice: params.get('maxPrice') || '',
      bedrooms: params.get('bedrooms') || '',
      sort: params.get('sort') || 'featured',
      saved: params.get('saved') === 'true',
    };
  }

  function syncURLToState() {
    const params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.category) params.set('category', state.category);
    if (state.status) params.set('status', state.status);
    if (state.minPrice) params.set('minPrice', state.minPrice);
    if (state.maxPrice) params.set('maxPrice', state.maxPrice);
    if (state.bedrooms) params.set('bedrooms', state.bedrooms);
    if (state.sort && state.sort !== 'featured') params.set('sort', state.sort);
    if (state.saved) params.set('saved', 'true');

    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }

  // Event listeners
  const debouncedFilter = debounce(() => {
    readControlsIntoState();
    applyAndRender({ resetLimit: true });
  }, 180);

  form.addEventListener('input', (e) => {
    if (e.target.name === 'q' || e.target.name === 'minPrice' || e.target.name === 'maxPrice') {
      debouncedFilter();
    }
  });

  form.addEventListener('change', (e) => {
    if (e.target.name !== 'q' && e.target.name !== 'minPrice' && e.target.name !== 'maxPrice') {
      readControlsIntoState();
      applyAndRender({ resetLimit: true });
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    readControlsIntoState();
    applyAndRender({ resetLimit: true });
    if (filterDrawer?.classList.contains('is-open')) {
      setMobileDrawer(false);
    }
  });

  sortSelect?.addEventListener('change', () => {
    state.sort = sortSelect.value;
    applyAndRender({ resetLimit: false });
  });

  chipsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-clear-key]');
    if (!btn) return;
    const key = btn.dataset.clearKey;
    state[key] = key === 'saved' ? false : '';
    syncControlsToState();
    applyAndRender({ resetLimit: true });
  });

  resetBtn?.addEventListener('click', resetAllFilters);
  emptyResetBtn?.addEventListener('click', resetAllFilters);

  loadMoreBtn?.addEventListener('click', () => {
    visibleLimit += PAGE_SIZE;
    applyAndRender({ resetLimit: false });
  });

  window.addEventListener('estatehub:saved-changed', () => {
    if (state.saved) {
      applyAndRender({ resetLimit: false });
    }
  });

  // Mobile Filter Drawer
  const setMobileDrawer = (open) => {
    if (!filterDrawer) return;
    filterDrawer.classList.toggle('is-open', open);
    mobileOpenBtn?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      mobileCloseBtn?.focus();
    } else {
      mobileOpenBtn?.focus();
    }
  };

  mobileOpenBtn?.addEventListener('click', () => setMobileDrawer(true));
  mobileCloseBtn?.addEventListener('click', () => setMobileDrawer(false));

  filterDrawer?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && filterDrawer.classList.contains('is-open')) {
      setMobileDrawer(false);
    }
  });

  applyAndRender({ resetLimit: true });
}

function getFilteredAndSorted(state) {
  const savedSet = state.saved ? new Set(getSavedIds()) : null;
  const query = state.q.toLowerCase();
  const minP = state.minPrice ? Number(state.minPrice) : null;
  const maxP = state.maxPrice ? Number(state.maxPrice) : null;
  const minBeds = state.bedrooms ? Number(state.bedrooms) : null;

  const list = PROPERTIES.filter((p) => {
    if (savedSet && !savedSet.has(p.id)) return false;
    if (state.category && p.category !== state.category) return false;
    if (state.status && p.status !== state.status) return false;
    if (minP !== null && !Number.isNaN(minP) && p.price < minP) return false;
    if (maxP !== null && !Number.isNaN(maxP) && p.price > maxP) return false;
    if (minBeds !== null && !Number.isNaN(minBeds) && p.bedrooms < minBeds) return false;
    if (query) {
      const hay = `${p.title} ${p.location} ${p.category} ${p.ref}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  switch (state.sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'alpha-asc':
      return list.sort((a, b) => a.title.localeCompare(b.title));
    case 'featured':
    default:
      return list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}
