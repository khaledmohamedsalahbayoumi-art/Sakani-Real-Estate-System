import en from "./en";

/**
 * Tiny i18n layer. Arabic is the source language and doubles as the
 * translation key, so untranslated text simply stays Arabic.
 *
 * The language is fixed for the page's lifetime: switching saves the choice
 * and reloads, so module-level constants and non-React code (toasts, alerts)
 * are translated too without any provider plumbing.
 */

const STORAGE_KEY = "sakani:lang";
export const LANGS = ["ar", "en"];

function readLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGS.includes(saved) ? saved : "ar";
  } catch {
    return "ar";
  }
}

export const lang = readLang();
export const isEn = lang === "en";
export const dir = isEn ? "ltr" : "rtl";
/** Locale for Intl / toLocale* formatting. */
export const locale = isEn ? "en-US" : "ar-EG";

/** Sync <html lang dir> with the active language. Call once before render. */
export function applyDocumentLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = dir;
}

/** Persist the language and reload so every string re-renders in it. */
export function setLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    return;
  }
  window.location.reload();
}

/**
 * Wording the admin changed from the dashboard ("نصوص الموقع"), keyed by the
 * Arabic source text: { [arabic]: { ar?: string, en?: string } }.
 * Filled by loadSiteTexts() before the app module (and its constants) loads.
 */
let overrides = {};

/** @param {Record<string, {ar?: string|null, en?: string|null}>} map */
export function setSiteTexts(map) {
  overrides = map && typeof map === "object" ? map : {};
}

const missing = new Set();
const ARABIC = /[\u0600-\u06FF]/;

/**
 * Translate an Arabic source string. `{name}` placeholders are filled from vars.
 * @param {string} text Arabic source text (also the dictionary key)
 * @param {Record<string, string|number>} [vars]
 * @returns {string}
 */
export function t(text, vars) {
  let out = text;
  const custom = overrides[text]?.[lang];
  if (custom) out = custom;
  else if (isEn) {
    if (Object.hasOwn(en, text)) out = en[text];
    else if (import.meta.env.DEV && ARABIC.test(text) && !missing.has(text)) {
      missing.add(text);
      console.warn("[i18n] missing en:", text);
    }
  }
  if (!vars) return out;
  return out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * Localized value of a DB field: `<field>_en` in English when filled,
 * otherwise the Arabic value (run through the dictionary for seeded names).
 * @param {Record<string, any>|null|undefined} obj
 * @param {string} field
 * @returns {string}
 */
export function tl(obj, field) {
  if (!obj) return "";
  const ar = obj[field] ?? "";
  if (!isEn) return ar;
  return obj[`${field}_en`] || t(ar);
}

/** Number in the active locale. */
export function fmtNumber(n) {
  return new Intl.NumberFormat(locale).format(Number(n) || 0);
}
