import { ArrowRight, Calendar, MapPin, Ticket } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { TiltCard } from '../components/TiltCard';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  EVENT_CATEGORIES,
  FALLBACK_EVENT_IMAGE,
  MOCK_EVENTS,
} from '../data/mockEvents';
import { cn } from '../lib/utils';

export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredEvents = useMemo(() => {
    if (selectedCategory === 'All') return MOCK_EVENTS;
    return MOCK_EVENTS.filter((event) => event.category === selectedCategory);
  }, [selectedCategory]);

  const featuredEvent = filteredEvents[0] || null;
  const secondaryEvents = filteredEvents.slice(1);

  function handlePreviewBooking(event) {
    showToast({
      title: 'Phase 2 Preview',
      description: `Seat selection for "${event.title}" will be enabled in the next phase.`,
      variant: 'info',
    });
  }

  function handleImageError(e) {
    if (e.currentTarget.src !== FALLBACK_EVENT_IMAGE) {
      e.currentTarget.src = FALLBACK_EVENT_IMAGE;
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#171A1D] text-[#F4EFE6]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Editorial Welcome Header */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          className="flex flex-col gap-6 border-b border-[#272B30] pb-10 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D7B56D]/30 bg-[#D7B56D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D7B56D]">
              Member · {user?.role}
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#F4EFE6] sm:text-5xl">
              Curated for{' '}
              <span className="font-editorial italic font-normal text-[#F4EFE6]">
                {user?.name}
              </span>
            </h1>
            <p className="mt-3 text-base text-[#B9C0B5] leading-relaxed">
              Explore upcoming concerts, theatre, sports, and conferences. Live
              ticketing &amp; seat reservations launch in Phase 2.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              to="/bookings"
              className="inline-flex items-center gap-2 rounded-xl border border-[#343A40] bg-[#1E2226] px-5 py-3 text-sm font-semibold text-[#F4EFE6] transition-colors hover:bg-[#262B30]"
            >
              <Ticket className="h-4 w-4 text-[#E66A3D]" />
              My Bookings
              <ArrowRight className="h-4 w-4 text-[#B9C0B5]" />
            </Link>
          </div>
        </motion.section>

        {/* Category Filter Bar */}
        <section className="mt-10" aria-labelledby="discover-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <h2 id="discover-heading" className="text-xl font-bold text-[#F4EFE6]">
                Upcoming Season
              </h2>
              <span className="rounded-full border border-[#2D3238] bg-[#1E2226] px-2.5 py-0.5 text-xs font-medium text-[#B9C0B5]">
                Preview Data
              </span>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter events by category"
            >
              {EVENT_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                      active
                        ? 'bg-[#F4EFE6] text-[#171A1D]'
                        : 'border border-[#2D3238] bg-[#1E2226] text-[#B9C0B5] hover:border-[#3D434A] hover:text-[#F4EFE6]'
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Asymmetric Featured Event Card */}
          {featuredEvent && (
            <motion.div
              key={featuredEvent.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-8"
            >
              <TiltCard maxTilt={2.5}>
                <article className="group grid overflow-hidden rounded-3xl border border-[#2A2F35] bg-[#1E2226] lg:grid-cols-12 shadow-2xl shadow-black/40">
                  <div className="relative h-64 overflow-hidden sm:h-80 lg:col-span-7 lg:h-auto min-h-[320px]">
                    <img
                      src={featuredEvent.image}
                      alt={featuredEvent.imageAlt}
                      onError={handleImageError}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#171A1D]/80 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#1E2226]/30" />
                    <span className="absolute left-5 top-5 rounded-full bg-[#171A1D]/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D7B56D] backdrop-blur-sm">
                      Featured · {featuredEvent.category}
                    </span>
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#B9C0B5]">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#E66A3D]" />
                          {featuredEvent.availability} ({featuredEvent.seatsLeft} left)
                        </span>
                        <span className="text-base font-bold text-[#F4EFE6]">
                          {featuredEvent.price}
                        </span>
                      </div>

                      <h3 className="mt-4 text-2xl font-bold leading-snug text-[#F4EFE6] sm:text-3xl">
                        {featuredEvent.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#B9C0B5]">
                        {featuredEvent.subtitle}
                      </p>

                      <div className="mt-6 space-y-2 text-sm text-[#B9C0B5]">
                        <p className="flex items-center gap-2.5">
                          <Calendar className="h-4 w-4 text-[#D7B56D]" />
                          {featuredEvent.date}
                        </p>
                        <p className="flex items-center gap-2.5">
                          <MapPin className="h-4 w-4 text-[#D7B56D]" />
                          {featuredEvent.venue}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-[#2A2F35]">
                      <Button
                        onClick={() => handlePreviewBooking(featuredEvent)}
                        className="w-full"
                        size="lg"
                      >
                        Reserve Seats
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </article>
              </TiltCard>
            </motion.div>
          )}

          {/* Secondary Editorial Grid */}
          {secondaryEvents.length > 0 && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
              {secondaryEvents.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: index * 0.05 }}
                >
                  <TiltCard maxTilt={3.5} className="h-full">
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#2A2F35] bg-[#1E2226] shadow-xl shadow-black/30">
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={event.image}
                          alt={event.imageAlt}
                          loading="lazy"
                          onError={handleImageError}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1E2226] via-transparent to-transparent" />
                        <span className="absolute left-4 top-4 rounded-full bg-[#171A1D]/85 px-3 py-1 text-xs font-semibold text-[#F4EFE6] backdrop-blur-sm">
                          {event.category}
                        </span>
                        <span className="absolute right-4 top-4 rounded-full bg-[#171A1D]/85 px-3 py-1 text-xs font-bold text-[#D7B56D] backdrop-blur-sm">
                          {event.price}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex items-center gap-2 text-xs font-medium text-[#B9C0B5]">
                            <span
                              className={cn(
                                'h-2 w-2 rounded-full',
                                event.seatsLeft <= 20 ? 'bg-[#E66A3D]' : 'bg-[#B9C0B5]'
                              )}
                            />
                            <span>
                              {event.availability} · {event.seatsLeft} seats left
                            </span>
                          </div>

                          <h3 className="mt-2.5 text-xl font-bold text-[#F4EFE6]">
                            {event.title}
                          </h3>
                          <p className="mt-2 text-sm text-[#B9C0B5] leading-relaxed">
                            {event.subtitle}
                          </p>

                          <div className="mt-4 space-y-1.5 text-xs text-[#B9C0B5]">
                            <p className="flex items-center gap-2">
                              <Calendar className="h-3.5 w-3.5 text-[#D7B56D]" />
                              {event.date}
                            </p>
                            <p className="flex items-center gap-2">
                              <MapPin className="h-3.5 w-3.5 text-[#D7B56D]" />
                              {event.venue}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#2A2F35]">
                          <Button
                            variant="secondary"
                            onClick={() => handlePreviewBooking(event)}
                            className="w-full"
                          >
                            Reserve Seats
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
