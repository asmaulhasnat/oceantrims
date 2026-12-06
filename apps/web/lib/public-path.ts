/** Prefix browser URLs; Next Link/router apply basePath themselves. */
export function publicPath(value: string): string {
  // Next indexes `public/` files when the production server starts. Product
  // uploads are created later, so serve image URLs through a dynamic route.
  const routedValue = value.startsWith('/images/products/') || value.startsWith('/images/site/')
    ? value.replace(/^\/images\//, '/uploaded-image/')
    : value;
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  if (!base || !routedValue.startsWith('/') || routedValue.startsWith('//') || routedValue === base || routedValue.startsWith(`${base}/`) || routedValue.startsWith(`${base}?`)) return routedValue;
  return `${base}${routedValue}`;
}
