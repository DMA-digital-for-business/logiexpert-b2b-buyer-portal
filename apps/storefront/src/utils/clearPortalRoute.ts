// Retain the storefront's variant selection when dismissing a portal overlay.
// The hash and any account or login parameters belong to the portal.
export function clearPortalRoute() {
  const url = new URL(window.location.href);
  const filters = url.searchParams.getAll('variantFilter');
  url.search = '';
  url.hash = '';
  filters.forEach((value) => url.searchParams.append('variantFilter', value));
  window.history.replaceState(null, '', url.pathname + url.search);
}
