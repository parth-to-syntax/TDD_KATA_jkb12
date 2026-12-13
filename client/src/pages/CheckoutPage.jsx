import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Tag,
  Ticket,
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

export function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId');
  const { showToast } = useToast();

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
              Reference: <strong className="text-[#F4EFE6]">{confirmedBooking.booking_reference}</strong>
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
                <div className="flex justify-between text-[#B9C0B5]">
                  <span>Coupon ({confirmedBooking.applied_coupon_code})</span>
                  <span>-{formatPaise(confirmedBooking.coupon_discount_paise)}</span>
                </div>
              )}
              {confirmedBooking.payment_discount_paise > 0 && (
                <div className="flex justify-between text-[#B9C0B5]">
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

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-[#F4EFE6] border-b border-[#272B30] pb-5">
          Checkout
        </h1>

        {loading && !quoteData && (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#E66A3D]" />
            <p className="text-sm text-[#B9C0B5]">Calculating authoritative quote...</p>
          </div>
        )}

        {quoteData && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
            <div className="space-y-6 lg:col-span-7">
              {/* Order Summary */}
              <Card className="p-6">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-[#E66A3D]" />
                  Order Summary
                </h2>
                <div className="mt-4 space-y-2 text-sm">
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
              </Card>

              {/* Coupon Input */}
              <Card className="p-6">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Tag className="h-5 w-5 text-[#D7B56D]" />
                  Apply Coupon
                </h2>
                <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-2">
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

              {/* Simulated Bank Card Offers */}
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-[#D7B56D]" />
                    Bank Card Offers
                  </h2>
                  <span className="rounded-full bg-[#2A2F35] px-2.5 py-0.5 text-[11px] font-semibold text-[#B9C0B5]">
                    Simulated Demo
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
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
                            'w-full rounded-xl border p-4 text-left transition-colors cursor-pointer',
                            active
                              ? 'border-[#E66A3D] bg-[#E66A3D]/10'
                              : 'border-[#2E3339] bg-[#15181B] hover:border-[#3E454D]'
                          )}
                        >
                          <div className="flex justify-between text-sm font-bold">
                            <span>{offer.bank_name} ({offer.offer_code})</span>
                            <span className="text-[#D7B56D]">
                              Save {formatPaise(offer.computed_discount_paise)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#B9C0B5]">
                            {offer.description}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </Card>
            </div>

            {/* Price Breakdown & Confirm */}
            <Card className="p-6 lg:col-span-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold border-b border-[#272B30] pb-4">
                Price Breakdown
              </h2>

              <div className="mt-4 space-y-2.5 text-sm">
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
                  <span>Total Payable</span>
                  <span className="text-[#D7B56D]">
                    {formatPaise(quoteData.quote.finalAmountPaise)}
                  </span>
                </div>
              </div>

              <p className="mt-4 text-[11px] text-[#8C938B]">
                Simulated MVP payment: no real card details are collected or charged.
              </p>

              <Button
                disabled={confirming}
                onClick={handleConfirm}
                className="mt-5 w-full"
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
