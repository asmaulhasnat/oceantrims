/** Prefix browser URLs; Next Link/router apply basePath themselves. */
export function publicPath(value: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  if (!base || !value.startsWith('/') || value.startsWith('//') || value === base || value.startsWith(`${base}/`) || value.startsWith(`${base}?`)) return value;
  return `${base}${value}`;
}
