import {
  ArrowRight,
  Calendar,
  MapPin,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';

const PREVIEW_EVENTS = [
  {
    id: 'preview-1',
    category: 'Music & Live',
    title: 'Neon Skyline Synthwave Night',
    date: 'Upcoming — Phase 2',
    venue: 'Grand Metro Arena',
    accent: 'from-indigo-500/20 to-purple-500/10',
  },
  {
    id: 'preview-2',
    category: 'Tech Summit',
    title: 'Cloud & Distributed Systems Conf',
    date: 'Upcoming — Phase 2',
    venue: 'Civic Innovation Hall',
    accent: 'from-amber-500/20 to-orange-500/10',
  },
  {
    id: 'preview-3',
    category: 'Design & Culture',
    title: 'Modern Architecture & Craft Expo',
    date: 'Upcoming — Phase 2',
    venue: 'Harbor Pavilion',
    accent: 'from-emerald-500/20 to-teal-500/10',
  },
];

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-8 sm:p-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl"
          />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Signed in as {user?.role}
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Welcome back, {user?.name}
              </h1>
              <p className="mt-3 text-base text-slate-300">
                Your Eventra account is active and authenticated. Event discovery
                and real-time seat reservations will go live here in the next phase.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                to="/bookings"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-colors hover:bg-indigo-400"
              >
                <Ticket className="h-4 w-4" />
                My Bookings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.section>

        <section className="mt-12" aria-labelledby="discover-heading">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="discover-heading" className="text-2xl font-bold text-white">
                Discover Upcoming Events
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Preview layout — live event catalog and ticket booking will be connected in Phase 2.
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-xs font-medium text-slate-300">
              Phase 2 Preview
            </span>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PREVIEW_EVENTS.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: index * 0.06 }}
              >
                <Card className="group flex h-full flex-col overflow-hidden border-slate-800/80 transition-colors hover:border-slate-700">
                  <div
                    className={`h-32 bg-gradient-to-br ${event.accent} border-b border-slate-800/70 p-5 flex items-end`}
                  >
                    <span className="rounded-lg border border-white/10 bg-slate-950/60 px-2.5 py-1 text-xs font-medium text-slate-200 backdrop-blur-sm">
                      {event.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {event.title}
                      </h3>
                      <div className="mt-3 space-y-1.5 text-sm text-slate-400">
                        <p className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-slate-500" />
                          {event.date}
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-slate-500" />
                          {event.venue}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">
                        Booking opens soon
                      </span>
                      <span className="text-xs font-medium text-indigo-400">
                        Coming soon
                      </span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
