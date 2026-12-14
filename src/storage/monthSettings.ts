const selectedMonthKey = 'money-manager:v2:selected-month';
const legacyMonthKey = 'money-manager:v2:legacy-month';

export const legacyLedgerKeys = {
  income: 'money-manager:v1:income',
  expenses: 'money-manager:v1:expenses',
};

export interface MonthSettings {
  selectedMonth: string;
  legacyMonth: string | null;
  storageFailed: boolean;
}

function isMonth(value: string | null): value is string {
  return value !== null && /^(?!0000)\d{4}-(?:0[1-9]|1[0-2])$/.test(value);
}

export function rememberLegacyMonth(month: string) {
  if (!isMonth(localStorage.getItem(legacyMonthKey))) {
    localStorage.setItem(legacyMonthKey, month);
  }
}

export function loadMonthSettings(now = new Date()): MonthSettings {
  const year = String(now.getFullYear()).padStart(4, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const currentMonth = `${year}-${month}`;
  let selectedMonth = currentMonth;
  let legacyMonth: string | null = null;

  try {
    const savedSelection = localStorage.getItem(selectedMonthKey);
    if (isMonth(savedSelection)) selectedMonth = savedSelection;

    const savedLegacyMonth = localStorage.getItem(legacyMonthKey);
    if (isMonth(savedLegacyMonth)) {
      legacyMonth = savedLegacyMonth;
    } else if (Object.values(legacyLedgerKeys).some(key => localStorage.getItem(key) !== null)) {
      legacyMonth = currentMonth;
      rememberLegacyMonth(legacyMonth);
    }

    return { selectedMonth, legacyMonth, storageFailed: false };
  } catch {
    return { selectedMonth, legacyMonth, storageFailed: true };
  }
}

export function saveSelectedMonth(month: string, legacyMonth: string | null): boolean {
  try {
    if (legacyMonth) rememberLegacyMonth(legacyMonth);
    localStorage.setItem(selectedMonthKey, month);
    return true;
  } catch {
    return false;
  }
}
