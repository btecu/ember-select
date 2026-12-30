import { click, find, render } from '@ember/test-helpers';
import { setupRenderingTest } from 'ember-qunit';
import XSelect from 'ember-select/components/x-select';
import { bringInView } from 'ember-select/utils/view';
import { module, test } from 'qunit';

const Model = Array.from({ length: 30 }, (_, index) => `Option ${index}`);

module('Integration | Utility | view', function (hooks) {
  setupRenderingTest(hooks);

  test('it scrolls down to an option below what is shown', async function (assert) {
    assert.expect(1);

    await render(<template><XSelect @model={{Model}} /></template>);
    await click('.es-arrow');

    bringInView('.es-options', '.es-option', 20);

    let { bottom, left } = find('.es-options').getBoundingClientRect();
    let element = document.elementFromPoint(left + 10, bottom - 5);

    assert.dom(element).hasText('Option 20', 'The option ends where the dropdown does');
  });

  test('it scrolls up to an option above what is shown', async function (assert) {
    assert.expect(1);

    await render(<template><XSelect @model={{Model}} /></template>);
    await click('.es-arrow');

    let dropdown = find('.es-options');
    dropdown.scrollTop = dropdown.scrollHeight;

    bringInView('.es-options', '.es-option', 12);

    let { bottom, left } = dropdown.getBoundingClientRect();
    let element = document.elementFromPoint(left + 10, bottom - 5);

    assert.dom(element).hasText('Option 12', 'The option ends where the dropdown does');
  });

  test('it leaves the dropdown alone when the option is already shown', async function (assert) {
    assert.expect(1);

    await render(<template><XSelect @model={{Model}} /></template>);
    await click('.es-arrow');

    bringInView('.es-options', '.es-option', 2);

    let { left, top } = find('.es-options').getBoundingClientRect();
    let element = document.elementFromPoint(left + 10, top + 5);

    assert.dom(element).hasText('Option 0', 'The dropdown still starts with the first option');
  });

  test('it defaults to the first match', async function (assert) {
    assert.expect(1);

    await render(<template><XSelect @model={{Model}} /></template>);
    await click('.es-arrow');

    let dropdown = find('.es-options');
    dropdown.scrollTop = dropdown.scrollHeight;

    bringInView('.es-options', '.es-option');

    let { left, top } = dropdown.getBoundingClientRect();
    let element = document.elementFromPoint(left + 10, top + 5);

    assert.dom(element).hasText('Option 0');
  });

  test('it does nothing without the dropdown or the option', async function (assert) {
    assert.expect(1);

    await render(<template><XSelect @model={{Model}} /></template>);
    await click('.es-arrow');

    bringInView('.missing', '.es-option', 20);
    bringInView('.es-options', '.missing', 20);
    bringInView('.es-options', '.es-option', 99);

    let { left, top } = find('.es-options').getBoundingClientRect();
    let element = document.elementFromPoint(left + 10, top + 5);

    assert.dom(element).hasText('Option 0', 'The dropdown still starts with the first option');
  });
});
