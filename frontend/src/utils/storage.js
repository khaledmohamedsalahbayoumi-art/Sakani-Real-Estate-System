async function loadFromStorage() {
  try {
    const res = await window.storage.get("properties", true);
    if (res && res.value) return JSON.parse(res.value);
  } catch {
    /* not found or first run */
  }
  return null;
}
async function saveToStorage(list) {
  try {
    await window.storage.set("properties", JSON.stringify(list), true);
  } catch (e) {
    console.error("storage save failed", e);
  }
}

/* المفضلة (محفوظة في متصفح الزائر) */
const FAVORITES_KEY = "sakani:favorites";

async function loadFavorites() {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    /* not found or first run */
  }
  return [];
}
async function saveFavorites(list) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("favorites save failed", e);
  }
}

export {
  loadFromStorage,
  saveToStorage,
  loadFavorites,
  saveFavorites
};