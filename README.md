# KATA — Event Ticket Booking System

> *Every moment deserves a front-row seat.*

**KATA** is a full-stack, production-deployed Event Ticket Booking Platform built with **React + Vite + Tailwind CSS**, **Node.js + Express**, **PostgreSQL (Neon)**, and **Upstash Redis**, deployed on **Vercel** (frontend) and **AWS Lambda + API Gateway + SQS** (backend).

Designed and built using **Test-Driven Development (TDD)** and a strict layered architecture (`Routes → Controllers → Services → Repositories → PostgreSQL`), KATA goes beyond basic CRUD to solve real-world ticketing challenges: concurrent seat contention, temporary 10-minute holds, integer-paise financial calculations, and category-specific interactive venue maps.

---

## What We Implemented & How It Works

### 1. Cinematic 3D Entry & District-Inspired Monochrome UI
- **3D Multi-Layer Rolled Film Tunnel (`/`)**: Built with **GSAP + ScrollTrigger** and CSS 3D transforms (`perspective`, `translateZ`, `rotateX/Y/Z`). Scrolling pins the viewport and flies the camera through staggered cinema film-reel layers before revealing KATA's feature showcase.
- **Floating Glass Navbar & Manrope Typography**: Translucent `backdrop-filter: blur(20px)` floating header with animated active route pills and a circular user avatar dropdown.
- **Auth Pages (`/login`, `/register`)**: Interactive **Galaxy** WebGL starfield background, `HttpOnly` cookie + `Bearer` JWT authentication, and **Quick Demo Access** buttons (`Login as User` & `Login as Admin`) for instant evaluation.

### 2. Category-Specific Interactive Venue Maps (`/events/:id`)
- **Concerts & Sports (`STADIUM`)**: A concentric circular/oval SVG stadium with **North, South, East, West** stands and **Lower / Upper Tier** arcs. Available sections are highlighted while sold-out sections render in muted grey. Clicking a tier zooms into its seat grid with a directional stage/pitch indicator.
- **Theatre & Conferences (`AUDITORIUM`)**: A dense rectangular auditorium layout with **continuous alphabetical row labels** (`A, B, C, D...`), numeric seat numbers, and center aisles—allowing direct seat selection without zoom.
- **Live Seat States**: Every seat reflects real-time PostgreSQL + hold state (`AVAILABLE`, `SELECTED`, `HELD_BY_ME`, `HELD_BY_OTHER`, `BOOKED`).

### 3. 10-Minute Seat Holds & Persistent Cart (`/cart`)
- Selecting seats does **not** immediately confirm a booking. Instead, `POST /api/events/:id/holds` acquires a **10-minute hold** in `seat_holds` using PostgreSQL `FOR UPDATE` row locking.
- Expired holds are automatically reclaimed, and `/cart` displays a live `MM:SS` countdown with instant hold release (`DELETE /api/holds/:id`).

### 4. Integer-Paise Pricing, Coupons, GST & Checkout (`/checkout`)
- **Zero Floating-Point Drift**: `PricingService` calculates all amounts in **integer paise**:
  - Ticket Subtotal + Configurable Convenience Fee (`₹50`) + Configurable GST (`18%`) − Coupon Discount − Bank Card Offer Discount.
- **Coupons & Bank Offers**: Validates `FIRST100`, `KATA10`, and `WELCOME` against active dates, minimum order value, total usage limits, and per-user redemption limits.
- **Multi-Method Payment & Real Scannable QR**: Tabbed payment UI (UPI, Debit/Credit Card, Wallets, Net Banking, Pay Later). Selecting UPI generates a real scannable QR code (`qrcode`) encoding `Pay Rs <amount>`.
- **Transactional Confirmation (`POST /api/checkout/confirm`)**: Locks seats, revalidates holds/coupons/offers, writes an immutable price snapshot to `bookings`, marks seats `BOOKED`, records `coupon_redemptions`, and releases holds in a single atomic transaction.

### 5. My Bookings, Printable PDF Tickets & Admin Dashboard
- **My Bookings (`/bookings`)**: View booking references (`KATA-XXXXXX`), seat codes, price breakdowns, **Print / Save PDF** tickets (`@media print`), and owner-only pre-event cancellation (`POST /api/bookings/:id/cancel`) that atomically releases seats.
- **Admin Dashboard (`/admin`)**: Role-protected (`ADMIN` only) interface to create, edit, soft/hard-delete, and add seats to events.

### 6. Performance, Cloud & CI/CD Security
- **Upstash Redis (`@upstash/redis`)**: Serverless HTTP REST caching on `GET /api/events` (60s TTL, invalidated on admin mutations).
- **AWS Serverless (`serverless.yml`)**: API Gateway HTTP API, `api` Lambda (`serverless-http`), and `bookingWorker` Lambda consuming **Amazon SQS** (`BookingNotificationsQueue` + DLQ).
- **GitHub Actions CI/CD (`.github/workflows/ci-security.yml`)**: Runs backend Vitest suite, frontend lint/build, `npm audit --omit=dev`, **Gitleaks** secret scanning, and **CodeQL** static analysis on every push.

---

## System Architecture

```mermaid
flowchart TD
    User["User Browser (Desktop / Mobile)"] --> Vercel["React + Vite SPA (Vercel)"]
    Vercel -->|"HTTPS /api/* (JWT Cookie & Bearer)"| APIGW["AWS API Gateway (HTTP API)"]
    APIGW -->|"Proxy"| ApiLambda["AWS Lambda: api (Express + serverless-http)"]
    ApiLambda -->|"REST Cache (60s TTL)"| Redis["Upstash Redis"]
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

## Commands Reference

### Local Setup, Migrations & Seeding
```bash
cd server
npm install
node src/db/migrate.js
node src/db/seedAll.js
```

### Run Locally
```bash
# Terminal 1 — Backend (http://localhost:5003)
cd server && npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client && npm install && npm run dev
```

### Tests & Production Build
```bash
# Backend TDD suite (36 tests across 4 suites)
cd server && npm test

# Frontend lint & production build
cd client && npm run lint && npm run build
```

### Deploy Backend to AWS (`ap-south-1`)
```bash
cd server
set -a && source .env && set +a
serverless deploy --stage prod --region ap-south-1
```

---

## My AI Usage

- **AI Tools Used**: Antigravity (Google DeepMind coding agent).
- **How AI Was Used**:
  - Audited the Neon PostgreSQL schema and designed incremental migrations (`venue_sections`, `event_seats`, `seat_holds`, `coupons`, `coupon_redemptions`, `payment_offers`, `tax_settings`).
  - Wrote Vitest + Supertest TDD suites (`auth.test.js`, `events.test.js`, `bookings.test.js`, `pricing.test.js`) before implementing services and repositories.
  - Built the 3D film-tunnel landing page, District-inspired monochrome UI, floating glass navbar, circular SVG stadium map, auditorium seat grid, real scannable QR code, and printable PDF tickets.
  - Configured Upstash Redis caching, AWS Lambda + SQS (`serverless.yml`), and GitHub Actions CI/CD security scanning.
- **Reflection**: Using AI in a structured TDD loop accelerated full-stack delivery while keeping database transactions, concurrency locking, and pricing calculations verifiable through automated tests.
