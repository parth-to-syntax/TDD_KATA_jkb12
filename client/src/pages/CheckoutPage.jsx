import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  QrCode,
  Smartphone,
  Tag,
  Ticket,
  Wallet,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { useToast } from '../context/ToastContext';
import {
  confirmCheckout,
  fetchCheckoutQuote,
  formatPaise,
} from '../lib/checkoutApi';
import { cn } from '../lib/utils';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'Pay by any UPI App', icon: QrCode },
  { id: 'CARD', label: 'Debit / Credit Card', icon: CreditCard },
  { id: 'WALLET', label: 'Mobile Wallets', icon: Wallet },
  { id: 'NETBANKING', label: 'Net Banking', icon: Building2 },
  { id: 'PAYLATER', label: 'Pay Later', icon: Clock },
];

function SimulatedUpiQr({ amountPaise }) {
  const rupees = (Number(amountPaise || 0) / 100).toFixed(2);
  // Deterministic SVG QR-like matrix for demo display
  const cells = [];
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
      const isFilled = isCorner || (r * 7 + c * 13 + Math.round(amountPaise)) % 3 === 0;
      if (isFilled) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c * 10 + 10}
            y={r * 10 + 10}
            width="8"
            height="8"
            rx="1.5"
            fill="#171A1D"
          />
        );
      }
    }
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl border border-[#2E3339] bg-[#15181B] p-4">
      <div className="rounded-xl bg-[#F4EFE6] p-2.5 shrink-0">
        <svg viewBox="0 0 130 130" className="h-28 w-28" aria-label="UPI QR Code">
          {cells}
        </svg>
      </div>
      <div className="text-center sm:text-left">
        <p className="text-sm font-bold text-[#F4EFE6] flex items-center justify-center sm:justify-start gap-2">
          <Smartphone className="h-4 w-4 text-[#E66A3D]" />
          Scan QR with any UPI App
        </p>
        <p className="mt-1 text-xs text-[#B9C0B5]">
          GPay, PhonePe, Paytm, or BHIM · Amount:{' '}
          <strong className="text-[#D7B56D]">₹{rupees}</strong>
        </p>
        <p className="mt-2 text-[11px] text-[#8C938B]">
          Simulated UPI QR for demonstration. Click Confirm Booking to complete.
        </p>
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId');
  const { showToast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [selectedOfferCode, setSelectedOfferCode] = useState('');
  const [quoteData, setQuoteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [couponMessage, setCouponMessage] = useState('');

  const loadQuote = useCallback(
    async (coupon = appliedCouponCode, offer = selectedOfferCode) => {
      setLoading(true);
      try {
        const data = await fetchCheckoutQuote({
          eventId,
          couponCode: coupon || undefined,
          offerCode: offer || undefined,
        });
        setQuoteData(data);
      } catch (err) {
        showToast({
          title: 'Checkout Quote Error',
          description: err.message,
          variant: 'error',
        });
      } finally {
        setLoading(false);
      }
    },
    [eventId, appliedCouponCode, selectedOfferCode, showToast]
  );

  useEffect(() => {
    loadQuote();
  }, [loadQuote]);

  async function handleApplyCoupon(e) {
    e.preventDefault();
    setCouponMessage('');
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    try {
      const data = await fetchCheckoutQuote({
        eventId,
        couponCode: code,
        offerCode: selectedOfferCode || undefined,
      });
      setQuoteData(data);
      setAppliedCouponCode(code);
      setCouponMessage(`Coupon ${code} applied!`);
    } catch (err) {
      setAppliedCouponCode('');
      setCouponMessage(err.message || 'Invalid coupon');
    }
  }

  async function handleSelectOffer(offerCode) {
    const next = selectedOfferCode === offerCode ? '' : offerCode;
    setSelectedOfferCode(next);
    await loadQuote(appliedCouponCode, next);
  }

  async function handleConfirm() {
    if (!quoteData?.holds?.length) return;
    setConfirming(true);
    try {
      const targetEventId = eventId || quoteData.holds[0].event_id;
      const res = await confirmCheckout({
        eventId: targetEventId,
        couponCode: appliedCouponCode || undefined,
        offerCode: selectedOfferCode || undefined,
      });
      setConfirmedBooking(res.booking);
      showToast({
        title: 'Booking Confirmed!',
        description: `Reference: ${res.booking.booking_reference}`,
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Confirmation Failed',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setConfirming(false);
    }
  }

  if (confirmedBooking) {
    return (
      <div className="min-h-screen flex flex-col bg-[#171A1D] text-[#F4EFE6]">
        <Navbar />
        <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
          <Card className="p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#D7B56D]" />
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#D7B56D]">
              Booking Confirmed
            </p>
            <h1 className="mt-2 text-2xl font-bold text-[#F4EFE6]">
              {confirmedBooking.event_name}
            </h1>
            <p className="mt-2 font-mono text-sm text-[#B9C0B5]">
              Reference:{' '}
              <strong className="text-[#F4EFE6]">
                {confirmedBooking.booking_reference}
              </strong>
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {confirmedBooking.seats?.map((s) => (
                <span
                  key={s.seat_id}
                  className="rounded-lg border border-[#E66A3D]/40 bg-[#E66A3D]/15 px-3 py-1 text-xs font-semibold"
                >
                  {s.seat_code}
                </span>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-[#272B30] bg-[#15181B] p-4 text-left text-sm space-y-2">
              <div className="flex justify-between text-[#B9C0B5]">
                <span>Subtotal</span>
                <span>{formatPaise(confirmedBooking.subtotal_paise)}</span>
              </div>
              <div className="flex justify-between text-[#B9C0B5]">
                <span>Convenience Fee</span>
                <span>{formatPaise(confirmedBooking.convenience_fee_paise)}</span>
              </div>
              <div className="flex justify-between text-[#B9C0B5]">
                <span>GST ({(confirmedBooking.tax_rate_bps / 100).toFixed(0)}%)</span>
                <span>{formatPaise(confirmedBooking.tax_amount_paise)}</span>
              </div>
              {confirmedBooking.coupon_discount_paise > 0 && (
                <div className="flex justify-between text-[#D7B56D]">
                  <span>Coupon ({confirmedBooking.applied_coupon_code})</span>
                  <span>-{formatPaise(confirmedBooking.coupon_discount_paise)}</span>
                </div>
              )}
              {confirmedBooking.payment_discount_paise > 0 && (
                <div className="flex justify-between text-[#D7B56D]">
                  <span>Bank Offer ({confirmedBooking.applied_offer_code})</span>
                  <span>-{formatPaise(confirmedBooking.payment_discount_paise)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#272B30] pt-2 font-bold text-[#D7B56D]">
                <span>Total Paid (Simulated)</span>
                <span>{formatPaise(confirmedBooking.final_amount_paise)}</span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/bookings"
                className="rounded-xl bg-[#E66A3D] px-5 py-2.5 text-sm font-semibold text-[#171A1D] hover:bg-[#ed7b52]"
              >
                View My Bookings
              </Link>
              <Link
                to="/"
                className="rounded-xl border border-[#343A40] bg-[#23272C] px-5 py-2.5 text-sm font-semibold text-[#F4EFE6] hover:bg-[#2C3137]"
              >
                Discover More
              </Link>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#171A1D] text-[#F4EFE6]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-[#F4EFE6] border-b border-[#272B30] pb-5">
          Checkout &amp; Payment
        </h1>

        {loading && !quoteData && (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#E66A3D]" />
            <p className="text-sm text-[#B9C0B5]">Calculating authoritative quote...</p>
          </div>
        )}

        {quoteData && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
            {/* Left: Payment Methods + Coupons */}
            <div className="space-y-6 lg:col-span-7">
              <Card className="overflow-hidden">
                <div className="border-b border-[#272B30] px-6 py-4">
                  <h2 className="text-lg font-bold">Payment Options</h2>
                </div>
                <div className="grid sm:grid-cols-12">
                  {/* Method Tabs */}
                  <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-[#272B30] bg-[#15181B]">
                    {PAYMENT_METHODS.map((m) => {
                      const Icon = m.icon;
                      const active = paymentMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={cn(
                            'w-full flex items-center gap-3 px-4 py-3.5 text-left text-xs font-semibold border-l-2 transition-colors cursor-pointer',
                            active
                              ? 'border-[#E66A3D] bg-[#1E2226] text-[#F4EFE6]'
                              : 'border-transparent text-[#B9C0B5] hover:bg-[#1B1F23]'
                          )}
                        >
                          <Icon className="h-4 w-4 text-[#D7B56D]" />
                          {m.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Method Details */}
                  <div className="sm:col-span-7 p-5">
                    {paymentMethod === 'UPI' && (
                      <SimulatedUpiQr
                        amountPaise={quoteData.quote.finalAmountPaise}
                      />
                    )}

                    {paymentMethod === 'CARD' && (
                      <div className="space-y-2.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#D7B56D]">
                          Eligible Bank Card Offers (Demo)
                        </p>
                        {quoteData.eligibleOffers?.length === 0 ? (
                          <p className="text-xs text-[#B9C0B5]">
                            No bank offers eligible for this order amount.
                          </p>
                        ) : (
                          quoteData.eligibleOffers?.map((offer) => {
                            const active = selectedOfferCode === offer.offer_code;
                            return (
                              <button
                                key={offer.offer_id}
                                type="button"
                                onClick={() => handleSelectOffer(offer.offer_code)}
                                className={cn(
                                  'w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer',
                                  active
                                    ? 'border-[#E66A3D] bg-[#E66A3D]/10'
                                    : 'border-[#2E3339] bg-[#15181B] hover:border-[#3E454D]'
                                )}
                              >
                                <div className="flex justify-between text-xs font-bold">
                                  <span>
                                    {offer.bank_name} ({offer.offer_code})
                                  </span>
                                  <span className="text-[#D7B56D]">
                                    Save {formatPaise(offer.computed_discount_paise)}
                                  </span>
                                </div>
                                <p className="mt-1 text-[11px] text-[#B9C0B5]">
                                  {offer.description}
                                </p>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}

                    {paymentMethod !== 'UPI' && paymentMethod !== 'CARD' && (
                      <div className="rounded-xl border border-[#2E3339] bg-[#15181B] p-4 text-xs text-[#B9C0B5]">
                        <p className="font-semibold text-[#F4EFE6]">
                          {PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label}
                        </p>
                        <p className="mt-1.5">
                          Simulated MVP checkout option. Click Confirm Booking on the
                          right to complete your reservation.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              {/* Coupon Input */}
              <Card className="p-6">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Tag className="h-4 w-4 text-[#D7B56D]" />
                  Apply Coupon
                </h2>
                <form onSubmit={handleApplyCoupon} className="mt-3 flex gap-2">
                  <Input
                    placeholder="Enter coupon code (e.g. FIRST100, KATA10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <Button type="submit" variant="secondary">
                    Apply
                  </Button>
                </form>
                {couponMessage && (
                  <p className="mt-2 text-xs text-[#D7B56D]">{couponMessage}</p>
                )}
              </Card>
            </div>

            {/* Right: Order Summary & Price Breakdown */}
            <Card className="p-6 lg:col-span-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold flex items-center gap-2 border-b border-[#272B30] pb-4">
                <Ticket className="h-5 w-5 text-[#E66A3D]" />
                Order Summary
              </h2>

              <div className="mt-4 space-y-2 text-xs">
                {quoteData.holds.map((h) => (
                  <div
                    key={h.hold_id}
                    className="flex justify-between text-[#B9C0B5]"
                  >
                    <span>
                      {h.seat_code} ({h.section_name})
                    </span>
                    <span className="font-semibold text-[#F4EFE6]">
                      ₹{Number(h.seat_price).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-[#272B30] pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#B9C0B5]">
                  <span>Ticket Subtotal</span>
                  <span>{formatPaise(quoteData.quote.subtotalPaise)}</span>
                </div>
                <div className="flex justify-between text-[#B9C0B5]">
                  <span>Convenience Fee</span>
                  <span>{formatPaise(quoteData.quote.convenienceFeePaise)}</span>
                </div>
                <div className="flex justify-between text-[#B9C0B5]">
                  <span>GST ({(quoteData.quote.taxRateBps / 100).toFixed(0)}%)</span>
                  <span>{formatPaise(quoteData.quote.taxAmountPaise)}</span>
                </div>
                {quoteData.quote.couponDiscountPaise > 0 && (
                  <div className="flex justify-between text-[#D7B56D]">
                    <span>Coupon Discount</span>
                    <span>-{formatPaise(quoteData.quote.couponDiscountPaise)}</span>
                  </div>
                )}
                {quoteData.quote.paymentDiscountPaise > 0 && (
                  <div className="flex justify-between text-[#D7B56D]">
                    <span>Bank Offer Discount</span>
                    <span>-{formatPaise(quoteData.quote.paymentDiscountPaise)}</span>
                  </div>
                )}

                <div className="flex justify-between border-t border-[#272B30] pt-4 text-lg font-bold text-[#F4EFE6]">
                  <span>Amount Payable</span>
                  <span className="text-[#D7B56D]">
                    {formatPaise(quoteData.quote.finalAmountPaise)}
                  </span>
                </div>
              </div>

              <Button
                disabled={confirming}
                onClick={handleConfirm}
                className="mt-6 w-full"
                size="lg"
              >
                {confirming ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirming Booking...
                  </>
                ) : (
                  'Confirm Booking'
                )}
              </Button>
            </Card>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
