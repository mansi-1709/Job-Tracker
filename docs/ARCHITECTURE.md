# JobTrack – System Architecture

This document explains the implemented architecture, request lifecycle, JWT authentication flow, database schema relationships, and job application CRUD workflows of **JobTrack – Job Application Tracker**.

> Every diagram and description below maps directly to the files currently implemented in `client/` and `server/`.

---

## 1. System Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Frontend (React 18 + Vite 6)"]
        UI["Pages & Components<br/>(Login, Register, Dashboard, Applications)"]
        CTX["AuthContext<br/>(User & Token State)"]
        AX["Axios Client<br/>(services/api.js + Interceptors)"]
        UI --> CTX
        UI --> AX
        CTX --> AX
    end

    subgraph Server["Backend (Node.js + Express 4)"]
        MW_SEC["Global Middleware<br/>(Helmet, CORS, JSON Parser)"]
        ROUTES["REST Routes<br/>(/api/auth, /api/applications, /api/health)"]
        MW_VAL["Validation Middleware<br/>(Joi + stripUnknown)"]
        MW_AUTH["Auth Middleware<br/>(JWT Verification -> req.user)"]
        CTRL_AUTH["authController<br/>(register, login, getMe)"]
        CTRL_APP["applicationController<br/>(CRUD + stats aggregation)"]
        MW_ERR["Centralized Error Handler<br/>(notFound + errorHandler)"]
        ODM["Mongoose 8 ODM<br/>(User & Application Models)"]

        MW_SEC --> ROUTES
        ROUTES --> MW_VAL
        ROUTES --> MW_AUTH
        MW_VAL --> CTRL_AUTH
        MW_AUTH --> CTRL_AUTH
        MW_AUTH --> MW_VAL
        MW_VAL --> CTRL_APP
        MW_AUTH --> CTRL_APP
        CTRL_AUTH --> ODM
        CTRL_APP --> ODM
        ROUTES -. "next(err)" .-> MW_ERR
        MW_AUTH -. "401 JSON" .-> Client
        MW_VAL -. "400 JSON" .-> Client
    end

    subgraph Database["Database"]
        MONGO[("MongoDB<br/>Database: jobtrack<br/>Collections: users, applications")]
    end

    AX -- "HTTP / JSON + Bearer JWT<br/>(VITE_API_URL or Vite /api proxy)" --> MW_SEC
    ODM -- "TCP 27017 / Atlas SRV" --> MONGO
```

### Layer Responsibilities

| Layer | Key Files | Responsibility |
|-------|-----------|----------------|
| **Presentation** | `client/src/pages/*`, `client/src/components/*`, `client/src/index.css` | Responsive UI, forms, modals, KPI cards, desktop table, mobile cards |
| **Client State & API** | `client/src/context/AuthContext.jsx`, `client/src/services/*.js` | Token storage (`localStorage`), session verification on mount, Axios interceptors |
| **HTTP & Security** | `server/src/app.js`, `server/src/middleware/*` | `helmet`, `cors`, 1 MB JSON limit, Joi body validation, JWT auth guard, centralized error formatting |
| **Business Logic** | `server/src/controllers/authController.js`, `applicationController.js` | Account lifecycle, password check, ownership-scoped CRUD, escaped regex search, status aggregation |
| **Data Persistence** | `server/src/config/db.js`, `server/src/models/User.js`, `Application.js` | Mongoose schemas, `bcryptjs` pre-save hook, compound indexes on `applications` |

---

## 2. Frontend-to-Backend Request Flow

```mermaid
sequenceDiagram
    actor User
    participant React as React Component
    participant Axios as Axios Interceptor (api.js)
    participant Express as Express App (app.js)
    participant Auth as authMiddleware (protect)
    participant Val as validateMiddleware (Joi)
    participant Ctrl as applicationController
    participant DB as MongoDB (jobtrack)

    User->>React: Submit form / interact with dashboard
    React->>Axios: Call service function (e.g. createApplication)
    Axios->>Axios: Read jobtrack_token from localStorage<br/>Attach Authorization: Bearer <token>
    Axios->>Express: POST /api/applications (JSON body)
    Express->>Auth: Verify JWT with JWT_SECRET
    Auth->>DB: User.findById(decoded.id)
    DB-->>Auth: User document (without password)
    Auth->>Val: Attach req.user & call next()
    Val->>Val: Validate body & stripUnknown (removes spoofed userId)
    Val->>Ctrl: Validated req.body
    Ctrl->>DB: Application.create({ ...body, user: req.user._id })
    DB-->>Ctrl: Saved Application document
    Ctrl-->>Axios: 201 Created { message, application }
    Axios-->>React: Response data
    React->>Axios: Refresh list & GET /api/applications/stats
    React-->>User: Updated table, stat cards & success banner
```

### Error Handling Behavior

- **401 Unauthorized** on any non-auth route triggers the Axios response interceptor in `client/src/services/api.js`, which clears `jobtrack_token` and dispatches `jobtrack:unauthorized`. `AuthContext` listens for this event and logs the user out cleanly.
- **400 Bad Request** is returned by Joi validation middleware or invalid MongoDB `ObjectId` checks.
- **404 Not Found** is returned both for missing routes and when a user requests/modifies/deletes an application ID that either does not exist or belongs to another user (preventing resource existence leaks).
- **409 Conflict** is returned on duplicate email registration (explicit check and MongoDB error code `11000`).

---

## 3. Authentication Flow Using JWT

```mermaid
sequenceDiagram
    actor User
    participant UI as Login / Register Page
    participant Ctx as AuthContext
    participant API as /api/auth
    participant DB as MongoDB (users)

    Note over User,DB: Registration Flow
    User->>UI: Enter name, email, password
    UI->>Ctx: register({ name, email, password })
    Ctx->>API: POST /api/auth/register
    API->>DB: Check existing email
    alt Email already exists
        API-->>UI: 409 Conflict
    else New email
        API->>DB: User.create (pre-save bcryptjs hash, 10 rounds)
        DB-->>API: Saved user
        API->>API: Sign JWT { id: user._id } with JWT_SECRET
        API-->>Ctx: 201 Created { token, user (no password) }
        Ctx->>Ctx: Save token to localStorage & set user state
        Ctx-->>UI: Navigate to /dashboard
    end

    Note over User,DB: Login Flow
    User->>UI: Enter email & password
    UI->>Ctx: login({ email, password })
    Ctx->>API: POST /api/auth/login
    API->>DB: User.findOne({ email }).select("+password")
    API->>API: bcrypt.compare(password, user.password)
    alt Invalid email or password
        API-->>UI: 401 Unauthorized
    else Valid credentials
        API->>API: Sign JWT { id: user._id } (expiresIn: JWT_EXPIRES_IN)
        API-->>Ctx: 200 OK { token, user (no password) }
        Ctx->>Ctx: Save token to localStorage & set user state
        Ctx-->>UI: Navigate to /dashboard
    end

    Note over User,DB: Session Hydration on Reload
    User->>Ctx: Reload browser tab
    Ctx->>API: GET /api/auth/me (Bearer token)
    alt Token valid & user exists
        API-->>Ctx: 200 OK { user }
        Ctx-->>UI: Allow ProtectedRoute access
    else Missing / expired / invalid token
        API-->>Ctx: 401 Unauthorized
        Ctx->>Ctx: Clear localStorage & redirect to /login
    end
```

### Security Highlights

- Passwords are **never** stored in plain text (`bcryptjs` salt rounds = 10) and are excluded from Mongoose queries by default (`select: false`).
- `req.user` is always derived from the verified JWT signature on the server (`authMiddleware.js`).
- Client-sent `userId` or `user` fields are stripped by Joi (`stripUnknown: true`) and explicitly ignored by `applicationController.js`.
- External `jobLink` values are validated to allow only `http://` or `https://` URLs both on the backend and before rendering `<a href>` on the frontend.

---

## 4. Database Relationship Explanation

The `jobtrack` MongoDB database uses two collections (`users` and `applications`) with a **one-to-many** relationship: each `User` owns zero or more `Application` documents via the `user` `ObjectId` reference.

```mermaid
erDiagram
    USERS ||--o{ APPLICATIONS : "owns"

    USERS {
        ObjectId _id PK
        String name "required, 2-80 chars"
        String email "required, unique, lowercase"
        String password "required, bcrypt hash, select:false"
        Date createdAt "timestamp"
        Date updatedAt "timestamp"
    }

    APPLICATIONS {
        ObjectId _id PK
        ObjectId user FK "ref: User, required, indexed"
        String company "required, max 120 chars"
        String role "required, max 120 chars"
        String description "optional, max 3000 chars"
        Date applicationDate "required, default Date.now"
        String status "enum: Applied|Assessment|Interview|Selected|Rejected"
        String location "optional, max 120 chars"
        String jobLink "optional, http(s) URL, max 500 chars"
        String notes "optional, max 2000 chars"
        Date createdAt "timestamp"
        Date updatedAt "timestamp"
    }
```

### Indexes

| Collection | Index | Purpose |
|------------|-------|---------|
| `users` | `{ email: 1 }` (unique) | Fast login lookup and duplicate prevention |
| `applications` | `{ user: 1 }` | Scopes every query strictly to the authenticated user |
| `applications` | `{ user: 1, applicationDate: -1, createdAt: -1 }` | Fast sorted listing by newest/oldest date |
| `applications` | `{ user: 1, status: 1 }` | Fast status filtering and stats aggregation |

---

## 5. Job Application CRUD Workflow

```mermaid
flowchart TD
    START(["Authenticated User on /dashboard or /applications"]) --> LOAD["Fetch GET /api/applications<br/>(+ GET /api/applications/stats on Dashboard)"]
    LOAD --> VIEW{"Has applications?"}
    VIEW -- "No" --> EMPTY["Render Empty State<br/>(Add First App or Clear Filters)"]
    VIEW -- "Yes" --> TABLE["Render Responsive View<br/>(Desktop Table / Mobile Cards)"]

    EMPTY --> ACTION{"User Action"}
    TABLE --> ACTION

    ACTION -- "Add Application" --> MODAL_ADD["Open ApplicationModal (Create mode)"]
    MODAL_ADD --> VAL_C{"Client validation passes?"}
    VAL_C -- "No" --> MODAL_ADD
    VAL_C -- "Yes" --> POST["POST /api/applications"]
    POST --> REFRESH["Show success banner & reload list + stats"]

    ACTION -- "Edit Application" --> MODAL_EDIT["Open ApplicationModal (Edit mode)"]
    MODAL_EDIT --> VAL_E{"Client validation passes?"}
    VAL_E -- "No" --> MODAL_EDIT
    VAL_E -- "Yes" --> PUT["PUT /api/applications/:id<br/>(matched by _id + req.user._id)"]
    PUT --> REFRESH

    ACTION -- "Delete Application" --> CONFIRM["Open ConfirmDeleteModal"]
    CONFIRM -- "Cancel" --> TABLE
    CONFIRM -- "Confirm Delete" --> DEL["DELETE /api/applications/:id<br/>(matched by _id + req.user._id)"]
    DEL --> REFRESH

    ACTION -- "Search / Filter / Sort" --> QUERY["Update state (250ms search debounce)<br/>GET /api/applications?search=&status=&sort="]
    QUERY --> VIEW

    ACTION -- "Click Stat Card" --> FILTER_STAT["Set statusFilter to clicked stage"]
    FILTER_STAT --> QUERY

    REFRESH --> LOAD
```

### API Route Ordering Note

In `server/src/routes/applicationRoutes.js`, `GET /api/applications/stats` is intentionally registered **before** `GET /api/applications/:id` so Express does not treat `"stats"` as an `:id` parameter.
