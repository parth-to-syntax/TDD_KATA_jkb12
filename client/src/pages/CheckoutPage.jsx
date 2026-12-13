import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Printer,
  QrCode,
  Smartphone,
  Tag,
  Ticket,
  Wallet,
} from 'lucide-react';
import QRCode from 'qrcode';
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
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(`Pay Rs ${rupees}`, {
      width: 180,
      margin: 1,
      color: { dark: '#080808', light: '#F5F5F5' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [rupees]);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl border border-[#292929] bg-[#111111] p-4">
      <div className="rounded-xl bg-[#F5F5F5] p-2 shrink-0">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`QR code to Pay Rs ${rupees}`}
            className="h-32 w-32 rounded-lg"
          />
        ) : (
          <div className="h-32 w-32 flex items-center justify-center text-xs text-[#080808]">
            Generating QR...
          </div>
        )}
      </div>
      <div className="text-center sm:text-left">
        <p className="text-sm font-bold text-[#F5F5F5] flex items-center justify-center sm:justify-start gap-2">
          <Smartphone className="h-4 w-4 text-[#F5F5F5]" />
          Scan QR to Pay
        </p>
        <p className="mt-1 text-xs text-[#929292]">
          Payable Amount:{' '}
          <strong className="text-[#E5E5E5]">Rs {rupees}</strong>
        </p>
        <p className="mt-2 text-[11px] text-[#929292]">
          Scanning this QR displays &ldquo;Pay Rs {rupees}&rdquo;. Click Confirm Booking to complete.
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
      <div className="min-h-screen flex flex-col bg-[#080808] text-[#F5F5F5]">
        <Navbar />
        <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
          <Card className="p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#E5E5E5]" />
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#E5E5E5]">
              Booking Confirmed
            </p>
            <h1 className="mt-2 text-2xl font-bold text-[#F5F5F5]">
              {confirmedBooking.event_name}
            </h1>
            <p className="mt-2 font-mono text-sm text-[#929292]">
              Reference:{' '}
              <strong className="text-[#F5F5F5]">
                {confirmedBooking.booking_reference}
              </strong>
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {confirmedBooking.seats?.map((s) => (
                <span
                  key={s.seat_id}
                  className="rounded-lg border border-[#F5F5F5]/40 bg-[#F5F5F5]/15 px-3 py-1 text-xs font-semibold"
                >
                  {s.seat_code}
                </span>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-[#292929] bg-[#111111] p-4 text-left text-sm space-y-2">
              <div className="flex justify-between text-[#929292]">
                <span>Subtotal</span>
                <span>{formatPaise(confirmedBooking.subtotal_paise)}</span>
              </div>
              <div className="flex justify-between text-[#929292]">
                <span>Convenience Fee</span>
                <span>{formatPaise(confirmedBooking.convenience_fee_paise)}</span>
              </div>
              <div className="flex justify-between text-[#929292]">
                <span>GST ({(confirmedBooking.tax_rate_bps / 100).toFixed(0)}%)</span>
                <span>{formatPaise(confirmedBooking.tax_amount_paise)}</span>
              </div>
              {confirmedBooking.coupon_discount_paise > 0 && (
                <div className="flex justify-between text-[#E5E5E5]">
                  <span>Coupon ({confirmedBooking.applied_coupon_code})</span>
                  <span>-{formatPaise(confirmedBooking.coupon_discount_paise)}</span>
                </div>
              )}
              {confirmedBooking.payment_discount_paise > 0 && (
                <div className="flex justify-between text-[#E5E5E5]">
                  <span>Bank Offer ({confirmedBooking.applied_offer_code})</span>
                  <span>-{formatPaise(confirmedBooking.payment_discount_paise)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#292929] pt-2 font-bold text-[#E5E5E5]">
                <span>Total Paid (Simulated)</span>
                <span>{formatPaise(confirmedBooking.final_amount_paise)}</span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3 no-print">
              <Button
                variant="secondary"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </Button>
              <Link
                to="/bookings"
                className="rounded-xl bg-[#F5F5F5] px-5 py-2.5 text-sm font-semibold text-[#080808] hover:bg-[#E5E5E5]"
              >
                View My Bookings
              </Link>
              <Link
                to="/"
                className="rounded-xl border border-[#292929] bg-[#181818] px-5 py-2.5 text-sm font-semibold text-[#F5F5F5] hover:bg-[#2C3137]"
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
    <div className="min-h-screen flex flex-col bg-[#080808] text-[#F5F5F5]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-[#292929] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl font-bold text-[#F5F5F5]">
            Checkout &amp; Payment
          </h1>
          <ol className="flex items-center gap-2 text-xs font-semibold">
            <li className="rounded-full bg-[#181818] px-3 py-1 text-[#929292]">
              1. Cart Holds
            </li>
            <li className="text-[#4B5158]">→</li>
            <li className="rounded-full bg-[#F5F5F5] px-3 py-1 text-[#080808]">
              2. Payment &amp; Offers
            </li>
            <li className="text-[#4B5158]">→</li>
            <li className="rounded-full bg-[#181818] px-3 py-1 text-[#737373]">
              3. Confirmed
            </li>
          </ol>
        </div>

        {loading && !quoteData && (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#F5F5F5]" />
            <p className="text-sm text-[#929292]">Calculating authoritative quote...</p>
          </div>
        )}

        {quoteData && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
            {/* Left: Payment Methods + Coupons */}
            <div className="space-y-6 lg:col-span-7">
              <Card className="overflow-hidden">
                <div className="border-b border-[#292929] px-6 py-4">
                  <h2 className="text-lg font-bold">Payment Options</h2>
                </div>
                <div className="grid sm:grid-cols-12">
                  {/* Method Tabs */}
                  <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-[#292929] bg-[#111111]">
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
                              ? 'border-[#F5F5F5] bg-[#111111] text-[#F5F5F5]'
                              : 'border-transparent text-[#929292] hover:bg-[#1B1F23]'
                          )}
                        >
                          <Icon className="h-4 w-4 text-[#E5E5E5]" />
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
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#E5E5E5]">
                          Eligible Bank Card Offers (Demo)
                        </p>
                        {quoteData.eligibleOffers?.length === 0 ? (
                          <p className="text-xs text-[#929292]">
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
                                    ? 'border-[#F5F5F5] bg-[#F5F5F5]/10'
                                    : 'border-[#292929] bg-[#111111] hover:border-[#3E454D]'
                                )}
                              >
                                <div className="flex justify-between text-xs font-bold">
                                  <span>
                                    {offer.bank_name} ({offer.offer_code})
                                  </span>
                                  <span className="text-[#E5E5E5]">
                                    Save {formatPaise(offer.computed_discount_paise)}
                                  </span>
                                </div>
                                <p className="mt-1 text-[11px] text-[#929292]">
                                  {offer.description}
                                </p>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}

                    {paymentMethod !== 'UPI' && paymentMethod !== 'CARD' && (
                      <div className="rounded-xl border border-[#292929] bg-[#111111] p-4 text-xs text-[#929292]">
                        <p className="font-semibold text-[#F5F5F5]">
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
                  <Tag className="h-4 w-4 text-[#E5E5E5]" />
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
                  <p className="mt-2 text-xs text-[#E5E5E5]">{couponMessage}</p>
                )}
              </Card>
            </div>

            {/* Right: Order Summary & Price Breakdown */}
            <Card className="p-6 lg:col-span-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold flex items-center gap-2 border-b border-[#292929] pb-4">
                <Ticket className="h-5 w-5 text-[#F5F5F5]" />
                Order Summary
              </h2>

              <div className="mt-4 space-y-2 text-xs">
                {quoteData.holds.map((h) => (
                  <div
                    key={h.hold_id}
                    className="flex justify-between text-[#929292]"
                  >
                    <span>
                      {h.seat_code} ({h.section_name})
                    </span>
                    <span className="font-semibold text-[#F5F5F5]">
                      ₹{Number(h.seat_price).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-[#292929] pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#929292]">
                  <span>Ticket Subtotal</span>
                  <span>{formatPaise(quoteData.quote.subtotalPaise)}</span>
                </div>
                <div className="flex justify-between text-[#929292]">
                  <span>Convenience Fee</span>
                  <span>{formatPaise(quoteData.quote.convenienceFeePaise)}</span>
                </div>
                <div className="flex justify-between text-[#929292]">
                  <span>GST ({(quoteData.quote.taxRateBps / 100).toFixed(0)}%)</span>
                  <span>{formatPaise(quoteData.quote.taxAmountPaise)}</span>
                </div>
                {quoteData.quote.couponDiscountPaise > 0 && (
                  <div className="flex justify-between text-[#E5E5E5]">
                    <span>Coupon Discount</span>
                    <span>-{formatPaise(quoteData.quote.couponDiscountPaise)}</span>
                  </div>
                )}
                {quoteData.quote.paymentDiscountPaise > 0 && (
                  <div className="flex justify-between text-[#E5E5E5]">
                    <span>Bank Offer Discount</span>
                    <span>-{formatPaise(quoteData.quote.paymentDiscountPaise)}</span>
                  </div>
                )}

                <div className="flex justify-between border-t border-[#292929] pt-4 text-lg font-bold text-[#F5F5F5]">
                  <span>Amount Payable</span>
                  <span className="text-[#E5E5E5]">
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
