import { locale } from "../i18n";

/** Today as "YYYY-MM-DD" on this device's calendar. */
export function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** "YYYY-MM-DD" is a calendar day, not a moment: read it in local time. */
export const formatDay = (day) =>
  day ? new Date(`${day}T00:00`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" }) : "";

export const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" }) : "";
