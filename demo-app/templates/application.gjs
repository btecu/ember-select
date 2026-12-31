import { on } from '@ember/modifier';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';

import SelectDropdownGroup from '#src/components/select-dropdown-group.gjs';
import Select from '#src/components/select.gjs';

const colors = ['Amarillo', 'Azul', 'Blanco', 'Naranja', 'Negro', 'Rojo', 'Rosa', 'Verde'];

const cars = [
  { value: 0, label: 'Alfa Romeo' },
  { value: 1, label: 'Audi' },
  { value: 2, label: 'Citroën' },
  { value: 3, label: 'Fiat' },
  { value: 4, label: 'Opel' },
  { value: 5, label: 'Peugeot' },
  { value: 6, label: 'Seat' },
  { value: 7, label: 'Skoda' },
];

const food = [
  { value: 0, label: 'Fruit' },
  { value: 101, label: 'Banana', parentId: 0 },
  { value: 102, label: 'Lemon', parentId: 0 },
  { value: 103, label: 'Orange', parentId: 0 },
  { value: 1, label: 'Vegetable' },
  { value: 111, label: 'Cucumber', parentId: 1 },
  { value: 112, label: 'Garlic', parentId: 1 },
  { value: 113, label: 'Onion', parentId: 1 },
];

// `?only=Single` shows that example alone
const only = new URLSearchParams(window.location.search).get('only');
const shows = (title) => !only || only === title;

const Example = <template>
  {{#if (shows @title)}}
    <section>
      <h2>{{@title}}</h2>
      {{yield}}
    </section>
  {{/if}}
</template>;

export default class Application extends Component {
  @tracked color = 'Azul';
  @tracked car = 1;
  @tracked picked = ['Azul', 'Verde'];
  @tracked dish = null;
  @tracked tag = '';
  @tracked must = 'Rojo';
  @tracked plain = 'Negro';
  @tracked clipped = null;
  @tracked disabled = true;

  setColor = (value) => (this.color = value);
  setCar = (value) => (this.car = value);
  setDish = (value) => (this.dish = value);
  setTag = (value) => (this.tag = value);
  setMust = (value) => (this.must = value);
  setPlain = (value) => (this.plain = value);
  setClipped = (value) => (this.clipped = value);
  toggle = () => (this.disabled = !this.disabled);

  add = (value) => {
    if (value !== '' && !this.picked.includes(value)) {
      this.picked = [...this.picked, value];
    }
  };

  remove = (value) => {
    this.picked = this.picked.filter((x) => x !== value);
  };

  <template>
    <main class="demo">
      {{#unless only}}
        <h1>ember-select</h1>
      {{/unless}}

      <Example @title="Single">
        <p>Selected: {{this.color}}</p>
        <Select @model={{colors}} @value={{this.color}} @onSelect={{this.setColor}} />
      </Example>

      <Example @title="Objects">
        <p>Selected value: {{this.car}}</p>
        <Select @model={{cars}} @value={{this.car}} @onSelect={{this.setCar}} />
      </Example>

      <Example @title="Multiple">
        <p>Stays open while picking.</p>
        <Select @model={{colors}} @values={{this.picked}} @onSelect={{this.add}} @onRemove={{this.remove}} />
      </Example>

      <Example @title="Groups">
        <p>Selected value: {{this.dish}}</p>
        <Select @model={{food}} @value={{this.dish}} @dropdown={{SelectDropdownGroup}} @onSelect={{this.setDish}} />
      </Example>

      <Example @title="Free text">
        <p>Value: {{this.tag}}</p>
        <Select @model={{colors}} @value={{this.tag}} @freeText={{true}} @onSelect={{this.setTag}} />
      </Example>

      <Example @title="Required">
        <p>Selected: {{this.must}}</p>
        <Select @model={{colors}} @value={{this.must}} @required={{true}} @onSelect={{this.setMust}} />
      </Example>

      <Example @title="Not searchable">
        <p>Selected: {{this.plain}}</p>
        <Select @model={{colors}} @value={{this.plain}} @canSearch={{false}} @onSelect={{this.setPlain}} />
      </Example>

      <Example @title="Disabled">
        <Select @model={{colors}} @values={{this.picked}} @disabled={{this.disabled}} @onRemove={{this.remove}} />
        <button type="button" {{on "click" this.toggle}}>{{if this.disabled "Enable" "Disable"}}</button>
      </Example>

      <Example @title="Inside a parent that clips">
        <p>The dropdown shows past the dashed box.</p>
        <div class="clip">
          <Select @model={{colors}} @value={{this.clipped}} @onSelect={{this.setClipped}} />
        </div>
      </Example>
    </main>
  </template>
}
