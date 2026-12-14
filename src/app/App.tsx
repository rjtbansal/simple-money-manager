import { useState } from 'react';
import { Header } from '../components/Header/Header';
import { Ledger } from '../components/Ledger/Ledger';
import { useExpenseCategories } from '../hooks/useExpenseCategories';
import { useLedger } from '../hooks/useLedger';
import { saveSelectedMonth } from '../storage/monthSettings';
import type { MonthSettings } from '../storage/monthSettings';
import { totalCents } from '../utils/money';
import styles from './App.module.scss';

export function App({ monthSettings }: { monthSettings: MonthSettings }) {
  const { legacyMonth } = monthSettings;
  const [selectedMonth, setSelectedMonth] = useState(monthSettings.selectedMonth);
  const [monthSaveFailed, setMonthSaveFailed] = useState(monthSettings.storageFailed);
  const income = useLedger('income', selectedMonth, legacyMonth);
  const expenses = useLedger('expenses', selectedMonth, legacyMonth);
  const expenseCategories = useExpenseCategories();
  const incomeTotal = totalCents(income.entries);
  const expensesTotal = totalCents(expenses.entries);
  const balance = incomeTotal - expensesTotal;
  const storageFailed = monthSaveFailed || income.storageFailed || expenses.storageFailed || expenseCategories.storageFailed;

  function selectMonth(month: string) {
    setSelectedMonth(month);
    setMonthSaveFailed(!saveSelectedMonth(month, legacyMonth));
  }

  return (
    <>
      <Header selectedMonth={selectedMonth} onMonthChange={selectMonth} balance={balance} />

      <main className={styles.main}>
        <div className={styles.ledgers}>
          <Ledger kind="income" key={`income-${selectedMonth}`} entries={income.entries} total={incomeTotal} update={income.update} />
          <Ledger
            kind="expenses"
            key={`expenses-${selectedMonth}`}
            entries={expenses.entries}
            total={expensesTotal}
            update={expenses.update}
            categories={expenseCategories}
          />
        </div>
        <p className={styles.storageNote} role="status">
          <span className={styles.deviceIcon} aria-hidden="true" />
          <span>{storageFailed
            ? 'This browser could not save your latest changes.'
            : 'Entries are saved in this browser.'}
          </span>
        </p>
      </main>
    </>
  );
}
