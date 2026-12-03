import { get } from '@ember/object';

import { isBlank } from './blank.js';

// Builds a list of nodes from a model of values
export function buildFlatList(model) {
  return model.map((value) => ({ id: value, name: value, content: value, children: [] }));
}

/* Build a tree (nested objects) from a plain array
 * using `id` and `parentId` as references for the
 * relationships. The `name` property is expected
 * for rendering. Optionally, `valueKey` can be
 * passed for `id` and `labelKey` for `name`.
 * If the model is flat, it will return a list.
 */
export function buildTree(model, { labelKey = 'name', valueKey = 'id' } = {}) {
  let tree = {};
  let roots = [];

  if (!model?.length) {
    return roots;
  }

  if (typeof model.at(0) !== 'object') {
    // Not a model of objects, hence it should be a flat list
    return buildFlatList(model);
  }

  // Add all nodes to tree, wrapping the options to keep the model intact
  for (let option of model) {
    let id = get(option, valueKey);

    tree[id] = {
      id,
      name: get(option, labelKey),
      parentId: get(option, 'parentId'),
      content: option,
      children: [],
    };
  }

  // Connect all children to their parent
  for (let option of model) {
    let child = tree[get(option, valueKey)];

    if (isBlank(child.parentId)) {
      roots.push(child);
    } else {
      tree[child.parentId].children.push(child);
    }
  }

  return roots;
}

export function getDescendants(tree) {
  let descendants = [];

  for (let node of tree) {
    let children = getDescendants(node.children);

    descendants.push(node, ...children);
  }

  return descendants;
}
