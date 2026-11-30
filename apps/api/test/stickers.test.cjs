const { test } = require('node:test');
const assert = require('node:assert/strict');

test('all sticker presets fit their declared A4 margins and cutting gaps', async () => {
  const { labelSizes, getSheetLayout } = await import('../../web/lib/sticker-layout.mjs');
  for (const size of labelSizes) {
    const layout = getSheetLayout(size.width, size.height);
    assert.ok(layout.sheetWidth <= 190, `${size.key} fits between 10 mm A4 side margins`);
    assert.ok(layout.rows * size.height + (layout.rows - 1) * layout.gap <= 277, `${size.key} fits vertically`);
  }
  assert.equal(getSheetLayout(40, 20).perPage, 48);
  assert.equal(getSheetLayout(30, 15).perPage, 96);
  assert.equal(getSheetLayout(50, 25).perPage, 30);
});

test('print jobs paginate complete stickers without losing or duplicating products', async () => {
  const { paginateLabels, getSheetLayout } = await import('../../web/lib/sticker-layout.mjs');
  const labels = Array.from({ length: 105 }, (_, id) => ({ id }));
  const pages = paginateLabels(labels, getSheetLayout(40, 20).perPage);
  assert.deepEqual(pages.map(page => page.length), [48, 48, 9]);
  assert.deepEqual(pages.flat(), labels);
  assert.deepEqual(paginateLabels([], 48), []);
});

test('roll stock uses exactly one selected-size sticker per page', async () => {
  const { getSheetLayout, paginateLabels } = await import('../../web/lib/sticker-layout.mjs');
  const layout = getSheetLayout(40, 20, 'roll');
  assert.equal(layout.sheetWidth, 40); assert.equal(layout.perPage, 1); assert.equal(layout.gap, 0);
  assert.equal(paginateLabels([1, 2, 3], layout.perPage).length, 3);
  assert.throws(() => getSheetLayout(0, 20));
});
