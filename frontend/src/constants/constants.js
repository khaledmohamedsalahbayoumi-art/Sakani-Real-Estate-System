import { t } from "../i18n";
/* Site palette — charcoal + white + teal (same as the admin).
   Key names kept from the old "coffee" palette; read them as roles. */
const COFFEE = {
  darkest: "#17191C",   // navbar, footer, dark sections
  dark: "#2B3036",      // headings
  mid: "#4B525B",       // secondary text
  gold: "#0F766E",      // accent (teal); text on it uses onAccent
  goldLight: "#2DD4BF", // accent for text/icons on dark surfaces
  onAccent: "#FFFFFF",
  cream: "#E9EBEE",
  creamSoft: "#F3F4F6",
};

const RENT_DURATIONS = [t("شهري"), t("3 شهور"), t("6 شهور"), t("سنوي")];
const FURNISH_TYPES = [t("مفروشة"), t("على البلاط")];

export { COFFEE, RENT_DURATIONS, FURNISH_TYPES };