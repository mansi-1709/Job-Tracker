# JobTrack – Job Application Tracker

A full-stack MERN (**MongoDB, Express, React, Node.js**) web application to organize and track job applications from initial submission to final outcome, built with JavaScript/JSX.

---

## Features

- **Secure Authentication**
  - User registration and login with `bcryptjs` password hashing and JWT tokens
  - Protected backend routes (`Authorization: Bearer <token>`) and protected frontend routes
  - Logout clears client session cleanly
  - **Strict Data Isolation**: every database query and mutation uses the verified `req.user._id` from the JWT — frontend-supplied `userId` values are stripped and ignored

- **Job Application Management (CRUD)**
  - Track Company Name, Job Role, Status, Application Date, Location, Job Link, Job Description, and Notes
  - Supported statuses: `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`
  - Case-insensitive search by company name or job role (regex special characters safely escaped)
  - Filter by status and sort by application date (`Newest First` / `Oldest First`)
  - Client-side and server-side validation (`Joi` + Mongoose) with clear error messages
  - Safe external URL validation (`http://` and `https://` only)

- **Dashboard & Responsive UI**
  - Dynamic statistic cards powered by MongoDB aggregation (`GET /api/applications/stats`): Total, Applied, Assessment, Interview, Selected, Rejected
  - Clicking any statistic card filters the list to that status
  - Modern sidebar + top navbar layout (collapsible drawer on mobile)
  - Desktop table view and mobile card view
  - Add/Edit modal, Delete confirmation modal, loading states, empty states, and success/error banners

---

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite 6, React Router DOM 6, Axios, Lucide React, Responsive CSS |
| **Backend** | Node.js, Express 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `joi`, `cors`, `helmet`, `dotenv` |
| **Database** | MongoDB (`jobtrack` database) |

---

## Project Structure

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
│   ├── package.json
│   └── vite.config.js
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
│   └── package.json
├── docs/
│   └── CodeZero-activity-log.md
├── .gitignore
└── README.md
```

---

## Architecture Overview

1. **Client (React + Vite)** communicates with the REST API via a centralized Axios instance (`client/src/services/api.js`) that attaches the JWT from `localStorage` to every request and automatically logs out on `401` responses from protected endpoints.
2. **AuthContext** verifies any saved token via `GET /api/auth/me` on app load and gates `/dashboard` and `/applications` behind `ProtectedRoute`.
3. **Express API (`server/src/app.js`)** separates concerns into routes, Joi validation middleware, JWT auth middleware, controllers, Mongoose models, and centralized error handling.
4. **MongoDB (`jobtrack`)** stores `users` (hashed passwords excluded by default via `select: false`) and `applications` (indexed by `{ user, applicationDate, createdAt }` and `{ user, status }`).

---

## Installation & Setup

### Prerequisites

- Node.js (v18+ recommended; tested on `v22.14.0`)
- npm (`10.9.2`)
- MongoDB running locally on `127.0.0.1:27017` **or** a MongoDB Atlas cluster

### 1. Clone the repository

```powershell
git clone https://github.com/mansi-1709/Job-Tracker.git
cd Job-Tracker
```

### 2. Configure environment variables

Copy the example files (real `.env` files are ignored by Git):

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Generate a strong random `JWT_SECRET` for `server/.env`:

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

#### Using MongoDB Atlas (if local MongoDB is unavailable)

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and whitelist your current IP address (or `0.0.0.0/0` for temporary testing).
3. Copy your Node.js connection string and update `MONGODB_URI` in `server/.env` with database name `jobtrack`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/jobtrack?retryWrites=true&w=majority
   ```

### 3. Install dependencies

```powershell
cd server
npm install

cd ..\client
npm install
```

---

## Running the Application

Open **two** PowerShell terminals in the repository root.

### Terminal 1 — Start the Backend API

```powershell
cd server
npm run dev
```

Or without nodemon:

```powershell
cd server
npm start
```

The API runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### Terminal 2 — Start the React Frontend

```powershell
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production Build (Frontend)

```powershell
cd client
npm run build
npm run preview
```

---

## API Endpoints

### Health

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Returns API status and live MongoDB connection state |

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Log in (`email`, `password`) and receive a JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Return the currently authenticated user |

### Applications

All `/api/applications` endpoints require a valid `Authorization: Bearer <token>` header and operate strictly on the authenticated user's records.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/applications/stats` | Get counts for `total`, `Applied`, `Assessment`, `Interview`, `Selected`, and `Rejected` |
| `POST` | `/api/applications` | Create a new job application |
| `GET` | `/api/applications` | List applications (supports `?search=`, `?status=`, `?sort=newest\|oldest`) |
| `GET` | `/api/applications/:id` | Get a single application owned by the user |
| `PUT` | `/api/applications/:id` | Update an application owned by the user |
| `DELETE` | `/api/applications/:id` | Delete an application owned by the user |

---

## Screenshots

_Add screenshots of the Login/Register pages, Dashboard (with stat cards and table), Add/Edit Application modal, and mobile view before final submission._

- `docs/screenshots/login.png` — Login page
- `docs/screenshots/dashboard.png` — Dashboard overview
- `docs/screenshots/application-modal.png` — Add/Edit modal
- `docs/screenshots/mobile.png` — Mobile responsive layout

---

## Testing Details

### Actually Verified

- **Backend Dependency Install**: `npm install` completed in `server/` (140 packages).
- **Frontend Dependency Install**: `npm install` completed in `client/` (94 packages).
- **Frontend Production Build**: `npm run build` in `client/` succeeded cleanly via Vite (`dist/index.html`, CSS, and JS bundles).
- **MongoDB Connection**: Verified live connection to local MongoDB 8.0 (`127.0.0.1/jobtrack`).
- **Live API & Security Suite (33/33 checks passed)**:
  - `GET /api/health` returns `200` with `database: "connected"`
  - Unauthenticated access to `/api/auth/me` and `/api/applications` returns `401`
  - Registration returns `201` + JWT without password field; duplicate email returns `409`
  - Wrong password login returns `401`; valid login returns `200` + JWT
  - `GET /api/auth/me` returns authenticated user
  - Validation rejects non-`http(s)` `jobLink` (`400`) and invalid ObjectId (`400`)
  - Spoofed `userId`/`user` in `POST /api/applications` is ignored; ownership is set from `req.user._id`
  - Search by company, search by role, escaped regex special characters, status filtering, and `newest`/`oldest` sorting
  - `GET /api/applications/stats` accurately reflects create and delete operations
  - **Cross-user isolation**: User B sees `0` of User A's applications, has `total: 0` stats, and receives `404` when attempting `GET`, `PUT`, or `DELETE` on User A's application ID
  - Temporary test users and applications were removed from MongoDB after testing
- **Dev Server, Proxy & CORS Probe**:
  - `GET http://localhost:5173/` returned `200` with JobTrack HTML title
  - `GET http://localhost:5173/api/health` (Vite proxy) returned `200` with `database: "connected"`
  - `Access-Control-Allow-Origin: http://localhost:5173` confirmed on backend API

### Not Automatically Verified

- **Interactive Browser UI Walkthrough**: Automated browser testing could not run because Chrome remote debugging was not enabled in this environment (`DevToolsActivePort` missing). Please manually click through Register, Login, Add/Edit/Delete Application, Search, Filter, Sort, Logout, and mobile responsive views in your browser before submission.

---

## Known Limitations

- JWT is stored in `localStorage` for simplicity (appropriate for this assessment; production apps often use `HttpOnly` cookies with CSRF protection).
- No password reset / email verification flow is included.
- Pagination is not implemented since typical personal job trackers hold dozens to a few hundred rows.
- Rate limiting is not yet added to authentication endpoints.
- Screenshots in the section above have not been captured yet.

---

## Documentation Note

See [docs/CodeZero-activity-log.md](docs/CodeZero-activity-log.md) for the Code-Zero activity log template (kept strictly factual with no fabricated entries).
