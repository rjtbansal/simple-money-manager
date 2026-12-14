const dollarFormatter = new Intl.NumberFormat('en-CA');

export function parseCents(value: string): bigint | null {
  const text = value.trim();
  if (text === '') return 0n;

  const match = /^(-)?(?:(?:CA)?\$\s*)?(\d{1,3}(?:,\d{3})+|\d*)(?:\.(\d{0,2}))?$/.exec(text);
  if (!match) return null;

  const [, sign, dollars, fraction = ''] = match;
  if (!dollars && !fraction) return null;

  const cents = BigInt(dollars.replaceAll(',', '') || '0') * 100n + BigInt(fraction.padEnd(2, '0'));
  return sign ? -cents : cents;
}

export function formatCents(cents: bigint): string {
  const absolute = cents < 0n ? -cents : cents;
  const dollars = dollarFormatter.format(absolute / 100n);
  const fraction = (absolute % 100n).toString().padStart(2, '0');
  return `${cents < 0n ? '-' : ''}$${dollars}.${fraction}`;
}

export function totalCents(entries: ReadonlyArray<{ amount: string }>): bigint {
  return entries.reduce((sum, { amount }) => sum + (parseCents(amount) ?? 0n), 0n);
}
