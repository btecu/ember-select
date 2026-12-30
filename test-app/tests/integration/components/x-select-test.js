import {
  blur,
  click,
  fillIn,
  find,
  focus,
  render,
  tab,
  triggerEvent,
  triggerKeyEvent,
  typeIn,
} from '@ember/test-helpers';
import { setupRenderingTest } from 'ember-qunit';
import SelectDropdownGroup from 'ember-select/components/select-dropdown-group';
import hbs from 'htmlbars-inline-precompile';
import { module, test } from 'qunit';
import { selectOption } from '../../helpers/ember-select';

const CustomObjectModel = [
  { id: 'A', name: 'Aston Martin' },
  { id: 'B', name: 'BMW' },
  { id: 'C', name: 'Cupra' },
];

const FlatModel = ['Amarillo', 'Azul', 'Blanco', 'Naranja', 'Negro', 'Rojo', 'Rosa', 'Verde'];

const ObjectModel = [
  { value: 0, label: 'Alfa Romeo' },
  { value: 1, label: 'Audi' },
  { value: 2, label: 'Citroën' },
  { value: 3, label: 'Fiat' },
  { value: 4, label: 'Opel' },
  { value: 5, label: 'Peugeot' },
  { value: 6, label: 'Seat' },
  { value: 7, label: 'Skoda' },
];

module('Integration | Component | x-select', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders basic structure', async function (assert) {
    assert.expect(4);

    await render(hbs`<XSelect />`);

    assert.dom('.ember-select').exists('Container exists');
    assert.dom('.es-control input[type="text"]').exists('Input exists');
    assert.dom('.es-control').exists('Trigger exists');
    assert.dom('.es-options').doesNotExist('Dropdown is initially closed');
  });

  test('it passes in class and other attributes', async function (assert) {
    assert.expect(3);

    await render(hbs`<XSelect class="test-class" data-test-id="test-id" />`);

    assert.dom('.ember-select').exists('Container exists');
    assert.dom('.ember-select').hasClass('test-class');
    assert.dom('.ember-select').hasAttribute('data-test-id', 'test-id');
  });

  test('it renders with flat array model', async function (assert) {
    assert.expect(4);

    this.set('model', FlatModel);
    await render(hbs`<XSelect @model={{this.model}} />`);

    await click('.es-arrow');

    assert.dom('.es-options').exists('Dropdown appears on click');
    assert.dom('.es-options .es-option').exists({ count: 8 }, 'Dropdown shows all options');
    assert.dom('.es-options .es-option:first-child').hasText('Amarillo');
    assert.dom('.es-options .es-option:last-child').hasText('Verde');
  });

  test('it renders with object array model', async function (assert) {
    assert.expect(4);

    this.set('model', ObjectModel);
    await render(hbs`<XSelect @model={{this.model}} />`);

    await click('.es-arrow');

    assert.dom('.es-options').exists('Dropdown appears on click');
    assert.dom('.es-options .es-option').exists({ count: 8 }, 'Dropdown shows all options');
    assert.dom('.es-options .es-option:first-child').hasText('Alfa Romeo');
    assert.dom('.es-options .es-option:last-child').hasText('Skoda');
  });

  test('it updates dropdown values when flat model changes', async function (assert) {
    assert.expect(10);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);
    await click('.es-arrow');

    assert.dom('.es-options .es-option').exists({ count: FlatModel.length });
    assert.dom('.es-options .es-option:first-child').hasText(FlatModel.at(0));
    assert.dom('.es-options .es-option:last-child').hasText(FlatModel.at(-1));

    let rgbModel = ['Red', 'Blue', 'Green'];
    this.set('model', rgbModel);

    assert.dom('.es-options .es-option').exists({ count: rgbModel.length });
    assert.dom('.es-options .es-option:first-child').hasText(rgbModel.at(0));
    assert.dom('.es-options .es-option:nth-child(2)').hasText(rgbModel.at(1));
    assert.dom('.es-options .es-option:last-child').hasText(rgbModel.at(-1));

    this.set('model', FlatModel);

    assert.dom('.es-options .es-option').exists({ count: FlatModel.length });
    assert.dom('.es-options .es-option:first-child').hasText(FlatModel.at(0));
    assert.dom('.es-options .es-option:last-child').hasText(FlatModel.at(-1));
  });

  test('it updates dropdown values when object model changes', async function (assert) {
    assert.expect(10);

    let subsetModelOne = ObjectModel.slice(0, 2);
    this.set('model', subsetModelOne);

    await render(hbs`<XSelect @model={{this.model}} />`);
    await click('.es-arrow');

    assert.dom('.es-options .es-option').exists({ count: subsetModelOne.length });
    assert.dom('.es-options .es-option:first-child').hasText(subsetModelOne.at(0).label);
    assert.dom('.es-options .es-option:last-child').hasText(subsetModelOne.at(-1).label);

    let subsetModelTwo = ObjectModel.slice(4, 7);
    this.set('model', subsetModelTwo);

    assert.dom('.es-options .es-option').exists({ count: subsetModelTwo.length });
    assert.dom('.es-options .es-option:first-child').hasText(subsetModelTwo.at(0).label);
    assert.dom('.es-options .es-option:nth-child(2)').hasText(subsetModelTwo.at(1).label);
    assert.dom('.es-options .es-option:last-child').hasText(subsetModelTwo.at(-1).label);

    this.set('model', ObjectModel);

    assert.dom('.es-options .es-option').exists({ count: ObjectModel.length });
    assert.dom('.es-options .es-option:first-child').hasText(ObjectModel.at(0).label);
    assert.dom('.es-options .es-option:last-child').hasText(ObjectModel.at(-1).label);
  });

  test('it selects a flat option and calls onSelect', async function (assert) {
    assert.expect(4);

    this.set('model', FlatModel);
    this.set('onSelect', (value, option, isSelected) => {
      assert.strictEqual(value, 'Azul');
      assert.strictEqual(option, 'Azul');
      assert.true(isSelected);
    });

    await render(hbs`<XSelect @model={{this.model}} @value={{this.value}} @onSelect={{this.onSelect}} />`);

    await selectOption('.ember-select', 'Azul');

    assert.dom('input').hasValue('Azul', 'Input value updates after selection');
  });

  test('it selects an object option and calls onSelect', async function (assert) {
    assert.expect(4);

    let opelRecord = ObjectModel.find((x) => x.label === 'Opel');

    this.set('model', ObjectModel);
    this.set('onSelect', (value, option, isSelected) => {
      assert.strictEqual(value, opelRecord.value);
      assert.deepEqual(option, opelRecord);
      assert.true(isSelected);
    });

    await render(hbs`<XSelect @model={{this.model}} @value={{this.value}} @onSelect={{this.onSelect}} />`);

    await selectOption('.ember-select', opelRecord.label);

    assert.dom('input').hasValue(opelRecord.label, 'Input value updates after selection');
  });

  test('it uses labelKey and valueKey', async function (assert) {
    assert.expect(5);

    let cupraRecord = CustomObjectModel.find((x) => x.name === 'Cupra');

    this.set('model', CustomObjectModel);
    this.set('onSelect', (value, option, isSelected) => {
      assert.strictEqual(value, cupraRecord.id);
      assert.deepEqual(option, cupraRecord);
      assert.true(isSelected);
    });

    await render(hbs`<XSelect @labelKey="name" @model={{this.model}} @valueKey="id" @onSelect={{this.onSelect}} />`);

    await click('.es-arrow');

    assert.dom('.es-options .es-option:first-child').hasText('Aston Martin', 'Options are displayed correctly');

    await selectOption('.ember-select', 'Cupra');

    assert.dom('input').hasValue(cupraRecord.name, 'Input value updates after selection with custom labelKey');
  });

  test('it displays placeholder', async function (assert) {
    assert.expect(1);

    await render(hbs`<XSelect @placeholder="Select a Car" />`);

    assert.dom('input').hasAttribute('placeholder', 'Select a Car');
  });

  test('it passes the id to the input element', async function (assert) {
    assert.expect(1);

    await render(hbs`<XSelect @inputId="select86" />`);

    assert.dom('input').hasAttribute('id', 'select86');
  });

  test('it disables input when disabled=true', async function (assert) {
    assert.expect(4);

    await render(hbs`<XSelect @disabled={{true}} @value="Azul" />`);

    assert.dom('.es-control').exists();
    assert.dom('.es-arrow').doesNotExist();
    assert.dom('.es-clear-zone').doesNotExist();
    assert.dom('input').isDisabled();
  });

  test('it does not get the focus or call `onBlur` when disabled=true', async function (assert) {
    assert.expect(2);

    this.set('model', FlatModel);
    this.set('onBlur', () => assert.step('onBlur'));

    await render(hbs`<XSelect @model={{this.model}} @disabled={{true}} @onBlur={{this.onBlur}} />`);

    await click('.es-control');

    assert.dom('.ember-select').doesNotHaveClass('es-focus');
    assert.verifySteps([], 'onBlur is not called');
  });

  test('it closes the dropdown when it becomes disabled', async function (assert) {
    assert.expect(3);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} @disabled={{this.disabled}} />`);

    await click('.es-arrow');
    assert.dom('.es-options').exists();

    this.set('disabled', true);
    assert.dom('.es-options').doesNotExist();
    assert.dom('.es-arrow').doesNotExist();
  });

  test('it reflects external value changes', async function (assert) {
    assert.expect(4);

    this.set('model', FlatModel);
    this.set('value', FlatModel.at(1));

    await render(hbs`<XSelect @model={{this.model}} @value={{this.value}} />`);

    assert.dom('input').hasValue(FlatModel.at(1), 'Initial value is displayed');

    this.set('value', FlatModel.at(3));
    assert.dom('input').hasValue(FlatModel.at(3), 'Input reflects external value change');

    this.set('value', null);
    assert.dom('input').hasValue('', 'Input reflects external clear');

    this.set('value', FlatModel.at(4));
    assert.dom('input').hasValue(FlatModel.at(4), 'Input reflects another external value change');
  });

  test('it reflects external value changes after selecting an option', async function (assert) {
    assert.expect(3);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} @value={{this.value}} />`);

    await fillIn('input', 'az');
    await triggerKeyEvent('input', 'keydown', 'Enter');

    assert.dom('input').hasValue('Azul', 'Selection is displayed even if `value` was not updated');

    this.set('value', 'Rojo');
    assert.dom('input').hasValue('Rojo');

    this.set('value', undefined);
    assert.dom('input').hasValue('');
  });

  test('it reflects external values changes in multiple selection mode', async function (assert) {
    assert.expect(7);

    this.set('model', FlatModel);
    this.set('values', [FlatModel.at(0), FlatModel.at(2)]);

    await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} />`);

    assert.dom('.es-selections > span').exists({ count: 2 }, 'Initial values are displayed');
    assert.dom('.es-selections span:nth-child(1) [data-test-label]').hasText(FlatModel.at(0));
    assert.dom('.es-selections span:nth-child(2) [data-test-label]').hasText(FlatModel.at(2));

    // Change values array externally (behind the scenes)
    this.set('values', [FlatModel.at(1), FlatModel.at(4), FlatModel.at(6)]);

    assert.dom('.es-selections > span').exists({ count: 3 }, 'Updated values are reflected');
    assert.dom('.es-selections span:nth-child(1) [data-test-label]').hasText(FlatModel.at(1));
    assert.dom('.es-selections span:nth-child(2) [data-test-label]').hasText(FlatModel.at(4));
    assert.dom('.es-selections span:nth-child(3) [data-test-label]').hasText(FlatModel.at(6));
  });

  test('it can be removed in `onSelect`', async function (assert) {
    assert.expect(2);

    this.set('model', FlatModel);
    this.set('onSelect', (value) => {
      assert.step(`onSelect: ${value}`);
      this.set('isRemoved', true);
    });

    await render(
      hbs`{{#unless this.isRemoved}}<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />{{/unless}}`,
    );

    await fillIn('input', 'az');
    await triggerKeyEvent('input', 'keydown', 'Enter');

    assert.dom('input').doesNotExist();
    assert.verifySteps(['onSelect: Azul']);
  });

  test('it works with multiple components on the same page', async function (assert) {
    assert.expect(20);

    this.set('modelOne', FlatModel.slice(0, 3));
    this.set('modelTwo', FlatModel.slice(3, 6));
    this.set('valueOne', '');
    this.set('valueTwo', '');
    this.set('onSelectOne', (value) => this.set('valueOne', value));
    this.set('onSelectTwo', (value) => this.set('valueTwo', value));

    await render(hbs`
      <div data-test-one>
        <XSelect @model={{this.modelOne}} @value={{this.valueOne}} @onSelect={{this.onSelectOne}} />
      </div>

      <div data-test-two>
        <XSelect @model={{this.modelTwo}} @value={{this.valueTwo}} @onSelect={{this.onSelectTwo}} />
      </div>
    `);

    assert.dom('[data-test-one] .ember-select').exists('First component exists');
    assert.dom('[data-test-two] .ember-select').exists('Second component exists');

    assert.dom('[data-test-one] input').hasValue('', 'First input is empty');
    assert.dom('[data-test-two] input').hasValue('', 'Second input is empty');

    // Select from first component
    await click('[data-test-one] .es-arrow');
    assert.dom('[data-test-one] .es-options').exists('First dropdown opens');
    assert.dom('[data-test-two] .es-options').doesNotExist('Second dropdown stays closed');

    await click('[data-test-one] .es-options .es-option:first-child');
    assert.dom('[data-test-one] input').hasValue(this.modelOne.at(0), 'First input updates');
    assert.dom('[data-test-two] input').hasValue('', 'Second input unchanged');

    assert.strictEqual(this.valueOne, this.modelOne.at(0), 'First value updated');
    assert.strictEqual(this.valueTwo, '', 'Second value unchanged');

    // Select from second component
    await click('[data-test-two] .es-arrow');
    assert.dom('[data-test-two] .es-options').exists('Second dropdown opens');
    assert.dom('[data-test-one] .es-options').doesNotExist('First dropdown stays closed');

    await click('[data-test-two] .es-options .es-option:last-child');
    assert.dom('[data-test-two] input').hasValue(this.modelTwo.at(-1), 'Second input updates');
    assert.dom('[data-test-one] input').hasValue(this.modelOne.at(0), 'First input unchanged');

    assert.strictEqual(this.valueTwo, this.modelTwo.at(-1), 'Second value updated');
    assert.strictEqual(this.valueOne, this.modelOne.at(0), 'First value unchanged');

    // Test that each component operates independently
    await fillIn('[data-test-one] input', 'Am');
    assert.dom('[data-test-one] .es-options').exists('First dropdown opens when typing');
    assert.dom('[data-test-two] .es-options').doesNotExist('Second dropdown stays closed');

    await fillIn('[data-test-two] input', 'Na');
    assert.dom('[data-test-two] .es-options').exists('Second dropdown opens when typing');
    assert.dom('[data-test-one] .es-options').doesNotExist('First dropdown stays closed');
  });

  test('it autofocuses input when autofocus=true', async function (assert) {
    assert.expect(1);

    await render(hbs`<XSelect @autofocus={{true}} />`);

    assert.dom('input').hasAttribute('autofocus');
  });

  test('it does not opens dropdown on focus', async function (assert) {
    assert.expect(2);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);

    assert.dom('.es-options').doesNotExist('Dropdown initially hidden');

    await focus('input');

    assert.dom('.es-options').doesNotExist('Dropdown not open on focus');
  });

  test('it opens dropdown on down arrow when input is focused', async function (assert) {
    assert.expect(2);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);

    await focus('input');
    assert.dom('.es-options').doesNotExist('Dropdown initially closed');

    await triggerKeyEvent('input', 'keydown', 'ArrowDown');

    assert.dom('.es-options').exists('Dropdown opens on down arrow when input is focused');
  });

  test('it opens dropdown on focus when openOnFocus=true', async function (assert) {
    assert.expect(2);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} @openOnFocus={{true}} />`);

    assert.dom('.es-options').doesNotExist('Dropdown initially hidden');

    await focus('input');

    assert.dom('.es-options').exists('Dropdown opens on focus');
  });

  test('it closes the dropdown when clicking on the arrow again', async function (assert) {
    assert.expect(5);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);

    await focus('input');
    await click('.es-arrow');
    assert.dom('.es-options').exists();

    await click('.es-arrow');
    assert.dom('.es-options').doesNotExist();
    assert.dom('input').isFocused('Focus stays on the input');
    assert.dom('.ember-select').hasClass('es-focus', 'Focus style is displayed');

    await click('.es-arrow');
    assert.dom('.es-options').exists('Dropdown opens again');
  });

  test('it behaves like a native select when canSearch=false', async function (assert) {
    assert.expect(5);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} @canSearch={{false}} />`);

    assert.dom('input').exists();
    assert.dom('input').hasAttribute('readonly');
    assert.dom('.es-options').doesNotExist();

    // Clicking still opens dropdown, since `openOnFocus: true` when `canSearch: false`
    await click('.es-arrow');

    assert.dom('.es-options').exists('Dropdown appears on click even if not searchable');
    assert.dom('.es-options .es-option:first-child').hasText('Amarillo');
  });

  test('it calls `onChange` when input value changes', async function (assert) {
    assert.expect(1);

    let typedValue = 'A random value';

    this.set('onChange', (value) => {
      assert.strictEqual(value, typedValue, 'onChange called with input value');
    });

    await render(hbs`<XSelect @onChange={{this.onChange}} />`);
    await fillIn('input', typedValue);
  });

  test('it calls `onChange` when input value is typed', async function (assert) {
    let typedValue = 'Lorem Ipsum -> #42@';

    assert.expect(typedValue.length);

    this.set('onChange', (value) => {
      assert.true(typedValue.startsWith(value));
    });

    await render(hbs`<XSelect @onChange={{this.onChange}} />`);
    await typeIn('input', typedValue);
  });

  test('it calls `onBlur` when input loses focus', async function (assert) {
    assert.expect(1);

    this.set('onBlur', () => {
      assert.ok(true, 'onBlur called');
    });

    await render(hbs`<XSelect @onBlur={{this.onBlur}} />`);

    await focus('input');
    await blur('input');
  });

  test('it filters options based on search input', async function (assert) {
    assert.expect(7);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);

    await fillIn('input', 'az');

    assert.dom('.es-options').exists('Dropdown appears on input');
    assert.dom('.es-options .es-option').exists({ count: 1 }, 'Dropdown shows filtered options');
    assert.dom('.es-options .es-option:first-child').hasText('Azul');

    await click('.es-clear');
    await typeIn('input', 'ver');

    assert.dom('.es-options .es-option').exists({ count: 1 }, 'Dropdown shows filtered options');
    assert.dom('.es-options .es-option:first-child').hasText('Verde');

    await fillIn('input', 'transparent');

    assert.dom('.es-options .es-option').doesNotExist('Dropdown is hidden when no results');
    assert.dom('.es-options').isNotVisible('Dropdown without options is not displayed');
  });

  test('hover highlights options', async function (assert) {
    assert.expect(10);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);
    await click('.es-arrow');

    assert.dom('.es-options .es-option .es-highlight').doesNotExist();

    await triggerEvent('.es-options .es-option:nth-child(1)', 'mouseenter');
    assert.dom('.es-options .es-option:nth-child(1)').hasClass('es-highlight');
    assert.dom('.es-options .es-option:nth-child(2)').doesNotHaveClass('es-highlight');
    assert.dom('.es-options .es-option:nth-child(3)').doesNotHaveClass('es-highlight');

    await triggerEvent('.es-options .es-option:nth-child(2)', 'mouseenter');
    assert.dom('.es-options .es-option:nth-child(1)').doesNotHaveClass('es-highlight');
    assert.dom('.es-options .es-option:nth-child(2)').hasClass('es-highlight');
    assert.dom('.es-options .es-option:nth-child(3)').doesNotHaveClass('es-highlight');

    await triggerEvent('.es-options .es-option:nth-child(3)', 'mouseenter');
    assert.dom('.es-options .es-option:nth-child(1)').doesNotHaveClass('es-highlight');
    assert.dom('.es-options .es-option:nth-child(2)').doesNotHaveClass('es-highlight');
    assert.dom('.es-options .es-option:nth-child(3)').hasClass('es-highlight');
  });

  test('it maintains correct hover states when filtering options by changing the input', async function (assert) {
    assert.expect(12);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);

    await fillIn('input', 'az');

    assert.dom('.es-options').exists('Dropdown appears on input');
    assert.dom('.es-options .es-option').exists({ count: 1 });
    assert.dom('.es-options .es-option:first-child').hasText('Azul');

    await triggerEvent('.es-options .es-option:first-child', 'mouseenter');
    assert.dom('.es-options .es-option:first-child').hasClass('es-highlight');

    await fillIn('input', 'a');

    assert.dom('.es-options .es-option').exists({ count: 5 });
    assert.dom('.es-options .es-option:first-child').hasText('Amarillo');
    assert.dom('.es-options .es-option:nth-child(2)').hasText('Azul');

    assert.dom('.es-options .es-option:first-child').hasClass('es-highlight');
    assert.dom('.es-options .es-option:nth-child(2)').doesNotHaveClass('es-highlight');

    await triggerEvent('.es-options .es-option:nth-child(2)', 'mouseenter');
    assert.dom('.es-options .es-option:first-child').doesNotHaveClass('es-highlight');
    assert.dom('.es-options .es-option:nth-child(2)').hasClass('es-highlight');

    await fillIn('input', '');
    await triggerKeyEvent('input', 'keydown', 'ArrowDown');

    assert.dom('.es-options .es-option:first-child').hasClass('es-highlight');
  });

  test('it shows the clear button', async function (assert) {
    assert.expect(9);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);

    assert.dom('input').hasValue('');
    assert.dom('.es-clear').doesNotExist();
    assert.dom('.es-clear-zone').doesNotExist();

    await typeIn('input', 'b');

    assert.dom('input').hasValue('b');
    assert.dom('.es-clear').exists();
    assert.dom('.es-clear-zone').exists();

    await fillIn('input', '');

    assert.dom('input').hasValue('');
    assert.dom('.es-clear').doesNotExist();
    assert.dom('.es-clear-zone').doesNotExist();
  });

  test('it clears input when clicking on the clear button', async function (assert) {
    assert.expect(4);

    this.set('model', FlatModel);

    await render(hbs`<XSelect @model={{this.model}} />`);

    await fillIn('input', 'Naranja');
    assert.dom('input').hasValue('Naranja');

    await click('.es-clear');
    assert.dom('input').hasValue('');

    await typeIn('input', 'Rojo');
    assert.dom('input').hasValue('Rojo');

    await click('.es-clear-zone');
    assert.dom('input').hasValue('');
  });

  test('it calls `onClear` when clicking on the clear button with nothing selected', async function (assert) {
    assert.expect(2);

    this.set('model', FlatModel);
    this.set('onClear', () => assert.step('onClear'));
    this.set('onSelect', (value) => assert.step(`onSelect: "${value}"`));

    await render(hbs`<XSelect @model={{this.model}} @onClear={{this.onClear}} @onSelect={{this.onSelect}} />`);

    await fillIn('input', 'Gris');
    await click('.es-clear-zone');

    assert.dom('input').hasValue('');
    assert.verifySteps(['onSelect: ""', 'onClear'], 'Each action is called once');
  });

  module('async model', function () {
    test('it works when model is set after a delay', async function (assert) {
      assert.expect(7);

      this.set('model', null);
      this.set('onSelect', (option) => {
        this.set('value', option);
      });

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);

      assert.dom('.es-arrow').doesNotExist('No dropdown button appears when model is null');

      // Set model after a delay (simulate async data loading)
      await new Promise((resolve) => {
        setTimeout(() => {
          this.set('model', FlatModel);
          resolve();
        }, 250);
      });

      await click('.es-arrow');
      assert.dom('.es-options').exists('Dropdown appears after model is set');
      assert.dom('.es-options .es-option').exists({ count: FlatModel.length }, 'All options are visible');
      assert.dom('.es-options .es-option:first-child').hasText(FlatModel.at(0), 'First option displays correctly');
      assert.dom('.es-options .es-option:last-child').hasText(FlatModel.at(-1), 'Last option displays correctly');

      await selectOption('.ember-select', FlatModel.at(1));
      assert.dom('input').hasValue(FlatModel.at(1), 'Selected option appears in input');
      assert.strictEqual(this.value, FlatModel.at(1), 'onSelect callback was called with correct value');
    });

    test('it updates initial input label when object model is set after a delay', async function (assert) {
      assert.expect(6);

      let { label, value } = ObjectModel.at(3);

      this.set('model', null);
      this.set('value', value);

      await render(hbs`<XSelect @model={{this.model}} @value={{this.value}} />`);

      assert.dom('input').hasValue(`${value}`, 'Input shows value before model is loaded');
      assert.dom('.es-arrow').doesNotExist('No dropdown button appears when model is null');

      // Set model after a delay (simulate async data loading)
      await new Promise((resolve) => {
        setTimeout(() => {
          this.set('model', ObjectModel);
          resolve();
        }, 200);
      });

      assert.dom('input').hasValue(label, 'Input shows label after model is loaded');
      assert.dom('.es-arrow').exists('Dropdown button appears after model is set');

      await click('.es-arrow');
      assert.dom('.es-options').exists('Dropdown opens after model is set');
      assert.dom('.es-options .es-option').exists({ count: ObjectModel.length }, 'All options are visible');
    });

    test('it updates dropdown options when model is swapped after delay', async function (assert) {
      assert.expect(10);

      let subsetModelOne = ObjectModel.slice(0, 3);
      let subsetModelTwo = ObjectModel.slice(4, 7);

      this.set('model', subsetModelOne);
      this.set('onSelect', (value) => {
        this.set('value', value);
      });

      await render(hbs`<XSelect @model={{this.model}} @value={{this.value}} @onSelect={{this.onSelect}} />`);

      await click('.es-arrow');
      assert.dom('.es-options').exists('Dropdown opens with first subset');
      assert.dom('.es-options .es-option').exists({ count: subsetModelOne.length });
      assert.dom('.es-options .es-option:first-child').hasText(subsetModelOne.at(0).label);
      assert.dom('.es-options .es-option:last-child').hasText(subsetModelOne.at(-1).label);

      await selectOption('.ember-select', subsetModelOne.at(1).label);
      assert.dom('input').hasValue(subsetModelOne.at(1).label);

      this.set('value', null);

      // Swap model after a delay (simulate dynamic data loading)
      await new Promise((resolve) => {
        setTimeout(() => {
          this.set('model', subsetModelTwo);
          resolve();
        }, 150);
      });

      await click('.es-arrow');
      assert.dom('.es-options').exists('Dropdown opens with second subset');
      assert.dom('.es-options .es-option').exists({ count: subsetModelTwo.length });
      assert.dom('.es-options .es-option:first-child').hasText(subsetModelTwo.at(0).label);
      assert.dom('.es-options .es-option:last-child').hasText(subsetModelTwo.at(-1).label);

      await selectOption('.ember-select', subsetModelTwo.at(1).label);
      assert.dom('input').hasValue(subsetModelTwo.at(1).label);
    });

    test('it updates dropdown when model is set while input is focused', async function (assert) {
      assert.expect(8);

      this.set('model', null);

      await render(hbs`<XSelect @model={{this.model}} @openOnFocus={{true}} />`);

      await focus('input');
      await fillIn('input', 'Au');

      assert.dom('input').hasValue('Au');
      assert.dom('.es-options').doesNotExist();

      // Set model after a delay while user has typed value and input is focused
      await new Promise((resolve) => {
        setTimeout(() => {
          this.set('model', ObjectModel);
          resolve();
        }, 200);
      });

      assert.dom('input').hasValue('Au', 'Input still contains user typed value after model loads');
      assert.dom('.es-options').exists('Dropdown appears after model is set with user search active');
      assert.dom('.es-options .es-option').exists({ count: 1 }, 'Dropdown shows filtered results based on user input');
      assert.dom('.es-options .es-option:first-child').hasText('Audi', 'Dropdown shows correct filtered option');

      await fillIn('input', 'Ci');

      assert.dom('.es-options .es-option').exists({ count: 1 }, 'Dropdown continues to filter correctly');
      assert.dom('.es-options .es-option:first-child').hasText('Citroën', 'Dropdown shows updated filtered option');
    });

    test('it updates dropdown when when used with debounced model search', async function (assert) {
      assert.expect(9);

      this.set('model', null);
      this.set('onSelect', (value) => {
        this.set('value', value);
      });

      await render(hbs`<XSelect @model={{this.model}} @openOnFocus={{true}} @onSelect={{this.onSelect}} />`);

      assert.dom('.es-options').doesNotExist();

      await focus('input');
      await fillIn('input', 'a');

      let filteredModel = ObjectModel.filter((x) => x.label.toLowerCase().includes('a'));

      // Set model after a delay while user has typed value and input is focused
      await new Promise((resolve) => {
        setTimeout(() => {
          this.set('model', filteredModel);
          resolve();
        }, 200);
      });

      assert.dom('input').hasValue('a');
      assert.dom('.es-options').exists('Dropdown appears after model is set with user search active');
      assert.dom('.es-options .es-option').exists({ count: filteredModel.length }, 'Dropdown shows filtered results');
      assert.dom('.es-options .es-option:first-child').hasText(filteredModel.at(0).label);

      await fillIn('input', 'au');
      filteredModel = ObjectModel.filter((x) => x.label.toLowerCase().includes('au'));

      // Set model after a delay while user has typed value and input is focused
      await new Promise((resolve) => {
        setTimeout(() => {
          this.set('model', filteredModel);
          resolve();
        }, 100);
      });

      let record = filteredModel.at(0);
      assert.dom('.es-options .es-option').exists({ count: filteredModel.length });
      assert.dom('.es-options .es-option:first-child').hasText(record.label);

      await selectOption('.ember-select', record.label);
      assert.deepEqual(this.value, record.value);
      assert.dom('input').hasValue(record.label);
    });
  });

  module('keyboard navigation', function () {
    test('Arrows navigate options', async function (assert) {
      assert.expect(8);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);
      await click('.es-arrow');

      assert.dom('.es-options .es-option .es-highlight').doesNotExist('No option initially active');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown');

      assert.dom('.es-options .es-option:nth-child(1)').hasClass('es-highlight', 'First option active after ArrowDown');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown');

      assert.dom('.es-options .es-option:nth-child(1)').doesNotHaveClass('es-highlight', 'First option inactive');
      assert
        .dom('.es-options .es-option:nth-child(2)')
        .hasClass('es-highlight', 'Second option active after ArrowDown');

      await triggerKeyEvent('input', 'keydown', 'ArrowUp');

      assert.dom('.es-options .es-option:nth-child(1)').hasClass('es-highlight', 'First option active after ArrowUp');
      assert.dom('.es-options .es-option:nth-child(2)').doesNotHaveClass('es-highlight', 'Second option inactive');

      // Test wrapping around
      await triggerKeyEvent('input', 'keydown', 'ArrowUp');

      assert
        .dom('.es-options .es-option:last-child')
        .hasClass('es-highlight', 'Last option active after ArrowUp from first');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown');

      assert
        .dom('.es-options .es-option:first-child')
        .hasClass('es-highlight', 'First option active after ArrowDown from last');
    });

    test('Arrows navigate away from an option with a `size` of 0', async function (assert) {
      assert.expect(3);

      this.set('model', [
        { value: 's', label: 'Small', size: 0 },
        { value: 'm', label: 'Medium', size: 1 },
        { value: 'l', label: 'Large', size: 2 },
      ]);

      await render(hbs`<XSelect @model={{this.model}} />`);
      await click('.es-arrow');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown');

      assert.dom('.es-options .es-option:nth-child(1)').hasClass('es-highlight', 'First option active after ArrowDown');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown');

      assert.dom('.es-options .es-option:nth-child(1)').doesNotHaveClass('es-highlight', 'First option inactive');
      assert
        .dom('.es-options .es-option:nth-child(2)')
        .hasClass('es-highlight', 'Second option active after ArrowDown');
    });

    test('Arrows scroll the highlighted option into view', async function (assert) {
      assert.expect(3);

      this.set('model', Array.from({ length: 30 }, (_, index) => `Option ${index}`));

      await render(hbs`<XSelect @model={{this.model}} />`);
      await click('.es-arrow');

      // Wrap around to the last option
      await triggerKeyEvent('input', 'keydown', 'ArrowUp');

      let options = find('.es-options').getBoundingClientRect();
      let highlight = find('.es-highlight').getBoundingClientRect();

      assert.dom('.es-highlight').hasText('Option 29');
      assert.true(highlight.top >= options.top, 'Highlighted option starts within the dropdown');
      assert.closeTo(highlight.bottom, options.bottom, 2, 'Highlighted option ends where the dropdown does');
    });

    test('Enter selects highlighted option', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);
      this.set('onSelect', (value) => {
        assert.strictEqual(value, 'Azul', 'onSelect called with correct value on Enter');
      });

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await click('.es-arrow');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown'); // Highlight first option (Amarillo)
      await triggerKeyEvent('input', 'keydown', 'ArrowDown'); // Highlight second option (Azul)
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.dom('input').hasValue('Azul', 'Input value updated after Enter');
    });

    test('Tab selects highlighted option', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);
      this.set('onSelect', (value) => {
        assert.strictEqual(value, 'Azul', 'onSelect called with correct value on Tab');
      });

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await click('.es-arrow');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown'); // Highlight first option (Amarillo)
      await triggerKeyEvent('input', 'keydown', 'ArrowDown'); // Highlight second option (Azul)
      await triggerKeyEvent('input', 'keydown', 'Tab');

      assert.dom('input').hasValue('Azul', 'Input value updated after Tab');
    });

    test('Escape closes dropdown', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);
      await click('.es-arrow');

      assert.dom('.es-options').exists('Dropdown is open');

      await triggerKeyEvent('input', 'keydown', 'Escape');

      assert.dom('.es-options').doesNotExist('Dropdown is closed after Escape');
    });

    test('Escape clears the search and closes dropdown when `onSelect` is not set', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);

      await fillIn('input', 'az');

      assert.dom('.es-options .es-option').hasClass('es-highlight', 'First match is highlighted');

      await triggerKeyEvent('input', 'keydown', 'Escape');

      assert.dom('input').hasValue('', 'Search is cleared');
      assert.dom('.es-options').doesNotExist('Dropdown is closed after Escape');

      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.dom('input').hasValue('', 'Highlighted option is not selected');
    });
  });

  module('multiple', function () {
    test('renders with pre-selected flat values', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);
      this.set('values', ['Azul', 'Rojo']);

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} />`);

      assert.dom('.es-selections > span').exists({ count: 2 }, 'Renders pre-selected options');

      assert.dom('.es-selections span:nth-child(1) [data-test-label]').hasText('Azul');
      assert.dom('.es-selections span:nth-child(2) [data-test-label]').hasText('Rojo');

      assert.dom('input').hasValue('', 'Input is empty after rendering selections');
    });

    test('renders with pre-selected object values', async function (assert) {
      assert.expect(3);

      this.set('model', ObjectModel);
      this.set('values', [ObjectModel.at(5), ObjectModel.at(6)]);

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} />`);

      assert.dom('.es-selections > span').exists({ count: 2 }, 'Renders pre-selected options');

      assert.dom('.es-selections span:nth-child(1) [data-test-label]').hasText('Peugeot');
      assert.dom('.es-selections span:nth-child(2) [data-test-label]').hasText('Seat');
    });

    test('hides pre-selected flat values from the dropdown', async function (assert) {
      assert.expect(3);

      this.set('model', FlatModel);
      this.set('values', ['Azul', 'Rojo']);

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} />`);
      await click('.es-arrow');

      assert.dom('.es-options .es-option').exists({ count: 6 }, 'Dropdown shows only the options left');
      assert.dom('.es-options .es-option:nth-child(2)').hasText('Blanco', 'Azul is not listed again');
      assert.dom('.es-options .es-option:nth-child(5)').hasText('Rosa', 'Rojo is not listed again');
    });

    test('selects multiple options', async function (assert) {
      assert.expect(6);

      this.set('model', FlatModel);
      this.set('values', []);
      this.set('onSelect', (value) => {
        this.set('values', [...this.values, value]);
      });

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} @onSelect={{this.onSelect}} />`);

      await selectOption('.ember-select', 'Blanco');

      assert.dom('.es-selections > span').exists({ count: 1 }, 'Renders first selected option');
      assert.dom('.es-selections span:nth-child(1) [data-test-label]').hasText('Blanco');
      assert.deepEqual(this.values, ['Blanco'], 'Values array updated after first selection');

      await selectOption('.ember-select', 'Verde');

      assert.dom('.es-selections > span').exists({ count: 2 }, 'Renders second selected option');
      assert.dom('.es-selections span:nth-child(1) [data-test-label]').hasText('Blanco');
      assert.deepEqual(this.values, ['Blanco', 'Verde'], 'Values array updated after second selection');
    });

    test('keeps the dropdown open after selecting an option', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);
      this.set('values', []);
      this.set('onSelect', (value) => {
        this.set('values', [...this.values, value]);
      });

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} @onSelect={{this.onSelect}} />`);

      await click('.es-arrow');
      await click('.es-options .es-option:first-child');

      assert.dom('.es-selections span [data-test-label]').hasText('Amarillo');
      assert.dom('.es-options').exists('Dropdown stays open for further selections');
    });

    test('removes an option via click and calls `onRemove`', async function (assert) {
      assert.expect(5);

      this.set('model', FlatModel);
      this.set('values', ['Naranja', 'Negro']);
      this.set('onRemove', (option) => {
        assert.strictEqual(option, 'Naranja', 'onRemove called with correct option');

        let values = this.values.filter((x) => x !== option);
        this.set('values', values);
      });

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} @onRemove={{this.onRemove}} />`);

      assert.dom('.es-selections > span').exists({ count: 2 });

      await click('.es-selections span:first-child');

      assert.dom('.es-selections > span').exists({ count: 1 }, 'One option remains after removal');
      assert.dom('.es-selections span [data-test-label]').hasText('Negro');
      assert.deepEqual(this.values, ['Negro'], 'Values array updated after removal');
    });

    test('keeps the dropdown open and what was typed when removing an option', async function (assert) {
      assert.expect(4);

      let blurs = 0;

      this.set('model', FlatModel);
      this.set('values', ['Azul', 'Verde']);
      this.set('onBlur', () => blurs++);
      this.set('onRemove', (selection) => {
        this.set(
          'values',
          this.values.filter((value) => value !== selection),
        );
      });

      await render(hbs`
        <XSelect @model={{this.model}} @values={{this.values}} @onBlur={{this.onBlur}} @onRemove={{this.onRemove}} />
      `);

      await fillIn('input', 'Ro');
      await click('.es-selections > span');

      assert.dom('.es-selections > span').exists({ count: 1 });
      assert.dom('.es-options').exists('Dropdown stays open');
      assert.dom('input').hasValue('Ro', 'What was typed is kept');
      assert.strictEqual(blurs, 0, 'onBlur is not called');
    });

    test('removes an option via backspace and calls `onRemove`', async function (assert) {
      assert.expect(5);

      this.set('model', FlatModel);
      this.set('values', ['Azul', 'Verde']);
      this.set('onRemove', (option) => {
        assert.strictEqual(option, 'Verde', 'onRemove called with correct option (last one)');

        let values = this.values.filter((x) => x !== option);
        this.set('values', values);
      });

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} @onRemove={{this.onRemove}} />`);

      assert.dom('.es-selections > span').exists({ count: 2 });

      await triggerKeyEvent('input', 'keydown', 'Backspace');

      assert.dom('.es-selections > span').exists({ count: 1 }, 'One option remains after backspace');
      assert.dom('.es-selections span [data-test-label]').hasText('Azul');
      assert.deepEqual(this.values, ['Azul'], 'Values array updated after backspace');
    });

    test('keeps the last option when backspace deletes the last character of the search', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);
      this.set('values', ['Azul', 'Verde']);
      this.set('onRemove', (option) => {
        let values = this.values.filter((x) => x !== option);
        this.set('values', values);
      });

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} @onRemove={{this.onRemove}} />`);

      await fillIn('input', 'r');
      await triggerKeyEvent('input', 'keydown', 'Backspace');

      assert.dom('.es-selections > span').exists({ count: 2 }, 'Both options remain after backspace');
      assert.deepEqual(this.values, ['Azul', 'Verde'], 'Values array unchanged after backspace');
    });

    test('keeps the options when disabled=true', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);
      this.set('values', ['Azul', 'Verde']);
      this.set('onRemove', () => assert.step('onRemove'));

      await render(hbs`
        <XSelect @disabled={{true}} @model={{this.model}} @values={{this.values}} @onRemove={{this.onRemove}} />
      `);

      await click('.es-selections > span');

      assert.verifySteps([], 'onRemove is not called');
      assert.dom('.es-selections > span').exists({ count: 2 });
    });

    test('Enter submits the form only when there is nothing to select or create', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);
      this.set('values', []);
      this.set('add', (option) => this.set('values', [...this.values, option]));
      this.set('onKeydown', ({ defaultPrevented, key }) => {
        if (key === 'Enter') {
          assert.step(defaultPrevented ? 'kept' : 'submitted');
        }
      });

      await render(hbs`
        <form {{on "keydown" this.onKeydown}}>
          <XSelect
            @freeText={{true}}
            @model={{this.model}}
            @values={{this.values}}
            @onCreate={{this.add}}
            @onSelect={{this.add}}
          />
        </form>
      `);

      await focus('input');
      await triggerKeyEvent('input', 'keydown', 'Enter');
      await triggerKeyEvent('input', 'keydown', 'ArrowDown');
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.verifySteps(['submitted', 'submitted'], 'Dropdown is closed, then open with no highlight');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown');
      await triggerKeyEvent('input', 'keydown', 'Enter');
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.verifySteps(['kept', 'submitted'], 'An option is selected, then there is nothing left to select');

      await fillIn('input', 'Marrón');
      await triggerKeyEvent('input', 'keydown', 'Enter');
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.verifySteps(['kept', 'submitted'], 'An option is created, then there is nothing left to create');
      assert.strictEqual(this.values.length, 2);
    });

    test('creates new options and calls `onCreate`', async function (assert) {
      assert.expect(7);

      this.set('model', FlatModel); // Start with some options
      this.set('values', ['Azul']);
      this.set('onCreate', (option) => {
        assert.false(FlatModel.includes(option));

        this.set('values', [...this.values, option]);
      });

      // TODO: Make `freeText` implicit
      await render(
        hbs`<XSelect @freeText={{true}} @model={{this.model}} @values={{this.values}} @onCreate={{this.onCreate}} />`,
      );

      assert.dom('.es-selections > span').exists({ count: 1 });

      await fillIn('input', 'Marrón');
      await triggerKeyEvent('input', 'keydown', 'Enter');

      await fillIn('input', 'Dorado');
      await triggerKeyEvent('input', 'keydown', 'Tab');

      assert.dom('.es-selections > span').exists({ count: 3 }, 'New value is rendered');
      assert.dom('.es-selections span:nth-child(2) [data-test-label]').hasText('Marrón');
      assert.dom('.es-selections span:nth-child(3) [data-test-label]').hasText('Dorado');
      assert.deepEqual(this.values, ['Azul', 'Marrón', 'Dorado'], 'Values array includes the new values');
    });

    test('calls `onClear` when input is cleared via Escape', async function (assert) {
      assert.expect(1);

      this.set('model', FlatModel);
      this.set('values', ['Azul']);
      this.set('onClear', () => {
        assert.ok(true, 'onClear was called');
      });

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} @onClear={{this.onClear}} />`);

      await fillIn('input', 'Gris');
      await triggerKeyEvent('input', 'keydown', 'Escape');
    });
  });

  module('freeText', function () {
    test('allows entering a custom value with Enter', async function (assert) {
      assert.expect(4);

      let customOption = 'Fucsia';

      this.set('model', FlatModel);
      this.set('onSelect', (value, option, isSelected) => {
        assert.strictEqual(value, customOption);
        assert.strictEqual(option, customOption);
        assert.false(isSelected);
      });

      await render(
        hbs`<XSelect @freeText={{true}} @model={{this.model}} @value={{this.value}} @onSelect={{this.onSelect}} />`,
      );

      await fillIn('input', customOption);
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.dom('input').hasValue(customOption);
    });

    test('allows entering a custom value with Tab', async function (assert) {
      assert.expect(4);

      let customOption = 'Fucsia';

      this.set('model', FlatModel);
      this.set('onSelect', (value, option, isSelected) => {
        assert.strictEqual(value, customOption);
        assert.strictEqual(option, customOption);
        assert.false(isSelected);
      });

      await render(
        hbs`<XSelect @freeText={{true}} @model={{this.model}} @value={{this.value}} @onSelect={{this.onSelect}} />`,
      );

      await fillIn('input', customOption);
      await tab();

      assert.dom('input').hasValue(customOption);
    });

    test('allows selecting an existing option', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);
      this.set('onSelect', (value, option, isSelected) => {
        assert.strictEqual(value, 'Azul');
        assert.strictEqual(option, 'Azul');
        assert.true(isSelected);
      });

      await render(
        hbs`<XSelect @freeText={{true}} @model={{this.model}} @value={{this.value}} @onSelect={{this.onSelect}} />`,
      );

      await fillIn('input', 'Azu');
      await triggerKeyEvent('input', 'keydown', 'ArrowDown');
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.dom('input').hasValue('Azul', 'Input shows the selected existing value');
    });

    test('clears the value when leaving after erasing the text', async function (assert) {
      assert.expect(3);

      this.set('model', FlatModel);
      this.set('value', 'Beige');
      this.set('onSelect', (value) => {
        assert.step(`onSelect: "${value}"`);
        this.set('value', value);
      });

      await render(
        hbs`<XSelect @freeText={{true}} @model={{this.model}} @value={{this.value}} @onSelect={{this.onSelect}} />`,
      );

      await fillIn('input', '');

      assert.dom('input').hasValue('', 'Text stays erased');

      await blur('input');

      assert.dom('input').hasValue('');
      assert.verifySteps(['onSelect: ""']);
    });

    test('keeps the value and the focus when tabbing into the input', async function (assert) {
      assert.expect(3);

      this.set('model', FlatModel);
      this.set('value', 'Beige');

      await render(hbs`
        <button type="button">Before</button>
        <XSelect @freeText={{true}} @model={{this.model}} @value={{this.value}} />
      `);

      assert.dom('input').hasValue('Beige');

      await focus('button');
      await tab();

      assert.dom('input').isFocused('Input is focused after Tab');
      assert.dom('input').hasValue('Beige', 'Input keeps its value after Tab');
    });

    test('keeps the value when nothing was typed before Enter or Tab', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);
      this.set('value', 'Beige');

      await render(hbs`<XSelect @freeText={{true}} @model={{this.model}} @value={{this.value}} />`);

      await focus('input');
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.dom('input').hasValue('Beige', 'Input keeps its value after Enter');

      await focus('input');
      await tab();

      assert.dom('input').hasValue('Beige', 'Input keeps its value after Tab');
    });
  });

  module('required', function () {
    test('reverts non-matching input on blur', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);
      this.set('value', 'Azul');
      this.set('onSelect', (option) => {
        this.set('value', option);
      });

      await render(
        hbs`<XSelect @model={{this.model}} @required={{true}} @value={{this.value}} @onSelect={{this.onSelect}} />`,
      );

      assert.dom('input').hasValue('Azul', 'Initial value is set');

      await fillIn('input', 'Turquesa');

      assert.dom('input').hasValue('Turquesa', 'Input shows typed value');

      await blur('input');

      assert.dom('input').hasValue('Azul', 'Input reverts to original value on blur');
      assert.strictEqual(this.value, 'Azul', 'Value remains unchanged');
    });

    test('keeps valid selection on blur', async function (assert) {
      assert.expect(5);

      this.set('model', FlatModel);
      this.set('value', 'Azul');
      this.set('onSelect', (option) => {
        this.set('value', option);
      });

      await render(
        hbs`<XSelect @model={{this.model}} @required={{true}} @value={{this.value}} @onSelect={{this.onSelect}} />`,
      );

      assert.dom('input').hasValue('Azul');

      await click('.es-arrow');
      await click('.es-options .es-option:nth-child(7)');

      assert.dom('input').hasValue('Rosa', 'Input shows newly selected value');
      assert.strictEqual(this.value, 'Rosa', 'onSelect fired');

      await blur('input');

      assert.dom('input').hasValue('Rosa', 'Input keeps the valid selected value on blur');
      assert.strictEqual(this.value, 'Rosa', 'Value remains correct');
    });

    test('reverts cleared input on blur', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);
      this.set('value', 'Azul');
      this.set('onSelect', (option) => {
        this.set('value', option);
      });

      await render(
        hbs`<XSelect @model={{this.model}} @value={{this.value}} @required={{true}} @onSelect={{this.onSelect}} />`,
      );

      assert.dom('input').hasValue('Azul');

      await fillIn('input', '');

      assert.dom('input').hasValue('');

      await blur('input');

      assert.dom('input').hasValue('Azul', 'Input reverts to original value on blur after clearing');
      assert.strictEqual(this.value, 'Azul', 'Value remains unchanged');
    });

    test('only clears what was typed when there is a value', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);
      this.set('onClear', () => assert.step('onClear'));

      await render(hbs`
        <XSelect @model={{this.model}} @required={{true}} @value="Azul" @onClear={{this.onClear}} />
      `);

      assert.dom('.es-clear-zone').doesNotExist('There is nothing to clear');

      await fillIn('input', 'Gris');
      await click('.es-clear-zone');

      assert.dom('.es-clear-zone').doesNotExist();

      await blur('input');

      assert.dom('input').hasValue('Azul');
      assert.verifySteps([], 'onClear is not called');
    });

    test('calls `onClear` when there is no value to keep', async function (assert) {
      assert.expect(3);

      this.set('model', FlatModel);
      this.set('onClear', () => assert.step('onClear'));

      await render(hbs`<XSelect @model={{this.model}} @required={{true}} @onClear={{this.onClear}} />`);

      await fillIn('input', 'Gris');
      await click('.es-clear-zone');

      assert.dom('input').hasValue('');
      assert.verifySteps(['onClear']);

      await render(hbs`
        <XSelect @model={{this.model}} @required={{true}} @values={{array "Azul"}} @onClear={{this.onClear}} />
      `);

      await click('.es-clear-zone');

      assert.verifySteps(['onClear'], 'Selections can still be cleared');
    });

    test('allows custom input and keeps it on blur when freeText=true', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);
      this.set('value', 'Beige');
      this.set('onSelect', (option) => {
        this.set('value', option);
      });

      await render(
        hbs`<XSelect
          @freeText={{true}}
          @model={{this.model}}
          @required={{true}}
          @value={{this.value}}
          @onSelect={{this.onSelect}}
        />`,
      );

      assert.dom('input').hasValue('Beige');

      await fillIn('input', 'Caqui');

      assert.dom('input').hasValue('Caqui');

      await blur('input');

      assert.dom('input').hasValue('Caqui');
      assert.strictEqual(this.value, 'Caqui');
    });

    test('reverts cleared input on Enter when `onCreate` is set', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);
      this.set('onCreate', (option) => assert.step(`onCreate: "${option}"`));

      await render(hbs`
        <XSelect
          @freeText={{true}}
          @model={{this.model}}
          @required={{true}}
          @value="Azul"
          @onCreate={{this.onCreate}}
        />
      `);

      await fillIn('input', '');
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.dom('input').hasValue('Azul');
      assert.verifySteps([], 'onCreate is not called');
    });

    test('reverts cleared input on blur if previously set, even when freeText=true', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);
      this.set('value', 'Azul');
      this.set('onSelect', (option) => {
        this.set('value', option);
      });

      await render(
        hbs`<XSelect
          @freeText={{true}}
          @model={{this.model}}
          @required={{true}}
          @value={{this.value}}
          @onSelect={{this.onSelect}}
        />`,
      );

      assert.dom('input').hasValue('Azul');

      await fillIn('input', '');

      assert.dom('input').hasValue('');

      await blur('input');

      assert.dom('input').hasValue('Azul', 'Input reverts to original value on blur after clearing');
      assert.strictEqual(this.value, 'Azul', 'Value remains unchanged');
    });
  });

  module('group', function () {
    const GroupModel = [
      { value: 0, label: 'Fruit' },
      { value: 101, label: 'Banana', parentId: 0 },
      { value: 102, label: 'Lemon', parentId: 0 },
      { value: 103, label: 'Orange', parentId: 0 },
      { value: 1, label: 'Vegetable' },
      { value: 111, label: 'Cucumber', parentId: 1 },
      { value: 112, label: 'Eggplant', parentId: 1 },
      { value: 113, label: 'Garlic', parentId: 1 },
    ];

    test('renders groups and options correctly', async function (assert) {
      assert.expect(7);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} />`);
      await click('.es-arrow');

      assert.dom('.es-options .es-groups').exists({ count: 2 }, 'Renders correct number of groups');
      assert.dom('.es-options .es-groups:nth-child(1) .es-group').hasText('Fruit');
      assert.dom('.es-options .es-groups:nth-child(2) .es-group').hasText('Vegetable');

      assert.dom('.es-options .es-groups:nth-child(1) .es-option').exists({ count: 3 });
      assert.dom('.es-options .es-groups:nth-child(1) .es-option').hasText('Banana');

      assert.dom('.es-options .es-groups:nth-child(2) .es-option').exists({ count: 3 });
      assert.dom('.es-options .es-groups:nth-child(2) .es-option').hasText('Cucumber');
    });

    test('selects an option from a group', async function (assert) {
      assert.expect(4);

      let lemonRecord = GroupModel.find((x) => x.label === 'Lemon');

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);
      this.set('onSelect', (value, option, isSelected) => {
        assert.strictEqual(value, lemonRecord.value, 'onSelect called with correct value');
        assert.deepEqual(option, lemonRecord, 'onSelect called with correct option object');
        assert.true(isSelected);
      });

      await render(
        hbs`<XSelect
          @dropdown={{this.dropdown}}
          @model={{this.model}}
          @value={{this.value}}
          @onSelect={{this.onSelect}}
        />`,
      );

      await selectOption('.ember-select', lemonRecord.label);

      assert.dom('input').hasValue('Lemon', 'Input updates with selected grouped option label');
    });

    test('selects option from first group with keyboard navigation', async function (assert) {
      assert.expect(4);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);
      this.set('onSelect', (value, option, isSelected) => {
        assert.strictEqual(value, GroupModel.at(2).value, 'onSelect called with correct value');
        assert.deepEqual(option, GroupModel.at(2), 'onSelect called with correct option object');
        assert.true(isSelected, 'Option is marked as selected');
      });

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await click('.es-arrow');

      await triggerKeyEvent('input', 'keydown', 'ArrowDown');
      await triggerKeyEvent('input', 'keydown', 'ArrowDown');
      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.dom('input').hasValue(GroupModel.at(2).label, 'Input value matches selected option from first group');
    });

    test('navigates between groups with keyboard', async function (assert) {
      assert.expect(2);

      let index = GroupModel.findIndex((x) => x.parentId > 0);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} />`);

      await click('.es-arrow');

      // Navigate through first group and into second group
      for (let i = 1; i < index; i++) {
        await triggerKeyEvent('input', 'keydown', 'ArrowDown');
      }

      assert
        .dom('.es-options .es-groups:nth-child(1) .es-option')
        .doesNotHaveClass('es-highlight', 'No option in first group is highlighted');

      assert
        .dom('.es-options .es-groups:nth-child(2) .es-option:nth-child(2)')
        .hasClass('es-highlight', 'First option in second group is highlighted');
    });

    test('filters options across groups', async function (assert) {
      assert.expect(13);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} />`);

      // Match options from both groups: Banana, Orange, Eggplant
      await fillIn('input', 'an');

      assert.dom('.es-options').exists('Dropdown appears on search');
      assert.dom('.es-options .es-groups').exists({ count: 2 }, 'Both groups still rendered during search');
      assert.dom('.es-options .es-groups:nth-child(1) .es-group').hasText('Fruit');
      assert.dom('.es-options .es-groups:nth-child(2) .es-group').hasText('Vegetable');

      assert.dom('.es-options .es-groups:nth-child(1) .es-option').exists({ count: 2 });
      assert.dom('.es-options .es-groups:nth-child(1) .es-option:nth-child(2)').hasText('Banana');
      assert.dom('.es-options .es-groups:nth-child(1) .es-option:nth-child(3)').hasText('Orange');

      assert.dom('.es-options .es-groups:nth-child(2) .es-option').exists({ count: 1 });
      assert.dom('.es-options .es-groups:nth-child(2) .es-option:nth-child(2)').hasText('Eggplant');

      // Match options from a single group: Garlic
      await fillIn('input', 'gar');

      assert.dom('.es-options .es-groups').exists({ count: 1 }, 'One group still rendered during search');
      assert.dom('.es-options .es-groups:nth-child(1) .es-group').hasText('Vegetable');

      assert.dom('.es-options .es-groups:nth-child(1) .es-option').exists({ count: 1 });
      assert.dom('.es-options .es-groups:nth-child(1) .es-option:nth-child(2)').hasText('Garlic');
    });

    test('highlights the first match while typing and selects it with Enter', async function (assert) {
      assert.expect(6);

      let bananaRecord = GroupModel.find((x) => x.label === 'Banana');

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);
      this.set('onSelect', (value, option, isSelected) => {
        assert.strictEqual(value, bananaRecord.value, 'onSelect called with correct value');
        assert.deepEqual(option, bananaRecord, 'onSelect called with correct option object');
        assert.true(isSelected);
      });

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', 'ban');

      assert.dom('.es-options .es-option').hasText('Banana');
      assert.dom('.es-options .es-option').hasClass('es-highlight', 'First match is highlighted');

      await triggerKeyEvent('input', 'keydown', 'Enter');

      assert.dom('input').hasValue('Banana', 'Input updates with the highlighted option label');
    });

    test('hover highlights options within groups', async function (assert) {
      assert.expect(5);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} />`);
      await click('.es-arrow');

      assert.dom('.es-options .es-option .es-highlight').doesNotExist();

      await triggerEvent('.es-options .es-groups:nth-child(1) .es-option:nth-child(2)', 'mouseenter');
      assert.dom('.es-options .es-groups:nth-child(1) .es-option:nth-child(2)').hasClass('es-highlight');
      assert.dom('.es-options .es-groups:nth-child(2) .es-option:nth-child(2)').doesNotHaveClass('es-highlight');

      await triggerEvent('.es-options .es-groups:nth-child(2) .es-option:nth-child(2)', 'mouseenter');
      assert.dom('.es-options .es-groups:nth-child(1) .es-option:nth-child(2)').doesNotHaveClass('es-highlight');
      assert.dom('.es-options .es-groups:nth-child(2) .es-option:nth-child(2)').hasClass('es-highlight');
    });
  });

  module('dropdown positioning', function () {
    test('opens below the control, at the same width', async function (assert) {
      assert.expect(3);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);
      await click('.es-arrow');

      let control = find('.es-control').getBoundingClientRect();
      let options = find('.es-options').getBoundingClientRect();

      assert.closeTo(options.top, control.bottom, 2, 'Dropdown starts where the control ends');
      assert.closeTo(options.left, control.left, 1, 'Dropdown is aligned with the control');
      assert.closeTo(options.width, control.width, 1, 'Dropdown is as wide as the control');
    });

    test('opens below its own control when there are several', async function (assert) {
      assert.expect(1);

      this.set('model', FlatModel);

      await render(hbs`
        <XSelect @model={{this.model}} />
        <XSelect @model={{this.model}} />
      `);

      await click('.es-arrow');

      let control = find('.es-control').getBoundingClientRect();
      let options = find('.es-options').getBoundingClientRect();

      assert.closeTo(options.top, control.bottom, 2, 'First dropdown starts where the first control ends');
    });

    test('shows past a parent that clips its content', async function (assert) {
      assert.expect(1);

      this.set('model', FlatModel);

      await render(hbs`
        <div style="height: 40px; overflow: hidden;">
          <XSelect @model={{this.model}} />
        </div>
      `);

      await click('.es-arrow');

      let { bottom, left } = find('.es-options').getBoundingClientRect();
      let element = document.elementFromPoint(left + 10, bottom - 10);

      assert.dom(element).hasClass('es-option', 'Last option in view can be reached');
    });

    test('opens above the control when there is no room below', async function (assert) {
      assert.expect(1);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} style="bottom: 0; position: fixed;" />`);
      await click('.es-arrow');

      let control = find('.es-control').getBoundingClientRect();
      let options = find('.es-options').getBoundingClientRect();

      assert.closeTo(options.bottom, control.top, 2, 'Dropdown ends where the control starts');
    });

    test('squares the corners where the dropdown above meets the control', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} style="bottom: 0; position: fixed;" />`);
      await click('.es-arrow');

      let options = getComputedStyle(find('.es-options'));
      let patch = getComputedStyle(find('.ember-select'), '::after');
      let end = parseFloat(options.top) + parseFloat(options.height);

      assert.true(parseFloat(patch.top) < end, 'Patch starts before the dropdown ends');
      assert.true(parseFloat(patch.top) + parseFloat(patch.height) > end, 'Patch ends past the dropdown');
    });
  });
});
