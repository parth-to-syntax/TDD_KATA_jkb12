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

  const seatsBySectionAndRow = useMemo(() => {
    const map = new Map();
    for (const seat of seats) {
      const secKey = String(seat.section_id);
      if (!map.has(secKey)) map.set(secKey, new Map());
      const rowMap = map.get(secKey);
      if (!rowMap.has(seat.row_label)) rowMap.set(seat.row_label, []);
      rowMap.get(seat.row_label).push(seat);
    }
    return map;
  }, [seats]);

  return (
    <div className="rounded-2xl border border-[#2A2F35] bg-[#1E2226] p-5 sm:p-6">
      <div className="border-b border-[#272B30] pb-4">
        <h2 className="text-lg font-bold text-[#F4EFE6]">
          {isConference ? 'Conference Auditorium' : 'Theatre Auditorium'}
        </h2>
        <p className="text-xs text-[#B9C0B5]">
          Select seats directly from the auditorium rows below.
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

      {/* Stage / Podium */}
      <div className="mt-6 mb-6 mx-auto max-w-xl rounded-t-3xl border border-[#E66A3D]/40 bg-[#241E1B] py-3 text-center text-xs font-bold uppercase tracking-[0.25em] text-[#D7B56D]">
        {isConference ? 'Keynote Stage & Screen' : 'Theatre Stage'}
      </div>

      {/* Dense Rectangular Auditorium */}
      <div className="space-y-6">
        {sections.map((section) => {
          const rowMap =
            seatsBySectionAndRow.get(String(section.section_id)) || new Map();
          const rows = Array.from(rowMap.entries());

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

              <div className="overflow-x-auto space-y-2 pb-1">
                {rows.map(([rowLabel, rowSeats]) => {
                  const mid = Math.ceil(rowSeats.length / 2);
                  const leftSeats = rowSeats.slice(0, mid);
                  const rightSeats = rowSeats.slice(mid);

                  return (
                    <div
                      key={rowLabel}
                      className="flex items-center gap-2 min-w-[460px]"
                    >
                      <span className="w-6 text-center text-[11px] font-bold text-[#D7B56D]">
                        {rowLabel}
                      </span>

                      <div className="flex flex-1 justify-end gap-1.5">
                        {leftSeats.map((seat) => {
                          const eff = seat.effective_status || seat.status;
                          const isAvailable = eff === 'AVAILABLE';
                          const isHeldByMe = eff === 'HELD_BY_ME';
                          const isSelected = selectedSeatIds.includes(
                            String(seat.seat_id)
                          );

                          return (
                            <button
                              key={seat.seat_id}
                              type="button"
                              disabled={!isAvailable}
                              onClick={() => onToggleSeat(seat)}
                              aria-pressed={isSelected}
                              title={seat.seat_code}
                              className={cn(
                                'h-8 w-8 rounded-md border text-[10px] font-semibold transition-all',
                                isHeldByMe &&
                                  'border-[#D7B56D] bg-[#D7B56D]/20 text-[#D7B56D] cursor-not-allowed',
                                !isAvailable &&
                                  !isHeldByMe &&
                                  'border-[#25292E] bg-[#14171A] text-[#555C63] cursor-not-allowed opacity-50',
                                isAvailable &&
                                  !isSelected &&
                                  'border-[#3A4048] bg-[#252A30] text-[#F4EFE6] hover:border-[#E66A3D] cursor-pointer',
                                isSelected &&
                                  'border-[#E66A3D] bg-[#E66A3D] text-[#171A1D] cursor-pointer'
                              )}
                            >
                              {seat.seat_number}
                            </button>
                          );
                        })}
                      </div>

                      {/* Center Aisle */}
                      <div className="w-6 shrink-0" aria-hidden="true" />

                      <div className="flex flex-1 justify-start gap-1.5">
                        {rightSeats.map((seat) => {
                          const eff = seat.effective_status || seat.status;
                          const isAvailable = eff === 'AVAILABLE';
                          const isHeldByMe = eff === 'HELD_BY_ME';
                          const isSelected = selectedSeatIds.includes(
                            String(seat.seat_id)
                          );

                          return (
                            <button
                              key={seat.seat_id}
                              type="button"
                              disabled={!isAvailable}
                              onClick={() => onToggleSeat(seat)}
                              aria-pressed={isSelected}
                              title={seat.seat_code}
                              className={cn(
                                'h-8 w-8 rounded-md border text-[10px] font-semibold transition-all',
                                isHeldByMe &&
                                  'border-[#D7B56D] bg-[#D7B56D]/20 text-[#D7B56D] cursor-not-allowed',
                                !isAvailable &&
                                  !isHeldByMe &&
                                  'border-[#25292E] bg-[#14171A] text-[#555C63] cursor-not-allowed opacity-50',
                                isAvailable &&
                                  !isSelected &&
                                  'border-[#3A4048] bg-[#252A30] text-[#F4EFE6] hover:border-[#E66A3D] cursor-pointer',
                                isSelected &&
                                  'border-[#E66A3D] bg-[#E66A3D] text-[#171A1D] cursor-pointer'
                              )}
                            >
                              {seat.seat_number}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
