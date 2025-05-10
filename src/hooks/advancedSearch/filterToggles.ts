
export function toggleFilterItem(items: string[], item: string): string[] {
  if (items.includes(item)) {
    return items.filter(i => i !== item);
  } else {
    return [...items, item];
  }
}
