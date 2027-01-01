// A number, as in an exponent (10^-6), a unit (m^2) or an ion charge (Ca^2+).
// Ordinals (1st) and marks such as TM read correctly without a caret.
const NUMERIC = /^[+\-\u2212\u2013]?\d[\d.,]*[+\-\u2212\u2013]?$/;

/**
 * Plain text for superscript text. A number directly after other text gets a
 * caret, so 10 with a raised 6 is stored as 10^6 and not as 106.
 * @param {string} text - the superscript text
 * @param {string} before - the text in front of it on the same line
 * @returns {string}
 */
function superscriptText(text = "", before = "") {
  return NUMERIC.test(text.trim()) && /\S$/.test(before) ? `^${text}` : text;
}

module.exports = { superscriptText };
