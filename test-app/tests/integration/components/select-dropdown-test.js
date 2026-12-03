import { setComponentTemplate } from '@ember/component';
import { action } from '@ember/object';
import { click, fillIn, find, findAll, render, settled, triggerEvent, triggerKeyEvent } from '@ember/test-helpers';
import Component from '@glimmer/component';
import { setupRenderingTest } from 'ember-qunit';
import SelectDropdown from 'ember-select/components/select-dropdown';
import SelectDropdownGroup from 'ember-select/components/select-dropdown-group';
import hbs from 'htmlbars-inline-precompile';
import { module, test } from 'qunit';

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

// Element of the option with the given label, in the open dropdown
function findOption(label) {
  return findAll('.es-options .es-option').find((x) => x.textContent.trim() === label);
}

// Labels of the groups in the open dropdown
function groups() {
  return texts('.es-options .es-group');
}

// Labels of the highlighted options in the open dropdown
function highlighted() {
  return texts('.es-options .es-highlight');
}

// Labels of the options in the open dropdown
function options() {
  return texts('.es-options .es-option');
}

function texts(selector) {
  return findAll(selector).map((x) => x.textContent.trim());
}

module('Integration | Component | select-dropdown', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.selections = [];
    this.set('onSelect', (...args) => this.selections.push(args));
  });

  module('filtering', function () {
    test('it matches anywhere in the label, ignoring case', async function (assert) {
      assert.expect(3);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);

      await fillIn('input', 'UL');
      assert.deepEqual(options(), ['Azul']);

      await fillIn('input', 'R');
      assert.deepEqual(options(), ['Amarillo', 'Naranja', 'Negro', 'Rojo', 'Rosa', 'Verde'], 'Model order is kept');

      await fillIn('input', 'rO');
      assert.deepEqual(options(), ['Negro', 'Rojo', 'Rosa']);
    });

    test('it matches the label of objects', async function (assert) {
      assert.expect(2);

      this.set('model', ObjectModel);

      await render(hbs`<XSelect @model={{this.model}} />`);

      await fillIn('input', 'CITROË');
      assert.deepEqual(options(), ['Citroën']);

      await fillIn('input', 'a r');
      assert.deepEqual(options(), ['Alfa Romeo'], 'Spaces are part of the search');
    });

    test('it matches and selects numbers', async function (assert) {
      assert.expect(4);

      this.set('model', [0, 5, 10, 25]);

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', '5');
      assert.deepEqual(options(), ['5', '25']);

      await fillIn('input', '0');
      assert.deepEqual(options(), ['0', '10']);

      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.deepEqual(this.selections, [[0, 0, true]], 'The number is selected, not its text');
      assert.dom('input').hasValue('0');
    });

    test('it shows an empty dropdown when nothing matches', async function (assert) {
      assert.expect(6);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', 'zzz');

      assert.dom('.es-options').exists('Dropdown stays open');
      assert.deepEqual(options(), []);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      await triggerKeyEvent('input', 'keyup', 'ArrowUp');

      assert.deepEqual(highlighted(), [], 'There is nothing to navigate to');

      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.deepEqual(this.selections, [], 'Nothing is selected');
      assert.dom('input').hasValue('zzz');
      assert.dom('.es-options').exists('Dropdown stays open');
    });

    test('it shows everything again once the search is emptied', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);

      await fillIn('input', 'az');

      assert.deepEqual(options(), ['Azul']);
      assert.deepEqual(highlighted(), ['Azul']);

      await fillIn('input', '');

      assert.deepEqual(options(), FlatModel);
      assert.deepEqual(highlighted(), []);
    });

    test('it keeps the element of an option for as long as it matches', async function (assert) {
      assert.expect(3);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);

      await fillIn('input', 'a');

      let element = findOption('Azul');

      assert.dom(element).exists();

      await fillIn('input', 'az');
      assert.strictEqual(findOption('Azul'), element);

      await fillIn('input', '');
      assert.strictEqual(findOption('Azul'), element);
    });

    test('it does not filter by the current value until the user types', async function (assert) {
      assert.expect(5);

      this.set('model', FlatModel);
      this.set('value', 'Azul');

      await render(hbs`<XSelect @model={{this.model}} @value={{this.value}} />`);

      assert.dom('input').hasValue('Azul');

      await click('.es-arrow');

      assert.deepEqual(options(), FlatModel, 'All options are offered');
      assert.deepEqual(highlighted(), [], 'The current value is not highlighted');

      await fillIn('input', 'ro');

      assert.deepEqual(options(), ['Negro', 'Rojo', 'Rosa']);
      assert.deepEqual(highlighted(), ['Negro']);
    });

    test('it follows the model while searching', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);

      await fillIn('input', 'r');
      await triggerEvent(findOption('Rojo'), 'mouseenter');

      assert.deepEqual(highlighted(), ['Rojo']);

      this.set('model', ['Red', 'Green', 'Blue']);
      await settled();

      assert.deepEqual(options(), ['Red', 'Green'], 'The search is applied to the new model');
      assert.deepEqual(highlighted(), ['Red'], 'The first match is highlighted again');

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');

      assert.deepEqual(highlighted(), ['Green']);
    });
  });

  module('highlight', function () {
    test('it highlights the first match while typing and selects it with Enter', async function (assert) {
      assert.expect(5);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', 'n');

      assert.deepEqual(options(), ['Blanco', 'Naranja', 'Negro']);
      assert.deepEqual(highlighted(), ['Blanco']);

      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.deepEqual(this.selections, [['Blanco', 'Blanco', true]]);
      assert.dom('input').hasValue('Blanco');
      assert.dom('.es-options').doesNotExist('Dropdown closes after the selection');
    });

    test('it highlights nothing when opened without a search', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);
      await click('.es-arrow');

      assert.deepEqual(highlighted(), []);

      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.deepEqual(this.selections, [], 'Enter does nothing without a highlight');
      assert.dom('.es-options').exists('Dropdown stays open');
      assert.dom('input').hasValue('');
    });

    test('it does not highlight a match while typing when freeText=true', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @freeText={{true}} @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', 'az');

      assert.deepEqual(options(), ['Azul']);
      assert.deepEqual(highlighted(), []);

      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.deepEqual(this.selections, [['az', 'az', false]], 'The input is used, not the match');
      assert.dom('input').hasValue('az');
    });

    test('it keeps a single highlight when mixing hover and arrow keys', async function (assert) {
      assert.expect(8);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);

      await fillIn('input', 'a');

      assert.deepEqual(options(), ['Amarillo', 'Azul', 'Blanco', 'Naranja', 'Rosa']);
      assert.deepEqual(highlighted(), ['Amarillo']);

      await triggerEvent(findOption('Blanco'), 'mouseenter');
      assert.deepEqual(highlighted(), ['Blanco']);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Naranja'], 'Arrow keys continue from the hovered option');

      await triggerKeyEvent('input', 'keyup', 'ArrowUp');
      await triggerKeyEvent('input', 'keyup', 'ArrowUp');
      assert.deepEqual(highlighted(), ['Azul']);

      await triggerEvent(findOption('Rosa'), 'mouseenter');
      assert.deepEqual(highlighted(), ['Rosa']);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Amarillo'], 'Wraps around to the first match');

      await triggerEvent(findOption('Amarillo'), 'mouseenter');
      assert.deepEqual(highlighted(), ['Amarillo'], 'Hovering the highlighted option keeps it');
    });

    test('arrow keys only move through the matches', async function (assert) {
      assert.expect(5);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);

      await fillIn('input', 'ro');

      assert.deepEqual(options(), ['Negro', 'Rojo', 'Rosa']);
      assert.deepEqual(highlighted(), ['Negro']);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Rojo']);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Negro'], 'Wraps around to the first match');

      await triggerKeyEvent('input', 'keyup', 'ArrowUp');
      assert.deepEqual(highlighted(), ['Rosa'], 'Wraps around to the last match');
    });

    test('ArrowUp starts from the last option when nothing is highlighted', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);
      await click('.es-arrow');

      await triggerKeyEvent('input', 'keyup', 'ArrowUp');
      assert.deepEqual(highlighted(), ['Verde']);

      await triggerKeyEvent('input', 'keyup', 'ArrowUp');
      assert.deepEqual(highlighted(), ['Rosa']);
    });

    test('it selects the hovered option with Enter', async function (assert) {
      assert.expect(2);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);
      await click('.es-arrow');

      await triggerEvent(findOption('Naranja'), 'mouseenter');
      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.deepEqual(this.selections, [['Naranja', 'Naranja', true]]);
      assert.dom('input').hasValue('Naranja');
    });

    test('it forgets the highlight when the dropdown is closed', async function (assert) {
      assert.expect(3);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);
      await click('.es-arrow');
      await triggerKeyEvent('input', 'keyup', 'ArrowDown');

      assert.deepEqual(highlighted(), ['Amarillo']);

      await triggerKeyEvent('input', 'keyup', 'Escape');
      assert.dom('.es-options').doesNotExist();

      await click('.es-arrow');
      assert.deepEqual(highlighted(), []);
    });

    test('it forgets the highlight when the model is replaced', async function (assert) {
      assert.expect(4);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} @onSelect={{this.onSelect}} />`);
      await click('.es-arrow');
      await triggerKeyEvent('input', 'keyup', 'ArrowDown');

      assert.deepEqual(highlighted(), ['Amarillo']);

      this.set('model', [...FlatModel]);
      await settled();

      assert.deepEqual(options(), FlatModel);
      assert.deepEqual(highlighted(), []);

      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.deepEqual(this.selections, [], 'The option highlighted before cannot be selected anymore');
    });

    test('it keeps the input focused when pressing the mouse on an option', async function (assert) {
      assert.expect(1);

      this.set('model', FlatModel);

      await render(hbs`<XSelect @model={{this.model}} />`);
      await click('.es-arrow');

      let event = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      find('.es-options .es-option').dispatchEvent(event);

      assert.true(event.defaultPrevented);
    });
  });

  module('multiple', function () {
    test('it hides the options already selected', async function (assert) {
      assert.expect(4);

      this.set('model', ObjectModel);
      this.set('values', [ObjectModel.at(5), ObjectModel.at(6)]);

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} />`);
      await click('.es-arrow');

      assert.deepEqual(options(), ['Alfa Romeo', 'Audi', 'Citroën', 'Fiat', 'Opel', 'Skoda']);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Alfa Romeo']);

      this.set('values', [ObjectModel.at(6)]);
      await settled();

      assert.deepEqual(highlighted(), [], 'The highlight does not outlive a change of the selections');

      assert.deepEqual(
        options(),
        ['Alfa Romeo', 'Audi', 'Citroën', 'Fiat', 'Opel', 'Peugeot', 'Skoda'],
        'An option is offered again, in its place, once it is no longer selected',
      );
    });

    test('it searches, highlights and navigates only the options left', async function (assert) {
      assert.expect(6);

      this.set('model', ObjectModel);
      this.set('values', [ObjectModel.at(0), ObjectModel.at(6)]);
      this.set('onSelect', (value, option) => this.set('values', [...this.values, option]));

      await render(hbs`<XSelect @model={{this.model}} @values={{this.values}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', 'a');

      assert.deepEqual(options(), ['Audi', 'Fiat', 'Skoda']);
      assert.deepEqual(highlighted(), ['Audi']);

      await triggerKeyEvent('input', 'keyup', 'ArrowUp');
      assert.deepEqual(highlighted(), ['Skoda']);

      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.dom('.es-selections > span').exists({ count: 3 });
      assert.dom('.es-selections span:nth-child(3) [data-test-label]').hasText('Skoda');
      assert.dom('input').hasValue('', 'The search is cleared after the selection');
    });
  });

  module('group', function () {
    test('it only searches the options, not the group names', async function (assert) {
      assert.expect(5);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} />`);

      await fillIn('input', 'fruit');

      assert.dom('.es-options').exists();
      assert.deepEqual(groups(), []);
      assert.deepEqual(options(), []);

      await fillIn('input', 'GAR');

      assert.deepEqual(groups(), ['Vegetable']);
      assert.deepEqual(options(), ['Garlic']);
    });

    test('arrow keys move through the matches of every group, skipping the group names', async function (assert) {
      assert.expect(7);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', 'an');

      assert.deepEqual(options(), ['Banana', 'Orange', 'Eggplant']);

      await triggerEvent(findOption('Banana'), 'mouseenter');
      assert.deepEqual(highlighted(), ['Banana']);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Eggplant'], 'Moves on to the next group');

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Banana'], 'Wraps around to the first match');

      await triggerKeyEvent('input', 'keyup', 'ArrowUp');
      assert.deepEqual(highlighted(), ['Eggplant'], 'Wraps around to the last match');

      await triggerKeyEvent('input', 'keyup', 'Enter');

      assert.deepEqual(this.selections, [[112, GroupModel.at(6), true]]);
      assert.dom('input').hasValue('Eggplant');
    });

    test('it hides the options already selected', async function (assert) {
      assert.expect(6);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);
      this.set('values', [GroupModel.at(1), GroupModel.at(2), GroupModel.at(5)]);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} @values={{this.values}} />`);
      await click('.es-arrow');

      assert.deepEqual(groups(), ['Fruit', 'Vegetable']);
      assert.deepEqual(options(), ['Orange', 'Eggplant', 'Garlic']);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Orange']);

      await triggerKeyEvent('input', 'keyup', 'ArrowDown');
      assert.deepEqual(highlighted(), ['Eggplant']);

      await fillIn('input', 'e');

      assert.deepEqual(groups(), ['Fruit', 'Vegetable']);
      assert.deepEqual(options(), ['Orange', 'Eggplant'], 'Lemon and Cucumber match, but are already selected');
    });

    test('it keeps the elements of a group and of an option for as long as they match', async function (assert) {
      assert.expect(4);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', GroupModel);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} />`);

      await fillIn('input', 'an');

      let group = find('.es-options .es-groups');
      let element = findOption('Banana');

      assert.dom(group).includesText('Fruit');
      assert.dom(element).exists();

      await fillIn('input', 'ana');

      assert.strictEqual(find('.es-options .es-groups'), group);
      assert.strictEqual(findOption('Banana'), element);
    });

    test('it hides a group without matches only while searching', async function (assert) {
      assert.expect(6);

      this.set('dropdown', SelectDropdownGroup);
      this.set('model', [{ value: 9, label: 'Nuts' }, ...GroupModel]);
      this.set('values', [GroupModel.at(1), GroupModel.at(2), GroupModel.at(3)]);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} @values={{this.values}} />`);
      await click('.es-arrow');

      assert.deepEqual(groups(), ['Nuts', 'Fruit', 'Vegetable'], 'Groups with nothing left to select are displayed');
      assert.deepEqual(options(), ['Cucumber', 'Eggplant', 'Garlic']);

      await fillIn('input', 'c');

      assert.deepEqual(groups(), ['Vegetable']);
      assert.deepEqual(options(), ['Cucumber', 'Garlic']);

      await fillIn('input', '');

      assert.deepEqual(groups(), ['Nuts', 'Fruit', 'Vegetable']);
      assert.deepEqual(options(), ['Cucumber', 'Eggplant', 'Garlic']);
    });
  });

  module('custom dropdown', function () {
    test('it renders the given component with everything needed to build a dropdown', async function (assert) {
      assert.expect(7);

      class CustomDropdown extends Component {
        @action
        pick(event) {
          this.args.onSelect(event.target.textContent, true);
        }

        @action
        prevent(event) {
          event.preventDefault();
        }
      }

      setComponentTemplate(
        hbs`
          <ul
            data-free-text="{{@freeText}}"
            data-label-key={{@labelKey}}
            data-should-filter="{{@shouldFilter}}"
            data-token={{@token}}
            data-value-key={{@valueKey}}
            data-values={{@values.length}}
          >
            {{#each @model as |item|}}
              <li {{on "click" this.pick}} {{on "mousedown" this.prevent}}>{{item}}</li>
            {{/each}}
          </ul>
        `,
        CustomDropdown,
      );

      this.set('dropdown', CustomDropdown);
      this.set('model', FlatModel);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', 'ro');

      assert.dom('.es-options ul').hasAttribute('data-token', 'ro');
      assert.dom('.es-options ul').hasAttribute('data-should-filter', 'true');
      assert.dom('.es-options ul').hasAttribute('data-label-key', 'label');
      assert.dom('.es-options ul').hasAttribute('data-value-key', 'value');
      assert.dom('.es-options li').exists({ count: FlatModel.length });

      await click('.es-options li:nth-child(6)');

      assert.deepEqual(this.selections, [['Rojo', 'Rojo', true]]);
      assert.dom('input').hasValue('Rojo');
    });

    // The shape of an option was never documented, but it is all a subclass with its own template has to go by
    test('it lets a subclass render the options with its own template', async function (assert) {
      assert.expect(6);

      class HintDropdown extends SelectDropdown {}

      setComponentTemplate(
        hbs`
          {{#each this.options as |option|}}
            {{#if option.isVisible}}
              <span
                class="es-option {{if option.isSelected "es-highlight"}}"
                data-hint={{option.content.hint}}
                {{on "click" (fn this.select option)}}
                {{on "mousedown" this.mouseDown}}
                {{on "mouseenter" (fn this.hover option)}}
              >
                {{~option.name~}}
              </span>
            {{/if}}
          {{/each}}
        `,
        HintDropdown,
      );

      let model = [
        { value: 1, label: 'One', hint: 'uno' },
        { value: 2, label: 'Two', hint: 'dos' },
        { value: 3, label: 'Three', hint: 'tres' },
      ];

      this.set('dropdown', HintDropdown);
      this.set('model', model);

      await render(hbs`<XSelect @dropdown={{this.dropdown}} @model={{this.model}} @onSelect={{this.onSelect}} />`);

      await fillIn('input', 't');

      assert.deepEqual(options(), ['Two', 'Three'], '`option.isVisible` and `option.name`');
      assert.deepEqual(highlighted(), ['Two'], '`option.isSelected`');
      assert.dom('.es-options .es-option:first-child').hasAttribute('data-hint', 'dos', '`option.content`');

      await triggerEvent(findOption('Three'), 'mouseenter');

      assert.deepEqual(highlighted(), ['Three']);

      await click('.es-options .es-highlight');

      assert.deepEqual(this.selections, [[3, model.at(2), true]]);
      assert.dom('input').hasValue('Three');
    });
  });
});
