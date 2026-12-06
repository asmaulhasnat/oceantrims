/** Render stored product codes in the compact, label-friendly format. */
export function compactProductCode(code: string) {
  return code.replace(/[^a-z0-9]/gi, '').toUpperCase();
}

export function formatProductCode(prefix: string, productType: string, sequence: number) {
  const kindCode = prefix.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 3);
  const typeCode = productType.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 2);
  return `${kindCode}${typeCode}${String(sequence).padStart(4, '0')}`;
}
