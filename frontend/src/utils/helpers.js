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

/**
 * Ask the image CDN for a resized, modern-format copy (AVIF/WebP when the
 * browser supports it). Cloudinary: inserts a transformation after /upload/.
 * Unsplash: sets width/format params. Any other URL is returned untouched.
 * @param {string|undefined} url
 * @param {number} width  rendered width in CSS px (2x is requested for retina)
 * @returns {string|undefined}
 */
function optimizeImage(url, width) {
  if (!url || typeof url !== "string") return url;
  const w = Math.round(width * 2);
  if (url.includes("res.cloudinary.com") && url.includes("/upload/") && !/\/upload\/[^/]*[fqw]_/.test(url)) {
    return url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${w}/`);
  }
  if (url.includes("images.unsplash.com")) {
    const u = new URL(url);
    u.searchParams.set("w", String(w));
    u.searchParams.set("auto", "format");
    u.searchParams.set("q", "70");
    return u.toString();
  }
  return url;
}

const PHONE_LENGTH = 11;

/**
 * Clean what a visitor types in a mobile field: digits only (Arabic digits
 * become 0-9), "+20 1..." becomes "01...", and never more than 11 digits.
 * @param {string} raw
 * @returns {string}
 */
function toPhoneInput(raw) {
  return String(raw || "")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/\D/g, "")
    .replace(/^(00)?200?(?=1)/, "0")
    .slice(0, PHONE_LENGTH);
}

const isValidPhone = (phone) => phone.length === PHONE_LENGTH;

export {
  toPhoneInput,
  isValidPhone,
  optimizeImage,
  SAMPLE_IMG,
  fmtPrice,
  toWhatsAppNumber
};

/**
 * Returns `url` only when it is an https link, otherwise `fallback`.
 * Keeps admin-entered links from becoming javascript: or other schemes.
 * @param {string | undefined | null} url
 * @param {string} fallback
 * @returns {string}
 */
export const safeHttpsUrl = (url, fallback) => {
  try {
    return new URL(String(url)).protocol === "https:" ? String(url) : fallback;
  } catch {
    return fallback;
  }
};
