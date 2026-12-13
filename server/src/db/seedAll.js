import pool from '../config/db.js';
import { createEventRepository } from '../repositories/eventRepository.js';
import { resolveVenueType } from '../utils/venueLayouts.js';

const INDIAN_EVENTS = [
  {
    event_code: 'KATA-CON-AHM01',
    name: 'Arijit Singh — Live in Ahmedabad',
    description: 'An unforgettable stadium evening of soulful melodies and live orchestra.',
    venue: 'Narendra Modi Stadium',
    city: 'Ahmedabad',
    category: 'Concert',
    daysFromNow: 12,
    price: 1499,
    total_seats: 400,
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
    total_seats: 400,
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
    total_seats: 400,
  },
  {
    event_code: 'KATA-SPT-AHM01',
    name: 'Gujarat Titans — Ahmedabad',
    description: 'Prime-time T20 cricket clash under floodlights at the world’s largest cricket stadium.',
    venue: 'Narendra Modi Stadium',
    city: 'Ahmedabad',
    category: 'Sports',
    daysFromNow: 9,
    price: 1200,
    total_seats: 400,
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
    total_seats: 400,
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
    total_seats: 400,
  },
  {
    event_code: 'KATA-THT-MUM01',
    name: 'The Last Monsoon — Mumbai',
    description: 'Critically acclaimed contemporary drama staged at the iconic Prithvi Theatre.',
    venue: 'Prithvi Theatre',
    city: 'Mumbai',
    category: 'Theatre',
    daysFromNow: 11,
    price: 650,
    total_seats: 120,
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
    total_seats: 120,
  },
  {
    event_code: 'KATA-CNF-BLR01',
    name: 'India Tech Summit — Bengaluru',
    description: 'Keynotes, engineering deep-dives, and founder panels shaping India’s tech ecosystem.',
    venue: 'Bangalore International Exhibition Centre',
    city: 'Bengaluru',
    category: 'Conference',
    daysFromNow: 26,
    price: 2999,
    total_seats: 96,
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
    total_seats: 96,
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
    total_seats: 96,
  },
];

const COUPONS = [
  {
    code: 'FIRST100',
    description: 'Flat ₹100 off on your booking',
    discount_type: 'FIXED',
    discount_value: 10000, // paise
    max_discount_paise: 10000,
    minimum_order_paise: 50000, // ₹500
    usage_limit: 500,
    per_user_limit: 1,
  },
  {
    code: 'KATA10',
    description: '10% off up to ₹500',
    discount_type: 'PERCENTAGE',
    discount_value: 10,
    max_discount_paise: 50000, // ₹500
    minimum_order_paise: 100000, // ₹1,000
    usage_limit: 1000,
    per_user_limit: 2,
  },
  {
    code: 'WELCOME',
    description: 'Flat ₹250 off on orders above ₹1,500',
    discount_type: 'FIXED',
    discount_value: 25000,
    max_discount_paise: 25000,
    minimum_order_paise: 150000,
    usage_limit: 500,
    per_user_limit: 1,
  },
];

const PAYMENT_OFFERS = [
  {
    offer_code: 'HDFC10',
    bank_name: 'HDFC Bank',
    payment_method: 'CARD',
    description: '10% instant discount up to ₹500 on HDFC Bank Cards (Demo)',
    discount_type: 'PERCENTAGE',
    discount_value: 10,
    max_discount_paise: 50000,
    minimum_order_paise: 100000,
  },
  {
    offer_code: 'AXIS500',
    bank_name: 'Axis Bank',
    payment_method: 'CARD',
    description: 'Flat ₹500 off on Axis Bank Credit Cards above ₹3,000 (Demo)',
    discount_type: 'FIXED',
    discount_value: 50000,
    max_discount_paise: 50000,
    minimum_order_paise: 300000,
  },
  {
    offer_code: 'ICICI5',
    bank_name: 'ICICI Bank',
    payment_method: 'CARD',
    description: '5% instant discount up to ₹300 on ICICI Bank Cards (Demo)',
    discount_type: 'PERCENTAGE',
    discount_value: 5,
    max_discount_paise: 30000,
    minimum_order_paise: 80000,
  },
];

async function seedAll() {
  const eventRepository = createEventRepository({ pool });

  let eventsInserted = 0;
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
    eventsInserted++;
  }

  for (const c of COUPONS) {
    await pool.query(
      `INSERT INTO coupons
        (code, description, discount_type, discount_value, max_discount_paise,
         minimum_order_paise, usage_limit, per_user_limit, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE)
       ON CONFLICT (code) DO NOTHING`,
      [
        c.code,
        c.description,
        c.discount_type,
        c.discount_value,
        c.max_discount_paise,
        c.minimum_order_paise,
        c.usage_limit,
        c.per_user_limit,
      ]
    );
  }

  for (const o of PAYMENT_OFFERS) {
    await pool.query(
      `INSERT INTO payment_offers
        (offer_code, bank_name, payment_method, description, discount_type,
         discount_value, max_discount_paise, minimum_order_paise, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE)
       ON CONFLICT (offer_code) DO NOTHING`,
      [
        o.offer_code,
        o.bank_name,
        o.payment_method,
        o.description,
        o.discount_type,
        o.discount_value,
        o.max_discount_paise,
        o.minimum_order_paise,
      ]
    );
  }

  console.log(`Seed complete. Inserted ${eventsInserted} events, ensured coupons & payment offers.`);
}

seedAll()
  .then(() => pool.end())
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
