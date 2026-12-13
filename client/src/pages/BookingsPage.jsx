import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Loader2,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useToast } from '../context/ToastContext';
import { cancelBooking, fetchMyBookings } from '../lib/bookingsApi';
import { formatEventDate, formatEventPrice } from '../lib/eventMedia';
import { cn } from '../lib/utils';

export function BookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Unable to load your bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleCancel(booking) {
    if (!window.confirm(`Cancel your booking for "${booking.event_name}"?`)) {
      return;
    }
    setCancellingId(booking.booking_id);
    try {
      await cancelBooking(booking.booking_id);
      showToast({
        title: 'Booking Cancelled',
        description: 'Your seats have been released back to availability.',
        variant: 'info',
      });
      await loadBookings();
    } catch (err) {
      showToast({
        title: 'Cancellation Failed',
        description: err.message || 'Could not cancel booking.',
        variant: 'error',
      });
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#171A1D] text-[#F4EFE6]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#272B30] pb-6">
          <div>
            <h1 className="text-3xl font-bold text-[#F4EFE6]">My Bookings</h1>
            <p className="mt-1 text-sm text-[#B9C0B5]">
              View your confirmed tickets, seat numbers, and manage cancellations.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#343A40] bg-[#1E2226] px-4 py-2.5 text-sm font-semibold text-[#F4EFE6] hover:bg-[#262B30]"
          >
            <ArrowLeft className="h-4 w-4 text-[#E66A3D]" />
            Discover Events
          </Link>
        </div>

        {loading && (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#E66A3D]" />
            <p className="text-sm text-[#B9C0B5]">Loading your bookings...</p>
          </div>
        )}

        {!loading && error && (
          <Card className="mt-8 p-8 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-[#E66A3D]" />
            <p className="mt-3 text-sm text-[#B9C0B5]">{error}</p>
            <Button onClick={loadBookings} variant="secondary" className="mt-4">
              Retry
            </Button>
          </Card>
        )}

        {!loading && !error && bookings.length === 0 && (
          <Card className="mt-8 p-10 text-center">
            <Ticket className="mx-auto h-10 w-10 text-[#D7B56D]" />
            <h2 className="mt-4 text-xl font-bold">No bookings yet</h2>
            <p className="mt-2 text-sm text-[#B9C0B5]">
              Explore upcoming concerts, sports, theatre, and conferences to book your seats.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E66A3D] px-5 py-2.5 text-sm font-semibold text-[#171A1D] hover:bg-[#ed7b52]"
            >
              Browse Events
            </Link>
          </Card>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="mt-8 space-y-4">
            {bookings.map((booking) => {
              const isCancelled = booking.status === 'CANCELLED';
              const isPast = new Date(booking.event_datetime).getTime() <= Date.now();

              return (
                <Card key={booking.booking_id} className="p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                            isCancelled
                              ? 'bg-[#2A2F35] text-[#8C938B]'
                              : 'bg-[#D7B56D]/15 text-[#D7B56D]'
                          )}
                        >
                          {booking.status}
                        </span>
                        <span className="text-xs text-[#B9C0B5]">
                          {booking.event_category}
                        </span>
                      </div>

                      <h2 className="mt-2 text-xl font-bold text-[#F4EFE6]">
                        {booking.event_name}
                      </h2>

                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#B9C0B5]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#D7B56D]" />
                          {formatEventDate(booking.event_datetime)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#D7B56D]" />
                          {booking.event_venue}
                          {booking.event_city ? `, ${booking.event_city}` : ''}
                        </span>
                      </div>

                      {booking.seats?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {booking.seats.map((s) => (
                            <span
                              key={s.seat_id}
                              className="rounded-md border border-[#2E3339] bg-[#171A1D] px-2 py-0.5 text-xs font-semibold text-[#F4EFE6]"
                            >
                              {s.seat_code}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-start sm:items-end justify-between gap-3">
                      <div className="sm:text-right">
                        <p className="text-xs text-[#B9C0B5]">
                          {booking.ticket_count}{' '}
                          {booking.ticket_count === 1 ? 'ticket' : 'tickets'}
                        </p>
                        <p className="text-lg font-bold text-[#D7B56D]">
                          {formatEventPrice(booking.total_price)}
                        </p>
                      </div>

                      {!isCancelled && !isPast && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={cancellingId === booking.booking_id}
                          onClick={() => handleCancel(booking)}
                        >
                          <XCircle className="h-4 w-4 text-[#E66A3D]" />
                          {cancellingId === booking.booking_id
                            ? 'Cancelling...'
                            : 'Cancel Booking'}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
