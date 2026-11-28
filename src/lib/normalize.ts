/**
 * Text normalization and whole-word keyword matching.
 * Works for English and Arabic (including Iraqi spellings).
 * Nothing here logs or stores the text.
 */

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_ARABIC_INDIC = "۰۱۲۳۴۵۶۷۸۹";

const LETTER_MAP: Record<string, string> = {
  "ٱ": "ا", // alef wasla
  "ى": "ي", // alef maqsura
  "ی": "ي", // Persian yeh
  "ې": "ي",
  "ة": "ه", // ta marbuta
  "ہ": "ه",
  "ک": "ك", // Persian kaf
  "ڪ": "ك",
  "گ": "ك", // Iraqi g
  "پ": "ب", // Iraqi p
  "چ": "ج", // Iraqi ch
  "ڤ": "ف", // v
  "ڨ": "ق",
};

export function normalize(input: string): string {
  let s = String(input ?? "").normalize("NFKC").toLowerCase();
  // Decompose so that hamza marks and diacritics become combining marks, then drop them.
  s = s.normalize("NFD").replace(/\p{M}/gu, "");
  // Tatweel (the stretching character).
  s = s.replace(/\u0640/g, "");
  s = s.replace(/[٠-٩]/g, (d) => String(ARABIC_INDIC.indexOf(d)));
  s = s.replace(/[۰-۹]/g, (d) => String(EASTERN_ARABIC_INDIC.indexOf(d)));
  s = s.replace(/[ٱىیېةہکڪگپچڤڨ]/g, (c) => LETTER_MAP[c] ?? c);
  return s;
}

/** Strip the Arabic definite article "al" from long enough words so that "الرابط" matches "رابط". */
function stem(token: string): string {
  if (token.startsWith("ال") && token.length >= 5) return token.slice(2);
  return token;
}

export function tokenize(input: string): string[] {
  return normalize(input)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map(stem);
}

/** Pre-compute a keyword as a space-padded token string, for fast whole-word checks. */
export function compileKeyword(keyword: string): string | null {
  const tokens = tokenize(keyword);
  if (tokens.length === 0) return null;
  return ` ${tokens.join(" ")} `;
}

export function textMatchesAny(text: string, compiledKeywords: string[]): boolean {
  const tokens = tokenize(text);
  if (tokens.length === 0) return false;
  const haystack = ` ${tokens.join(" ")} `;
  return compiledKeywords.some((k) => haystack.includes(k));
}
