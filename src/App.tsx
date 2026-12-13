import { Ledger } from './Ledger';
import { formatCents, totalCents } from './money';
import { useLedger } from './useLedger';

export function App() {
  const income = useLedger('income');
  const expenses = useLedger('expenses');
  const incomeTotal = totalCents(income.entries);
  const expensesTotal = totalCents(expenses.entries);
  const balance = incomeTotal - expensesTotal;
  const storageFailed = income.storageFailed || expenses.storageFailed;

  return (
    <>
      <header className="masthead">
        <div className="masthead-inner layout">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true"><span className="wallet-icon" /></span>
            <h1>Money Manager</h1>
          </div>
          <div className="balance-summary">
            <span className="balance-label" id="balance-label">
              Balance <span className="currency" aria-label="Canadian dollars">CAD</span>
            </span>
            <output
              className={`balance-value${balance < 0n ? ' negative' : ''}`}
              aria-labelledby="balance-label"
              aria-live="off"
            >
              {formatCents(balance)}
            </output>
          </div>
        </div>
      </header>

      <main className="layout">
        <div className="ledgers">
          <Ledger kind="income" entries={income.entries} total={incomeTotal} update={income.update} />
          <Ledger kind="expenses" entries={expenses.entries} total={expensesTotal} update={expenses.update} />
        </div>
        <p className="storage-note" role="status">
          <span className="device-icon" aria-hidden="true" />
          <span>{storageFailed
            ? 'This browser could not save your latest changes.'
            : 'Entries are saved in this browser.'}
          </span>
        </p>
      </main>
    </>
  );
}
