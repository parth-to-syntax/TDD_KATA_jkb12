import { ArrowLeft, Ticket } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';

export function BookingsPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
        >
          <Card className="p-8 sm:p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
              <Ticket className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-white">My Bookings</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Ticket reservations and booking history will be available here once
              the booking phase is implemented.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Discover Events
            </Link>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
