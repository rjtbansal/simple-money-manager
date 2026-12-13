import { useLayoutEffect, useState } from 'react';

export type LedgerKind = 'income' | 'expenses';
export type EntryDraft = { description: string; amount: string };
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
  };
}

function loadLedger(key: string): LedgerState {
  const initial: LedgerState = { entries: [readDraft(null, 0)], edited: false, storageFailed: false };
  let saved: string | null;
  try {
    saved = localStorage.getItem(key);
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

function saveLedger(key: string, entries: Entry[]): boolean {
  try {
    const drafts = entries.map(({ description, amount }) => ({ description, amount }));
    localStorage.setItem(key, JSON.stringify(drafts));
    return true;
  } catch {
    return false;
  }
}

export function useLedger(kind: LedgerKind) {
  const key = `money-manager:v1:${kind}`;
  const [state, setState] = useState(() => loadLedger(key));
  const { entries, edited, storageFailed } = state;

  useLayoutEffect(() => {
    if (!edited) return;
    const failed = !saveLedger(key, entries);
    setState(current => current.storageFailed === failed ? current : { ...current, storageFailed: failed });
  }, [key, entries, edited]);

  const update: UpdateEntries = revise => {
    setState(current => ({ ...current, entries: revise(current.entries), edited: true }));
  };

  return { entries, storageFailed, update };
}
