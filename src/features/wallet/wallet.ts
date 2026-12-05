export const wallet = {
  holder: 'Asha Rao',
  balancePaise: 12_450_000,
  cardLast4: '4242',
  merchantVpa: 'asha.store@okbank',
} as const;

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

/** Paise to "₹1,24,500.00". Money stays an integer until display. */
export const formatInr = (paise: number) => inr.format(paise / 100);
