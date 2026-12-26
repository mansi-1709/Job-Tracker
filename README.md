# JobTrack – Job Application Tracker

A full-stack **MERN** (`MongoDB`, `Express`, `React`, `Node.js`) web application that helps job seekers organize, search, filter, and track their job applications across every hiring stage — built with JavaScript/JSX only.

---

## Problem Statement & Purpose

When applying to dozens of roles across job boards, company portals, and referrals, candidates quickly lose track of where they applied, which links or descriptions mattered, what assessments are pending, and which interviews occurred. Spreadsheets become tedious to maintain and don't provide instant stage-by-stage visibility.

**JobTrack** solves this by offering a clean, private, single-purpose dashboard backed by MongoDB and JWT authentication where every user can log applications, track status transitions (`Applied` → `Assessment` → `Interview` → `Selected` / `Rejected`), record notes, and monitor real-time counts computed directly from the database.

---

## Features & Functionality

- **User Authentication & Private Workspaces**
  - Registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with `bcryptjs` password hashing (10 salt rounds)
  - Signed JWT tokens verified on every protected endpoint via `authMiddleware.js`
  - Session check on app load (`GET /api/auth/me`) and automatic logout on `401` responses
  - Protected frontend routes (`ProtectedRoute`) redirecting unauthenticated visitors to `/login`
  - **Strict User Isolation**: the backend always derives ownership from `req.user._id` inside the verified JWT; any `userId` or `user` sent by the client is stripped by Joi and ignored

- **Job Application Management (Full CRUD)**
  - Fields: Company Name, Job Role, Status, Application Date, Location (optional), Job Link (optional), Job Description (optional), and Notes (optional)
  - Supported statuses: `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`
  - Create, view, edit (pre-filled modal), and delete (confirmation modal) applications
  - Debounced case-insensitive search by company name or job role (with regex special characters safely escaped)
  - Filter by status (dropdown or clickable dashboard stat cards)
  - Sort by application date (`Newest First` / `Oldest First`)
  - Client-side and server-side validation (`Joi` + Mongoose) with clear field-level and banner error messages
  - Safe URL validation (`http://` and `https://` only)

- **Responsive Dashboard & UI**
  - Six dynamic KPI statistic cards computed by MongoDB aggregation (`GET /api/applications/stats`): `Total`, `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`
  - Fixed left sidebar navigation (`Dashboard`, `Applications`, quick `Add Application`, user profile, `Log out`) collapsing into a drawer on mobile
  - Top navigation bar with title, subtitle, quick add button, and avatar initials
  - Desktop data table view and mobile stacked card view
  - Distinct empty states (no applications yet vs. no matching filters with **Clear Filters** button)
  - Loading spinners, dismissible success messages, and retryable error alerts

- **Health Endpoint**
  - `GET /api/health` reports API uptime, timestamp, and live Mongoose connection status

---

## Technology Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React `18.3.1`, Vite `6.4.6` (config `^6.0.11`), React Router DOM `6.28.2`, Axios `1.7.9`, Lucide React `0.474.0`, Responsive CSS |
| **Backend** | Node.js (tested on `v22.14.0`), Express `4.21.2`, Mongoose `8.9.5`, `jsonwebtoken` `9.0.2`, `bcryptjs` `2.4.3`, `joi` `17.13.3`, `cors` `2.8.5`, `helmet` `8.0.0`, `dotenv` `16.4.7`, `nodemon` `3.1.9` (dev) |
| **Database** | MongoDB (`jobtrack` database; tested with MongoDB Server 8.0 locally) |

---

## Architecture

For complete sequence diagrams, ER diagram, and CRUD flowchart, see **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

### High-Level Architecture Diagram

```mermaid
flowchart LR
    React["React 18 Frontend<br/>(Pages, Components, AuthContext)"] --> Axios["Axios Client<br/>(services/api.js + JWT Interceptor)"]
    Axios -- "REST API (JSON + Bearer JWT)" --> Express["Express 4 Backend<br/>(Helmet, CORS, Routes)"]
    Express --> AuthMW["Auth Middleware<br/>(JWT Verify -> req.user)"]
    Express --> ValMW["Joi Validation Middleware<br/>(stripUnknown)"]
    AuthMW --> Controllers["Controllers<br/>(authController, applicationController)"]
    ValMW --> Controllers
    Controllers --> Mongoose["Mongoose 8 ODM<br/>(User & Application Models)"]
    Mongoose --> MongoDB[("MongoDB<br/>Database: jobtrack")]
```

### Application Workflow Diagram (Auth & CRUD)

```mermaid
flowchart TD
    Visitor(["User visits app"]) --> Check{"Valid JWT in<br/>localStorage?"}
    Check -- "No" --> AuthPages["Login / Register Page"]
    AuthPages -- "POST /api/auth/register or /login" --> Token["Store JWT & set AuthContext"]
    Token --> Dashboard
    Check -- "Yes (verified via /api/auth/me)" --> Dashboard["Dashboard / Applications View"]

    Dashboard --> Load["GET /api/applications<br/>GET /api/applications/stats"]
    Load --> Ops{"User Action"}

    Ops -- "Add" --> Add["POST /api/applications"]
    Ops -- "Edit" --> Edit["PUT /api/applications/:id"]
    Ops -- "Delete" --> Confirm["Confirm Modal"] --> Delete["DELETE /api/applications/:id"]
    Ops -- "Search / Filter / Sort" --> Query["GET /api/applications?search=&status=&sort="]
    Ops -- "Logout" --> Clear["Clear JWT & redirect to /login"]

    Add --> Load
    Edit --> Load
    Delete --> Load
    Query --> Dashboard
    Clear --> AuthPages
```

---

## Project Folder Structure

```text
Job-Tracker/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationModal.jsx
│   │   │   ├── ApplicationsList.jsx
│   │   │   ├── ApplicationsWorkspace.jsx
│   │   │   ├── ConfirmDeleteModal.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── ApplicationsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── applicationService.js
│   │   │   └── authService.js
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CodeZero-activity-log.md
│   └── DEMO_SCRIPT.md
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── applicationController.js
│   │   │   └── authController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── errorMiddleware.js
│   │   │   └── validateMiddleware.js
│   │   ├── models/
│   │   │   ├── Application.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── applicationRoutes.js
│   │   │   └── authRoutes.js
│   │   ├── utils/
│   │   │   └── validators.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── package-lock.json
│   └── package.json
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites

- **Node.js** v18+ (verified on `v22.14.0`)
- **npm** (verified on `10.9.2`)
- **MongoDB** running locally on `127.0.0.1:27017` (verified with MongoDB Server 8.0) **or** a MongoDB Atlas cluster
- **Git**

### 1. Clone the repository

```powershell
git clone https://github.com/mansi-1709/Job-Tracker.git
cd Job-Tracker
```

### 2. Install backend and frontend dependencies

```powershell
# Backend
cd server
npm install

# Frontend
cd ..\client
npm install
```

### 3. Configure environment variables

Copy the safe example templates into local `.env` files (both `.env` files are gitignored and must never be committed):

```powershell
# Run from the repository root
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Generate a strong random `JWT_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

#### Backend (`server/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/jobtrack
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

#### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

#### Connecting MongoDB Atlas (optional alternative to local MongoDB)

If local MongoDB is not installed or not running:
1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and add your IP address in Network Access.
3. Replace `MONGODB_URI` in `server/.env` with your Atlas connection string pointing to the `jobtrack` database:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/jobtrack?retryWrites=true&w=majority
   ```

---

## Starting the Application

Open **two** PowerShell terminals at the repository root.

### Terminal 1 — Start the Backend API

```powershell
cd server
npm run dev
```

*(For production mode without nodemon, run `npm start`.)*  
API URL: `http://localhost:5000` | Health Check: `http://localhost:5000/api/health`

### Terminal 2 — Start the React Frontend

```powershell
cd client
npm run dev
```

Frontend URL: `http://localhost:5173`

### Production Build (Frontend)

```powershell
cd client
npm run build
npm run preview
```

---

## API Endpoint Documentation

### System

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Returns `{ status, service, database, uptime, timestamp }` |

### Authentication

| Method | Endpoint | Auth | Request Body | Success Response |
|--------|----------|------|--------------|------------------|
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | `201 Created` — `{ message, token, user }` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200 OK` — `{ message, token, user }` |
| `GET` | `/api/auth/me` | Bearer JWT | — | `200 OK` — `{ user }` |

### Job Applications

All `/api/applications` routes require `Authorization: Bearer <token>` and operate strictly on documents owned by `req.user._id`.

| Method | Endpoint | Query / Body | Success Response |
|--------|----------|--------------|------------------|
| `GET` | `/api/applications/stats` | — | `200 OK` — `{ stats: { total, Applied, Assessment, Interview, Selected, Rejected } }` |
| `POST` | `/api/applications` | `{ company, role, status?, applicationDate?, location?, jobLink?, description?, notes? }` | `201 Created` — `{ message, application }` |
| `GET` | `/api/applications` | `?search=<text>&status=<status>&sort=newest\|oldest` | `200 OK` — `{ count, applications }` |
| `GET` | `/api/applications/:id` | — | `200 OK` — `{ application }` (`404` if not found/owned, `400` if invalid ID) |
| `PUT` | `/api/applications/:id` | At least one updatable field | `200 OK` — `{ message, application }` |
| `DELETE` | `/api/applications/:id` | — | `200 OK` — `{ message, deletedId }` |

Common error codes: `400` (validation/bad ID/bad JSON), `401` (missing/invalid/expired token or bad login), `404` (missing route or unowned/missing application), `409` (duplicate email), `500` (server error).

---

## Database Models

### `User` (`users` collection)

| Field | Type | Constraints / Notes |
|-------|------|---------------------|
| `name` | `String` | Required, trimmed, 2–80 chars |
| `email` | `String` | Required, unique, lowercase, trimmed, max 160 chars |
| `password` | `String` | Required, min 6 chars, hashed via `bcryptjs`, `select: false` |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` |

### `Application` (`applications` collection)

| Field | Type | Constraints / Notes |
|-------|------|---------------------|
| `user` | `ObjectId` | Required, references `User`, indexed |
| `company` | `String` | Required, trimmed, max 120 chars |
| `role` | `String` | Required, trimmed, max 120 chars |
| `description` | `String` | Optional, default `""`, max 3000 chars |
| `applicationDate` | `Date` | Required, default `Date.now` |
| `status` | `String` | Enum: `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected` (default `Applied`), indexed |
| `location` | `String` | Optional, default `""`, max 120 chars |
| `jobLink` | `String` | Optional, default `""`, max 500 chars (`http://` or `https://` validated) |
| `notes` | `String` | Optional, default `""`, max 2000 chars |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` |

Compound indexes: `{ user: 1, applicationDate: -1, createdAt: -1 }` and `{ user: 1, status: 1 }`.

---

## Authentication & Security

- **Password hashing**: `bcryptjs` pre-save hook with salt rounds = `10`; passwords are omitted from API responses and excluded from queries by default.
- **JWT authorization**: Tokens signed with `process.env.JWT_SECRET` (expires via `JWT_EXPIRES_IN`, default `7d`). `authMiddleware.js` verifies the signature, fetches the live user, and attaches `req.user`.
- **Ownership enforcement**: Every application query, update, delete, and aggregation filters by `user: req.user._id`. Joi validation runs with `stripUnknown: true`, so spoofed `userId`/`user` fields from the frontend are discarded.
- **Safe input handling**: Escaped regex search prevents special-character regex crashes; URL validation restricts `jobLink` to `http://` or `https://` to prevent `javascript:` links.
- **HTTP hardening**: `helmet` security headers, explicit `cors` allowlist, and `1mb` JSON payload limit.
- **No committed secrets**: `server/.env` and `client/.env` are ignored via `.gitignore`.

---

## Testing Results

### Verified Automatically

| Check | Outcome | Details |
|-------|---------|---------|
| Dependency installation | **PASS** | `server/` (140 packages) and `client/` (94 packages) installed cleanly |
| Frontend production build | **PASS** | `npm run build` in `client/` completed with 0 errors (`dist/` generated) |
| MongoDB connectivity | **PASS** | Local MongoDB 8.0 reachable on `127.0.0.1:27017`; `jobtrack` connected |
| `GET /api/health` | **PASS** | Returned `200 OK` with `"database": "connected"` |
| Auth protection & lifecycle | **PASS** | Unauthenticated requests `401`; register `201` (no password), duplicate `409`, bad password `401`, login `200`, `/api/auth/me` `200` |
| Input validation | **PASS** | Rejected `javascript:` `jobLink` (`400`) and invalid ObjectId (`400`) |
| Spoofed `userId` defense | **PASS** | `POST /api/applications` with spoofed `userId` saved under `req.user._id` |
| Search, filter, sort & stats | **PASS** | Company search, role search, special-char regex search, status filter, `newest`/`oldest` sort, and stats aggregation matched created/updated/deleted records |
| Cross-user data isolation | **PASS** | User B saw `0` apps, `total: 0` stats, and received `404` on `GET`, `PUT`, and `DELETE` for User A's record |
| Live Vite dev server & proxy | **PASS** | `http://localhost:5173/` returned `200`; proxied `/api/health` returned `200`; CORS `Access-Control-Allow-Origin: http://localhost:5173` verified |
| Secret scan & `.gitignore` | **PASS** | `server/.env`, `client/.env`, `node_modules/`, and `dist/` verified ignored; only placeholder values exist in tracked files |

*(33/33 scripted API assertions passed; temporary test users and applications were removed from MongoDB afterward.)*

### Not Automatically Verified

- **Live Browser UI Walkthrough**: Automated Chrome verification could not run in this environment because Chrome remote debugging was not enabled (`DevToolsActivePort` missing). Manual testing in your browser is required before final submission.

---

## Screenshots

Genuine browser screenshots have **not** been captured automatically yet because Chrome remote debugging was unavailable in this session. Capture and save the following real screenshots under `docs/screenshots/`:

| File to Capture | Screen / State |
|-----------------|----------------|
| `docs/screenshots/login.png` | Login page (`/login`) |
| `docs/screenshots/register.png` | Register page (`/register`) |
| `docs/screenshots/dashboard.png` | Dashboard (`/dashboard`) with populated stat cards and applications table |
| `docs/screenshots/applications-list.png` | Applications page (`/applications`) showing search, status filter, and sort |
| `docs/screenshots/add-edit-modal.png` | Add/Edit Application modal filled with sample data |
| `docs/screenshots/mobile-dashboard.png` | Mobile responsive view (stacked cards / collapsed sidebar) |

---

## Demo Video

A ready-to-use 2–3 minute demonstration script and Windows recording guide is available at **[docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)**. No video file has been recorded automatically in this session.

---

## Known Limitations

- JWT tokens are stored in `localStorage` for simplicity rather than `HttpOnly` cookies.
- No password reset or email verification flow.
- No pagination on `/api/applications` (suitable for typical personal job trackers).
- No rate limiting on `/api/auth` endpoints.
- No automated frontend unit/E2E test suite (e.g. Vitest/Playwright) configured yet.
- Genuine screenshots and demo video must be captured manually.

---

## Future Enhancements

- Move JWT storage to `HttpOnly`, `Secure`, `SameSite` cookies.
- Add pagination and CSV export for large application lists.
- Add application deadline / interview follow-up reminders.
- Add password reset via email and profile editing.
- Add rate limiting (`express-rate-limit`) and automated integration/E2E tests (Jest/Supertest + Playwright).
- Deploy backend (Render/Railway) with MongoDB Atlas and frontend (Vercel/Netlify).

---

## Code-Zero Activity Log

See **[docs/CodeZero-activity-log.md](docs/CodeZero-activity-log.md)**. No prior Code-Zero sessions were present in this repository, so no Code-Zero activities were fabricated; the file clearly distinguishes Google Antigravity from Code-Zero and provides a template for recording any real Code-Zero interactions you performed earlier.
