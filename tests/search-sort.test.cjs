const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../assets/js/lunrsearchengine.js'), 'utf8');
const engineSource = source.slice(source.indexOf('var idx ='));

test('search results are ordered newest-first, then by relevance for the same date', () => {
  const context = {
    documents: [
      { id: 0, dateOrder: '20250101000000', title: 'query query', tags: [], categories: [], body: '' },
      { id: 1, dateOrder: '20260101000000', title: '', tags: [], categories: [], body: 'query' },
      { id: 2, dateOrder: '20260101000000', title: 'query', tags: [], categories: [], body: '' }
    ]
  };
  vm.runInNewContext(engineSource, context);

  assert.deepEqual(
    Array.from(context.idx.search('query'), hit => hit.ref),
    [2, 1, 0]
  );
});
