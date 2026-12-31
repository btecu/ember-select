# Upgrading

## from 0.9.x to 1.0.0

### Breaking changes

**Requirements:** Ember.js v6.12 and Node.js v22 or above are required.

**Renamed component:** `XSelect` is now `Select`. Update your templates, and the import
in template tag files. The dropdown components, the arguments and the CSS classes keep
their names. If your app already has a component named `Select`, yours will take precedence:

```handlebars
{{! Before }}
<XSelect @model={{this.options}} @onSelect={{this.select}} />

{{! After }}
<Select @model={{this.options}} @onSelect={{this.select}} />
```

```js
// Before
import XSelect from 'ember-select/components/x-select';

// After
import Select from 'ember-select/components/select';
```

**Dependencies:** `@glimmer/component` is no longer installed by the addon. Make sure
it is in the `package.json` of your app, where Ember's blueprint puts it.

**`mouseDown` removed:** `SelectDropdown` no longer has it, as the select itself now keeps
the focus in its input whenever the mouse is pressed inside the dropdown. If you extended
`SelectDropdown` with your own template, stop using it there:

```handlebars
{{! Before }}
<span {{on "click" (fn this.select option)}} {{on "mousedown" this.mouseDown}}>

{{! After }}
<span {{on "click" (fn this.select option)}}>
```

A custom dropdown that prevented the default of `mousedown` for the same reason can stop
doing so. Nothing inside the dropdown takes the focus when pressed anymore.

**Enter in a form:** Enter no longer submits the form when it selects or creates an option.
It still does when there is nothing to select or create.

**`onBlur`:** clicking the arrow, the clear button or a selection keeps the focus in the
input, so `onBlur` is no longer fired.

**`disabled`:** the `<input>` is disabled as well. It cannot be focused, its selections
cannot be removed and no longer show the `×`, and clicking it no longer fires `onBlur`.

**`required`:** with a value, the clear button only shows while typing. It clears what was
typed and keeps the value, without firing `onClear`.

### Fixes

**Firefox:** the dropdown is positioned under its control.

**`canSearch`:** when disabled, the select opens when it is clicked or focused, not only
from its arrow.

**Groups:** clicking the name of a group no longer closes the dropdown.

**Empty dropdown:** a dropdown with nothing to show is hidden in browsers without
CSS anchor positioning too.

**`required` with `onCreate`:** Enter on an emptied input restores the value.
