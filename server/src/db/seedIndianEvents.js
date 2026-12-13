import pool from '../config/db.js';
import { createEventRepository } from '../repositories/eventRepository.js';
import { resolveVenueType } from '../utils/venueLayouts.js';

const INDIAN_EVENTS = [
  // Concerts
  {
    event_code: 'KATA-CON-AHM01',
    name: 'Arijit Singh — Live in Ahmedabad',
    description: 'An unforgettable stadium evening of soulful melodies and live orchestra.',
    venue: 'Narendra Modi Stadium',
    city: 'Ahmedabad',
    category: 'Concert',
    daysFromNow: 12,
    price: 1499,
    total_seats: 60,
  },
  {
    event_code: 'KATA-CON-MUM02',
    name: 'Sunburn Arena — Mumbai',
    description: 'High-energy electronic music festival under the Mumbai skyline.',
    venue: 'Mahalaxmi Racecourse',
    city: 'Mumbai',
    category: 'Concert',
    daysFromNow: 18,
    price: 1999,
    total_seats: 60,
  },
  {
    event_code: 'KATA-CON-BLR03',
    name: 'The Indie Sessions — Bengaluru',
    description: 'Acoustic and indie-rock showcase featuring India’s finest independent artists.',
    venue: 'Jayamahal Palace Grounds',
    city: 'Bengaluru',
    category: 'Concert',
    daysFromNow: 24,
    price: 999,
    total_seats: 50,
  },
  // Sports
  {
    event_code: 'KATA-SPT-AHM01',
    name: 'Gujarat Titans — Ahmedabad',
    description: 'Prime-time T20 cricket clash under floodlights at the world’s largest cricket stadium.',
    venue: 'Narendra Modi Stadium',
    city: 'Ahmedabad',
    category: 'Sports',
    daysFromNow: 9,
    price: 1200,
    total_seats: 60,
  },
  {
    event_code: 'KATA-SPT-MUM02',
    name: 'Mumbai Indians — Mumbai',
    description: 'Electric Wankhede atmosphere as Mumbai takes on its fiercest rivals.',
    venue: 'Wankhede Stadium',
    city: 'Mumbai',
    category: 'Sports',
    daysFromNow: 15,
    price: 1500,
    total_seats: 60,
  },
  {
    event_code: 'KATA-SPT-BLR03',
    name: 'Bengaluru FC — Bengaluru',
    description: 'ISL home fixture with the West Block Blues cheering from the stands.',
    venue: 'Sree Kanteerava Stadium',
    city: 'Bengaluru',
    category: 'Sports',
    daysFromNow: 21,
    price: 750,
    total_seats: 50,
  },
  // Theatre
  {
    event_code: 'KATA-THT-MUM01',
    name: 'The Last Monsoon — Mumbai',
    description: 'Critically acclaimed contemporary drama staged at the iconic Prithvi Theatre.',
    venue: 'Prithvi Theatre',
    city: 'Mumbai',
    category: 'Theatre',
    daysFromNow: 11,
    price: 650,
    total_seats: 40,
  },
  {
    event_code: 'KATA-THT-AHM02',
    name: 'Rangmanch — Ahmedabad',
    description: 'A celebration of Gujarati and Hindi stagecraft with live classical accompaniment.',
    venue: 'Tagore Memorial Hall',
    city: 'Ahmedabad',
    category: 'Theatre',
    daysFromNow: 19,
    price: 500,
    total_seats: 40,
  },
  // Conferences
  {
    event_code: 'KATA-CNF-BLR01',
    name: 'India Tech Summit — Bengaluru',
    description: 'Keynotes, engineering deep-dives, and founder panels shaping India’s tech ecosystem.',
    venue: 'Bangalore International Exhibition Centre',
    city: 'Bengaluru',
    category: 'Conference',
    daysFromNow: 26,
    price: 2999,
    total_seats: 40,
  },
  {
    event_code: 'KATA-CNF-HYD02',
    name: 'AI Innovation Forum — Hyderabad',
    description: 'Applied machine learning, cloud infrastructure, and enterprise AI workshops.',
    venue: 'HICC Novotel',
    city: 'Hyderabad',
    category: 'Conference',
    daysFromNow: 32,
    price: 2499,
    total_seats: 40,
  },
  {
    event_code: 'KATA-CNF-DEL03',
    name: 'Startup India Conclave — New Delhi',
    description: 'Connecting founders, operators, and venture leaders across India.',
    venue: 'Bharat Mandapam',
    city: 'New Delhi',
    category: 'Conference',
    daysFromNow: 38,
    price: 1999,
    total_seats: 40,
  },
];

async function seed() {
  const eventRepository = createEventRepository({ pool });

  // Remove old non-Indian placeholder events if they have no bookings
  await pool.query(
    `DELETE FROM events
     WHERE event_code IN ('KATA-CON-01','KATA-THT-02','KATA-SPT-03','KATA-CNF-04','KATA-CON-05')
       AND NOT EXISTS (SELECT 1 FROM bookings b WHERE b.event_id = events.event_id)`
  );

  let inserted = 0;
  for (const item of INDIAN_EVENTS) {
    const existing = await eventRepository.findByCode(item.event_code);
    if (existing) continue;

    const eventDate = new Date(Date.now() + item.daysFromNow * 86400000);
    eventDate.setHours(19, 0, 0, 0);
    const endDate = new Date(eventDate.getTime() + 3 * 60 * 60 * 1000);

    await eventRepository.createEvent({
      event_code: item.event_code,
      name: item.name,
      description: item.description,
      venue: item.venue,
      city: item.city,
      category: item.category,
      venue_type: resolveVenueType(item.category),
      event_datetime: eventDate.toISOString(),
      end_datetime: endDate.toISOString(),
      image_url: null,
      price: item.price,
      total_seats: item.total_seats,
      available_seats: item.total_seats,
    });
    inserted++;
  }

  console.log(`Seed complete. Inserted ${inserted} new Indian events.`);
}

seed()
  .then(() => pool.end())
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
