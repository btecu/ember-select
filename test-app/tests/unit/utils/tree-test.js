import { buildTree } from 'ember-select/utils/tree';
import { module, test } from 'qunit';

module('Unit | Utility | tree', function () {
  test('it defaults to `id` and `name` for objects', function (assert) {
    assert.expect(2);

    let model = [
      { id: 1, name: 'One' },
      { id: 2, name: 'Two' },
    ];

    let tree = buildTree(model, {});

    assert.deepEqual(tree.map((x) => x?.id), [1, 2]);

    assert.deepEqual(tree.map((x) => x?.name), ['One', 'Two']);
  });
});
