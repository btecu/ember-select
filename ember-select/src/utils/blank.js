export function isBlank(value) {
  return value === null || value === undefined || value.trim?.() === '';
}
