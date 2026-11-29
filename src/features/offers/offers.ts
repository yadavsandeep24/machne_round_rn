export type Offer = { id: string; title: string; detail: string };

export const OFFERS: readonly Offer[] = [
  { id: 'upi-cashback', title: '₹50 cashback on UPI', detail: 'First UPI payment above ₹500' },
  { id: 'card-emi', title: 'No-cost EMI on cards', detail: '3 and 6 month plans on orders above ₹3,000' },
  { id: 'bill-autopay', title: '2% off with bill autopay', detail: 'Electricity, broadband and mobile postpaid' },
  { id: 'gold-sip', title: 'Start a gold SIP from ₹100', detail: 'Digital gold, cancel any time' },
];
