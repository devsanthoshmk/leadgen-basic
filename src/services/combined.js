import { scoreTokens, splitScoreQuery } from './leadScoring.js';

/**
 * Normalizes a company name into a comparison key by stripping punctuation
 * and common corporate legal suffixes so Maps and LinkedIn names can align.
 */
const companyKey = name => (name ?? '').normalize('NFKC').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  .replace(/\s+(?:(?:private|pvt)\s+)?(?:limited|ltd|inc|llc|llp)$/, '');

/**
 * Merges Google Maps and LinkedIn company results into a single deduplicated list.
 *
 * Only merges when both conditions hold:
 * 1. The normalized company name (>= 5 chars) appears uniquely in both result sets.
 * 2. Every token of the target city matches both the Maps address and LinkedIn location.
 *
 * Unmatched or ambiguous records remain separate so branches or unrelated businesses
 * are never conflated.
 *
 * @param {Array<Object>} maps - Listings from Google Maps / Local Search.
 * @param {Array<Object>} linkedin - Company profiles from LinkedIn Voyager search.
 * @param {string} [query=''] - Original search query (used to extract target city).
 * @returns {Array<Object>} Merged leads tagged with `source: 'combined'` when corroborated.
 */
export function mergeLeadSources(maps, linkedin, query = '') {
  // Map each unique companyKey to its row index, or -1 if the key appears more than once.
  function index(rows) {
    const keys = new Map();
    rows.forEach((row, i) => {
      const key = companyKey(row.title);
      if (key.length >= 5) keys.set(key, keys.has(key) ? -1 : i);
    });
    return keys;
  }
  const mapsKeys = index(maps);
  const linkedinKeys = index(linkedin);
  const used = new Set();
  const merged = maps.map((row, i) => {
    const key = companyKey(row.title);
    const j = linkedinKeys.get(key);
    if (mapsKeys.get(key) !== i || j == null || j < 0) return row;
    const { companyId, linkedinUrl, followers, description, badge, category: linkedinCategory } = linkedin[j];
    const location = linkedinCategory?.split('•')[1];
    const city = splitScoreQuery(query).city || location?.split(',')[0];
    const cityWords = scoreTokens(city);
    const addressWords = scoreTokens(row.address);
    const profileWords = scoreTokens(location);
    if (!cityWords.length || !cityWords.every(word => addressWords.includes(word) && profileWords.includes(word))) return row;
    used.add(j);
    return { ...row, source: 'combined', matchVerified: true, companyId, linkedinUrl, followers, description, badge, linkedinCategory };
  });
  return [...merged, ...linkedin.filter((_, i) => !used.has(i))];
}
