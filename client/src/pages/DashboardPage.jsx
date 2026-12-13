import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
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
import Galaxy from '../components/Galaxy';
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
  const [featuredIndex, setFeaturedIndex] = useState(0);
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

  const featuredPool = events.slice(0, Math.min(3, events.length));
  const safeFeaturedIndex =
    featuredPool.length > 0 ? featuredIndex % featuredPool.length : 0;
  const featuredEvent = featuredPool[safeFeaturedIndex] || null;
  const secondaryEvents = events.filter(
    (e) => !featuredEvent || e.event_id !== featuredEvent.event_id
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-[#F5F5F5]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Compact Editorial Hero + Search Bar */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="relative overflow-hidden rounded-3xl border border-[#292929] bg-[#0B0B0B] p-6 sm:p-10"
        >
          <div className="pointer-events-none absolute inset-0 opacity-80">
            <Galaxy
              density={1}
              glowIntensity={0.3}
              flareIntensity={1}
              starSpeed={0.5}
              saturation={0}
              mouseRepulsion
              clickWarp
            />
          </div>
          <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#929292]">
                KATA · Curated Live Experiences
              </p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#F5F5F5] sm:text-5xl lg:text-6xl leading-[1.08]">
                Find Your Next
                <br />
                Unforgettable Moment.
              </h1>
              <p className="mt-4 max-w-xl text-base text-[#929292]">
                Concerts, sports, theatre and experiences worth showing up for.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#discover-heading"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F5F5F5] px-5 py-2.5 text-sm font-semibold text-[#080808] transition-colors hover:bg-[#E5E5E5]"
                >
                  Explore Events
                </a>
                <Link
                  to="/bookings"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#111111] px-4 py-2.5 text-sm font-semibold text-[#F5F5F5] transition-colors hover:bg-[#181818]"
                >
                  <Ticket className="h-4 w-4 text-[#E5E5E5]" />
                  My Bookings
                </Link>
              </div>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-6 rounded-2xl border border-[#292929] bg-[#111111] p-3 sm:p-4 shadow-xl shadow-black/30">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929292]" />
                <input
                  type="search"
                  aria-label="Search events by name or keyword"
                  placeholder="Search concerts, theatre, or keywords..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#292929] bg-[#111111] pl-10 pr-3.5 text-sm text-[#F5F5F5] placeholder:text-[#737373] focus-visible:outline-none focus-visible:border-[#F5F5F5] focus-visible:ring-2 focus-visible:ring-[#F5F5F5]/25"
                />
              </div>

              <div className="relative md:col-span-4">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E5E5E5]" />
                <input
                  type="text"
                  aria-label="Filter by location or venue"
                  placeholder="City or venue..."
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#292929] bg-[#111111] pl-10 pr-3.5 text-sm text-[#F5F5F5] placeholder:text-[#737373] focus-visible:outline-none focus-visible:border-[#F5F5F5] focus-visible:ring-2 focus-visible:ring-[#F5F5F5]/25"
                />
              </div>

              <div className="relative md:col-span-3">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E5E5E5]" />
                <input
                  type="date"
                  aria-label="Filter from date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#292929] bg-[#111111] pl-10 pr-3 text-sm text-[#F5F5F5] [color-scheme:dark] focus-visible:outline-none focus-visible:border-[#F5F5F5] focus-visible:ring-2 focus-visible:ring-[#F5F5F5]/25"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#292929]">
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
                          ? 'bg-[#F5F5F5] text-[#080808]'
                          : 'border border-[#292929] bg-[#080808] text-[#929292] hover:border-[#3D434A] hover:text-[#F5F5F5]'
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
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#F5F5F5] hover:bg-[#F5F5F5]/10 transition-colors cursor-pointer"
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
            <h2 id="discover-heading" className="text-xl font-bold text-[#F5F5F5]">
              Upcoming Season
            </h2>
            {!loading && !error && (
              <span className="text-xs font-medium text-[#929292]">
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
              className="mt-8 rounded-2xl border border-[#F5F5F5]/35 bg-[#111111] p-8 text-center"
            >
              <AlertCircle className="mx-auto h-8 w-8 text-[#F5F5F5]" />
              <h3 className="mt-3 text-lg font-semibold text-[#F5F5F5]">
                Could not load events
              </h3>
              <p className="mt-1 text-sm text-[#929292]">{error}</p>
              <Button onClick={loadEvents} variant="secondary" className="mt-5">
                <RefreshCw className="h-4 w-4" />
                Try again
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && events.length === 0 && (
            <div className="mt-8 rounded-2xl border border-[#292929] bg-[#111111] p-10 text-center">
              <Search className="mx-auto h-8 w-8 text-[#E5E5E5]" />
              <h3 className="mt-3 text-lg font-semibold text-[#F5F5F5]">
                No matching events found
              </h3>
              <p className="mt-1 text-sm text-[#929292]">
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
              <div className="space-y-3">
                <EventCard
                  event={featuredEvent}
                  featured
                  onSelect={handleSelectEvent}
                />

                {featuredPool.length > 1 && (
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-1.5">
                      {featuredPool.map((item, idx) => (
                        <button
                          key={item.event_id}
                          type="button"
                          aria-label={`Show featured event ${idx + 1}`}
                          onClick={() => setFeaturedIndex(idx)}
                          className={cn(
                            'h-1.5 rounded-full transition-all cursor-pointer',
                            idx === safeFeaturedIndex
                              ? 'w-6 bg-[#F5F5F5]'
                              : 'w-2 bg-[#292929] hover:bg-[#4B525A]'
                          )}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Previous featured event"
                        onClick={() =>
                          setFeaturedIndex(
                            (prev) =>
                              (prev - 1 + featuredPool.length) % featuredPool.length
                          )
                        }
                        className="rounded-lg border border-[#292929] bg-[#111111] p-1.5 text-[#929292] hover:border-[#F5F5F5] hover:text-[#F5F5F5] cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next featured event"
                        onClick={() =>
                          setFeaturedIndex((prev) => (prev + 1) % featuredPool.length)
                        }
                        className="rounded-lg border border-[#292929] bg-[#111111] p-1.5 text-[#929292] hover:border-[#F5F5F5] hover:text-[#F5F5F5] cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {secondaryEvents.length > 0 && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
