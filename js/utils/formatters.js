/* ==========================================================================
   ESTATEHUB — FORMATTERS & PATH HELPERS
   ========================================================================== */

export function getRootPrefix() {
  const root = document.documentElement.dataset.root;
  return root === '..' ? '..' : '.';
}

export function resolvePath(relativePath) {
  const clean = relativePath.replace(/^\.?\//, '');
  return `${getRootPrefix()}/${clean}`;
}

export function formatCurrency(value, status = 'For Sale') {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

  return status === 'For Rent' ? `${formatted} / mo` : formatted;
}

export function formatArea(sqm) {
  const sqft = Math.round(sqm * 10.7639);
  return `${sqm.toLocaleString('en-US')} m² (${sqft.toLocaleString('en-US')} sq ft)`;
}

export function formatAreaShort(sqm) {
  return `${sqm.toLocaleString('en-US')} m²`;
}

export function debounce(fn, delay = 200) {
  let timerId = null;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}
