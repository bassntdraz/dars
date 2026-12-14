// Reusable boundary-value helpers for data-driven validation tests (text length, counts, numbers).
// Pure functions: no browser, no staging access.

/** Text of an exact length. @param {number} length @param {string} [char] */
export function repeatText(length, char = 'a') {
  return char.repeat(length);
}

/**
 * Length cases around a valid range: min-1 (invalid), min, max (valid), max+1 (invalid).
 * @param {{ min: number, max: number }} range
 * @returns {{ length: number, text: string, valid: boolean }[]}
 */
export function lengthBoundaries({ min, max }) {
  return [
    { length: min - 1, valid: false },
    { length: min, valid: true },
    { length: max, valid: true },
    { length: max + 1, valid: false },
  ].map((c) => ({ ...c, text: repeatText(c.length) }));
}

/**
 * Cases from an explicit list of values, each with its expected validity.
 * @template T
 * @param {[T, boolean][]} pairs value and whether it is valid
 * @returns {{ value: T, valid: boolean }[]}
 */
export function valueCases(pairs) {
  return pairs.map(([value, valid]) => ({ value, valid }));
}
