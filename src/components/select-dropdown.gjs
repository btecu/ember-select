import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { action } from '@ember/object';

import { buildTree } from '../utils/tree.js';
import { bringInView } from '../utils/view.js';
import SelectDropdownOption from './select-dropdown-option.gjs';

export default class SelectDropdownComponent extends Component {
  @tracked highlight = null;

  constructor() {
    super(...arguments);
    this.args.updateDropdownKeyHandler?.(this.keys.bind(this));
  }

  willDestroy() {
    super.willDestroy(...arguments);
    this.args.updateDropdownKeyHandler?.();
  }

  @cached
  get list() {
    let options = { labelKey: this.args.labelKey, valueKey: this.args.valueKey };

    return buildTree(this.args.model, options);
  }

  // Nodes that can be selected
  get nodes() {
    return this.list;
  }

  /*
   * Filter out existing selections.
   * Keep everything if no search, otherwise only what matches.
   */
  @cached
  get options() {
    let { shouldFilter, values } = this.args;
    let options = [];

    for (let node of this.nodes) {
      let isChosen = shouldFilter && values?.includes(node.content);
      let isMatch = !this.query || node.name.toString().toLowerCase().includes(this.query);

      if (!isChosen && isMatch) {
        options.push(node);
      }
    }

    return options;
  }

  get query() {
    let { shouldFilter, token } = this.args;

    return shouldFilter && token ? token.toLowerCase() : '';
  }

  get selected() {
    let { highlight, options } = this;

    // A highlight only lasts until the options change
    if (highlight?.options === options) {
      return highlight.node;
    }

    // Searching highlights the first match, unless free text is as good as a match
    let hasQuery = this.query.trim() !== '';

    return hasQuery && !this.args.freeText ? options.at(0) : undefined;
  }

  set selected(node) {
    this.highlight = { node, options: this.options };
  }

  isSelected = (node) => node === this.selected;

  @action
  hover(node) {
    this.selected = node;
  }

  // Keep the focus in the input, which pressing an option would take away
  @action
  mouseDown(event) {
    event.preventDefault();
  }

  @action
  select(node) {
    this.args.onSelect(node.content, true);
  }

  keys(event) {
    switch (event.key) {
      case 'Tab':
      case 'Enter':
        if (this.selected) {
          // Select the option without submitting the form
          if (event.key === 'Enter') {
            event.preventDefault();
          }

          this.select(this.selected);
        } else if (this.args.freeText) {
          this.args.onSelect(this.args.token, false);
        }

        break;

      case 'ArrowUp':
      case 'ArrowDown':
        this.move(event.key);
        break;
    }
  }

  move(direction) {
    if (this.options.length === 0) {
      return;
    }

    let index = this.options.indexOf(this.selected);

    if (direction === 'ArrowUp') {
      // The option before, wrapping around to the last one
      this.selected = this.options.at(index > 0 ? index - 1 : -1);
    } else {
      // The option after, wrapping around to the first one
      this.selected = this.options.at(index + 1) ?? this.options.at(0);
    }

    bringInView('.es-options', '.es-option', this.options.indexOf(this.selected));
  }

  <template>
    {{#each this.options as |option|}}
      <SelectDropdownOption
        @model={{option}}
        @isSelected={{this.isSelected option}}
        {{on "click" (fn this.select option)}}
        {{on "mousedown" this.mouseDown}}
        {{on "mouseenter" (fn this.hover option)}}
      />
    {{/each}}
  </template>
}
