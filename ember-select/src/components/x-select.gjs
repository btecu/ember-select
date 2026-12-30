import Component from '@glimmer/component';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { action, get } from '@ember/object';
import { guidFor } from '@ember/object/internals';
import { tracked } from '@glimmer/tracking';
import { next } from '@ember/runloop';
import SelectDropdown from './select-dropdown.gjs';
import { isBlank } from '../utils/blank.js';
import '../css/x-select.css';

export default class SelectComponent extends Component {
  #handleDropdownKey = null;

  autofocus = this.args.autofocus ?? false;
  dropdown = this.args.dropdown ?? SelectDropdown;
  inputId = this.args.inputId ?? guidFor(this);
  labelKey = this.args.labelKey ?? 'label';
  placeholder = this.args.placeholder ?? 'Type...';
  valueKey = this.args.valueKey ?? 'value';

  @tracked isDirty = false;
  @tracked isFocus = false;
  @tracked shouldOpen = false;
  @tracked token = '';

  get canClear() {
    let hasOptions = this.hasInput || this.hasValues || (this.hasValue && !this.args.required);

    return this.canSearch && hasOptions;
  }

  get canOpen() {
    return this.hasInput || this.args.openOnFocus;
  }

  get canSearch() {
    return !this.args.disabled && (this.args.canSearch ?? true);
  }

  get hasChanged() {
    if (this.hasInput && this.hasValue) {
      let { label } = this.retrieveOption(this.args.value);

      return this.token !== label;
    }

    return false;
  }

  get hasDropdown() {
    return !this.args.disabled && this.hasModel;
  }

  get hasInput() {
    return !isBlank(this.token);
  }

  get hasModel() {
    return this.args.model?.length > 0;
  }

  get hasValue() {
    return !isBlank(this.args.value);
  }

  get hasValues() {
    return this.args.values?.length > 0;
  }

  get input() {
    return document.getElementById(this.inputId);
  }

  get isOpen() {
    return this.hasDropdown && this.shouldOpen;
  }

  get isMultiple() {
    return this.args.values !== null && this.args.values !== undefined;
  }

  get shouldFilter() {
    return this.isDirty || this.isMultiple || this.hasChanged;
  }

  get value() {
    let { label } = this.retrieveOption(this.args.value);

    return label;
  }

  constructor() {
    super(...arguments);

    if (this.hasValue) {
      next(this, () => this.setOption(this.args.value));
    }
  }

  @action
  blur() {
    if (this.isDirty) {
      // Clear disallowed input in strict single mode
      let option = this.args.freeText ? this.token : '';

      this.isDirty = false;
      this.setOption(option, false, !this.isMultiple);
    }

    this.isFocus = false;
    this.shouldOpen = false;

    if (this.args.onBlur) {
      this.args.onBlur();
    }
  }

  @action
  changeInput(event) {
    let query = event.target.value;

    this.isDirty = true;
    this.token = query;

    if (this.args.onChange) {
      this.args.onChange(query);
    }

    if (this.hasInput) {
      this.open();
    }
  }

  @action
  clear() {
    this.isDirty = false;
    this.setOption('', false, !this.isMultiple);

    // Nothing is cleared when `required` keeps the value
    if (!this.args.required || !this.hasValue) {
      this.args.onClear?.();
    }

    this.focus();
  }

  @action
  focus() {
    if (this.args.disabled) {
      return;
    }

    this.input?.focus();

    if (!this.isFocus && this.canSearch) {
      // Select text (similar to TAB)
      this.input?.select();
    }

    this.isFocus = true;

    if (!this.isOpen) {
      this.open();
    }
  }

  @action
  keepFocus(event) {
    // Arrow and clear buttons or a selection blurs the input causing the dropdown to close and reset
    if (event.target !== this.input) {
      event.preventDefault();
    }
  }

  @action
  keydown(event) {
    switch (event.key) {
      case 'Backspace': {
        if (this.hasValues && this.token === '') {
          let last = this.args.values.at(-1);
          this.args.onRemove?.(last);
          event.preventDefault();
        }

        break;
      }

      case 'Tab':
      case 'Enter':
        // Use what was typed without submitting the form
        if (event.key === 'Enter' && this.args.freeText && this.isDirty) {
          event.preventDefault();
        }

        if (this.isOpen) {
          this.#handleDropdownKey?.(event);
        } else if (this.args.freeText) {
          this.select(this.token, false);
        }

        break;
      case 'Escape':
        if (this.canSearch && this.hasInput) {
          this.clear();
        } else {
          this.shouldOpen = false;
        }
        break;
      case 'ArrowUp':
      case 'ArrowDown':
        if (this.isOpen) {
          this.#handleDropdownKey?.(event);
        } else {
          this.open(true);
        }

        event.preventDefault();
        break;
    }
  }

  @action
  onDropdown(event) {
    this.shouldOpen = !this.shouldOpen;

    if (this.shouldOpen) {
      this.input?.focus();
    }

    event.stopPropagation();
  }

  @action
  remove(selection) {
    if (this.args.disabled) {
      return;
    }

    this.args.onRemove?.(selection);
    this.focus();
  }

  @action
  select(option, selected) {
    // Nothing was picked, nor typed
    if (!selected && !this.isDirty) {
      return;
    }

    let allowNew = Boolean(this.args.onCreate);
    let isNew = !selected && this.args.freeText && this.isDirty;
    let valid = !isBlank(option);

    /*
     * Notify when option is either
     *  - selected
     *  - new, empty and cannot be created
     */
    let notify = selected || (isNew && !allowNew);

    if (allowNew && valid && isNew) {
      this.args.onCreate(option);
    }

    this.isDirty = false;
    this.setOption(option, selected, notify);

    // Blur on selection when single
    if (!this.isMultiple) {
      this.input?.blur();
    }
  }

  @action
  updateDropdownKeyHandler(handler) {
    this.#handleDropdownKey = handler;
  }

  open(isOpening) {
    this.shouldOpen = this.canOpen || isOpening;
  }

  /*
   * Retrieve `option`, `value` and `label` given a selection
   * which can be either an option (object) or a value
   */
  retrieveOption(option) {
    let label = option;
    let value = option;

    if (isBlank(option)) {
      label = '';
    } else if (typeof option === 'object') {
      label = get(option, this.labelKey);
      value = get(option, this.valueKey);
    } else if (this.hasModel && typeof this.args.model.at(0) === 'object') {
      option = this.args.model.filter((x) => get(x, this.valueKey) === option).shift();

      if (option) {
        label = get(option, this.labelKey);
      }
    }

    return { label, option, value };
  }

  setOption(selection, selected, notify) {
    let { label = '', option, value } = this.retrieveOption(selection);

    if (this.isMultiple) {
      label = '';
    }

    // Keep the value, which is what stays selected
    if (!selected && this.args.required && (!this.args.freeText || label === '')) {
      return this.setOption(this.args.value, true);
    }

    if (this.isDirty) {
      this.isDirty = false;
    } else {
      this.token = '';

      // Ensure the component hasn't been destroyed before updating
      if (this.input) {
        this.input.value = label;
      }
    }

    if (notify) {
      this.args.onSelect?.(value, option, selected);

      // Stay open for further selections
      if (!this.isMultiple) {
        this.shouldOpen = false;
      }
    }
  }

  <template>
    <div class="ember-select
        {{unless this.canSearch "es-select"}}
        {{if @disabled "es-disabled"}}
        {{if this.isFocus "es-focus"}}
        {{if this.isOpen "es-open"}}
        {{if this.isMultiple "es-multiple"}}
      "
      ...attributes
    >
      <div class="es-control" {{on "click" this.focus}} {{on "mousedown" this.keepFocus}}>
        <div class="es-input">
          {{#if this.hasValues}}
            <span class="es-selections">
              {{#each @values as |option|}}
                <span {{on "click" (fn this.remove option)}}>
                  <span data-test-label>
                    {{if (get option this.labelKey) (get option this.labelKey) option}}
                  </span>
                  ×
                </span>
              {{/each}}
            </span>
          {{/if}}

          <input
            autocomplete="off"
            autofocus={{this.autofocus}}
            disabled={{@disabled}}
            id={{this.inputId}}
            placeholder={{if this.hasValues "" this.placeholder}}
            readonly={{unless this.canSearch "readonly"}}
            type="text"
            value={{this.value}}
            onblur={{this.blur}}
            onfocus={{this.focus}}
            oninput={{this.changeInput}}
            onkeydown={{this.keydown}}
          >
        </div>

        {{#if this.canClear}}
          <span class="es-clear-zone" title="Clear" aria-label="Clear" {{on "click" this.clear}}>
            <span class="es-clear">&times;</span>
          </span>
        {{/if}}

        {{#if this.hasDropdown}}
          <span class="es-arrow-zone" {{on "click" this.onDropdown}}>
            <span class="es-arrow"></span>
          </span>
        {{/if}}
      </div>

      {{#if this.isOpen}}
        <div class="es-options">
          <this.dropdown
            @model={{@model}}
            @token={{this.token}}
            @values={{@values}}
            @labelKey={{this.labelKey}}
            @valueKey={{this.valueKey}}
            @freeText={{@freeText}}
            @shouldFilter={{this.shouldFilter}}
            @onSelect={{this.select}}
            @updateDropdownKeyHandler={{this.updateDropdownKeyHandler}}
          />
        </div>
      {{/if}}
    </div>
  </template>
}
