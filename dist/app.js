const template = document.querySelector('#entry-template');
const storageNote = document.querySelector('[data-storage-note]');
const dollarFormatter = new Intl.NumberFormat('en-CA');
const unsavedLedgers = new Set();

function parseCents(value) {
  const text = value.trim();
  if (text === '') return 0n;

  const match = /^(-)?(?:(?:CA)?\$\s*)?(\d{1,3}(?:,\d{3})+|\d*)(?:\.(\d{0,2}))?$/.exec(text);
  if (!match) return null;

  const [, sign, dollars, fraction = ''] = match;
  if (!dollars && !fraction) return null;

  const cents = BigInt(dollars.replaceAll(',', '') || '0') * 100n + BigInt(fraction.padEnd(2, '0'));
  return sign ? -cents : cents;
}

function formatCents(cents) {
  const absolute = cents < 0n ? -cents : cents;
  const dollars = dollarFormatter.format(absolute / 100n);
  const fraction = (absolute % 100n).toString().padStart(2, '0');
  return `${cents < 0n ? '-' : ''}$${dollars}.${fraction}`;
}

function updateStorageNote() {
  const message = unsavedLedgers.size > 0
    ? 'This browser could not save your latest changes.'
    : 'Entries are saved in this browser.';
  if (storageNote.textContent !== message) storageNote.textContent = message;
}

function setupLedger(section) {
  const type = section.dataset.ledger;
  const isIncome = type === 'income';
  const descriptionLabel = isIncome ? 'Income source' : 'Expense';
  const rowLabel = isIncome ? 'income' : 'expense';
  const storageKey = `money-manager:v1:${type}`;
  const container = section.querySelector('[data-entries]');
  const emptyState = section.querySelector('[data-empty]');
  const addButton = section.querySelector('[data-add]');
  const total = section.querySelector('[data-total]');
  const rows = [];
  let nextId = 0;

  function refreshTotal() {
    const cents = rows.reduce((sum, row) => sum + (parseCents(row.amount.value) ?? 0n), 0n);
    const formatted = formatCents(cents);
    if (total.value !== formatted) total.value = formatted;
    emptyState.hidden = rows.length > 0;
  }

  function save() {
    const entries = rows.map(({ description, amount }) => ({
      description: description.value,
      amount: amount.value,
    }));

    try {
      localStorage.setItem(storageKey, JSON.stringify(entries));
      unsavedLedgers.delete(type);
    } catch {
      unsavedLedgers.add(type);
    }
    updateStorageNote();
  }

  function updateLabel(row, index) {
    const number = index + 1;
    row.description.setAttribute('aria-label', `${descriptionLabel} ${number}`);
    row.amount.setAttribute('aria-label', `${rowLabel} amount ${number} in Canadian dollars`);
    row.remove.setAttribute('aria-label', `Remove ${rowLabel} row ${number}`);
  }

  function appendRow(entry = {}) {
    const element = template.content.firstElementChild.cloneNode(true);
    const description = element.querySelector('[data-description]');
    const amount = element.querySelector('[data-amount]');
    const remove = element.querySelector('[data-remove]');
    const error = element.querySelector('.amount-error');
    const row = { description, amount, remove };

    description.placeholder = isIncome ? 'Source' : 'Expense';
    if (typeof entry?.description === 'string') description.value = entry.description;
    if (typeof entry?.amount === 'string') amount.value = entry.amount;
    error.id = `${type}-amount-error-${nextId++}`;

    function validateAmount() {
      const invalid = parseCents(amount.value) === null;
      amount.setAttribute('aria-invalid', String(invalid));
      if (invalid) {
        amount.setAttribute('aria-describedby', error.id);
      } else {
        amount.removeAttribute('aria-describedby');
      }
      error.hidden = !invalid;
    }

    description.addEventListener('input', save);
    amount.addEventListener('input', () => {
      validateAmount();
      refreshTotal();
      save();
    });
    remove.addEventListener('click', () => {
      const index = rows.indexOf(row);
      rows.splice(index, 1);
      element.remove();
      rows.forEach(updateLabel);
      refreshTotal();
      save();
      (rows[index]?.description ?? rows[index - 1]?.description ?? addButton).focus();
    });

    validateAmount();
    updateLabel(row, rows.length);
    rows.push(row);
    container.append(element);
    return description;
  }

  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    unsavedLedgers.add(type);
    updateStorageNote();
  }

  let entries;
  try {
    entries = JSON.parse(saved ?? 'null');
  } catch {
    entries = null;
  }

  if (Array.isArray(entries)) {
    entries.forEach(appendRow);
  } else {
    appendRow();
  }
  refreshTotal();

  addButton.addEventListener('click', () => {
    appendRow().focus();
    refreshTotal();
    save();
  });
}

document.querySelectorAll('[data-ledger]').forEach(setupLedger);
