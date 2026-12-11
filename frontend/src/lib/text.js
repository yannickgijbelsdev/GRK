// Text helpers.

// Abbreviations that stay in capitals inside sentence-cased text.
const KEEP_UPPER = new Set([
  'GRK', 'FM', 'DAB', 'DAB+', 'DJ', 'MC', 'TV', 'UK', 'USA', 'EU', 'KRC', 'VRT', 'MNM',
  'ABBA', 'AC/DC', 'UB40', 'R&B', 'LP', 'EP', 'II', 'III', 'IV', 'XL', 'NYC', 'LA',
]);

const hasLetters = (s) => /\p{L}/u.test(s);
const isAllCaps = (s) => hasLetters(s) && s === s.toUpperCase() && s !== s.toLowerCase();

/**
 * Turns text that is written entirely in capitals ("SOCIAL CLUB",
 * "ALL I WANT FOR CHRISTMAS IS YOU") into sentence case ("Social club",
 * "All I want for christmas is you"). Text that already has lowercase
 * letters is returned untouched, so normal titles keep their own casing.
 */
// "Artist & . Other": a "Ft." / "Feat." that was replaced by "&" upstream
// left its period behind. Drop that stray period.
const tidy = (str) => str.replace(/&\s*\.(?=\s|$)/g, '&').replace(/\s{2,}/g, ' ');

export const sentenceCase = (input) => {
  if (typeof input !== 'string') return input;
  input = tidy(input);
  const s = input.trim();
  if (s.length < 2 || !isAllCaps(s)) return input;
  let first = true;
  return s
    .split(/(\s+)/)
    .map((word) => {
      if (/^\s+$/.test(word)) return word;
      const bare = word.replace(/[^\p{L}\p{N}+&/]/gu, '');
      if (KEEP_UPPER.has(bare)) {
        first = false;
        return word;
      }
      let w = word.toLowerCase();
      if (w === 'i' || w.startsWith("i'")) w = `I${w.slice(1)}`;
      if (first) {
        w = w.replace(/\p{L}/u, (c) => c.toUpperCase());
        first = false;
      }
      // New sentence after . ! ? or " - " separator
      if (/[.!?]$/.test(word)) first = true;
      return w;
    })
    .join('');
};

export default sentenceCase;
