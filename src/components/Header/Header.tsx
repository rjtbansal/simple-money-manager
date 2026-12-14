import { formatCents } from '../../utils/money';
import { MonthPicker } from '../MonthPicker/MonthPicker';
import styles from './Header.module.scss';

interface HeaderProps {
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  balance: bigint;
}

export function Header({ selectedMonth, onMonthChange, balance }: HeaderProps) {
  const balanceClass = balance < 0n ? `${styles.balanceValue} ${styles.negative}` : styles.balanceValue;

  return (
    <header className={styles.masthead}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true"><span className={styles.walletIcon} /></span>
          <h1 className={styles.title}>Money Manager</h1>
        </div>
        <div className={styles.monthSlot}>
          <MonthPicker selectedMonth={selectedMonth} onChange={onMonthChange} />
        </div>
        <div className={styles.balanceSummary}>
          <span className={styles.balanceLabel} id="balance-label">
            Balance <span className={styles.currency} aria-label="Canadian dollars">CAD</span>
          </span>
          <output className={balanceClass} aria-labelledby="balance-label" aria-live="off">
            {formatCents(balance)}
          </output>
        </div>
      </div>
    </header>
  );
}
