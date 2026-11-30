export const labelSizes = [
  { key: '40x20', width: 40, height: 20, label: '40 × 20 mm · jar label' },
  { key: '30x15', width: 30, height: 15, label: '30 × 15 mm · small pot' },
  { key: '50x25', width: 50, height: 25, label: '50 × 25 mm · larger jar' },
];

/** @param {number} width @param {number} height @param {string} paper */
export function getSheetLayout(width, height, paper = 'a4') {
  if (!labelSizes.some(size => size.width === width && size.height === height)) throw new Error('Unsupported sticker dimensions');
  const columns = paper === 'roll' ? 1 : Math.floor((190 + 2) / (width + 2));
  const rows = paper === 'roll' ? 1 : Math.floor((277 + 2) / (height + 2));
  return { columns, rows, perPage: columns * rows, gap: paper === 'roll' ? 0 : 2, sheetWidth: columns * width + (columns - 1) * 2 };
}

/** @template T @param {T[]} labels @param {number} perPage @returns {T[][]} */
export function paginateLabels(labels, perPage) {
  if (!Number.isInteger(perPage) || perPage < 1) throw new Error('Invalid sheet capacity');
  const pages = [];
  for (let index = 0; index < labels.length; index += perPage) pages.push(labels.slice(index, index + perPage));
  return pages;
}
