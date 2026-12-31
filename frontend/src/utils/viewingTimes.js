/* Keep in step with the VIEWING_* limits in backend/app/Models/Reservation.php. */
const FIRST_HOUR = 10;
const LAST_HOUR = 20;
const MAX_DAYS_AHEAD = 60;

const pad = (n) => String(n).padStart(2, "0");
const isoDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** First and last day a visitor can book, as "YYYY-MM-DD". */
export function viewingDayRange(now = new Date()) {
  const last = new Date(now);
  last.setDate(last.getDate() + MAX_DAYS_AHEAD - 1);
  const first = new Date(now);
  if (now.getHours() >= LAST_HOUR) first.setDate(first.getDate() + 1); // today is over
  return { min: isoDay(first), max: isoDay(last) };
}

/** Bookable hours ("HH:00") of a day; hours that passed are left out. */
export function viewingHours(day, now = new Date()) {
  const firstHour = day === isoDay(now) ? Math.max(FIRST_HOUR, now.getHours() + 1) : FIRST_HOUR;
  return Array.from({ length: Math.max(0, LAST_HOUR - firstHour + 1) }, (_, i) => `${pad(firstHour + i)}:00`);
}
