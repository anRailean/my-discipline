/** Split a string into user-perceived characters (an emoji like 👨‍👩‍👧 or 🇬🇧 is one) */
function graphemes(s: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
  }
  return Array.from(s);
}

/** Keep only the last character typed, so a new emoji replaces the old one */
export function lastGrapheme(s: string): string {
  const g = graphemes(s.trim());
  return g[g.length - 1] ?? '';
}

/** Keep only the first character, e.g. to clean up an icon saved before the limit existed */
export function firstGrapheme(s: string): string {
  return graphemes(s.trim())[0] ?? '';
}
