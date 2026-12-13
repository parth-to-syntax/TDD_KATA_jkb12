import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Loader2,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useToast } from '../context/ToastContext';
import { fetchMyHolds, formatPaise, releaseHold } from '../lib/checkoutApi';
import { formatEventDate, formatEventPrice } from '../lib/eventMedia';

function formatCountdown(ms) {
  if (ms <= 0) return '00:00';
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function CartPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [holds, setHolds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [releasingId, setReleasingId] = useState(null);

  const loadHolds = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMyHolds();
      setHolds(data);
    } catch (err) {
      showToast({
        title: 'Could not load cart',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHolds();
  }, [loadHolds]);

  useEffect(() => {
    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      setHolds((prev) => {
        const active = prev.filter((h) => new Date(h.expires_at).getTime() > current);
        if (active.length < prev.length) {
          showToast({
            title: 'Seat Hold Expired',
            description: 'One or more held seats expired and were released.',
            variant: 'info',
          });
        }
        return active;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [showToast]);

  async function handleRemove(hold) {
    setReleasingId(hold.hold_id);
    try {
      await releaseHold(hold.hold_id);
      setHolds((prev) => prev.filter((h) => h.hold_id !== hold.hold_id));
      showToast({
        title: 'Seat Released',
        description: `Seat ${hold.seat_code} has been removed from your cart.`,
        variant: 'info',
      });
    } catch (err) {
      showToast({
        title: 'Failed to release seat',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setReleasingId(null);
    }
  }

  const subtotalPaise = useMemo(
    () => holds.reduce((sum, h) => sum + Math.round(Number(h.seat_price) * 100), 0),
    [holds]
  );

  const earliestExpiry = useMemo(() => {
    if (holds.length === 0) return 0;
    return Math.min(...holds.map((h) => new Date(h.expires_at).getTime()));
  }, [holds]);

  const remainingMs = Math.max(0, earliestExpiry - now);

  return (
    <div className="min-h-screen flex flex-col bg-[#171A1D] text-[#F4EFE6]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#272B30] pb-6">
          <div>
            <h1 className="text-3xl font-bold text-[#F4EFE6]">Your Cart</h1>
            <p className="mt-1 text-sm text-[#B9C0B5]">
              Held seats are reserved for 10 minutes before returning to availability.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#343A40] bg-[#1E2226] px-4 py-2.5 text-sm font-semibold text-[#F4EFE6] hover:bg-[#262B30]"
          >
            <ArrowLeft className="h-4 w-4 text-[#E66A3D]" />
            Continue Browsing
          </Link>
        </div>

        {loading && (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#E66A3D]" />
            <p className="text-sm text-[#B9C0B5]">Loading your held seats...</p>
          </div>
        )}

        {!loading && holds.length === 0 && (
          <Card className="mt-8 p-10 text-center">
            <ShoppingCart className="mx-auto h-10 w-10 text-[#D7B56D]" />
            <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
            <p className="mt-2 text-sm text-[#B9C0B5]">
              Select seats on any upcoming event to hold them for checkout.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E66A3D] px-5 py-2.5 text-sm font-semibold text-[#171A1D] hover:bg-[#ed7b52]"
            >
              Discover Events
            </Link>
          </Card>
        )}

        {!loading && holds.length > 0 && (
          <div className="mt-8 space-y-6">
            {/* Hold Countdown Banner */}
            <div className="flex items-center justify-between rounded-2xl border border-[#D7B56D]/35 bg-[#D7B56D]/10 px-5 py-3.5 text-sm">
              <span className="inline-flex items-center gap-2 font-medium text-[#F4EFE6]">
                <Clock className="h-4 w-4 text-[#D7B56D]" />
                Seats held — complete checkout before timer expires
              </span>
              <span className="font-mono text-base font-bold text-[#D7B56D]">
                {formatCountdown(remainingMs)}
              </span>
            </div>

            <div className="space-y-3">
              {holds.map((hold) => (
                <Card
                  key={hold.hold_id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#D7B56D]">
                      {hold.event_name}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#F4EFE6]">
                      {hold.section_name} · Row {hold.row_label} · Seat {hold.seat_code}
                    </p>
                    <p className="mt-1 text-xs text-[#B9C0B5]">
                      {formatEventDate(hold.event_datetime)} · {hold.event_venue}
                      {hold.event_city ? `, ${hold.event_city}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="text-base font-bold text-[#F4EFE6]">
                      {formatEventPrice(hold.seat_price)}
                    </span>
                    <button
                      type="button"
                      disabled={releasingId === hold.hold_id}
                      onClick={() => handleRemove(hold)}
                      aria-label={`Remove seat ${hold.seat_code}`}
                      className="rounded-lg p-2 text-[#E66A3D] hover:bg-[#E66A3D]/10 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#B9C0B5]">
                  Ticket Subtotal ({holds.length} {holds.length === 1 ? 'seat' : 'seats'})
                </p>
                <p className="mt-1 text-2xl font-bold text-[#D7B56D]">
                  {formatPaise(subtotalPaise)}
                </p>
              </div>
              <Button
                size="lg"
                onClick={() =>
                  navigate(`/checkout?eventId=${holds[0].event_id}`)
                }
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
