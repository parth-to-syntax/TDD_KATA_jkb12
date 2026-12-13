import { ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { formatEventPrice } from '../../lib/eventMedia';
import { cn } from '../../lib/utils';

const STANDS = [
  { key: 'NORTH', label: 'North Stand' },
  { key: 'SOUTH', label: 'South Stand' },
  { key: 'EAST', label: 'East Stand' },
  { key: 'WEST', label: 'West Stand' },
];

export function StadiumVenueMap({
  category,
  sections,
  seats,
  selectedSeatIds,
  onToggleSeat,
}) {
  const [selectedStand, setSelectedStand] = useState(null);
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const isSports = (category || '').toLowerCase() === 'sports';

  const seatsBySection = useMemo(() => {
    const map = new Map();
    for (const seat of seats) {
      const key = String(seat.section_id);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(seat);
    }
    return map;
  }, [seats]);

  const standSections = useMemo(() => {
    if (!selectedStand) return [];
    return sections.filter(
      (s) => (s.section_type || '').toUpperCase() === selectedStand
    );
  }, [sections, selectedStand]);

  const activeSection = sections.find(
    (s) => String(s.section_id) === String(selectedSectionId)
  );
  const activeSeats = activeSection
    ? seatsBySection.get(String(activeSection.section_id)) || []
    : [];

  function getStandStats(standKey) {
    const matching = sections.filter(
      (s) => (s.section_type || '').toUpperCase() === standKey
    );
    let available = 0;
    let total = 0;
    for (const sec of matching) {
      const secSeats = seatsBySection.get(String(sec.section_id)) || [];
      total += secSeats.length;
      available += secSeats.filter(
        (s) => (s.effective_status || s.status) === 'AVAILABLE'
      ).length;
    }
    return { available, total };
  }

  return (
    <div className="rounded-2xl border border-[#2A2F35] bg-[#1E2226] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#272B30] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#F4EFE6]">
            {activeSection
              ? activeSection.section_name
              : selectedStand
              ? `${selectedStand} Stand — Choose Tier`
              : isSports
              ? 'Oval Stadium — Select a Stand'
              : 'Circular Arena — Select a Stand'}
          </h2>
          <p className="text-xs text-[#B9C0B5]">
            {activeSection
              ? 'Select available seats below, then add them to your cart.'
              : selectedStand
              ? 'Choose Lower Tier or Upper Tier to view seats.'
              : 'Click North, South, East, or West stand around the arena.'}
          </p>
        </div>

        {(selectedStand || activeSection) && (
          <button
            type="button"
            onClick={() => {
              if (activeSection) {
                setSelectedSectionId(null);
              } else {
                setSelectedStand(null);
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#343A40] bg-[#171A1D] px-3.5 py-2 text-xs font-semibold text-[#F4EFE6] hover:bg-[#262B30] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#E66A3D]" />
            {activeSection ? 'Back to Tiers' : 'Back to Stadium'}
          </button>
        )}
      </div>

      {/* Seat Status Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#B9C0B5]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-[#3E454D] bg-[#252A30]" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#E66A3D]" />
          Selected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#D7B56D]" />
          Held by You
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#4A5058]" />
          Held by Other
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#14171A] border border-[#272B30] opacity-50" />
          Booked
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!selectedStand && (
          <motion.div
            key="stadium-overview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6"
          >
            {/* Circular/Oval Stadium Layout */}
            <div className="mx-auto max-w-xl rounded-3xl border border-[#272B30] bg-[#15181B] p-5">
              <div className="grid grid-cols-3 gap-3 items-center">
                <div />
                <button
                  type="button"
                  onClick={() => setSelectedStand('NORTH')}
                  className="rounded-t-3xl border border-[#343A40] bg-[#1E2226] py-4 px-3 text-center hover:border-[#E66A3D] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F4EFE6]">
                    North Stand
                  </p>
                  <p className="mt-1 text-[11px] text-[#D7B56D]">
                    {getStandStats('NORTH').available} seats free
                  </p>
                </button>
                <div />

                <button
                  type="button"
                  onClick={() => setSelectedStand('WEST')}
                  className="rounded-l-3xl border border-[#343A40] bg-[#1E2226] py-10 px-2 text-center hover:border-[#E66A3D] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F4EFE6]">
                    West
                  </p>
                  <p className="mt-1 text-[11px] text-[#D7B56D]">
                    {getStandStats('WEST').available} free
                  </p>
                </button>

                {/* Central Arena / Playing Field */}
                <div
                  className={cn(
                    'flex flex-col items-center justify-center rounded-full border-2 py-10 px-3 text-center',
                    isSports
                      ? 'border-[#3E5C48] bg-[#1C2820]'
                      : 'border-[#E66A3D]/60 bg-[#261D19]'
                  )}
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D7B56D]">
                    {isSports ? 'Playing Field' : 'Center Stage'}
                  </span>
                  <span className="mt-1 text-[10px] text-[#B9C0B5]">
                    {isSports ? 'Oval Ground' : '360° Arena'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedStand('EAST')}
                  className="rounded-r-3xl border border-[#343A40] bg-[#1E2226] py-10 px-2 text-center hover:border-[#E66A3D] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F4EFE6]">
                    East
                  </p>
                  <p className="mt-1 text-[11px] text-[#D7B56D]">
                    {getStandStats('EAST').available} free
                  </p>
                </button>

                <div />
                <button
                  type="button"
                  onClick={() => setSelectedStand('SOUTH')}
                  className="rounded-b-3xl border border-[#343A40] bg-[#1E2226] py-4 px-3 text-center hover:border-[#E66A3D] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F4EFE6]">
                    South Stand
                  </p>
                  <p className="mt-1 text-[11px] text-[#D7B56D]">
                    {getStandStats('SOUTH').available} seats free
                  </p>
                </button>
                <div />
              </div>
            </div>
          </motion.div>
        )}

        {selectedStand && !activeSection && (
          <motion.div
            key="tier-select"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 grid gap-4 sm:grid-cols-2"
          >
            {standSections.map((sec) => {
              const secSeats = seatsBySection.get(String(sec.section_id)) || [];
              const avail = secSeats.filter(
                (s) => (s.effective_status || s.status) === 'AVAILABLE'
              ).length;
              return (
                <button
                  key={sec.section_id}
                  type="button"
                  onClick={() => setSelectedSectionId(sec.section_id)}
                  className="rounded-2xl border border-[#343A40] bg-[#15181B] p-6 text-left hover:border-[#E66A3D] transition-colors cursor-pointer"
                >
                  <span className="rounded-full bg-[#D7B56D]/15 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#D7B56D]">
                    {sec.tier} TIER
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#F4EFE6]">
                    {sec.section_name}
                  </h3>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#B9C0B5]">
                    <span className="font-semibold text-[#D7B56D]">
                      {formatEventPrice(sec.price)}
                    </span>
                    <span>
                      {avail} / {secSeats.length} available
                    </span>
                  </div>
                </button>
              );
            })}
          </motion.div>
        )}

        {activeSection && (
          <motion.div
            key="seat-grid"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6 overflow-x-auto pb-2"
          >
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 min-w-[320px]">
              {activeSeats.map((seat) => {
                const eff = seat.effective_status || seat.status;
                const isAvailable = eff === 'AVAILABLE';
                const isHeldByMe = eff === 'HELD_BY_ME';
                const isSelected = selectedSeatIds.includes(String(seat.seat_id));

                return (
                  <button
                    key={seat.seat_id}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => onToggleSeat(seat)}
                    aria-pressed={isSelected}
                    aria-label={`Seat ${seat.seat_code}, ${eff}`}
                    className={cn(
                      'flex h-11 items-center justify-center rounded-lg border text-[11px] font-semibold transition-all',
                      isHeldByMe &&
                        'border-[#D7B56D] bg-[#D7B56D]/20 text-[#D7B56D] cursor-not-allowed',
                      !isAvailable &&
                        !isHeldByMe &&
                        'border-[#25292E] bg-[#14171A] text-[#555C63] cursor-not-allowed opacity-50',
                      isAvailable &&
                        !isSelected &&
                        'border-[#3A4048] bg-[#252A30] text-[#F4EFE6] hover:border-[#E66A3D] cursor-pointer',
                      isSelected &&
                        'border-[#E66A3D] bg-[#E66A3D] text-[#171A1D] shadow-md cursor-pointer'
                    )}
                  >
                    {seat.seat_code}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
