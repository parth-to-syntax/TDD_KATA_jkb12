import { ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { formatEventPrice } from '../../lib/eventMedia';
import { cn } from '../../lib/utils';

const STAND_ANGLES = {
  NORTH: { start: -130, end: -50 },
  EAST: { start: -40, end: 40 },
  SOUTH: { start: 50, end: 130 },
  WEST: { start: 140, end: 220 },
};

const TIER_COLORS = {
  LOWER: '#F5F5F5',
  UPPER: '#E5E5E5',
};

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcWedge(cx, cy, rInner, rOuter, startAngle, endAngle) {
  const p1 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p3 = polarToCartesian(cx, cy, rInner, startAngle);
  const p4 = polarToCartesian(cx, cy, rInner, endAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 1 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function StadiumVenueMap({
  category,
  sections,
  seats,
  selectedSeatIds,
  onToggleSeat,
}) {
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

  const activeSection = sections.find(
    (s) => String(s.section_id) === String(selectedSectionId)
  );
  const activeSeats = activeSection
    ? seatsBySection.get(String(activeSection.section_id)) || []
    : [];

  return (
    <div className="rounded-2xl border border-[#292929] bg-[#111111] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#F5F5F5]">
            {activeSection
              ? activeSection.section_name
              : isSports
              ? 'Stadium Overview — Select a Section'
              : 'Arena Overview — Select a Section'}
          </h2>
          <p className="text-xs text-[#929292]">
            {activeSection
              ? 'Select available seats below, then add them to your cart.'
              : 'Colored sections have available seats; grey sections are sold out.'}
          </p>
        </div>

        {activeSection && (
          <button
            type="button"
            onClick={() => setSelectedSectionId(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-xs font-semibold text-[#F5F5F5] hover:bg-[#181818] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#F5F5F5]" />
            Back to Stadium
          </button>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#929292]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#F5F5F5]" />
          Lower Tier
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#E5E5E5]" />
          Upper Tier
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#3A3F45]" />
          Sold Out
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-[#F5F5F5] bg-[#F5F5F5]/30" />
          Selected
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!activeSection ? (
          <motion.div
            key="ring-overview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6 grid gap-6 lg:grid-cols-12 items-center"
          >
            {/* Circular Concentric Ring SVG */}
            <div className="lg:col-span-7 flex justify-center">
              <svg
                viewBox="0 0 420 420"
                className="w-full max-w-[380px] h-auto"
                role="img"
                aria-label="Interactive circular stadium map"
              >
                {/* Center Pitch / Stage */}
                <circle
                  cx="210"
                  cy="210"
                  r="82"
                  fill={isSports ? '#26422C' : '#2A1F1B'}
                  stroke={isSports ? '#4C7A56' : '#F5F5F5'}
                  strokeWidth="2.5"
                />
                {isSports ? (
                  <rect
                    x="198"
                    y="175"
                    width="24"
                    height="70"
                    rx="3"
                    fill="#9C7A4C"
                    opacity="0.85"
                  />
                ) : (
                  <text
                    x="210"
                    y="214"
                    textAnchor="middle"
                    fill="#F5F5F5"
                    fontSize="12"
                    fontWeight="700"
                    letterSpacing="2"
                  >
                    STAGE
                  </text>
                )}

                {/* Concentric Stand Wedges */}
                {sections.map((sec) => {
                  const stand = STAND_ANGLES[(sec.section_type || '').toUpperCase()];
                  if (!stand) return null;
                  const isUpper = (sec.tier || '').toUpperCase() === 'UPPER';
                  const rInner = isUpper ? 148 : 98;
                  const rOuter = isUpper ? 192 : 142;
                  const path = describeArcWedge(
                    210,
                    210,
                    rInner,
                    rOuter,
                    stand.start,
                    stand.end
                  );
                  const secSeats = seatsBySection.get(String(sec.section_id)) || [];
                  const available = secSeats.filter(
                    (s) => (s.effective_status || s.status) === 'AVAILABLE'
                  ).length;
                  const isSoldOut = available === 0;
                  const fill = isSoldOut
                    ? '#2F343A'
                    : TIER_COLORS[sec.tier] || '#F5F5F5';

                  const midAngle = (stand.start + stand.end) / 2;
                  const labelPos = polarToCartesian(
                    210,
                    210,
                    (rInner + rOuter) / 2,
                    midAngle
                  );

                  return (
                    <g
                      key={sec.section_id}
                      onClick={() => !isSoldOut && setSelectedSectionId(sec.section_id)}
                      className={isSoldOut ? 'cursor-not-allowed' : 'cursor-pointer'}
                    >
                      <path
                        d={path}
                        fill={fill}
                        fillOpacity={isSoldOut ? 0.55 : 0.85}
                        stroke="#080808"
                        strokeWidth="2"
                        className="transition-opacity hover:opacity-100"
                      />
                      <text
                        x={labelPos.x}
                        y={labelPos.y + 3}
                        textAnchor="middle"
                        fill={isSoldOut ? '#929292' : '#080808'}
                        fontSize="9"
                        fontWeight="700"
                      >
                        {formatEventPrice(sec.price)}
                      </text>
                    </g>
                  );
                })}

                {/* Cardinal Labels */}
                <text x="210" y="14" textAnchor="middle" fill="#929292" fontSize="10" fontWeight="700">NORTH</text>
                <text x="210" y="412" textAnchor="middle" fill="#929292" fontSize="10" fontWeight="700">SOUTH</text>
                <text x="404" y="214" textAnchor="middle" fill="#929292" fontSize="10" fontWeight="700">EAST</text>
                <text x="16" y="214" textAnchor="middle" fill="#929292" fontSize="10" fontWeight="700">WEST</text>
              </svg>
            </div>

            {/* Section List */}
            <div className="lg:col-span-5 space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {sections.map((sec) => {
                const secSeats = seatsBySection.get(String(sec.section_id)) || [];
                const available = secSeats.filter(
                  (s) => (s.effective_status || s.status) === 'AVAILABLE'
                ).length;
                const isSoldOut = available === 0;

                return (
                  <button
                    key={sec.section_id}
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => setSelectedSectionId(sec.section_id)}
                    className={cn(
                      'w-full flex items-center justify-between rounded-xl border p-3 text-left transition-colors',
                      isSoldOut
                        ? 'border-[#292929] bg-[#111111] opacity-55 cursor-not-allowed'
                        : 'border-[#292929] bg-[#111111] hover:border-[#F5F5F5] cursor-pointer'
                    )}
                  >
                    <div>
                      <p className="text-xs font-bold text-[#F5F5F5]">
                        {sec.section_name}
                      </p>
                      <p className="text-[11px] text-[#929292]">
                        {isSoldOut ? 'Sold Out' : `${available} seats available`}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#E5E5E5]">
                      {formatEventPrice(sec.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="seat-grid"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6 space-y-4"
          >
            <div className="mx-auto max-w-md rounded-t-2xl border border-[#F5F5F5]/40 bg-[#241E1B] py-2 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5E5E5]">
              ↑ {isSports ? 'Playing Field / Pitch This Way' : 'Main Stage This Way'} ↑
            </div>
            <div className="overflow-x-auto pb-2">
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
                    className={cn(
                      'flex h-11 items-center justify-center rounded-lg border text-[11px] font-semibold transition-all',
                      isHeldByMe &&
                        'border-[#E5E5E5] bg-[#E5E5E5]/20 text-[#E5E5E5] cursor-not-allowed',
                      !isAvailable &&
                        !isHeldByMe &&
                        'border-[#25292E] bg-[#0D0D0D] text-[#555C63] cursor-not-allowed opacity-50',
                      isAvailable &&
                        !isSelected &&
                        'border-[#333333] bg-[#181818] text-[#F5F5F5] hover:border-[#F5F5F5] cursor-pointer',
                      isSelected &&
                        'border-[#F5F5F5] bg-[#F5F5F5] text-[#080808] shadow-md cursor-pointer'
                    )}
                  >
                    {seat.seat_code}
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
