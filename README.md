# KATA — Event Ticket Booking System

**KATA** is a full-stack Event Ticket Booking System built with **React + Vite + Tailwind CSS**, **Node.js + Express**, and **PostgreSQL (Neon)**, following **Test-Driven Development (TDD)** and a layered backend architecture (`Routes → Controllers → Services → Repositories → PostgreSQL`).

---

## Key Features Implemented

### Authentication & Authorization
- JWT-based authentication with `HttpOnly` cookies and `Authorization: Bearer` support.
- `bcrypt` password hashing, `helmet` security headers, credentialed CORS, and login rate limiting.
- Role-based access control (`USER` and `ADMIN`), with protected routes on both frontend and backend.

### Events & Admin Dashboard
- **Public Discovery**: `GET /api/events`, `GET /api/events/search` (keyword, venue/city, category, date range, price range), `GET /api/events/:id`, `GET /api/events/:id/seats`.
- **Admin Management (`/admin`)**: Create, edit, safe-delete (archives if bookings exist), and add seats to events (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/seats`).
- **Admin Pricing & Offers**: Configurable `tax_settings`, `coupons`, and `payment_offers` endpoints (`/api/admin/*`).

### Interactive Venue Maps & Seat Selection
- **Concerts & Sports (`STADIUM`)**: Concentric circular/oval SVG stadium with **North, South, East, West** stands and **Lower / Upper Tier** selection, zooming into individual seat grids with ground/stage orientation.
- **Theatre & Conferences (`AUDITORIUM`)**: Dense rectangular auditorium layout with continuous alphabetical row labels (`A, B, C...`), numeric seat numbers, and center aisles.
- **Live Seat States**: `AVAILABLE`, `SELECTED`, `HELD_BY_ME`, `HELD_BY_OTHER`, `BOOKED`, `UNAVAILABLE`.

### Cart, 10-Minute Holds, Checkout & Bookings
- **Temporary Seat Holds**: `POST /api/events/:id/holds`, `GET /api/holds/me`, `DELETE /api/holds/:id` with 10-minute expiry and atomic row locking.
- **Checkout & Pricing**: Integer-paise backend pricing (`PricingService`) with configurable GST (`18%` default), convenience fee, coupon validation (`FIRST100`, `KATA10`, `WELCOME`), and simulated bank card / UPI QR payment options.
- **Transactional Confirmation & Cancellation**: `POST /api/checkout/confirm`, `GET /api/bookings/me`, and owner-only pre-event cancellation (`POST /api/bookings/:id/cancel`).

---

## Local Setup & Running

### 1. Backend (`server/`)
```bash
cd server
npm install
# Configure server/.env (DATABASE_URL, PORT, CORS_ORIGIN, JWT_SECRET, JWT_EXPIRES_IN)
node src/db/migrate.js
node src/db/seedAll.js
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

### 3. Running Tests
```bash
cd server
npm test
```
Current backend suite: **36 passed (36)** across `tests/auth.test.js`, `tests/events.test.js`, `tests/bookings.test.js`, and `tests/pricing.test.js`.

---

## My AI Usage

- **AI Tools Used**: Antigravity (Google DeepMind coding agent).
- **How AI Was Used**:
  - Audited the existing Neon PostgreSQL schema and layered Express architecture.
  - Wrote Vitest + Supertest TDD suites (`auth.test.js`, `events.test.js`, `bookings.test.js`, `pricing.test.js`) before implementing services and repositories.
  - Designed and implemented the concentric SVG stadium map, auditorium seat grid, 10-minute seat hold transactions, integer-paise pricing engine, and React UI components.
  - Debugged database constraints (such as `bookings_check`) and CORS/proxy configuration.
- **Reflection**: Using AI in a strict TDD loop accelerated boilerplate and UI iteration while keeping business logic, SQL transactions, and security checks verifiable through automated tests.
