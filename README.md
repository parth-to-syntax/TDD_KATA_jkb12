# KATA — Event Ticket Booking System

**KATA** is a full-stack Event Ticket Booking System built with **React + Vite + Tailwind CSS**, **Node.js + Express**, and **PostgreSQL (Neon)**, deployed with **Vercel** (frontend) and **AWS Lambda + API Gateway + SQS** (backend).

---

## System Architecture

```mermaid
flowchart TD
    User["User Browser (Desktop / Mobile)"] --> Vercel["React + Vite SPA (Vercel)"]
    Vercel -->|"HTTPS /api/* (JWT Cookie & Bearer)"| APIGW["AWS API Gateway (HTTP API)"]
    APIGW -->|"Proxy"| ApiLambda["AWS Lambda: api (Express + serverless-http)"]
    ApiLambda -->|"Parameterized SQL & Transactions"| Neon["Neon PostgreSQL (Cloud)"]
    ApiLambda -->|"Enqueue Post-Booking Events"| SQS["Amazon SQS: BookingNotificationsQueue"]
    SQS -->|"Batch Trigger"| WorkerLambda["AWS Lambda: bookingWorker"]
    SQS -->|"After 3 Retries"| DLQ["Amazon SQS: BookingNotificationsDLQ"]
```

---

## Booking & Checkout Flow

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React Frontend
    participant API as Express / Lambda API
    participant DB as Neon PostgreSQL

    U->>FE: Browse Discover & select event
    FE->>API: GET /api/events/:id/seats
    API-->>FE: Sections + live seat statuses
    U->>FE: Select seats & click Add to Cart
    FE->>API: POST /api/events/:id/holds
    API->>DB: Lock seats & create 10-min seat_holds
    DB-->>API: Holds created
    API-->>FE: Redirect to /cart (live countdown)
    U->>FE: Proceed to Checkout & apply coupon/offer
    FE->>API: POST /api/checkout/quote
    API-->>FE: Authoritative paise quote (Subtotal + Fee + GST - Discounts)
    U->>FE: Click Confirm Booking
    FE->>API: POST /api/checkout/confirm
    API->>DB: BEGIN -> Lock seats -> Revalidate -> Insert booking -> BOOKED -> Release holds -> COMMIT
    DB-->>API: Booking reference (KATA-XXXXXX)
    API-->>FE: Booking Confirmation + Printable PDF Ticket
```

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, React Router, Motion, Lucide Icons, `qrcode`
- **Backend**: Node.js, Express, `pg` (node-postgres), `bcrypt`, `jsonwebtoken`, `helmet`, `express-rate-limit`, `cookie-parser`, `serverless-http`
- **Database**: PostgreSQL hosted on Neon
- **Testing**: Vitest + Supertest
- **Cloud**: Vercel (Frontend), AWS Lambda + HTTP API + SQS (Backend via Serverless Framework)

---

## Commands Reference

### 1. Backend Setup, Migrations & Seeding
```bash
cd server
npm install
node src/db/migrate.js
node src/db/seedAll.js
```

### 2. Run Locally
```bash
# Terminal 1 — Backend (http://localhost:5003)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

### 3. Run Tests & Production Build
```bash
# Backend TDD suite (36 tests across 4 suites)
cd server
npm test

# Frontend lint & production build
cd client
npm run lint
npm run build
```

### 4. Deploy Backend to AWS (`ap-south-1`)
```bash
cd server
set -a && source .env && set +a
serverless deploy --stage prod --region ap-south-1
```

### 5. Verify Live AWS Endpoints
```bash
curl https://e9jgajoei4.execute-api.ap-south-1.amazonaws.com/health
curl https://e9jgajoei4.execute-api.ap-south-1.amazonaws.com/health/db
```

---

## Environment Variables

### `server/.env`
```env
DATABASE_URL=your_neon_postgresql_connection_string
PORT=5003
CORS_ORIGIN=https://eventbooking-ashy.vercel.app,http://localhost:5173
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

### Vercel (Frontend)
```env
VITE_API_URL=https://e9jgajoei4.execute-api.ap-south-1.amazonaws.com
```

---

## My AI Usage

- **AI Tools Used**: Antigravity (Google DeepMind coding agent).
- **How AI Was Used**:
  - Audited the Neon PostgreSQL schema and designed incremental migrations (`venue_sections`, `event_seats`, `seat_holds`, `coupons`, `coupon_redemptions`, `payment_offers`, `tax_settings`).
  - Wrote Vitest + Supertest TDD suites (`auth.test.js`, `events.test.js`, `bookings.test.js`, `pricing.test.js`) before implementing services and repositories.
  - Built the District-inspired monochrome UI, floating glass navbar, circular SVG stadium map, dense auditorium map, real scannable QR code, and printable PDF tickets.
  - Configured `serverless.yml`, `src/lambda.js`, and `src/workers/bookingWorker.js` and deployed the backend to AWS.
- **Reflection**: Using AI in a structured TDD loop accelerated full-stack delivery while keeping database transactions, concurrency locking, and pricing calculations verifiable through automated tests.
