/**
 * Category-specific venue layouts & alphanumeric seat generator.
 * - Concert & Sports: STADIUM with North, South, East, West stands (LOWER & UPPER tiers)
 * - Theatre: AUDITORIUM with Stalls, Dress Circle, Balcony
 * - Conference: AUDITORIUM with Main Hall, Front Rows, Rear Rows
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
    { code: 'NORTH_LOWER', name: 'North Stand — Lower Tier', type: 'NORTH', tier: 'LOWER', ratio: 0.14, multiplier: 1.6, prefix: 'NL', seatsPerRow: 10 },
    { code: 'NORTH_UPPER', name: 'North Stand — Upper Tier', type: 'NORTH', tier: 'UPPER', ratio: 0.12, multiplier: 1.2, prefix: 'NU', seatsPerRow: 10 },
    { code: 'SOUTH_LOWER', name: 'South Stand — Lower Tier', type: 'SOUTH', tier: 'LOWER', ratio: 0.14, multiplier: 1.5, prefix: 'SL', seatsPerRow: 10 },
    { code: 'SOUTH_UPPER', name: 'South Stand — Upper Tier', type: 'SOUTH', tier: 'UPPER', ratio: 0.12, multiplier: 1.1, prefix: 'SU', seatsPerRow: 10 },
    { code: 'EAST_LOWER', name: 'East Stand — Lower Tier', type: 'EAST', tier: 'LOWER', ratio: 0.12, multiplier: 1.35, prefix: 'EL', seatsPerRow: 10 },
    { code: 'EAST_UPPER', name: 'East Stand — Upper Tier', type: 'EAST', tier: 'UPPER', ratio: 0.12, multiplier: 1.0, prefix: 'EU', seatsPerRow: 10 },
    { code: 'WEST_LOWER', name: 'West Stand — Lower Tier', type: 'WEST', tier: 'LOWER', ratio: 0.12, multiplier: 1.35, prefix: 'WL', seatsPerRow: 10 },
    { code: 'WEST_UPPER', name: 'West Stand — Upper Tier', type: 'WEST', tier: 'UPPER', ratio: 0.12, multiplier: 1.0, prefix: 'WU', seatsPerRow: 10 },
  ],
  sports: [
    { code: 'NORTH_LOWER', name: 'North Stand — Lower Tier', type: 'NORTH', tier: 'LOWER', ratio: 0.14, multiplier: 1.5, prefix: 'NL', seatsPerRow: 10 },
    { code: 'NORTH_UPPER', name: 'North Stand — Upper Tier', type: 'NORTH', tier: 'UPPER', ratio: 0.12, multiplier: 1.15, prefix: 'NU', seatsPerRow: 10 },
    { code: 'SOUTH_LOWER', name: 'South Stand — Lower Tier', type: 'SOUTH', tier: 'LOWER', ratio: 0.14, multiplier: 1.5, prefix: 'SL', seatsPerRow: 10 },
    { code: 'SOUTH_UPPER', name: 'South Stand — Upper Tier', type: 'SOUTH', tier: 'UPPER', ratio: 0.12, multiplier: 1.15, prefix: 'SU', seatsPerRow: 10 },
    { code: 'EAST_LOWER', name: 'East Stand — Lower Tier', type: 'EAST', tier: 'LOWER', ratio: 0.12, multiplier: 1.3, prefix: 'EL', seatsPerRow: 10 },
    { code: 'EAST_UPPER', name: 'East Stand — Upper Tier', type: 'EAST', tier: 'UPPER', ratio: 0.12, multiplier: 1.0, prefix: 'EU', seatsPerRow: 10 },
    { code: 'WEST_LOWER', name: 'West Stand — Lower Tier', type: 'WEST', tier: 'LOWER', ratio: 0.12, multiplier: 1.3, prefix: 'WL', seatsPerRow: 10 },
    { code: 'WEST_UPPER', name: 'West Stand — Upper Tier', type: 'WEST', tier: 'UPPER', ratio: 0.12, multiplier: 1.0, prefix: 'WU', seatsPerRow: 10 },
  ],
  theatre: [
    { code: 'STALLS', name: 'Stalls', type: 'STALLS', tier: 'MAIN', ratio: 0.45, multiplier: 1.3, prefix: 'ST', seatsPerRow: 12 },
    { code: 'DRESS_CIRCLE', name: 'Dress Circle', type: 'DRESS_CIRCLE', tier: 'MAIN', ratio: 0.3, multiplier: 1.5, prefix: 'DC', seatsPerRow: 12 },
    { code: 'BALCONY', name: 'Balcony', type: 'BALCONY', tier: 'MAIN', ratio: 0.25, multiplier: 1.0, prefix: 'BAL', seatsPerRow: 12 },
  ],
  conference: [
    { code: 'FRONT_ROWS', name: 'Front Executive Rows', type: 'FRONT', tier: 'MAIN', ratio: 0.25, multiplier: 1.4, prefix: 'FR', seatsPerRow: 12 },
    { code: 'MAIN_HALL', name: 'Main Auditorium', type: 'MAIN', tier: 'MAIN', ratio: 0.5, multiplier: 1.0, prefix: 'MN', seatsPerRow: 12 },
    { code: 'REAR_ROWS', name: 'Rear Auditorium', type: 'REAR', tier: 'MAIN', ratio: 0.25, multiplier: 0.85, prefix: 'RR', seatsPerRow: 12 },
  ],
};

function getTemplateKey(category) {
  const c = (category || '').trim().toLowerCase();
  if (c === 'concert' || c === 'concerts') return 'concert';
  if (c === 'sports') return 'sports';
  if (c === 'theatre') return 'theatre';
  return 'conference';
}

function formatRowLabel(index) {
  if (index < 26) return String.fromCharCode(65 + index);
  const first = String.fromCharCode(65 + Math.floor(index / 26) - 1);
  const second = String.fromCharCode(65 + (index % 26));
  return `${first}${second}`;
}

export function buildSectionsAndSeats({ category, totalSeats, basePrice }) {
  const key = getTemplateKey(category);
  const template = SECTION_TEMPLATES[key];
  const isAuditorium = key === 'theatre' || key === 'conference';
  const sections = [];
  let remaining = totalSeats;
  let globalRowOffset = 0;

  template.forEach((tpl, idx) => {
    const isLast = idx === template.length - 1;
    const count = isLast
      ? remaining
      : Math.max(1, Math.round(totalSeats * tpl.ratio));
    const clampedCount = Math.max(0, Math.min(count, remaining));
    remaining -= clampedCount;

    const sectionPrice = Math.round(Number(basePrice) * tpl.multiplier);
    const seats = [];
    const seatsPerRow = tpl.seatsPerRow || 10;
    const rowsInSection = Math.ceil(clampedCount / seatsPerRow);

    for (let i = 0; i < clampedCount; i++) {
      const localRowIndex = Math.floor(i / seatsPerRow);
      const rowIndex = isAuditorium ? globalRowOffset + localRowIndex : localRowIndex;
      const rowLabel = formatRowLabel(rowIndex);
      const seatNumber = (i % seatsPerRow) + 1;
      const paddedNum = String(seatNumber).padStart(2, '0');
      const seat_code = `${tpl.prefix}-${rowLabel}${paddedNum}`;

      seats.push({
        row_label: rowLabel,
        seat_number: seatNumber,
        seat_code,
        price: sectionPrice,
        status: 'AVAILABLE',
      });
    }

    if (isAuditorium) {
      globalRowOffset += rowsInSection;
    }

    sections.push({
      section_code: tpl.code,
      section_name: tpl.name,
      section_type: tpl.type,
      tier: tpl.tier,
      display_order: idx + 1,
      capacity: clampedCount,
      price: sectionPrice,
      layout_config: { prefix: tpl.prefix, seatsPerRow },
      seats,
    });
  });

  return sections;
}
