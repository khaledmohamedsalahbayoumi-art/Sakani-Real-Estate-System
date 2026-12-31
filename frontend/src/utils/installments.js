const MONTHS_PER_YEAR = 12;

/**
 * Equal monthly payments on what is left after the down payment.
 * @param {{ price: number, downPercent: number, years: number, yearlyInterest: number }} plan interest in percent
 * @returns {{ down: number, monthly: number, total: number }}
 */
export function calcInstallments({ price, downPercent, years, yearlyInterest }) {
  const down = (price * downPercent) / 100;
  const loan = price - down;
  const months = years * MONTHS_PER_YEAR;
  const rate = yearlyInterest / 100 / MONTHS_PER_YEAR;
  const monthly = rate === 0 ? loan / months : (loan * rate) / (1 - (1 + rate) ** -months);
  return { down, monthly, total: down + monthly * months };
}
