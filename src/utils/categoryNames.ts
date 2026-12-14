export function cleanCategory(name: string) {
  return name.trim().replace(/\s+/g, ' ').normalize();
}

export function categoryId(name: string) {
  return cleanCategory(name).toLocaleLowerCase('en-CA');
}
