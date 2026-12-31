import { t } from "../i18n";
/* Admin palette — charcoal + white + teal.
   Key names are kept from the old "coffee" palette so every call site keeps
   working; read them as roles: darkest/dark = charcoal, gold = accent. */
const COFFEE = {
  darkest: "#17191C",   // sidebar / darkest surfaces
  dark: "#2B3036",      // headings and primary text
  mid: "#4B525B",       // secondary text
  gold: "#0F766E",      // accent (teal); text on it uses onAccent
  goldLight: "#2DD4BF", // bright accent for dark surfaces
  onAccent: "#FFFFFF",  // text/icons placed on the accent
  cream: "#E9EBEE",     // one step darker surface
  creamSoft: "#F3F4F6", // page background (cool grey so white cards pop)
  line: "#E4E4E7",
  stone: "#71717A",
};
const THEME = COFFEE;

const RENT_DURATIONS = [t("شهري"), t("3 شهور"), t("6 شهور"), t("سنوي")];
const FURNISH_TYPES = [t("مفروشة"), t("على البلاط")];

export { COFFEE, THEME, RENT_DURATIONS, FURNISH_TYPES };

/** Keep in step with User::MIN_PASSWORD_LENGTH on the server. */
export const MIN_PASSWORD_LENGTH = 6;
