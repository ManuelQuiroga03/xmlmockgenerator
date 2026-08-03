/**
 * Precise decimal rounding utility for SAT CFDI math compliance.
 * Avoids typical floating-point precision issues by rounding to standard decimal places.
 */

/**
 * Rounds a number to a specified number of decimal places.
 */
export function roundTo(value: number, decimals: number = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/**
 * Formats a number to a string with a fixed number of decimal places.
 * Used for formatting XML attribute values.
 */
export function formatDecimal(value: number, decimals: number = 2): string {
  return roundTo(value, decimals).toFixed(decimals);
}
