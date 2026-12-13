import { useMemo } from 'react';
import { formatEventPrice } from '../../lib/eventMedia';
import { cn } from '../../lib/utils';

export function AuditoriumVenueMap({
  category,
  sections,
  seats,
  selectedSeatIds,
  onToggleSeat,
}) {
  const isConference = (category || '').toLowerCase().includes('conference');

  const seatsBySection = useMemo(() => {
    const map = new Map();
    for (const seat of seats) {
      const key = String(seat.section_id);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(seat);
    }
    return map;
  }, [seats]);

  return (
    <div className="rounded-2xl border border-[#2A2F35] bg-[#1E2226] p-5 sm:p-6">
      <div className="border-b border-[#272B30] pb-4">
        <h2 className="text-lg font-bold text-[#F4EFE6]">
          {isConference ? 'Conference Hall Seating' : 'Auditorium Seating Map'}
        </h2>
        <p className="text-xs text-[#B9C0B5]">
          Select your preferred seats directly from the complete hall layout.
        </p>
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

      {/* Stage / Podium */}
      <div className="mt-6 mb-6 mx-auto max-w-xl rounded-t-3xl border border-[#E66A3D]/40 bg-[#241E1B] py-3 text-center text-xs font-bold uppercase tracking-[0.25em] text-[#D7B56D]">
        {isConference ? 'Keynote Stage & Screen' : 'Theatre Stage'}
      </div>

      {/* Complete Single Auditorium Map (No Section Zoom) */}
      <div className="space-y-6">
        {sections.map((section) => {
          const secSeats = seatsBySection.get(String(section.section_id)) || [];
          return (
            <div
              key={section.section_id}
              className="rounded-xl border border-[#272B30] bg-[#16191D] p-4"
            >
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-[#F4EFE6]">
                  {section.section_name}
                </span>
                <span className="font-semibold text-[#D7B56D]">
                  {formatEventPrice(section.price)}
                </span>
              </div>

              <div className="overflow-x-auto pb-1">
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 min-w-[300px]">
                  {secSeats.map((seat) => {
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
                          'flex h-10 items-center justify-center rounded-lg border text-[11px] font-semibold transition-all',
                          !isAvailable &&
                            'border-[#25292E] bg-[#14171A] text-[#555C63] cursor-not-allowed opacity-50',
                          isAvailable &&
                            !isSelected &&
                            'border-[#3A4048] bg-[#252A30] text-[#F4EFE6] hover:border-[#E66A3D] cursor-pointer',
                          isSelected &&
                            'border-[#E66A3D] bg-[#E66A3D] text-[#171A1D] shadow-md shadow-[#E66A3D]/25 cursor-pointer'
                        )}
                      >
                        {seat.seat_code}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
