// Scrolls the `parent` as far as needed to show all of its `child` at `index`
export function bringInView(parent, child, index = 0) {
  let menu = document.querySelector(parent);
  let item = menu?.querySelectorAll(child).item(index);

  // Ensure the elements still exist
  if (!menu || !item) {
    return;
  }

  let menuRect = menu.getBoundingClientRect();
  let itemRect = item.getBoundingClientRect();

  if (itemRect.bottom > menuRect.bottom || itemRect.top < menuRect.top) {
    menu.scrollTop = item.offsetTop + item.clientHeight - menu.offsetHeight;
  }
}
