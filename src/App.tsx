import { useState } from 'react';
import { Ledger } from './Ledger';
import { MonthPicker } from './MonthPicker';
import { formatCents, totalCents } from './money';
import { saveSelectedMonth } from './months';
import type { MonthSettings } from './months';
import { useLedger } from './useLedger';

export function App({ monthSettings }: { monthSettings: MonthSettings }) {
  const { legacyMonth } = monthSettings;
  const [selectedMonth, setSelectedMonth] = useState(monthSettings.selectedMonth);
  const [monthSaveFailed, setMonthSaveFailed] = useState(monthSettings.storageFailed);
  const income = useLedger('income', selectedMonth, legacyMonth);
  const expenses = useLedger('expenses', selectedMonth, legacyMonth);
  const incomeTotal = totalCents(income.entries);
  const expensesTotal = totalCents(expenses.entries);
  const balance = incomeTotal - expensesTotal;
  const storageFailed = monthSaveFailed || income.storageFailed || expenses.storageFailed;

  function selectMonth(month: string) {
    setSelectedMonth(month);
    setMonthSaveFailed(!saveSelectedMonth(month, legacyMonth));
  }

  return (
    <>
      <header className="masthead">
        <div className="masthead-inner layout">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true"><span className="wallet-icon" /></span>
            <h1>Money Manager</h1>
          </div>
          <MonthPicker selectedMonth={selectedMonth} onChange={selectMonth} />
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
          <Ledger kind="income" key={`income-${selectedMonth}`} entries={income.entries} total={incomeTotal} update={income.update} />
          <Ledger kind="expenses" key={`expenses-${selectedMonth}`} entries={expenses.entries} total={expensesTotal} update={expenses.update} />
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
