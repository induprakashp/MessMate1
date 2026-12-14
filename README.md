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

1. **Database:** Provision MongoDB Atlas and set `MONGODB_URI`.
2. **Image Storage:** Create a Cloudinary account and set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
3. **Backend (`server/`):** Deploy to Render / Railway / Fly.io with `NODE_ENV=production`, strong `JWT_SECRET`, `CLIENT_URL=https://<your-frontend-domain>`, and run `npm run create-admin` once to create the initial management user.
4. **Frontend (`client/`):** Deploy to Vercel or Netlify with `VITE_API_URL=https://<your-backend-domain>/api` and `VITE_SERVER_URL=https://<your-backend-domain>`. Add an SPA rewrite rule so all routes resolve to `index.html`.
