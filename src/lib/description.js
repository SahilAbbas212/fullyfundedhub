// Avoid copying embedded "Open" or deadline text into a persistent search snippet.
export function opportunitySummary(row) {
  const location = row.country ? ' in ' + row.country : '';
  return (row.title + location + '. Review eligibility, funding exclusions and application steps. Confirm the current deadline with the provider.').slice(0, 160);
}
