import { ArrowLeft, ZoomIn } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { formatEventPrice } from '../../lib/eventMedia';
import { cn } from '../../lib/utils';

export function StadiumVenueMap({
  category,
  sections,
  seats,
  selectedSeatIds,
  onToggleSeat,
}) {
  const [activeSectionId, setActiveSectionId] = useState(null);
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

  const activeSection = sections.find(
    (s) => String(s.section_id) === String(activeSectionId)
  );
  const activeSeats = activeSection
    ? seatsBySection.get(String(activeSection.section_id)) || []
    : [];

  return (
    <div className="rounded-2xl border border-[#2A2F35] bg-[#1E2226] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#272B30] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#F4EFE6]">
            {activeSection
              ? `${activeSection.section_name} — Select Seats`
              : isSports
              ? 'Stadium Overview — Select a Stand'
              : 'Arena Overview — Select a Section'}
          </h2>
          <p className="text-xs text-[#B9C0B5]">
            {activeSection
              ? 'Click available seats to add or remove them from your booking.'
              : 'Click any section below to zoom in and pick individual seats.'}
          </p>
        </div>

        {activeSection && (
          <button
            type="button"
            onClick={() => setActiveSectionId(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#343A40] bg-[#171A1D] px-3.5 py-2 text-xs font-semibold text-[#F4EFE6] hover:bg-[#262B30] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#E66A3D]" />
            Zoom Out to Overview
          </button>
        )}
      </div>

      {/* Legend */}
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
          <span className="h-3 w-3 rounded bg-[#14171A] border border-[#272B30] opacity-50" />
          Booked
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!activeSection ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            {/* Interactive SVG Stadium / Arena Centerpiece */}
            <div className="mx-auto max-w-2xl rounded-2xl border border-[#272B30] bg-[#15181B] p-4 sm:p-6">
              <svg
                viewBox="0 0 600 220"
                className="w-full h-auto"
                role="img"
                aria-label={isSports ? 'Sports stadium pitch' : 'Concert stage'}
              >
                <rect
                  x="10"
                  y="10"
                  width="580"
                  height="200"
                  rx="90"
                  fill="#1C2024"
                  stroke="#2E3339"
                  strokeWidth="2"
                />
                {isSports ? (
                  <>
                    <rect
                      x="150"
                      y="55"
                      width="300"
                      height="110"
                      rx="18"
                      fill="#1F2D24"
                      stroke="#3E5C48"
                      strokeWidth="2"
                    />
                    <circle
                      cx="300"
                      cy="110"
                      r="26"
                      fill="none"
                      stroke="#3E5C48"
                      strokeWidth="1.5"
                    />
                    <text
                      x="300"
                      y="115"
                      textAnchor="middle"
                      fill="#B9C0B5"
                      fontSize="13"
                      fontWeight="700"
                      letterSpacing="3"
                    >
                      PITCH / ARENA
                    </text>
                  </>
                ) : (
                  <>
                    <rect
                      x="180"
                      y="45"
                      width="240"
                      height="56"
                      rx="10"
                      fill="#2A201B"
                      stroke="#E66A3D"
                      strokeWidth="2"
                    />
                    <text
                      x="300"
                      y="78"
                      textAnchor="middle"
                      fill="#F4EFE6"
                      fontSize="14"
                      fontWeight="700"
                      letterSpacing="4"
                    >
                      MAIN STAGE
                    </text>
                    <text
                      x="300"
                      y="150"
                      textAnchor="middle"
                      fill="#B9C0B5"
                      fontSize="12"
                      letterSpacing="2"
                    >
                      SELECT A SECTION BELOW TO ZOOM IN
                    </text>
                  </>
                )}
              </svg>

              {/* Clickable Section Grid */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sections.map((section) => {
                  const secSeats = seatsBySection.get(String(section.section_id)) || [];
                  const availableCount = secSeats.filter(
                    (s) => s.status === 'AVAILABLE'
                  ).length;
                  const isFull = availableCount === 0;

                  return (
                    <button
                      key={section.section_id}
                      type="button"
                      onClick={() => setActiveSectionId(section.section_id)}
                      className={cn(
                        'group flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer',
                        isFull
                          ? 'border-[#272B30] bg-[#181B1F] opacity-60'
                          : 'border-[#2E3339] bg-[#1E2226] hover:border-[#E66A3D] hover:bg-[#23282D]'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-[#F4EFE6]">
                          {section.section_name}
                        </span>
                        <ZoomIn className="h-4 w-4 text-[#B9C0B5] group-hover:text-[#E66A3D] transition-colors" />
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#D7B56D]">
                          {formatEventPrice(section.price)}
                        </span>
                        <span className="text-[#B9C0B5]">
                          {availableCount}/{secSeats.length} available
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`section-${activeSection.section_id}`}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            <div className="mb-4 flex items-center justify-between rounded-xl bg-[#15181B] px-4 py-2.5 text-xs text-[#B9C0B5]">
              <span>
                Section: <strong className="text-[#F4EFE6]">{activeSection.section_name}</strong>
              </span>
              <span>
                Price per seat:{' '}
                <strong className="text-[#D7B56D]">
                  {formatEventPrice(activeSection.price)}
                </strong>
              </span>
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 min-w-[320px]">
                {activeSeats.map((seat) => {
                  const isAvailable = seat.status === 'AVAILABLE';
                  const isSelected = selectedSeatIds.includes(String(seat.seat_id));

                  return (
                    <button
                      key={seat.seat_id}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => onToggleSeat(seat)}
                      aria-pressed={isSelected}
                      aria-label={`Seat ${seat.seat_code}, ${seat.status}`}
                      className={cn(
                        'flex h-11 flex-col items-center justify-center rounded-lg border text-[11px] font-semibold transition-all',
                        !isAvailable &&
                          'border-[#25292E] bg-[#14171A] text-[#555C63] cursor-not-allowed opacity-50',
                        isAvailable &&
                          !isSelected &&
                          'border-[#3A4048] bg-[#252A30] text-[#F4EFE6] hover:border-[#E66A3D] cursor-pointer',
                        isSelected &&
                          'border-[#E66A3D] bg-[#E66A3D] text-[#171A1D] shadow-md shadow-[#E66A3D]/25 cursor-pointer'
                      )}
                    >
                      <span>{seat.seat_code}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
