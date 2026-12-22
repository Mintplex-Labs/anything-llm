/**
 * How many days each unit of a retention expiry stands for. The policy is
 * stored in days, so a month is always 30 days and a year 365.
 * @type {Record<"days"|"weeks"|"months"|"years", number>}
 */
export const RETENTION_UNIT_DAYS = {
  days: 1,
  weeks: 7,
  months: 30,
  years: 365,
};

export const MIN_RETENTION_DAYS = 1;
export const MAX_RETENTION_DAYS = 36500;

/**
 * @param {number|string} value
 * @param {keyof typeof RETENTION_UNIT_DAYS} unit
 * @returns {number} NaN when the value is not a whole number
 */
export function expiryToDays(value, unit) {
  // Number("") is 0, and 1.5 months would otherwise pass as 45 days.
  if (value === "" || !Number.isInteger(Number(value))) return NaN;
  return Number(value) * RETENTION_UNIT_DAYS[unit];
}

/**
 * Shows stored days in the largest unit that divides them evenly, so 365 days
 * reads as 1 year and 45 days stays 45 days.
 * @param {number} days
 * @returns {{value: number, unit: keyof typeof RETENTION_UNIT_DAYS}}
 */
export function daysToExpiry(days) {
  const unit = ["years", "months", "weeks"].find(
    (unit) => days % RETENTION_UNIT_DAYS[unit] === 0
  );
  if (!unit) return { value: days, unit: "days" };
  return { value: days / RETENTION_UNIT_DAYS[unit], unit };
}

/**
 * @param {number} days
 * @returns {boolean}
 */
export function isValidRetentionDays(days) {
  return (
    Number.isInteger(days) &&
    days >= MIN_RETENTION_DAYS &&
    days <= MAX_RETENTION_DAYS
  );
}
