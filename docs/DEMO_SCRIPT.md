# JobTrack – Demo Video Script & Recording Guide

**Target Duration:** ~2 minutes 30 seconds – 3 minutes  
**Purpose:** Walkthrough of the live, running **JobTrack – Job Application Tracker** MERN application for the technical assessment submission.

> [!NOTE]
> Screen recording could not be performed automatically in this environment because Chrome remote debugging / screen capture is not available. Follow the script and recording instructions below to capture your own genuine walkthrough video.

---

## Pre-Recording Checklist

1. Ensure local **MongoDB** is running (`127.0.0.1:27017`).
2. Start the backend server in Terminal 1:
   ```powershell
   cd server
   npm run dev
   ```
   Wait until you see `MongoDB connected: 127.0.0.1/jobtrack` and `JobTrack API server listening on http://localhost:5000`.
3. Start the frontend server in Terminal 2:
   ```powershell
   cd client
   npm run dev
   ```
4. Open **http://localhost:5173** in a clean browser window (1920×1080 or 1280×720, zoom 100%).
5. Close unrelated tabs, hide personal bookmarks/notifications, and ensure you are logged out so you start on `/login`.
6. Use a test email you don't mind showing on screen (e.g., `demo.user@example.com`).

---

## Timed Script (~2:45)

### 1. Introduction (0:00 – 0:20)
- **On screen:** `/login` page showing the JobTrack branding and split layout.
- **What to say:**
  > "Hi, I'm demonstrating **JobTrack – Job Application Tracker**, a full-stack MERN application built with React, Vite, Express, Node.js, and MongoDB. It helps job seekers organize applications across every hiring stage in a private, JWT-secured dashboard."

### 2. Registration & Login (0:20 – 0:50)
- **Actions:**
  - Click **Create one** to open `/register`.
  - Enter Name (`Demo User`), Email (`demo.user@example.com`), Password, and Confirm Password.
  - Submit and show the redirect to `/dashboard`.
  - *(Optional quick note)* Mention passwords are hashed with `bcryptjs` and sessions are protected with JWT tokens; unauthenticated users are redirected back to `/login`.
- **What to say:**
  > "Let's create a new account. When I submit, the backend hashes the password with `bcryptjs`, stores the user in MongoDB, and returns a signed JWT. Protected routes verify that token on every request so each user can only access their own applications."

### 3. Dashboard Statistics & Empty State (0:50 – 1:10)
- **On screen:** `/dashboard` with all 6 stat cards at `0` (`Total`, `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`) and the friendly empty state.
- **What to say:**
  > "On the dashboard, all six statistic cards are loaded dynamically from the backend via MongoDB aggregation — not hardcoded. Since this is a new account, every count starts at zero and we see a clear empty state."

### 4. Adding a Job Application (1:10 – 1:45)
- **Actions:**
  - Click **Add Application** to open the modal.
  - Fill in:
    - Company: `Acme Corp`
    - Role: `Junior Full Stack Developer`
    - Status: `Interview`
    - Date: today's date
    - Location: `Bengaluru`
    - Job Link: `https://example.com/jobs/acme`
    - Notes: `Round 1 scheduled`
  - Click **Add Application**. Show the success banner, table row, status badge, and updated stats (`Total: 1`, `Interview: 1`).
  - Quickly add a second entry (`Nova Tech` / `React Intern` / `Applied` / `Remote`) so search and filter are meaningful.
- **What to say:**
  > "I can add an application with required fields and optional metadata like location, job link, description, and notes. Inputs are validated on both client and server with Joi. After saving, the table and stat cards update immediately from the backend."

### 5. Searching, Filtering & Sorting (1:45 – 2:10)
- **Actions:**
  - Type `Acme` into the search bar — only `Acme Corp` appears. Clear search.
  - Select `Applied` from the status dropdown (or click the **Applied** stat card) — only `Nova Tech` appears.
  - Click **Reset** / select **All Statuses**, then toggle the sort dropdown (`Oldest First` / `Newest First`).
- **What to say:**
  > "We can search by company or job role with debounced requests to the backend, filter by status using either the dropdown or by clicking any stat card, and sort applications by application date."

### 6. Editing & Deleting an Application (2:10 – 2:35)
- **Actions:**
  - Click the **Edit** pencil icon on `Acme Corp`, change Status from `Interview` to `Selected`, update Notes to `Offer received!`, and click **Save Changes**. Show `Selected: 1`, `Interview: 0`.
  - Click the **Delete** trash icon on `Nova Tech`, show the confirmation modal, and confirm **Delete**. Show the success banner and updated `Total: 1`.
- **What to say:**
  > "Editing updates the document in MongoDB scoped to the authenticated user's ID, and deleting asks for confirmation before removing the record and refreshing the live statistics."

### 7. Logout & Wrap-Up (2:35 – 2:55)
- **Actions:**
  - Briefly click **Applications** in the sidebar to show the dedicated applications view.
  - Click **Log out** at the bottom of the sidebar and show the redirect back to `/login`.
- **What to say:**
  > "Finally, logging out clears the stored JWT and returns me to the login page. Thank you for watching — the full source code, API documentation, and architecture diagrams are available in the repository."

---

## How to Record Manually on Windows

### Option A — Xbox Game Bar (Built-in)
1. Open the browser showing `http://localhost:5173`.
2. Press **`Win + G`** to open Game Bar.
3. Click the **Capture** widget → **Start Recording** (or press **`Win + Alt + R`**). Enable microphone if narrating.
4. Walk through the script above, then stop recording (**`Win + Alt + R`**).
5. Find the `.mp4` inside `Videos\Captures\`.

### Option B — OBS Studio (Free, Recommended for crisp UI capture)
1. Install/open OBS Studio → add a **Window Capture** (your browser window) or **Display Capture**.
2. Set recording format to **MP4** (or MKV then remux to MP4), 1080p or 720p, 30 FPS.
3. Record the walkthrough and stop.

### Where to Put the Video
- Save a short, compressed recording at `docs/demo-video.mp4` (keep under GitHub's **100 MB** file limit; ideally under 25 MB), **or** upload it to Google Drive / YouTube (Unlisted) and paste the link in `README.md` and your assessment email.
