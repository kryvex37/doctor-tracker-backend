# Doctor Tracker — Backend

REST API for **Doctor Tracker** (Care Guide BD), a doctor–patient administration
app. Built with Node.js, Express, and MongoDB (Mongoose). Provides JWT
authentication plus doctor, patient, and dashboard endpoints consumed by the
Next.js client in `doctor-tracker-frontend`.

## Prerequisites

- Node.js 18+ and npm
- A MongoDB database (local or MongoDB Atlas)

## Local Setup

```bash
npm install
cp .env.example .env   # then fill in the values below
npm run dev            # or: npm start
```

The API listens on `http://localhost:5000` by default.

## Environment Variables

Copy `.env.example` to `.env` and set safe placeholders locally (never commit real secrets):

| Key | Description |
| --- | --- |
| `PORT` | Port the API listens on (default `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | JWT lifetime (e.g. `7d`) |
| `CLIENT_URL` | Allowed CORS origin (frontend URL) |

## Seed Sample Data

```bash
node scripts/seedSampleData.js          # insert demo doctors/patients if empty
node scripts/seedSampleData.js --reset  # wipe and reseed demo data
```

## Scripts

- `npm run dev` — start with nodemon (auto-reload)
- `npm start` — start the server with Node

## Default Admin Account

- Email: `admin@careguidedb.com`
- Password: `admin123`

Change this password after first login.

## API Overview

- `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/change-password`
- `GET/POST/PUT/PATCH/DELETE /api/doctors` (writes require auth)
- `GET/POST/PUT/PATCH/DELETE /api/patients` (writes require auth)
- `GET /api/dashboard/stats` — totals, joined/left series, recent activity