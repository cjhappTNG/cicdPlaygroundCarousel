const STORAGE_KEY = 'viewed-participants';

export function loadViewed() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function saveViewed(viewed) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...viewed]));
  } catch {
    // ignore
  }
}
