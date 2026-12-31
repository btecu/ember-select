# ember-select
Minimalistic but ready to use and extensible select component.

<details>
  <summary>Why not use an existing solution?</summary>
  <p>
Existing components either do too much or too little.
I wanted a solution that would work for most cases, while still allows extensibility.

Some issues and dislikes of existing solutions:
 - `ember-power-select`
    * huge api surface, 70 arguments
    * very large payload
    * depends on `ember-basic-dropdown` and `ember-concurrency`
    * does things that do not belong in a select component, such as data fetching
 - `ember-headlessui`
    * no css, have to style it
    * have to put it together from several components and filter the options yourself


Size is another issue. While the compressed code might not be huge, it's still code that will have to be executed on the client, which is not great for mobile devices.

Size difference based on `Ember 7.5`:

|                             | CSS      | CSS gzip | JS        | JS gzip  | Total gzip | Diff gzip |
|-----------------------------|----------|----------|-----------|----------|------------|-----------|
| `ember-select`              | 3.23 KB  | 1.11 KB  | 10.25 KB  | 2.76 KB  | 3.88 KB    | -         |
| `ember-headlessui` 0.19.1   | 0        | 0        | 33.84 KB  | 8.73 KB  | 8.73 KB    | +125%     |
| `ember-power-select` 9.0.7  | 11.59 KB | 1.82 KB  | 111.21 KB | 28.20 KB | 30.02 KB   | +675%     |

Measured in December 2026, as what a searchable select adds to the production build (Vite) of the same app.
It includes the default styles and everything the addon depends on.
  </p>
</details>

## Compatibility

- Ember 6.12 or above
- Embroider or `ember-auto-import` 2 or above


## Installation

```bash
ember install ember-select
```


## Usage
Basic example:

```handlebars
<Select @model={{this.options}} @onSelect={{this.select}} />
```

Group example (`id` / `name` properties):
```handlebars
<Select
  @dropdown={{this.dropdown}}
  @labelKey="name"
  @model={{this.groups}}
  @value={{this.value}}
  @valueKey="id"
  @onSelect={{this.select}}
/>
```

```js
import SelectDropdownGroup from 'ember-select/components/select-dropdown-group';
```

Upgrading from an older version? See [UPGRADING.md](UPGRADING.md).


### Available actions
#### onBlur()
Fired when the input is blurred.

#### onChange(input)
Fired when input changes.

#### onClear()
Fired when the input was cleared.  
Useful when `multiple` is enabled.  
*Note*: It is not fired when `required` keeps the selected value.

#### onCreate(option)
Fired when a new option was created, instead of `onSelect`.  
*Note*: New options can only be created when `freeText` is enabled.

#### onRemove(option)
Available when `multiple` is enabled.  
Fired when an option was removed.

#### onSelect(value, option, isSelected)
Fired when an option was selected.  
`value` and `option` are different only when the model is an object.  
`isSelected` is useful if `freeText` is enabled.


### Available options
#### autofocus
Default: `false`  
Accepts: `boolean`  
Sets the focus on the element.

#### canSearch
Default: `true`  
Accepts: `boolean`  
Enable search.  
Disabling will result in a standard `select` dropdown, which opens on focus.

#### disabled
Default: `false`  
Accepts: `boolean`  
Disable input.

#### dropdown
Default: `SelectDropdown`  
Accepts: `component`  
Dropdown component to be rendered.  
*Note*: For groups use `SelectDropdownGroup`.

#### freeText
Default: `false`  
Accepts: `boolean`  
Allow any input set and not just a provided option.

#### inputId
Default: _generated_  
Accepts: `string`  
Set the input element `id`.

#### labelKey
Default: `label`  
Accepts: `string`  
The property with the label, for objects.

#### openOnFocus
Default: `false`  
Accepts: `boolean`  
Open the dropdown when input has focus.

#### placeholder
Default: `Type...`  
Accepts: `string`  
Placeholder text to be displayed.  

#### required
Default: `false`  
Accepts: `boolean`  
Revert changes when leaving input if an option wasn't selected.

#### value
Default: empty `string`  
Accepts: `string`, `option`  
Selected value.

#### valueKey
Default: `value`  
Accepts: `string`  
The property with the value, for objects.

#### values
Default: `undefined`  
Accepts: `array`  
Array of selected values.  
For a model of objects, these are the options (objects) and not the values of their `valueKey`.  
Note: Setting this will enable `multiple` selections.  
The dropdown stays open after a selection and leaves out the options already selected.


### Keyboard
#### Arrow Up / Arrow Down
Open the dropdown, then move through the options.

#### Enter / Tab
Select the highlighted option.  
With `freeText`, what was typed is used when no option is highlighted.  
*Note*: Enter does not submit the form when it selects or creates an option.

#### Escape
Clear what was typed, or close the dropdown when nothing was typed.  
*Note*: Clearing what was typed also clears the selected value, unless `required` or `multiple` is enabled.

#### Backspace
Remove the last selection once nothing is left to delete, when `multiple` is enabled.


### Model structure
The component accepts both flat and complex (objects) lists.

```js
[
  'Amarillo',
  'Azul',
  'Blanco',
  'Naranja',
  'Negro',
  'Rojo',
  'Rosa',
  'Verde'
]
```

```js
[
  { value: 0, label: 'Alfa Romeo' },
  { value: 1, label: 'Audi' },
  { value: 2, label: 'Citroën' },
  { value: 3, label: 'Fiat' },
  { value: 4, label: 'Opel' },
  { value: 5, label: 'Peugeot' },
  { value: 6, label: 'Seat' },
  { value: 7, label: 'Skoda' }
]
```

```js
[
  { value: 0, label: 'Fruit' },
  { value: 101, label: 'Banana', parentId: 0 },
  { value: 102, label: 'Lemon', parentId: 0 },
  { value: 103, label: 'Orange', parentId: 0},
  { value: 104, label: 'Raspberry', parentId: 0 },
  { value: 1, label: 'Vegetable' },
  { value: 111, label: 'Cucumber', parentId: 1 },
  { value: 112, label: 'Eggplant', parentId: 1 },
  { value: 113, label: 'Garlic', parentId: 1 },
  { value: 114, label: 'Onion', parentId: 1 }
]
```
Note: Groups require a `parentId`.
