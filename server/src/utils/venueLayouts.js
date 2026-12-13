/**
 * Category-specific venue layouts & alphanumeric seat generator.
 * Ensures venue_type is strictly derived from category.
 */

export function resolveVenueType(category) {
  const normalized = (category || '').trim().toLowerCase();
  if (normalized === 'concert' || normalized === 'concerts' || normalized === 'sports') {
    return 'STADIUM';
  }
  return 'AUDITORIUM';
}

const SECTION_TEMPLATES = {
  concert: [
    { code: 'VIP', name: 'VIP Lounge', type: 'VIP', ratio: 0.12, multiplier: 1.8, prefix: 'VIP' },
    { code: 'FRONT_FLOOR', name: 'Front Floor', type: 'FLOOR', ratio: 0.22, multiplier: 1.4, prefix: 'FLR' },
    { code: 'GOLD', name: 'Gold Tier', type: 'TIER', ratio: 0.24, multiplier: 1.2, prefix: 'GLD' },
    { code: 'SILVER', name: 'Silver Tier', type: 'TIER', ratio: 0.24, multiplier: 1.0, prefix: 'SLV' },
    { code: 'BALCONY', name: 'Upper Deck', type: 'BALCONY', ratio: 0.18, multiplier: 0.85, prefix: 'UPP' },
  ],
  sports: [
    { code: 'VIP', name: 'VIP Pavilion', type: 'VIP', ratio: 0.12, multiplier: 1.8, prefix: 'VIP' },
    { code: 'NORTH_STAND', name: 'North Stand', type: 'STAND', ratio: 0.22, multiplier: 1.25, prefix: 'NTH' },
    { code: 'SOUTH_STAND', name: 'South Stand', type: 'STAND', ratio: 0.22, multiplier: 1.25, prefix: 'STH' },
    { code: 'EAST_STAND', name: 'East Stand', type: 'STAND', ratio: 0.22, multiplier: 1.0, prefix: 'EST' },
    { code: 'WEST_STAND', name: 'West Stand', type: 'STAND', ratio: 0.22, multiplier: 1.0, prefix: 'WST' },
  ],
  theatre: [
    { code: 'BOX', name: 'Royal Box', type: 'BOX', ratio: 0.1, multiplier: 1.75, prefix: 'BOX' },
    { code: 'DRESS_CIRCLE', name: 'Dress Circle', type: 'CIRCLE', ratio: 0.25, multiplier: 1.4, prefix: 'DC' },
    { code: 'STALLS', name: 'Stalls', type: 'STALLS', ratio: 0.4, multiplier: 1.15, prefix: 'ST' },
    { code: 'BALCONY', name: 'Balcony', type: 'BALCONY', ratio: 0.25, multiplier: 0.9, prefix: 'BAL' },
  ],
  conference: [
    { code: 'VIP', name: 'VIP Executive', type: 'VIP', ratio: 0.15, multiplier: 1.6, prefix: 'VIP' },
    { code: 'FRONT_ROWS', name: 'Front Rows', type: 'FRONT', ratio: 0.25, multiplier: 1.25, prefix: 'FR' },
    { code: 'MAIN_HALL', name: 'Main Seating Area', type: 'MAIN', ratio: 0.4, multiplier: 1.0, prefix: 'MN' },
    { code: 'REAR_ROWS', name: 'Rear Rows', type: 'REAR', ratio: 0.2, multiplier: 0.85, prefix: 'RR' },
  ],
};

function getTemplateKey(category) {
  const c = (category || '').trim().toLowerCase();
  if (c === 'concert' || c === 'concerts') return 'concert';
  if (c === 'sports') return 'sports';
  if (c === 'theatre') return 'theatre';
  return 'conference';
}

/**
 * Distributes totalSeats across category-specific sections and generates
 * unique alphanumeric seat_code values (e.g. VIP-A01, NTH-B04).
 */
export function buildSectionsAndSeats({ category, totalSeats, basePrice }) {
  const template = SECTION_TEMPLATES[getTemplateKey(category)];
  const sections = [];
  let remaining = totalSeats;

  template.forEach((tpl, idx) => {
    const isLast = idx === template.length - 1;
    const count = isLast
      ? remaining
      : Math.max(1, Math.round(totalSeats * tpl.ratio));
    const clampedCount = Math.min(count, remaining);
    remaining -= clampedCount;

    const sectionPrice = Math.round(Number(basePrice) * tpl.multiplier);
    const seats = [];
    const seatsPerRow = 10;

    for (let i = 0; i < clampedCount; i++) {
      const rowIndex = Math.floor(i / seatsPerRow);
      const rowLabel = String.fromCharCode(65 + (rowIndex % 26));
      const seatNumber = (i % seatsPerRow) + 1;
      const paddedNum = String(seatNumber).padStart(2, '0');
      const suffix = rowIndex >= 26 ? `${Math.floor(rowIndex / 26)}` : '';
      const seat_code = `${tpl.prefix}-${rowLabel}${suffix}${paddedNum}`;

      seats.push({
        row_label: `${rowLabel}${suffix}`,
        seat_number: seatNumber,
        seat_code,
        price: sectionPrice,
        status: 'AVAILABLE',
      });
    }

    sections.push({
      section_code: tpl.code,
      section_name: tpl.name,
      section_type: tpl.type,
      display_order: idx + 1,
      capacity: clampedCount,
      price: sectionPrice,
      layout_config: { prefix: tpl.prefix, seatsPerRow },
      seats,
    });
  });

  return sections;
}
