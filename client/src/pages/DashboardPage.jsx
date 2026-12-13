import {
  AlertCircle,
  Calendar,
  MapPin,
  RefreshCw,
  Search,
  Ticket,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { EventCardSkeleton } from '../components/EventCardSkeleton';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EVENT_CATEGORIES } from '../lib/eventMedia';
import { searchEvents } from '../lib/eventsApi';
import { cn } from '../lib/utils';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('All');
  const [startDate, setStartDate] = useState('');

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasActiveFilters =
    Boolean(query.trim()) ||
    Boolean(venue.trim()) ||
    category !== 'All' ||
    Boolean(startDate);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const results = await searchEvents({
        q: query,
        venue,
        category,
        startDate,
      });
      setEvents(results);
    } catch (err) {
      setError(err.message || 'Unable to load upcoming events.');
    } finally {
      setLoading(false);
    }
  }, [query, venue, category, startDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEvents();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadEvents]);

  function handleClearFilters() {
    setQuery('');
    setVenue('');
    setCategory('All');
    setStartDate('');
  }

  function handleSelectEvent(event) {
    navigate(`/events/${event.event_id}`);
  }

  const featuredEvent = events[0] || null;
  const secondaryEvents = events.slice(1);

  return (
    <div className="min-h-screen flex flex-col bg-[#171A1D] text-[#F4EFE6]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Compact Editorial Hero + Search Bar */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="border-b border-[#272B30] pb-8"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D7B56D]/30 bg-[#D7B56D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D7B56D]">
                Member · {user?.role}
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#F4EFE6] sm:text-4xl">
                Curated for{' '}
                <span className="font-editorial italic font-normal text-[#F4EFE6]">
                  {user?.name}
                </span>
              </h1>
            </div>

            <Link
              to="/bookings"
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#343A40] bg-[#1E2226] px-4 py-2.5 text-sm font-semibold text-[#F4EFE6] transition-colors hover:bg-[#262B30]"
            >
              <Ticket className="h-4 w-4 text-[#E66A3D]" />
              My Bookings
            </Link>
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-6 rounded-2xl border border-[#2A2F35] bg-[#1E2226] p-3 sm:p-4 shadow-xl shadow-black/30">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B9C0B5]" />
                <input
                  type="search"
                  aria-label="Search events by name or keyword"
                  placeholder="Search concerts, theatre, or keywords..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#2E3339] bg-[#121518] pl-10 pr-3.5 text-sm text-[#F4EFE6] placeholder:text-[#6C737A] focus-visible:outline-none focus-visible:border-[#E66A3D] focus-visible:ring-2 focus-visible:ring-[#E66A3D]/25"
                />
              </div>

              <div className="relative md:col-span-4">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D7B56D]" />
                <input
                  type="text"
                  aria-label="Filter by location or venue"
                  placeholder="City or venue..."
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#2E3339] bg-[#121518] pl-10 pr-3.5 text-sm text-[#F4EFE6] placeholder:text-[#6C737A] focus-visible:outline-none focus-visible:border-[#E66A3D] focus-visible:ring-2 focus-visible:ring-[#E66A3D]/25"
                />
              </div>

              <div className="relative md:col-span-3">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D7B56D]" />
                <input
                  type="date"
                  aria-label="Filter from date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#2E3339] bg-[#121518] pl-10 pr-3 text-sm text-[#F4EFE6] [color-scheme:dark] focus-visible:outline-none focus-visible:border-[#E66A3D] focus-visible:ring-2 focus-visible:ring-[#E66A3D]/25"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#272B30]">
              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Filter events by category"
              >
                {EVENT_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategory(cat)}
                      className={cn(
                        'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                        active
                          ? 'bg-[#F4EFE6] text-[#171A1D]'
                          : 'border border-[#2D3238] bg-[#171A1D] text-[#B9C0B5] hover:border-[#3D434A] hover:text-[#F4EFE6]'
                      )}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#E66A3D] hover:bg-[#E66A3D]/10 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear search
                </button>
              )}
            </div>
          </div>
        </motion.section>

        {/* Results Section */}
        <section className="mt-8" aria-labelledby="discover-heading">
          <div className="flex items-center justify-between gap-4">
            <h2 id="discover-heading" className="text-xl font-bold text-[#F4EFE6]">
              Upcoming Season
            </h2>
            {!loading && !error && (
              <span className="text-xs font-medium text-[#B9C0B5]">
                {events.length} {events.length === 1 ? 'event' : 'events'} found
              </span>
            )}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="mt-6 space-y-8">
              <EventCardSkeleton featured />
              <div className="grid gap-6 sm:grid-cols-2">
                <EventCardSkeleton />
                <EventCardSkeleton />
              </div>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div
              role="alert"
              className="mt-8 rounded-2xl border border-[#E66A3D]/35 bg-[#1E2226] p-8 text-center"
            >
              <AlertCircle className="mx-auto h-8 w-8 text-[#E66A3D]" />
              <h3 className="mt-3 text-lg font-semibold text-[#F4EFE6]">
                Could not load events
              </h3>
              <p className="mt-1 text-sm text-[#B9C0B5]">{error}</p>
              <Button onClick={loadEvents} variant="secondary" className="mt-5">
                <RefreshCw className="h-4 w-4" />
                Try again
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && events.length === 0 && (
            <div className="mt-8 rounded-2xl border border-[#2A2F35] bg-[#1E2226] p-10 text-center">
              <Search className="mx-auto h-8 w-8 text-[#D7B56D]" />
              <h3 className="mt-3 text-lg font-semibold text-[#F4EFE6]">
                No matching events found
              </h3>
              <p className="mt-1 text-sm text-[#B9C0B5]">
                Try adjusting your search keywords, location, date, or category.
              </p>
              {hasActiveFilters && (
                <Button
                  onClick={handleClearFilters}
                  variant="secondary"
                  className="mt-5"
                >
                  Clear all filters
                </Button>
              )}
            </div>
          )}

          {/* Events List */}
          {!loading && !error && featuredEvent && (
            <div className="mt-6 space-y-8">
              <EventCard
                event={featuredEvent}
                featured
                onSelect={handleSelectEvent}
              />

              {secondaryEvents.length > 0 && (
                <div className="grid gap-6 sm:grid-cols-2">
                  {secondaryEvents.map((event) => (
                    <EventCard
                      key={event.event_id}
                      event={event}
                      onSelect={handleSelectEvent}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
