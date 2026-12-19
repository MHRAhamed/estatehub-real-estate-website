/* ==========================================================================
   ESTATEHUB — STORAGE & FAVOURITES PERSISTENCE
   ========================================================================== */

const STORAGE_KEY = 'estatehub_saved_properties_v1';

export function getSavedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function isSaved(id) {
  return getSavedIds().includes(id);
}

export function toggleSaved(id) {
  const current = new Set(getSavedIds());
  let added = false;

  if (current.has(id)) {
    current.delete(id);
    added = false;
  } else {
    current.add(id);
    added = true;
  }

  const next = Array.from(current);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Graceful no-op when storage quota or private mode restricts writes
  }

  window.dispatchEvent(
    new CustomEvent('estatehub:saved-changed', {
      detail: { id, added, ids: next },
    })
  );

  return { added, ids: next };
}
