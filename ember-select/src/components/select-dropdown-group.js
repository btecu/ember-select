import { cached } from '@glimmer/tracking';

import SelectDropdownComponent from './select-dropdown.js';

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
}
