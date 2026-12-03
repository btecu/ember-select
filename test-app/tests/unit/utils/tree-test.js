import { get } from '@ember/object';
import { buildFlatList, buildTree, getDescendents } from 'ember-select/utils/tree';
import { module, test } from 'qunit';

const keys = { labelKey: 'label', valueKey: 'value' };

// A plain copy of a node, with only what these tests compare
function describe({ id, name, children = [] }) {
  return children.length > 0 ? { id, name, children: children.map(describe) } : { id, name };
}

// Anything a node does not define itself is only reachable through `get` for as long as it is an `ObjectProxy`
function read(node, key) {
  return get(node, key);
}

module('Unit | Utility | tree', function () {
  module('buildTree', function () {
    test('it returns an empty list for an empty or missing model', function (assert) {
      assert.expect(3);

      let empty = buildTree([], {});
      let missing = buildTree(null, {});
      let unset = buildTree(undefined, {});

      assert.strictEqual(empty.length, 0);
      assert.strictEqual(missing.length, 0);
      assert.strictEqual(unset.length, 0);
    });

    test('it builds a node per value for a flat model', function (assert) {
      assert.expect(2);

      let tree = buildTree(['Azul', 'Rojo', 'Azul'], keys);

      assert.strictEqual(tree.length, 3, 'Duplicates are kept');
      assert.deepEqual(tree.map(describe), [
        { id: 'Azul', name: 'Azul' },
        { id: 'Rojo', name: 'Rojo' },
        { id: 'Azul', name: 'Azul' },
      ]);
    });

    test('it treats a model starting with a falsy value as flat', function (assert) {
      assert.expect(2);

      let numbers = buildTree([0, 1, 2], keys);
      let strings = buildTree(['', 'a'], keys);

      assert.deepEqual(numbers.map(describe), [
        { id: 0, name: 0 },
        { id: 1, name: 1 },
        { id: 2, name: 2 },
      ]);

      assert.deepEqual(strings.map(describe), [
        { id: '', name: '' },
        { id: 'a', name: 'a' },
      ]);
    });

    test('it builds a node per object using `labelKey` and `valueKey`', function (assert) {
      assert.expect(4);

      let model = [
        { value: 0, label: 'Alfa Romeo' },
        { value: 1, label: 'Audi' },
      ];

      let tree = buildTree(model, keys);

      assert.deepEqual(tree.map(describe), [
        { id: 0, name: 'Alfa Romeo' },
        { id: 1, name: 'Audi' },
      ]);

      assert.strictEqual(tree.at(0).content, model.at(0), 'The original object is kept as `content`');
      assert.strictEqual(tree.at(1).content, model.at(1), 'The original object is kept as `content`');

      let otherModel = [
        { code: 'A', title: 'Aston Martin' },
        { code: 'B', title: 'BMW' },
      ];

      let otherTree = buildTree(otherModel, { labelKey: 'title', valueKey: 'code' });

      assert.deepEqual(otherTree.map(describe), [
        { id: 'A', name: 'Aston Martin' },
        { id: 'B', name: 'BMW' },
      ]);
    });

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

    test('it supports nested paths for `labelKey` and `valueKey`', function (assert) {
      assert.expect(1);

      let model = [
        { meta: { id: 7 }, attributes: { name: 'Seven' } },
        { meta: { id: 8 }, attributes: { name: 'Eight' } },
      ];

      let tree = buildTree(model, { labelKey: 'attributes.name', valueKey: 'meta.id' });

      assert.deepEqual(tree.map(describe), [
        { id: 7, name: 'Seven' },
        { id: 8, name: 'Eight' },
      ]);
    });

    test('it leaves the model untouched', function (assert) {
      assert.expect(3);

      let fruit = Object.freeze({ value: 0, label: 'Fruit' });
      let banana = Object.freeze({ value: 101, label: 'Banana', parentId: 0 });
      let model = Object.freeze([fruit, banana]);

      let tree = buildTree(model, keys);

      assert.strictEqual(tree.length, 1);
      assert.deepEqual(Object.keys(fruit), ['value', 'label']);
      assert.deepEqual(Object.keys(banana), ['value', 'label', 'parentId']);
    });

    test('it nests options under the node referenced by `parentId`', function (assert) {
      assert.expect(3);

      let model = [
        { value: 0, label: 'Fruit' },
        { value: 101, label: 'Banana', parentId: 0 },
        { value: 102, label: 'Lemon', parentId: 0 },
        { value: 1, label: 'Vegetable' },
        { value: 111, label: 'Cucumber', parentId: 1 },
      ];

      let tree = buildTree(model, keys);
      let fruit = tree.at(0);
      let banana = fruit.children.at(0);
      let lemon = fruit.children.at(1);

      assert.deepEqual(tree.map(describe), [
        {
          id: 0,
          name: 'Fruit',
          children: [
            { id: 101, name: 'Banana' },
            { id: 102, name: 'Lemon' },
          ],
        },
        { id: 1, name: 'Vegetable', children: [{ id: 111, name: 'Cucumber' }] },
      ]);

      assert.strictEqual(read(banana, 'parentId'), 0, 'An option knows its parent');
      assert.strictEqual(lemon.content, model.at(2), 'An option keeps the original object');
    });

    test('it nests options no matter the order of the model', function (assert) {
      assert.expect(1);

      let model = [
        { value: 101, label: 'Banana', parentId: 'f' },
        { value: 111, label: 'Cucumber', parentId: 'v' },
        { value: 'v', label: 'Vegetable' },
        { value: 102, label: 'Lemon', parentId: 'f' },
        { value: 'f', label: 'Fruit' },
      ];

      let tree = buildTree(model, keys);

      assert.deepEqual(tree.map(describe), [
        { id: 'v', name: 'Vegetable', children: [{ id: 111, name: 'Cucumber' }] },
        {
          id: 'f',
          name: 'Fruit',
          children: [
            { id: 101, name: 'Banana' },
            { id: 102, name: 'Lemon' },
          ],
        },
      ]);
    });

    test('it treats an empty `parentId` as a root', function (assert) {
      assert.expect(1);

      let model = [
        { value: 1, label: 'Null', parentId: null },
        { value: 2, label: 'Undefined', parentId: undefined },
        { value: 3, label: 'Blank', parentId: '' },
        { value: 4, label: 'Child', parentId: 1 },
      ];

      let tree = buildTree(model, keys);

      assert.deepEqual(tree.map(describe), [
        { id: 1, name: 'Null', children: [{ id: 4, name: 'Child' }] },
        { id: 2, name: 'Undefined' },
        { id: 3, name: 'Blank' },
      ]);
    });

    test('it builds as many levels as the model has', function (assert) {
      assert.expect(1);

      let model = [
        { value: 1, label: 'Root' },
        { value: 2, label: 'Child', parentId: 1 },
        { value: 3, label: 'Grandchild', parentId: 2 },
      ];

      let tree = buildTree(model, keys);

      assert.deepEqual(tree.map(describe), [
        { id: 1, name: 'Root', children: [{ id: 2, name: 'Child', children: [{ id: 3, name: 'Grandchild' }] }] },
      ]);
    });
  });

  module('buildFlatList', function () {
    test('it builds a node per value', function (assert) {
      assert.expect(1);

      let list = buildFlatList(['a', 2]);

      assert.deepEqual(list.map(describe), [
        { id: 'a', name: 'a' },
        { id: 2, name: 2 },
      ]);
    });
  });

  module('getDescendents', function () {
    test('it flattens a tree depth first', function (assert) {
      assert.expect(2);

      let model = [
        { value: 0, label: 'Fruit' },
        { value: 1, label: 'Vegetable' },
        { value: 111, label: 'Cucumber', parentId: 1 },
        { value: 101, label: 'Banana', parentId: 0 },
        { value: 102, label: 'Lemon', parentId: 0 },
      ];

      let tree = buildTree(model, keys);
      let banana = tree.at(0).children.at(0);
      let descendents = getDescendents(tree);
      let names = descendents.map((x) => x.name);

      assert.deepEqual(names, ['Fruit', 'Banana', 'Lemon', 'Vegetable', 'Cucumber']);
      assert.strictEqual(descendents.at(1), banana, 'The same nodes are returned, not copies');
    });
  });
});
