# Routewise — Online bus booking

A responsive full-stack bus booking MVP built with React, TypeScript, Tailwind CSS, Express, PostgreSQL, Prisma, and Razorpay. The app includes account registration/sign-in, route search, live seat availability, temporary seat holds, checkout, PNR tickets, history, cancellation/refund status, and admin summary APIs.

## Requirements

- Node.js 20+ and npm 10+
- PostgreSQL 14+
- Razorpay account for live payments (optional in local demo mode)

## Local setup

```bash
cp .env.example .env
# Set DATABASE_URL and a long random JWT_SECRET in .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:4000. Seed data creates a Bengaluru–Chennai service departing tomorrow. If Razorpay keys are absent, checkout uses a clearly marked development demo flow; never use demo mode in production. To enable Razorpay, set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`, then point the captured-payment webhook to `/api/webhooks/razorpay`.

## Database and sample admin

Migrations live in `server/prisma/migrations`; seed data is in `server/prisma/seed.ts`. To create an admin account, first register normally, then promote the user in a trusted database console:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

Admin APIs include summary and booking/user listings, bus and route creation, schedule creation, and schedule fare/time updates (JWT role `ADMIN`).

## Tests and production build

```bash
npm test
npm run build
```

The API tests cover health, auth gates, and request validation. For production, set `NODE_ENV=production`, configure the environment variables, run `npm run db:migrate`, build with `npm run build`, serve `client/dist` from a static host, and run `npm run start` for the API. Set `CLIENT_URL` to the deployed frontend origin and terminate TLS at your platform/load balancer.

## Booking integrity and security

Passwords are bcrypt hashed; JWTs expire after seven days. Helmet, CORS, login/register rate limits, Zod validation, and generic server errors are enabled. A booking transaction creates the pending reservation, passenger records, and seat links together. The unique constraint on `BookingSeat.seatId` is the final concurrency guard against double booking. Holds expire after ten minutes; expired holds are marked failed when the seat is booked again and are excluded from availability. Razorpay signature verification uses HMAC SHA-256 and constant-time comparison; webhook signatures are checked before accepting captured-payment events.

Cancellation currently records the refund as processed in the database for the MVP. Connect Razorpay's refund API and asynchronous refund webhooks before production use. Production operations should also add a scheduled hold-expiry worker, audit logs, observability, and more complete admin CRUD.
