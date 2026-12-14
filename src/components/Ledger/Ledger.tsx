import { useLayoutEffect, useRef } from 'react';
import type { Entry, EntryDraft, UpdateEntries } from '../../hooks/useLedger';
import { formatCents, parseCents } from '../../utils/money';
import { ExpenseCategoryField } from '../ExpenseCategoryField/ExpenseCategoryField';
import styles from './Ledger.module.scss';

const labels = {
  income: { title: 'Income', item: 'income', column: 'Income Source', placeholder: 'Source' },
  expenses: { title: 'Expenses', item: 'expense', column: 'Expense', placeholder: 'Expense' },
};

interface LedgerRows {
  entries: Entry[];
  total: bigint;
  update: UpdateEntries;
}

type LedgerProps = LedgerRows & (
  | { kind: 'income' }
  | { kind: 'expenses'; categories: { names: string[]; remember: (name: string) => string } }
);

export function Ledger(props: LedgerProps) {
  const { kind, entries, total, update } = props;
  const categories = props.kind === 'expenses' ? props.categories : null;
  const { title, item, column, placeholder } = labels[kind];
  const focusTarget = useRef<string | null>(null);
  const addId = `${kind}-add`;
  const descriptionId = (id: string) => `${kind}-description-${id}`;

  useLayoutEffect(() => {
    if (focusTarget.current === null) return;
    document.getElementById(focusTarget.current)?.focus();
    focusTarget.current = null;
  }, [entries]);

  function addRow() {
    const id = crypto.randomUUID();
    focusTarget.current = descriptionId(id);
    update(rows => [...rows, { id, description: '', amount: '' }]);
  }

  function removeRow(index: number) {
    const next = entries[index + 1] ?? entries[index - 1];
    const id = entries[index].id;
    focusTarget.current = next ? descriptionId(next.id) : addId;
    update(rows => rows.filter(row => row.id !== id));
  }

  function editRow(id: string, field: keyof EntryDraft, value: string) {
    update(rows => rows.map(row => row.id === id ? { ...row, [field]: value } : row));
  }

  return (
    <section className={`${styles.ledger} ${styles[kind]}`} aria-labelledby={`${kind}-title`}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.icon} aria-hidden="true" />
          <h2 className={styles.title} id={`${kind}-title`}>{title}</h2>
        </div>
        <button className={styles.addButton} id={addId} type="button" onClick={addRow}>
          <span className={styles.plusIcon} aria-hidden="true" /> Add {item}
        </button>
      </header>
      <div className={styles.content}>
        <div className={styles.columns} aria-hidden="true">
          <span>{column}</span>
          <span>CA $ amount</span>
          {categories && <span className={styles.categoryHeading}>Expense category</span>}
        </div>
        <div className={styles.entries}>
          {entries.map(({ id, description, amount, category = '' }, index) => {
            const invalid = parseCents(amount) === null;
            const errorId = `${kind}-amount-error-${id}`;
            const number = index + 1;

            return (
              <div className={styles.entry} key={id}>
                <input
                  id={descriptionId(id)}
                  aria-label={`${column} ${number}`}
                  type="text"
                  autoComplete="off"
                  placeholder={placeholder}
                  value={description}
                  onChange={event => editRow(id, 'description', event.currentTarget.value)}
                />
                <input
                  className={styles.amount}
                  aria-label={`${item} amount ${number} in Canadian dollars`}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? errorId : undefined}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="$ amount"
                  value={amount}
                  onChange={event => editRow(id, 'amount', event.currentTarget.value)}
                />
                {categories && (
                  <div className={styles.category}>
                    <ExpenseCategoryField
                      row={number}
                      value={category}
                      categories={categories.names}
                      onChange={value => editRow(id, 'category', value)}
                      onCommit={value => {
                        const name = categories.remember(value);
                        if (name !== category) editRow(id, 'category', name);
                      }}
                    />
                  </div>
                )}
                <button
                  className={styles.removeButton}
                  aria-label={`Remove ${item} row ${number}`}
                  type="button"
                  onClick={() => removeRow(index)}
                >
                  <span className={styles.removeIcon} aria-hidden="true" />
                </button>
                {invalid && <p className={styles.amountError} id={errorId}>Enter a dollar amount with up to two decimal places.</p>}
              </div>
            );
          })}
        </div>
        {entries.length === 0 && <p className={styles.emptyState}>No {item} entries</p>}
      </div>
      <div className={styles.total}>
        <span id={`${kind}-total`}>Total {kind}</span>
        <output className={styles.totalValue} aria-labelledby={`${kind}-total`}>{formatCents(total)}</output>
      </div>
    </section>
  );
}
