import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Loader2,
  MapPin,
  Ticket,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { AuditoriumVenueMap } from '../components/venue/AuditoriumVenueMap';
import { StadiumVenueMap } from '../components/venue/StadiumVenueMap';
import { useToast } from '../context/ToastContext';
import { createBooking } from '../lib/bookingsApi';
import {
  formatEventDate,
  formatEventPrice,
  getEventImage,
  resolveVenueTypeForCategory,
} from '../lib/eventMedia';
import { fetchEventDetails } from '../lib/eventsApi';

export function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [sections, setSections] = useState([]);
  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEventDetails(id);
      setEvent(data.event);
      setSections(data.sections || []);
      setSeats(data.seats || []);
      setSelectedSeatIds([]);
    } catch (err) {
      setError(err.message || 'Unable to load event details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const selectedSeats = useMemo(
    () => seats.filter((s) => selectedSeatIds.includes(String(s.seat_id))),
    [seats, selectedSeatIds]
  );

  const totalAmount = useMemo(
    () => selectedSeats.reduce((sum, s) => sum + Number(s.price), 0),
    [selectedSeats]
  );

  function handleToggleSeat(seat) {
    const seatId = String(seat.seat_id);
    setSelectedSeatIds((prev) =>
      prev.includes(seatId) ? prev.filter((x) => x !== seatId) : [...prev, seatId]
    );
  }

  async function handleConfirmBooking() {
    if (selectedSeatIds.length === 0) return;
    setSubmitting(true);
    try {
      const res = await createBooking({
        eventId: event.event_id,
        seatIds: selectedSeatIds,
      });
      showToast({
        title: 'Booking Confirmed',
        description: `Reserved ${res.booking.ticket_count} seat(s) for ${event.name}.`,
        variant: 'success',
      });
      navigate('/bookings');
    } catch (err) {
      showToast({
        title: 'Booking Failed',
        description: err.message || 'Selected seats may no longer be available.',
        variant: 'error',
      });
      // Refresh seat availability from PostgreSQL
      await loadDetails();
    } finally {
      setSubmitting(false);
    }
  }

  const venueType =
    event?.venue_type || resolveVenueTypeForCategory(event?.category);

  return (
    <div className="min-h-screen flex flex-col bg-[#171A1D] text-[#F4EFE6]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B9C0B5] hover:text-[#F4EFE6] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-[#E66A3D]" />
          Back to Discover
        </Link>

        {loading && (
          <div className="mt-12 flex flex-col items-center justify-center gap-3 py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#E66A3D]" />
            <p className="text-sm text-[#B9C0B5]">Loading venue map &amp; seats...</p>
          </div>
        )}

        {!loading && error && (
          <Card className="mt-8 p-8 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-[#E66A3D]" />
            <h1 className="mt-3 text-xl font-bold">{error}</h1>
            <Button onClick={loadDetails} variant="secondary" className="mt-5">
              Retry
            </Button>
          </Card>
        )}

        {!loading && !error && event && (
          <div className="mt-6 space-y-8">
            {/* Event Header */}
            <Card className="overflow-hidden">
              <div className="grid md:grid-cols-12">
                <div className="relative h-56 md:h-auto md:col-span-5">
                  <img
                    src={getEventImage(event.category, event.image_url)}
                    alt={event.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-[#171A1D]/85 px-3 py-1 text-xs font-semibold text-[#D7B56D]">
                    {event.category}
                  </span>
                </div>
                <div className="p-6 sm:p-8 md:col-span-7 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B9C0B5]">
                      {event.event_code} · {venueType}
                    </p>
                    <h1 className="mt-2 text-2xl font-bold text-[#F4EFE6] sm:text-3xl">
                      {event.name}
                    </h1>
                    {event.description && (
                      <p className="mt-3 text-sm text-[#B9C0B5] leading-relaxed">
                        {event.description}
                      </p>
                    )}
                    <div className="mt-5 flex flex-wrap gap-5 text-sm text-[#B9C0B5]">
                      <span className="inline-flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#D7B56D]" />
                        {formatEventDate(event.event_datetime)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#D7B56D]" />
                        {event.venue}
                        {event.city ? `, ${event.city}` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#272B30] pt-4 text-sm">
                    <span className="text-[#B9C0B5]">
                      <strong className="text-[#F4EFE6]">{event.available_seats}</strong> of{' '}
                      {event.total_seats} seats available
                    </span>
                    <span className="text-lg font-bold text-[#D7B56D]">
                      From {formatEventPrice(event.price)}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Category-Specific Interactive Venue Map + Persistent Summary */}
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-8">
                {venueType === 'STADIUM' ? (
                  <StadiumVenueMap
                    category={event.category}
                    sections={sections}
                    seats={seats}
                    selectedSeatIds={selectedSeatIds}
                    onToggleSeat={handleToggleSeat}
                  />
                ) : (
                  <AuditoriumVenueMap
                    category={event.category}
                    sections={sections}
                    seats={seats}
                    selectedSeatIds={selectedSeatIds}
                    onToggleSeat={handleToggleSeat}
                  />
                )}
              </div>

              {/* Persistent Booking Summary */}
              <Card className="p-6 lg:col-span-4 lg:sticky lg:top-24">
                <div className="flex items-center gap-2 border-b border-[#272B30] pb-4">
                  <Ticket className="h-5 w-5 text-[#E66A3D]" />
                  <h2 className="text-lg font-bold text-[#F4EFE6]">
                    Booking Summary
                  </h2>
                </div>

                {selectedSeats.length === 0 ? (
                  <p className="mt-5 text-sm text-[#B9C0B5]">
                    Select one or more available seats from the venue map to
                    proceed.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#B9C0B5]">
                        Selected Seats ({selectedSeats.length})
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {selectedSeats.map((s) => (
                          <span
                            key={s.seat_id}
                            className="rounded-lg border border-[#E66A3D]/40 bg-[#E66A3D]/15 px-2.5 py-1 text-xs font-semibold text-[#F4EFE6]"
                          >
                            {s.seat_code} · {formatEventPrice(s.price)}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#272B30] pt-4">
                      <span className="text-sm text-[#B9C0B5]">Total Amount</span>
                      <span className="text-xl font-bold text-[#D7B56D]">
                        {formatEventPrice(totalAmount)}
                      </span>
                    </div>
                  </div>
                )}

                <Button
                  disabled={selectedSeats.length === 0 || submitting}
                  onClick={handleConfirmBooking}
                  className="mt-6 w-full"
                  size="lg"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    `Confirm Booking (${selectedSeats.length})`
                  )}
                </Button>
              </Card>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
