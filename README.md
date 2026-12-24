# PiCET 2027 — Conference Registration System

Full-stack conference registration portal for **PiCET 2027 (9th Parul University International Conference on Engineering and Technology)**.

Includes:
- Clean white-and-green split Welcome screen (with **Parul University** and **PiCET** logos)
- Validated 5-step registration workflow that preserves inputs and files across steps
- **Node.js + Express** REST API with Multer file handling and content-based file-type verification
- **MongoDB Atlas (Mongoose)** database with embedded authors/files and case-insensitive unique indexes on `paperId` and `transactionId`
- Standalone password-protected **Admin Panel** (`/admin`) completely separated from the public registration form, with search, filters, file downloads, and **Abstract Book** exports (**PDF**, **Word `.docx`**, and **CSV**) matching the conference `INDEX` + formatted paper abstract layout

---

## Project Structure

```text
NEW-PICET-SOFTWARE/
├── setup.ps1                     # PowerShell setup helper
├── backend/
│   ├── .env.example              # Environment variable template
│   ├── package.json
│   ├── uploads/                  # Stored uploaded files (outside any public folder)
│   └── src/
│       ├── adminAuth.js          # Timing-safe admin login & HMAC bearer tokens
│       ├── config.js             # Env config loader
│       ├── constants.js          # Tracks, categories, file field specs
│       ├── db.js                 # Mongoose / MongoDB Atlas connection helper
│       ├── exportAbstractBook.js # PDF (pdfkit), Word (.docx), and CSV exporters
│       ├── fileType.js           # Magic-byte + extension verification (PDF/JPG/PNG/DOCX)
│       ├── initDb.js             # Atlas connectivity test & index sync script
│       ├── server.js             # Express entry point
│       ├── upload.js             # Multer disk storage with generated UUID filenames
│       ├── validation.js         # Full server-side field & filename validation
│       ├── models/
│       │   └── Registration.js   # Mongoose schema (authors & files embedded)
│       └── routes/
│           ├── registrations.js  # POST /api/registrations & GET /api/registrations/availability
│           └── admin.js          # Protected /api/admin/* endpoints & exports
└── frontend/
    ├── .env.example              # Optional VITE_API_URL for production builds
    ├── index.html
    ├── package.json
    ├── vite.config.js            # Dev proxy (/api -> http://localhost:5000)
    ├── public/
    │   └── logos/
    │       ├── parul-university.png
    │       └── picet.png
    └── src/
        ├── App.jsx               # Public form flow (/) & isolated Admin Panel (/admin)
        ├── api.js                # Public submission + authenticated admin API helpers
        ├── constants.js          # Tracks, categories, limits, step metadata
        ├── validation.js         # Client-side per-step & filename re-check validation
        ├── styles.css            # White & green split-card theme + admin styles
        └── components/
            ├── Welcome.jsx
            ├── AdminPanel.jsx
            ├── Logos.jsx
            ├── Sidebar.jsx
            ├── Illustration.jsx
            ├── Fields.jsx
            ├── SuccessView.jsx
            └── steps/
                ├── Step1Paper.jsx
                ├── Step2Authors.jsx
                ├── Step3RegistrationType.jsx
                ├── Step4CameraReady.jsx
                └── Step5Payment.jsx
```

---

## Prerequisites

- **Node.js** v18 or newer (`node -v`)
- **MongoDB Atlas** free M0 cluster (or a local MongoDB instance)

---

## Setup Steps (Windows PowerShell)

### 1. Configure MongoDB Atlas

1. Create a free cluster on [MongoDB Atlas](https://cloud.mongodb.com/).
2. Under **Security → Database Access**, create a database user with a letters-and-numbers password.
3. Under **Security → Network Access**, add your IP address (or `0.0.0.0/0` for local development).
4. Click **Connect → Drivers → Node.js** and copy your connection string.
   *(If your Wi-Fi/ISP blocks `SRV` DNS lookups with `querySrv ECONNREFUSED`, toggle **Legacy URI String** ON to get a standard `mongodb://` connection string.)*

### 2. Configure the Backend Environment

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` with your MongoDB Atlas URI (keep `/picet2027` before `?`) and set a strong `ADMIN_PASSWORD`:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/picet2027?retryWrites=true&w=majority

ADMIN_PASSWORD=change_this_password

UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=10
```

### 3. Install Dependencies & Sync MongoDB Indexes

```powershell
cd backend
npm.cmd install
npm.cmd run db:init
```

You should see:

```text
Connected to MongoDB database 'picet2027'
MongoDB indexes synced successfully.
```

Then install frontend dependencies:

```powershell
cd ..\frontend
npm.cmd install
```

*(Alternatively, run `.\setup.ps1` from the repo root after updating `backend\.env`.)*

### 4. Start Both Servers

**Terminal 1 — Backend API (`http://localhost:5000`):**

```powershell
cd backend
npm.cmd run dev
```

Health check: `GET http://localhost:5000/api/health`

**Terminal 2 — Frontend (`http://localhost:5173`):**

```powershell
cd frontend
npm.cmd run dev
```

Vite proxies `/api/*` requests directly to `http://localhost:5000` during development.

---

## Using the Application

- **Public Registration Form:** `http://localhost:5173`  
  Contains only the Welcome screen, 5-step registration workflow, and confirmation receipt (no link or access to the Admin Panel).
- **Admin Panel:** `http://localhost:5173/admin`  
  Password-protected dashboard (`ADMIN_PASSWORD` from `backend/.env`). Shows only submitted registration data (no registration form links) with:
  - KPI cards (total papers, authors, uploaded files, active tracks)
  - Search by Paper ID, title, author, email, or transaction ID
  - Filter by Track and Category, sort by Paper ID, newest, or oldest
  - Detail modal with full abstract, author list, Drive link, and individual uploaded file downloads
  - Registration deletion (also removes stored files from `backend/uploads`)
  - Exports respecting current filters:
    - **Abstract Book PDF** — `INDEX` table (`Sr. No. | Paper ID | Title`, repeating header) + formatted paper abstracts (superscript authors, italic corresponding email, justified body)
    - **Word (`.docx`)** — Editable Abstract Book in the same layout
    - **CSV** — Spreadsheet export of all registration columns

---

## Production Build (Optional)

```powershell
cd frontend
# Optionally set VITE_API_URL=https://your-api-domain in frontend/.env
npm.cmd run build
```

Deploy `frontend/dist` behind your web server (Nginx/Apache/CDN) and point `/api` to the Node.js backend. Keep `backend/uploads` **outside** any publicly served static directory, and replace `ADMIN_PASSWORD` (and optionally set `ADMIN_SECRET`) in `backend/.env`.

---

## API Reference

### Public Endpoints

#### `POST /api/registrations`

Accepts `multipart/form-data`:

| Field | Type | Rules |
| --- | --- | --- |
| `paperId` | text | Required, max 50 chars, `[A-Za-z0-9_-]+`, unique (case-insensitive) |
| `paperTitle` | text | Required, max 300 chars |
| `track` | text | Required, one of the 4 official PiCET 2027 tracks |
| `abstract` | text | Required, max 3000 chars |
| `submittingAuthor` | JSON string | `{ firstName, lastName, email, orcid? }` |
| `coAuthors` | JSON string | Array of `{ firstName, lastName, email, orcid? }`; emails unique per registration |
| `category` | text | Required, one of the 5 registration categories |
| `idProof` | file | Required if `idDriveLink` is omitted; PDF/JPG/JPEG/PNG, max 10 MB |
| `idDriveLink` | text | Required if `idProof` is omitted; starts with `https://drive.google.com/` |
| `paperDocx` | file | Required, DOCX, max 10 MB, named `fullpaper_<PaperID>.docx` |
| `paperPdf` | file | Required, PDF, max 10 MB, named `fullpaper_<PaperID>.pdf` |
| `copyrightForm` | file | Required, PDF, max 10 MB, named `Copyrightform_<PaperID>.pdf` |
| `transactionId` | text | Required, max 100 chars, unique (case-insensitive) |
| `paymentProof` | file | Required, PDF/JPG/JPEG/PNG, max 10 MB |
| `confirmed` | text (`"true"`) | Required |

**Status codes:**
- `201 Created` — Registration, authors, and file metadata saved atomically in MongoDB.
- `400 Bad Request` — Validation error (field-level `errors` map returned; uploaded files deleted).
- `409 Conflict` — Duplicate `paperId` or `transactionId` (uploaded files deleted).
- `500 Internal Server Error` — Unexpected error (uploaded files deleted).

#### `GET /api/registrations/availability?paperId=...&transactionId=...`

Returns `{ paperIdAvailable?: boolean, transactionIdAvailable?: boolean }` for instant feedback while filling the form.

### Admin Endpoints (require `Authorization: Bearer <token>`)

- `POST /api/admin/login` — Body: `{ password }` → returns `{ token, expiresIn }`
- `GET /api/admin/registrations?q=&track=&category=&sort=` — Filtered registrations and summary stats
- `GET /api/admin/registrations/:id` — Single registration details
- `DELETE /api/admin/registrations/:id` — Delete registration and its uploaded files
- `GET /api/admin/registrations/:id/files/:fileType` — Download an uploaded file
- `GET /api/admin/export/pdf` — Download formatted Abstract Book PDF
- `GET /api/admin/export/docx` — Download formatted Abstract Book Word (`.docx`)
- `GET /api/admin/export/csv` — Download CSV export
