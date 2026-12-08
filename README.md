# MediSlot — Clinic Appointment Booking System (ITUE301 Set B)

MediSlot is a full-stack clinic appointment booking and visit-management platform built with React (Vite), Express.js, MongoDB + Mongoose, JWT authentication, `bcrypt`, `node-cache`, and Node.js `EventEmitter`.

---

## Project Structure

```text
web-practical/
├── backend/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## MongoDB & Environment Setup

1. Create `backend/.env` (never commit `.env` to Git):
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/medislot?retryWrites=true&w=majority
   JWT_SECRET=your_strong_jwt_secret
   ```
2. Create `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
3. Seed at least 3 doctors (including 1 unavailable doctor) plus demo accounts:
   ```bash
   cd backend
   npm run seed
   ```

---

## Installation & Run Commands

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Production Build
```bash
cd frontend
npm run build
```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue 1-hour JWT (`id`, `role`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (60s `node-cache`, `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate doctors cache |
| `POST` | `/api/v1/appointments` | Patient | Book appointment, compute fee server-side, prevent slot clash, emit event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments sorted newest first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (403 if non-owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status forward-only (`booked -> checked-in -> in-consultation -> completed`) |
| `GET` | `/api/v1/appointments` | Doctor | List clinic appointments for the Doctor Panel queue |

---

## Richardson Maturity Model (Task 3)

This API reaches **Level 2** of the Richardson Maturity Model because it exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) together with semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in JSON responses.

---

## Frontend Bundle-Size Comparison (Task 2)

Measured using `npm run build` (Vite v8.4.1) before and after wrapping `DoctorPanel` with `React.lazy` and `Suspense`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzip Size | Lazy Chunks |
| :--- | :--- | :--- | :--- |
| Before `React.lazy` (eager import) | `280.95 kB` | `87.50 kB` | None |
| After `React.lazy` + `Suspense` | `277.97 kB` | `87.40 kB` | `DoctorPanel-DodW6zYG.js` (`5.08 kB` / `1.67 kB` gzip) |

---

## Cache Performance Measurements (Task 5b)

Measurements for `GET /api/v1/doctors` (`node-cache`, 60s TTL, key `doctors:all`):

| Run # | `X-Cache: MISS` (MongoDB Atlas) | `X-Cache: HIT` (`node-cache` Memory) |
| :--- | :--- | :--- |
| Run 1 | `134.91 ms` | `1.66 ms` |
| Run 2 | `101.38 ms` | `1.79 ms` |
| Run 3 | `103.35 ms` | `1.59 ms` |
| **Average** | **`113.21 ms`** | **`1.68 ms`** |

Serving `GET /api/v1/doctors` from `node-cache` cuts average response time from `113.21 ms` to `1.68 ms` (~67x faster) by eliminating the MongoDB Atlas network round-trip and query execution on repeated reads.

---

## Multi-Instance Scaling Analysis (Task 5d)

Running MediSlot across 3 backend instances behind a load balancer breaks stateful in-memory mechanisms: each instance maintains an isolated `node-cache` (causing stale reads after `PATCH /doctors/:id` hits a different instance), in-process `EventEmitter` events are invisible to other instances and lost if the handling process restarts, and concurrent `findOne` + `create` slot-clash checks on different instances can race and double-book the same slot. To preserve stateless service design, replace `node-cache` with a shared distributed cache such as Redis, move `appointment-booked` reminders to a durable external message broker/queue (e.g., Redis Pub/Sub, RabbitMQ, or BullMQ) processed by worker processes, and enforce atomic slot uniqueness in MongoDB using a unique partial index on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status: { $ne: 'cancelled' }`.
"# itue301-exam-D25IT133-B" 
