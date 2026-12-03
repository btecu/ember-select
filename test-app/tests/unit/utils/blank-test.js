import { isBlank } from 'ember-select/utils/blank';
import { module, test } from 'qunit';

module('Unit | Utility | blank', function () {
  test('it is blank without a value or with only whitespace', function (assert) {
    assert.expect(4);

    assert.true(isBlank(null));
    assert.true(isBlank(undefined));
    assert.true(isBlank(''));
    assert.true(isBlank('  '));
  });

  test('it is not blank with any other value', function (assert) {
    assert.expect(4);

    assert.false(isBlank('Azul'));
    assert.false(isBlank(0));
    assert.false(isBlank(false));
    assert.false(isBlank({ value: 1 }));
  });
});
