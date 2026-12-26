import { locale, t } from "../i18n";
const SAMPLE_IMG = (seed) => `https://picsum.photos/seed/${seed}/600/420`;
function fmtPrice(n) {
  return new Intl.NumberFormat(locale).format(n) + t(" ج.م");
}

/**
 * wa.me needs the international number without "+" or a leading 0.
 * Egyptian local numbers ("01xxxxxxxxx") become "201xxxxxxxxx".
 * @param {string|null|undefined} raw
 * @returns {string} digits only, or "" when there are none
 */
function toWhatsAppNumber(raw) {
  const digits = String(raw || "").replace(/[^0-9]/g, "").replace(/^00/, "");
  return digits.startsWith("0") ? `20${digits.slice(1)}` : digits;
}

export {
  SAMPLE_IMG,
  fmtPrice,
  toWhatsAppNumber
};