import { describe, expect, it } from 'vitest';
import { calculateCheckoutQuote } from '../src/services/pricingService.js';

describe('PricingService (integer paise)', () => {
  it('calculates subtotal, convenience fee, 18% tax on (subtotal + fee), coupon discount, and final amount', () => {
    const quote = calculateCheckoutQuote({
      seatPricesPaise: [200000, 200000], // 2 x ₹2,000
      convenienceFeePaise: 10000, // ₹100
      taxRateBps: 1800, // 18%
      couponDiscountPaise: 50000, // ₹500
      paymentDiscountPaise: 0,
    });

    expect(quote.subtotalPaise).toBe(400000);
    expect(quote.convenienceFeePaise).toBe(10000);
    expect(quote.taxRateBps).toBe(1800);
    expect(quote.taxAmountPaise).toBe(73800); // 18% of 410000 = 73800 (₹738)
    expect(quote.couponDiscountPaise).toBe(50000);
    expect(quote.paymentDiscountPaise).toBe(0);
    expect(quote.finalAmountPaise).toBe(433800); // ₹4,338
  });

  it('never produces negative final amount when discounts exceed total', () => {
    const quote = calculateCheckoutQuote({
      seatPricesPaise: [50000], // ₹500
      convenienceFeePaise: 5000, // ₹50
      taxRateBps: 1800,
      couponDiscountPaise: 100000,
      paymentDiscountPaise: 50000,
    });

    expect(quote.finalAmountPaise).toBe(0);
  });

  it('uses integer paise with no floating point drift', () => {
    const quote = calculateCheckoutQuote({
      seatPricesPaise: [149900, 149900, 149900],
      convenienceFeePaise: 5000,
      taxRateBps: 1800,
      couponDiscountPaise: 0,
      paymentDiscountPaise: 0,
    });

    expect(Number.isInteger(quote.subtotalPaise)).toBe(true);
    expect(Number.isInteger(quote.taxAmountPaise)).toBe(true);
    expect(Number.isInteger(quote.finalAmountPaise)).toBe(true);
  });
});
