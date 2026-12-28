
# PiCET 2027 — Conference Registration System

Full-stack conference registration portal for **PiCET 2027 (9th Parul University International Conference on Engineering and Technology)**.

Includes an integrated white-and-green split Welcome screen (featuring the **Parul University** and **PiCET** logos), a validated 5-step registration workflow that preserves inputs and files across steps, a Node.js + Express REST API with Multer file handling and content-based file-type verification, and a normalized MySQL schema.

---

## Project Structure

```text
new picet/
├── database/
│   └── schema.sql                # MySQL database & table definitions
├── backend/
│   ├── .env.example              # Environment variable template
│   ├── package.json
│   ├── uploads/                  # Stored uploaded files (outside any public folder)
│   └── src/
│       ├── config.js             # Env config loader
│       ├── constants.js          # Tracks, categories, file field specs
│       ├── db.js                 # mysql2/promise connection pool
│       ├── fileType.js           # Magic-byte + extension verification (PDF/JPG/PNG/DOCX)
│       ├── validation.js         # Full server-side field & filename validation
│       ├── upload.js             # Multer disk storage with generated UUID filenames
│       ├── server.js             # Express entry point
│       └── routes/
│           └── registrations.js  # POST /api/registrations & GET /api/registrations/availability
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
        ├── App.jsx               # Welcome -> 5-Step Form -> Confirmation flow
        ├── api.js                # Availability check & XHR multipart submission with progress
        ├── constants.js          # Tracks, categories, limits, step metadata
        ├── validation.js         # Client-side per-step & filename re-check validation
        ├── styles.css            # White & green split-card theme
        └── components/
            ├── Welcome.jsx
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
- **MySQL** 8.0 or newer

---

## Setup Steps

### 1. Create the MySQL Database & Tables

**Option A — Using Node (works in PowerShell without needing `mysql` in PATH):**

Configure `backend/.env` first (Step 2), then run:

```powershell
cd "C:\Users\hp\Desktop\new picet\backend"
npm.cmd run db:init
```

**Option B — Using MySQL CLI in PowerShell:**

```powershell
Get-Content "C:\Users\hp\Desktop\new picet\database\schema.sql" -Raw | mysql -u root -p
```

*(Note: PowerShell does not support `<` input redirection; use `Get-Content ... -Raw | mysql` instead, or execute `database/schema.sql` directly in MySQL Workbench.)*

This creates the `picet2027` database along with the `registrations`, `authors`, and `files` tables and all `UNIQUE` / `FOREIGN KEY` constraints.

### 2. Configure and Start the Backend API

```powershell
cd "C:\Users\hp\Desktop\new picet\backend"
Copy-Item .env.example .env
```

Edit `backend/.env` with your MySQL credentials:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=picet2027

UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=10
```

Install dependencies and start the server:

```powershell
npm.cmd install
npm.cmd run db:init
npm.cmd run dev      # or: npm.cmd start
```

The API listens on `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 3. Start the React Frontend

Open a second PowerShell terminal:

```powershell
cd "C:\Users\hp\Desktop\new picet\frontend"
npm.cmd install
npm.cmd run dev
```

Open **http://localhost:5173** in your browser. Vite proxies `/api/*` requests directly to `http://localhost:5000` during development.

### 4. Production Build (Optional)

```bash
cd frontend
# Optionally set VITE_API_URL=https://your-api-domain in frontend/.env
npm run build
```

Deploy `frontend/dist` behind your web server (Nginx/Apache/CDN) and point `/api` to the Node.js backend. Keep `backend/uploads` **outside** any publicly served static directory.

---

## API Reference

### `POST /api/registrations`

Accepts `multipart/form-data`:

| Field | Type | Rules |
| --- | --- | --- |
| `paperId` | text | Required, max 50 chars, `[A-Za-z0-9_-]+`, unique |
| `paperTitle` | text | Required, max 300 chars |
| `track` | text | Required, one of the 4 official PiCET 2027 tracks |
| `abstract` | text | Required, max 3000 chars |
| `submittingAuthor` | JSON string | `{ firstName, lastName, email, orcid? }` |
| `coAuthors` | JSON string | Up to 4 co-authors (`{ firstName, lastName, email, orcid? }`); emails unique per registration |
| `category` | text | Required, one of the 5 registration categories |
| `idProof` | file | Required if `idDriveLink` is omitted; PDF/JPG/JPEG/PNG, max 10 MB |
| `idDriveLink` | text | Required if `idProof` is omitted; starts with `https://drive.google.com/` |
| `paperDocx` | file | Required, DOCX, max 10 MB, named `fullpaper_<PaperID>.docx` |
| `paperPdf` | file | Required, PDF, max 10 MB, named `fullpaper_<PaperID>.pdf` |
| `copyrightForm` | file | Required, PDF, max 10 MB, named `Copyrightform_<PaperID>.pdf` |
| `transactionId` | text | Required, max 100 chars, unique |
| `paymentProof` | file | Required, PDF/JPG/JPEG/PNG, max 10 MB |
| `confirmed` | text (`"true"`) | Required |

**Status codes:**
- `201 Created` — Registration, authors, and file metadata saved in a single MySQL transaction.
- `400 Bad Request` — Validation error (field-level `errors` map returned; uploaded files deleted).
- `409 Conflict` — Duplicate `paperId` or `transactionId` (uploaded files deleted).
- `500 Internal Server Error` — Unexpected error (transaction rolled back; uploaded files deleted).

### `GET /api/registrations/availability?paperId=...&transactionId=...`

Returns `{ paperIdAvailable?: boolean, transactionIdAvailable?: boolean }` for instant feedback while filling the form.



