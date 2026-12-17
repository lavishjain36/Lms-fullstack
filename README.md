#  LMS (MERN Learning Management System)

It is a full-stack Learning Management System where students find expert tutors, book online lessons, buy courses, pay securely and join live video classes. Tutors and admins manage everything from a separate management panel.

The repository has three apps that work together:

| Folder | What it is | Deployed on |
| --- | --- | --- |
| `frontend` | Student panel | Netlify |
| `admin` | Admin and Tutor panel | Netlify |
| `backend` | Node.js / Express REST API shared by both panels | Render |

## Live Links

- **Student panel:** https://karka-lms-student.netlify.app
- **Admin / Tutor panel:** https://karka-lms-admin.netlify.app
- **Backend API:** https://karka-lms.onrender.com

The backend runs on Render's free plan, so the first request after a period of inactivity can take a few seconds while the service wakes up.

## Tech Stack

- **Frontend and Admin:** React 18, Vite, Tailwind CSS, React Router, React Toastify
- **Backend:** Node.js, Express.js, MongoDB with Mongoose, JWT authentication
- **Payments:** Razorpay (Test Mode)
- **Live classes:** Jitsi as a Service (JaaS)
- **Deployment:** Netlify (two sites) and Render (API)

## How the Pieces Fit Together

```
   Student panel (frontend)          Admin / Tutor panel (admin)
        React + Vite                       React + Vite
              \                               /
               \                             /
                +--------- REST API --------+
                        backend (Express)
                               |
                        MongoDB (Mongoose)
```

Both panels call the same backend through the `VITE_BACKEND_URL` environment variable.

## Features

### Students

- Sign up and log in with JWT authentication
- Search and filter tutors by subject, availability, rating and price
- Book 1-hour online sessions, reschedule or cancel, and see live countdown timers
- Join the live video class from "My Sessions"
- Pay for sessions and courses with Razorpay, with payment history under "My Payments"
- Buy courses and open them from "My Courses"
- Rate completed sessions to unlock recordings and study notes
- Post doubts on courses and read tutor replies
- Rate tutors (only logged-in students can, so ratings come from real students)
- View and update profile

### Tutors

- Update profile and availability
- Create, update and archive courses with modules and video links, and set the price (free or paid)
- Add recordings and notes for each class of a course
- View own sessions and start the live class
- Track earnings and student payment summaries
- See student ratings and reviews

### Admin

- Secure admin login
- View and manage students and tutors
- Add, edit and manage tutors
- View, edit, enable or disable any course, including prices
- View sessions and payments across the platform
- Dashboard overview of tutors, students, courses and bookings

Recordings, notes, reviews and quizzes are visible only to students who have paid for the course.

## Project Structure

```
karka-lms/
├── backend/          # Express API (server.js, routes, models)
├── frontend/         # Student panel
│   └── public/_redirects
├── admin/            # Admin and Tutor panel
│   └── public/_redirects
└── .gitignore
```

Each panel has its own README with more detail: see `frontend/README.md` and `admin/README.md`.

## Getting Started (Local Setup)

### Prerequisites

- Node.js 18 or later
- A MongoDB database (local or MongoDB Atlas)
- A Razorpay account in Test Mode
- Optional: a JaaS app for live video classes

### 1. Clone the repository

```bash
git clone https://github.com/kowsalyadevivijay-cloud/karka-lms.git
cd karka-lms
```

### 2. Start the backend

```bash
cd backend
npm install
```

Create `backend/.env` with your own values. The names below are the usual ones, so use the exact names your `server.js` reads:

```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Then run:

```bash
node server.js
```

The API runs at `http://localhost:4000`. Opening it in a browser shows "API Working Great".

### 3. Start the student panel

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:4000
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

```bash
npm run dev
```

Runs at `http://localhost:5173`.

### 4. Start the admin / tutor panel

```bash
cd admin
npm install
```

Create `admin/.env`:

```env
VITE_BACKEND_URL=http://localhost:4000
```

```bash
npm run dev
```

If port 5173 is busy, Vite uses the next free port (for example `5174`). Allow that port in the backend CORS settings.

### Environment variable rules

- Only values starting with `VITE_` are used by the panels, and they are **visible in the browser**. Put only the Razorpay **Key ID** in the frontend.
- Never put the Razorpay **Key Secret**, the JWT secret or the database password in a `VITE_` variable.
- Do not use quotes or a trailing `/` when you set `VITE_BACKEND_URL` in Netlify.
- Restart the dev server after changing any `.env` file.
- `.env` files must stay out of Git. Keep `.env` listed in `.gitignore`.

## Deployment

### Backend on Render

1. Create a new **Web Service** and connect this repository.
2. **Root directory:** `backend`
3. **Build command:** `npm install`
4. **Start command:** `node server.js`
5. Add the backend environment variables from the section above.
6. Allow both Netlify URLs in the backend CORS settings (no trailing slash):
   - `https://karka-lms-student.netlify.app`
   - `https://karka-lms-admin.netlify.app`

### Student panel on Netlify

| Setting | Value |
| --- | --- |
| Base directory | `frontend` |
| Build command | `npm run build` |
| Publish directory | `dist` (shown as `frontend/dist` in the Netlify form) |
| Environment variables | `VITE_BACKEND_URL`, `VITE_RAZORPAY_KEY_ID` |

### Admin panel on Netlify

Create a second Netlify site from the same repository.

| Setting | Value |
| --- | --- |
| Base directory | `admin` |
| Build command | `npm run build` |
| Publish directory | `dist` (shown as `admin/dist` in the Netlify form) |
| Environment variables | `VITE_BACKEND_URL` |

Both panels include `public/_redirects` with the line below, so refreshing a page does not return a 404 with React Router:

```
/*    /index.html   200
```

Vite reads environment variables at build time, so after changing a variable in Netlify you must trigger a new deploy.

## Demo Accounts (For Evaluation)

### Admin and Tutor panel

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@karka.com` | `Karka@123` |
| Tutor 1 (Arjun) | `arjun@gmail.com` | `Arjun@123` |
| Tutor 2 (Meenakshi) | `meenakshi@gmail.com` | `Meenakshi@123` |
| Tutor 3 | `thamarai@email.com` | `Tutor@123` |

### Student panel

Create a new account with the "Create an account" option and any secure password.

## Test Payment Credentials (Razorpay Test Mode)

Use these details in the payment popup to test session bookings and course purchases:

- **Card Number:** `4386 2894 0766 0153`
- **Expiry Date:** `11 / 30`
- **CVV:** `123`
- **OTP:** click success, or enter any dummy OTP such as `123456`

## Related Documentation

- Student panel: `frontend/README.md`
- Admin / Tutor panel: `admin/README.md`
