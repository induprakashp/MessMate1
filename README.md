# MessMate — Student-Driven Hostel Food Quality Monitoring Platform

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application enabling hostel students to view daily mess menus, submit structured meal ratings, report food-quality complaints with photo evidence, and track complaint resolution transparently, while hostel management monitors analytics, manages menus, responds to complaints, and exports reports.

---

## Folder Structure

```text
messmate/
├── client/                  # React + Vite + Tailwind CSS + Recharts frontend
│   ├── src/
│   │   ├── components/      # Reusable UI, forms, tables, charts, modals, uploader
│   │   ├── context/         # AuthContext & ToastContext
│   │   ├── hooks/           # useAuth, useToast, useDebounce
│   │   ├── layouts/         # Student & Management sidebars, navbar, mobile nav
│   │   ├── pages/
│   │   │   ├── auth/        # Landing, Register, Student Login, Management Login, Reset Password
│   │   │   ├── student/     # Dashboard, Today's Menu, Rate Meal, Complaint, History, Notifications, Profile
│   │   │   └── management/  # Analytics Dashboard, Meals, Feedback, Complaints, Reports/CSV, Notifications, Profile
│   │   ├── routes/          # Role-protected React Router configuration
│   │   ├── services/        # Axios API client and endpoint wrappers
│   │   └── utils/           # Validators, formatters, CSV helper, constants
│   └── .env.example
├── server/                  # Node.js + Express + Mongoose REST API
│   ├── config/              # Environment, MongoDB, Cloudinary configuration
│   ├── controllers/         # Auth, User, Meal, Feedback, Complaint, Notification, Dashboard, Reports
│   ├── middleware/          # JWT protect, role guard, Multer upload, validation, rate limit, error handler
│   ├── models/              # User, Meal, Feedback, Complaint, Notification, ActivityLog
│   ├── routes/              # Express REST route definitions
│   ├── scripts/             # createAdmin.js & seed.js
│   ├── services/            # Upload (Cloudinary/local dev), Analytics aggregations, Email, Notifications
│   ├── tests/               # Automated API & security tests
│   └── .env.example
└── README.md
```

---

## Local Development Setup

### 1. Configure Environment Variables

Copy `server/.env.example` to `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/messmate
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Quick Demo without local MongoDB installed:** Set `USE_IN_MEMORY_DB=true` in `server/.env` (development only) to run against `mongodb-memory-server`, or point `MONGODB_URI` to a MongoDB Atlas cluster.

Copy `client/.env.example` to `client/.env` (optional for local dev; Vite proxies `/api` and `/uploads` to `http://localhost:5000`).

### 2. Install Dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 3. Create Management Account & Seed Sample Data

To create a management account securely using environment variables:

```bash
cd server
npm run create-admin
```

To populate sample menus, students, ratings, complaints, and notifications for demonstration:

```bash
cd server
npm run seed
```

### 4. Run Backend and Frontend

In terminal 1 (Backend):
```bash
cd server
npm run dev
```

In terminal 2 (Frontend):
```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

### 5. Run Automated Backend Tests

```bash
cd server
npm test
```

---

## Security & Architecture Notes

- **Role Enforcement:** Public `/api/auth/register` always creates `role: 'student'`. Management login is isolated at `/api/auth/management/login` and management accounts must be provisioned via `npm run create-admin`.
- **Anonymous Privacy:** Student feedback and complaints marked `isAnonymous: true` strip `studentId` and personal account details on all management endpoints and CSV exports while keeping internal references for duplicate-feedback prevention and student status tracking.
- **Image Storage:** Accepts JPG, JPEG, PNG, and WEBP up to 5 MB. Uses Cloudinary when `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are set (required in production), with a local `server/uploads/` fallback in local development.
- **JWT & Storage Trade-off:** The backend issues an `HttpOnly` cookie (`messmate_token`) alongside the bearer token so the SPA supports both same-site cookie sessions and cross-origin deployments (e.g., Vercel frontend + Render backend). In production on separate domains, configure `CLIENT_URL` and HTTPS so secure cookies and CORS work cleanly.
- **Password Reset Email:** Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` for production email delivery. In development without SMTP configured, reset links are logged to the server console and never exposed in API responses.

---

## Production Deployment Checklist

### Render backend

1. Create a MongoDB Atlas database user and configure the Atlas IP access list so the Render service can connect. Keep the Atlas connection string private.
2. Create a Render **Web Service** from this repository with:
   - Root Directory: `server`
   - Build Command: `npm ci`
   - Start Command: `npm start`
3. Add these variables in the Render dashboard; do not commit real values:
   - `JWT_SECRET`: generate a strong random secret.
   - `MONGODB_URI`: the Atlas connection string.
   - `CLIENT_URL`: the exact HTTPS origin of the production frontend.
   - `CORS_ALLOWED_ORIGINS`: optional comma-separated additional frontend origins.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: required for production image uploads.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`: required for password-reset email delivery.

Render supplies `NODE_ENV=production` and `PORT` for a Node web service. `JWT_EXPIRES_IN` is optional and defaults to `7d`. Set `CLIENT_URL` and CORS origins to real deployed domains, without paths or trailing slashes.

After deployment, check `/api/health`. Run `npm run create-admin` once with secure `ADMIN_EMAIL` and `ADMIN_PASSWORD` values to create the first management account, then remove those one-time variables from the service settings. **Do not run `npm run seed` against production; it inserts demo accounts and data.**

### Vercel frontend

1. Create a Vercel project from this repository with Root Directory `client`, Build Command `npm run build`, and Output Directory `dist`.
2. Set `VITE_API_URL` to the Render API base URL ending in `/api`, and `VITE_SERVER_URL` to the Render service URL. These are build-time variables; redeploy the frontend after setting or changing them.
3. The included `client/vercel.json` rewrites frontend routes to `index.html`. Add the production frontend origin to Render's `CLIENT_URL`; list any additional exact origins in `CORS_ALLOWED_ORIGINS`.

The server accepts configured production origins only; localhost origins are enabled only outside production. Keep `.env` files and all real credentials out of GitHub.
