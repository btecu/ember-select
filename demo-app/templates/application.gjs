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
      <h1>ember-select</h1>

      <section>
        <h2>Single</h2>
        <p>Selected: {{this.color}}</p>
        <Select @model={{colors}} @value={{this.color}} @onSelect={{this.setColor}} />
      </section>

      <section>
        <h2>Objects</h2>
        <p>Selected value: {{this.car}}</p>
        <Select @model={{cars}} @value={{this.car}} @onSelect={{this.setCar}} />
      </section>

      <section>
        <h2>Multiple</h2>
        <p>Stays open while picking.</p>
        <Select @model={{colors}} @values={{this.picked}} @onSelect={{this.add}} @onRemove={{this.remove}} />
      </section>

      <section>
        <h2>Groups</h2>
        <p>Selected value: {{this.dish}}</p>
        <Select @model={{food}} @value={{this.dish}} @dropdown={{SelectDropdownGroup}} @onSelect={{this.setDish}} />
      </section>

      <section>
        <h2>Free text</h2>
        <p>Value: {{this.tag}}</p>
        <Select @model={{colors}} @value={{this.tag}} @freeText={{true}} @onSelect={{this.setTag}} />
      </section>

      <section>
        <h2>Required</h2>
        <p>Selected: {{this.must}}</p>
        <Select @model={{colors}} @value={{this.must}} @required={{true}} @onSelect={{this.setMust}} />
      </section>

      <section>
        <h2>Not searchable</h2>
        <p>Selected: {{this.plain}}</p>
        <Select @model={{colors}} @value={{this.plain}} @canSearch={{false}} @onSelect={{this.setPlain}} />
      </section>

      <section>
        <h2>Disabled</h2>
        <Select @model={{colors}} @values={{this.picked}} @disabled={{this.disabled}} @onRemove={{this.remove}} />
        <button type="button" {{on "click" this.toggle}}>{{if this.disabled "Enable" "Disable"}}</button>
      </section>

      <section>
        <h2>Inside a parent that clips</h2>
        <p>The dropdown shows past the dashed box.</p>
        <div class="clip">
          <Select @model={{colors}} @value={{this.clipped}} @onSelect={{this.setClipped}} />
        </div>
      </section>
    </main>
  </template>
}
