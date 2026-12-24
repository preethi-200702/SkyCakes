export const PAYMENT_METHOD_LABELS = {
  upi: 'UPI (Demo)',
  credit_card: 'Credit Card (Demo)',
  debit_card: 'Debit Card (Demo)',
  net_banking: 'Net Banking (Demo)',
  cod: 'Cash on Delivery',
  card: 'Card (Demo)',
  online: 'Online (Demo)',
};

export function formatPaymentMethod(method) {
  return PAYMENT_METHOD_LABELS[method] || method;
}

export function formatPaymentStatusLabel(paymentMethod, paymentStatus) {
  if (paymentMethod === 'cod') {
    if (paymentStatus === 'paid') return 'Cash on Delivery — Paid';
    if (paymentStatus === 'refunded') return 'Cash on Delivery — Refunded';
    return 'Cash on Delivery — Pending';
  }

  if (paymentStatus === 'paid') return 'Demo Payment — Successful';
  if (paymentStatus === 'failed') return 'Demo Payment — Failed';
  if (paymentStatus === 'refunded') return 'Demo Payment — Refunded';
  return 'Demo Payment — Pending';
}
