/**
 * Returns the human-readable source label for UI badges and Excel exports.
 * Rows saved before source tracking default to "Google Maps".
 */
export function leadSourceLabel(row) {
  if (row.source === 'linkedin') return 'LinkedIn';
  if (row.source === 'combined') return 'Google Maps + LinkedIn';
  return 'Google Maps';
}

/**
 * Checks whether a lead matches the active source filter (`all`, `linkedin`, or `google-maps`).
 * Verified `combined` leads appear under both single-source filters.
 */
export function matchesLeadSource(row, source) {
  return source === 'all' || row.source === 'combined' ||
    (row.source === 'linkedin' ? source === 'linkedin' : source === 'google-maps');
}
