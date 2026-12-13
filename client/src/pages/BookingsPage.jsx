import { ArrowLeft, Ticket } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';

export function BookingsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#171A1D] text-[#F4EFE6]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
        >
          <Card className="p-8 sm:p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E66A3D]/15 text-[#E66A3D]">
              <Ticket className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-[#F4EFE6]">My Bookings</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#B9C0B5] leading-relaxed">
              Your confirmed tickets and seat reservations will appear here once
              the booking phase is connected.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#343A40] bg-[#23272C] px-5 py-2.5 text-sm font-semibold text-[#F4EFE6] transition-colors hover:bg-[#2C3137]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Discover
            </Link>
          </Card>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
