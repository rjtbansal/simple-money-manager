import { useLayoutEffect, useMemo, useState } from 'react';
import { legacyLedgerKeys, rememberLegacyMonth } from '../storage/monthSettings';

export type LedgerKind = 'income' | 'expenses';
export type EntryDraft = { description: string; amount: string; category?: string };
export type Entry = EntryDraft & { id: string };
export type UpdateEntries = (revise: (entries: Entry[]) => Entry[]) => void;

interface LedgerState {
  entries: Entry[];
  edited: boolean;
  storageFailed: boolean;
}

function readDraft(value: unknown, index: number): Entry {
  const draft = typeof value === 'object' && value !== null ? value as Partial<Record<keyof EntryDraft, unknown>> : {};
  return {
    id: String(index),
    description: typeof draft.description === 'string' ? draft.description : '',
    amount: typeof draft.amount === 'string' ? draft.amount : '',
    category: typeof draft.category === 'string' ? draft.category : undefined,
  };
}

function loadLedger(key: string, legacyKey: string | null): LedgerState {
  const initial: LedgerState = { entries: [readDraft(null, 0)], edited: false, storageFailed: false };
  let saved: string | null;
  try {
    saved = localStorage.getItem(key) ?? (legacyKey ? localStorage.getItem(legacyKey) : null);
  } catch {
    return { ...initial, storageFailed: true };
  }

  try {
    const drafts: unknown = JSON.parse(saved ?? 'null');
    return Array.isArray(drafts) ? { ...initial, entries: drafts.map(readDraft) } : initial;
  } catch {
    return initial;
  }
}

function saveLedger(key: string, entries: Entry[], legacyMonth: string | null): boolean {
  try {
    if (legacyMonth) rememberLegacyMonth(legacyMonth);
    const drafts = entries.map(({ description, amount, category }) => ({ description, amount, category }));
    localStorage.setItem(key, JSON.stringify(drafts));
    return true;
  } catch {
    return false;
  }
}

export function useLedger(kind: LedgerKind, month: string, legacyMonth: string | null) {
  const key = `money-manager:v2:${month}:${kind}`;
  const legacyKey = month === legacyMonth ? legacyLedgerKeys[kind] : null;
  const [months, setMonths] = useState<Partial<Record<string, LedgerState>>>({});
  const stored = useMemo(() => loadLedger(key, legacyKey), [key, legacyKey]);
  const active = months[month] ?? stored;
  const { entries, edited } = active;

  useLayoutEffect(() => {
    if (!edited) return;
    const failed = !saveLedger(key, entries, legacyMonth);
    setMonths(current => {
      const saved = current[month];
      if (saved?.entries !== entries || (failed && saved.storageFailed)) return current;
      return { ...current, [month]: { entries, edited: failed, storageFailed: failed } };
    });
  }, [key, month, entries, edited, legacyMonth]);

  const update: UpdateEntries = revise => {
    setMonths(current => {
      const draft = current[month] ?? stored;
      return { ...current, [month]: { ...draft, entries: revise(draft.entries), edited: true } };
    });
  };

  const storageFailed = active.storageFailed || Object.values(months).some(draft => draft?.storageFailed);
  return { entries, storageFailed, update };
}
