/**
 * Authoritative backend pricing calculator using integer paise.
 * Tax basis: configurable taxRateBps (basis points, e.g. 1800 = 18.00%)
 * applied to (subtotalPaise + convenienceFeePaise).
 * Note: Actual GST treatment & rate must be validated for production.
 */

export function rupeesToPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

export function paiseToRupees(paise) {
  return Number((paise / 100).toFixed(2));
}

export function computeDiscountPaise({
  subtotalPaise,
  discountType,
  discountValue,
  maxDiscountPaise,
}) {
  if (subtotalPaise <= 0) return 0;
  let discount = 0;
  if (discountType === 'FIXED') {
    discount = Number(discountValue);
  } else if (discountType === 'PERCENTAGE') {
    discount = Math.round((subtotalPaise * Number(discountValue)) / 100);
  }
  if (maxDiscountPaise !== null && maxDiscountPaise !== undefined) {
    discount = Math.min(discount, Number(maxDiscountPaise));
  }
  return Math.max(0, Math.min(discount, subtotalPaise));
}

export function calculateCheckoutQuote({
  seatPricesPaise,
  convenienceFeePaise = 5000,
  taxRateBps = 1800,
  couponDiscountPaise = 0,
  paymentDiscountPaise = 0,
}) {
  const subtotalPaise = seatPricesPaise.reduce((sum, p) => sum + Math.round(p), 0);
  const taxableAmountPaise = subtotalPaise + convenienceFeePaise;
  const taxAmountPaise = Math.round((taxableAmountPaise * taxRateBps) / 10000);
  const grossTotalPaise = taxableAmountPaise + taxAmountPaise;
  const totalDiscountsPaise = couponDiscountPaise + paymentDiscountPaise;
  const finalAmountPaise = Math.max(0, grossTotalPaise - totalDiscountsPaise);

  return {
    subtotalPaise,
    convenienceFeePaise,
    taxRateBps,
    taxAmountPaise,
    couponDiscountPaise,
    paymentDiscountPaise,
    finalAmountPaise,
    currency: 'INR',
  };
}
