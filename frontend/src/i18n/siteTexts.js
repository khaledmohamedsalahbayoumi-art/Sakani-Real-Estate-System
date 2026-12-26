import { setSiteTexts } from "./index";

/**
 * Loads the texts the admin edited, before the app renders.
 * Waits at most FETCH_TIMEOUT_MS; on a slow or failed request the last copy
 * saved in this browser is used, and with no copy the built-in texts show.
 */
const CACHE_KEY = "sakani:site-texts";
const FETCH_TIMEOUT_MS = 1500;
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
  } catch {
    return null;
  }
}

function writeCache(map) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(map));
  } catch {
    // Storage full or blocked: the next visit simply fetches again.
  }
}

export async function loadSiteTexts() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}/site-texts`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = await res.json();
    setSiteTexts(data);
    writeCache(data);
  } catch {
    setSiteTexts(readCache());
  } finally {
    clearTimeout(timer);
  }
}
