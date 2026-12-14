import { useState } from 'react';

const categoryKeyPrefix = 'money-manager:expense-category:';
const expenseLedgerKey = /^money-manager:v2:\d{4}-\d{2}:expenses$/;

export function cleanCategory(name: string) {
  return name.trim().replace(/\s+/g, ' ').normalize();
}

export function categoryId(name: string) {
  return cleanCategory(name).toLocaleLowerCase('en-CA');
}

function readLedgerCategories(saved: string | null): string[] {
  try {
    const entries: unknown = JSON.parse(saved ?? 'null');
    if (!Array.isArray(entries)) return [];
    return entries.flatMap(entry => typeof entry?.category === 'string' ? [entry.category] : []);
  } catch {
    return [];
  }
}

function readCatalog() {
  const names = new Map<string, string>();
  const savedDrafts: string[] = [];
  let storageFailed = false;

  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key) continue;

      if (key.startsWith(categoryKeyPrefix)) {
        const name = cleanCategory(localStorage.getItem(key) ?? '');
        if (name) names.set(categoryId(name), name);
      } else if (expenseLedgerKey.test(key)) {
        for (const draft of readLedgerCategories(localStorage.getItem(key))) savedDrafts.push(draft);
      }
    }
  } catch {
    storageFailed = true;
  }

  // A row can be saved before its category field loses focus.
  for (const draft of savedDrafts) {
    const name = cleanCategory(draft);
    const id = categoryId(name);
    if (name && !names.has(id)) names.set(id, name);
  }

  return { names, storageFailed };
}

export function useExpenseCategories() {
  const [catalog, setCatalog] = useState(readCatalog);

  function remember(value: string) {
    const cleaned = cleanCategory(value);
    if (!cleaned) return '';

    const id = categoryId(cleaned);
    const key = `${categoryKeyPrefix}${id}`;
    let name = catalog.names.get(id) ?? cleaned;
    let storageFailed = false;

    try {
      const saved = localStorage.getItem(key);
      if (saved) name = saved;
      else localStorage.setItem(key, name);
    } catch {
      storageFailed = true;
    }

    setCatalog(current => {
      if (current.storageFailed === storageFailed && current.names.get(id) === name) return current;
      return { names: new Map(current.names).set(id, name), storageFailed };
    });
    return name;
  }

  const names = [...catalog.names.values()].sort((a, b) => a.localeCompare(b, 'en-CA'));
  return { names, remember, storageFailed: catalog.storageFailed };
}
