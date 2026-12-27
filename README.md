# MyAyurvedaTrip

Find an Ayurveda retreat by describing your goal in plain words, check live
availability and book. Built with Node.js, Express, TypeScript, PostgreSQL and React.

**[Live demo](https://myayurvedatrip.netlify.app)** (free hosting, so the first load can take about a minute).
This is a portfolio project that started as an interview task. No real bookings or payments are made.

## Decisions worth a look

- **No double bookings.** `bookings.service.ts` locks the retreat row (`SELECT ... FOR UPDATE`) before counting overlapping stays, so two people cannot take the last place at once.
- **The AI only chooses and explains.** `recommendation.service.ts` checks its answer against a schema and ignores unknown ids. Names and prices always come from the database.
- **Search survives an AI outage.** If the AI call fails, simple keyword matching takes over, and the page says so.
- **Guest details stay private.** Visitors can open the admin page, but names and emails are masked by the API and only a logged-in admin can cancel.

---

## Prerequisites

- Node.js v18+
- PostgreSQL (local or cloud)
- Groq API key (free at console.groq.com)
- Brevo
---

## Setup

### 1. Clone and install
```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 2. Database

Create a local database named `ayurvedatrip` using `psql` or a tool like pgAdmin:
```bash
psql -U postgres -c "CREATE DATABASE ayurvedatrip;"
```

Initialize schema and seed data:
```bash
cd backend
npm run seed
```

This script (using Node.js and the `init.sql` file) creates the `retreats` and `bookings` 
tables and seeds them with realistic data.

### 3. Environment

Copy the `.env.example` to `.env` in the `backend` folder and update your `DATABASE_URL`:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/ayurvedatrip
PORT=3001
BREVO_API_KEY=your_brevo_api_key_here
BREVO_SENDER_EMAIL=your_sender_email_here
GROQ_AI_KEY=your_groq_ai_key_here
FRONTEND_URL=http://localhost:5173
ADMIN_PASSWORD=choose_a_password
JWT_SECRET=a_long_random_string
```

`GROQ_MODEL` is optional and defaults to `openai/gpt-oss-120b`.

### 4. Run
```bash
# Backend — http://localhost:3001
cd backend
npm run dev

# Frontend — http://localhost:5173
cd frontend
npm run dev
```

### 5. Tests
```bash
cd backend
npm test
```

The tests empty the tables, so they only run against a local database. Run `npm run seed` afterwards to restore the sample data.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/retreats | List retreats — filter by country, ayurveda_type, page, limit |
| GET | /api/retreats/recommend | AI recommendation — ?goal=your+health+goal |
| GET | /api/retreats/:id | Single retreat detail |
| GET | /api/retreats/:id/availability | Check availability — ?check_in=&check_out= |

### Bookings
- `GET /api/bookings` | List bookings (supports status/retreat filters, pagination). Names and emails are masked without an admin token
  - Filter by `retreat_id` (ID)
  - Filter by `status` (`confirmed`, `cancelled`)
  - Pagination: `page` (default 1), `limit` (default 10)
- `POST /api/bookings` | Create a booking (with capacity check)
- `DELETE /api/bookings/:id` | Cancel a booking (admin token required)

### Admin
- `POST /api/auth/login` | Exchange `{ "password": "..." }` for a 2-hour token

### Example requests
```bash
# List retreats filtered by country
curl http://localhost:3001/api/retreats?country=India

# AI recommendation
curl http://localhost:3001/api/retreats/recommend?goal=stress+and+back+pain

# Check availability
curl http://localhost:3001/api/retreats/1/availability?check_in=2026-06-01&check_out=2026-06-14

# Create booking
curl -X POST http://localhost:3001/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "retreat_id": 1,
    "traveller_name": "John Doe",
    "email": "john@example.com",
    "check_in": "2026-06-01",
    "check_out": "2026-06-14"
  }'
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Validation | Zod |
| Rate limiting | express-rate-limit |
| AI | Groq Cloud — GPT-OSS 120B |
| Frontend | React, TypeScript, Vite |
| Admin login | JWT |
| Tests | Jest, Supertest |

---

## Project Structure
```
myayurvedatrip/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── schemas/
│   │   ├── db/
│   │   └── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── services/
│   └── package.json
└── REFLECTION.md
```