import { cached } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';

import SelectDropdownComponent from './select-dropdown.gjs';
import SelectDropdownOption from './select-dropdown-option.gjs';

export default class SelectDropdownGroupComponent extends SelectDropdownComponent {
  @cached
  get groups() {
    let visible = new Set(this.options);
    let groups = [];

    for (let group of this.list) {
      let options = group.children.filter((x) => visible.has(x));

      // A group without matches is not displayed when searching
      if (options.length > 0 || !this.query) {
        groups.push({ ...group, options });
      }
    }

    return groups;
  }

  // Only the options within a group can be selected, not the group itself
  @cached
  get nodes() {
    return this.list.flatMap((group) => group.children);
  }

  <template>
    {{#each this.groups key="id" as |group|}}
      <span class="es-groups">
        <div class="es-group">{{group.name}}</div>
        {{#each group.options as |option|}}
          <SelectDropdownOption
            @model={{option}}
            @isSelected={{this.isSelected option}}
            {{on "click" (fn this.select option)}}
            {{on "mousedown" this.mouseDown}}
            {{on "mouseenter" (fn this.hover option)}}
          />
        {{/each}}
      </span>
    {{/each}}
  </template>
}
