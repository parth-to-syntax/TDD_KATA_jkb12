/**
 * TEMPORARY PHASE 2 PREVIEW DATA
 * Isolated from backend API integration. Will be replaced by GET /api/events in Phase 2.
 */

export const EVENT_CATEGORIES = [
  'All',
  'Concerts',
  'Theatre',
  'Sports',
  'Conferences',
];

export const FALLBACK_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80';

export const MOCK_EVENTS = [
  {
    id: 'evt-1',
    featured: true,
    category: 'Concerts',
    title: 'Midnight Symphony & Analog Synth Live',
    subtitle: 'An intimate orchestral-electronic residency under the glass dome.',
    date: 'Fri, May 15 · 8:30 PM',
    venue: 'Symphony Hall, Chicago',
    price: '$95',
    availability: 'Limited Seats',
    seatsLeft: 18,
    image:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=80',
    imageAlt: 'Warm stage lights illuminating a live concert crowd',
  },
  {
    id: 'evt-2',
    featured: false,
    category: 'Theatre',
    title: 'The Glass Conservatory',
    subtitle: 'Tony-nominated drama returning for a 6-week limited run.',
    date: 'Sat, May 23 · 7:00 PM',
    venue: 'Lyric Playhouse, New York',
    price: '$120',
    availability: 'Available',
    seatsLeft: 64,
    image:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Actors performing under dramatic theatre spotlights',
  },
  {
    id: 'evt-3',
    featured: false,
    category: 'Sports',
    title: 'Continental Clay Court Finals',
    subtitle: 'Championship singles & doubles under floodlights.',
    date: 'Sun, Jun 07 · 4:00 PM',
    venue: 'National Tennis Center',
    price: '$145',
    availability: 'Selling Fast',
    seatsLeft: 9,
    image:
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Packed stadium arena during a major evening sporting event',
  },
  {
    id: 'evt-4',
    featured: false,
    category: 'Conferences',
    title: 'Craft & Systems Design Summit',
    subtitle: 'Two days of architecture keynotes, workshops, and live critiques.',
    date: 'Thu, Jun 18 · 9:00 AM',
    venue: 'Yerba Buena Center, SF',
    price: '$290',
    availability: 'Available',
    seatsLeft: 112,
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Speaker addressing an audience at a modern design conference',
  },
  {
    id: 'evt-5',
    featured: false,
    category: 'Concerts',
    title: 'Velvet Brass & Late-Night Jazz',
    subtitle: 'Quartet sessions with vinyl listening lounge access.',
    date: 'Fri, Jun 26 · 9:30 PM',
    venue: 'Blue Note Annex, Austin',
    price: '$65',
    availability: 'Available',
    seatsLeft: 42,
    image:
      'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Jazz musician playing brass instrument in warm amber lighting',
  },
];
