import { useState } from 'react';
import styles from './MonthPicker.module.scss';

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface MonthPickerProps {
  selectedMonth: string;
  onChange: (month: string) => void;
}

export function MonthPicker({ selectedMonth, onChange }: MonthPickerProps) {
  const [year, month] = selectedMonth.split('-');
  const [typedYear, setTypedYear] = useState(year);

  function changeYear(value: string) {
    if (!/^\d{0,4}$/.test(value)) return;
    setTypedYear(value);
    if (value.length === 4 && value !== '0000') onChange(`${value}-${month}`);
  }

  return (
    <div>
      <label className={styles.label} htmlFor="month-select">Month</label>
      <div className={styles.controls} role="group" aria-label="Reporting period">
        <span className={styles.monthField}>
          <select id="month-select" value={month} onChange={event => onChange(`${year}-${event.currentTarget.value}`)}>
            {monthNames.map((name, index) => (
              <option value={String(index + 1).padStart(2, '0')} key={name}>{name}</option>
            ))}
          </select>
        </span>
        <input
          aria-label="Year"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={typedYear}
          onChange={event => changeYear(event.currentTarget.value)}
          onBlur={() => setTypedYear(year)}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === 'Escape') event.currentTarget.blur();
          }}
        />
      </div>
    </div>
  );
}
