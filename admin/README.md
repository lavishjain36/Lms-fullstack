# LMS Admin and Tutor Panel

The management website of a MERN Learning Management System. **Admins** and **Tutors** sign in to the same panel, and the menus and permissions change based on the role.

This folder (`admin`) is one of three parts of the project:

| Folder | Purpose |
|---|---|
| `frontend` | Student panel |
| `admin` | Admin and Tutor panel (this app) |
| `backend` | Node.js / Express REST API |

## Live Links

- **Admin / Tutor panel:** https://karka-lms-admin.netlify.app`
- **Student panel:** https://karka-lms-student.netlify.app
- **Backend API:** `https://karka-lms.onrender.com/

## Tech Stack

- React 18 with Vite
- Tailwind CSS
- React Router
- Axios for API calls
- Jitsi as a Service (JaaS) for hosting live classes
- React Toastify for notifications

## Roles and Features

### Admin

- Secure admin login
- View and manage user accounts (students and tutors)
- Add, edit and manage tutors
- View and manage all courses; the shared edit form lets the admin update course details and prices
- Enable or disable any course
- View sessions and payments across the platform
- Dashboard overview of tutors, students, courses and bookings

### Tutor

- Tutor login to the same panel
- Update profile and availability
- Create, update and archive own courses with modules and video links, and set the price (free or paid)
- Add recordings and notes for **each class** of a course
- View own sessions and start the live video class
- Track earnings and student payment summaries
- See student ratings and reviews

Recordings, notes, reviews and quizzes are visible only to students who have paid for the course.

## Project Structure

```
admin/
├── public/
│   └── _redirects        # Netlify SPA fallback
├── src/
│   ├── assets/
│   ├── components/       # Navbar, Sidebar, EditCourseModal (shared by Admin and Tutor)
│   ├── context/          # Admin and Tutor auth state
│   ├── pages/
│   │   ├── Admin/        # Dashboard, tutors, courses, sessions, payments
│   │   ├── Tutor/        # Dashboard, profile, courses, sessions
│   │   └── Login.jsx     # One login for both roles
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

Folder names inside `src/pages` may differ slightly from the sketch above.

## Getting Started

### Prerequisites

- Node.js 18 or later
- The backend running locally or deployed (see the `backend` folder)

### Installation

```bash
git clone https://github.com/kowsalyadevivijay-cloud/karka-lms.git
cd karka-lms/admin
npm install
```

### Environment Variables

Create a `.env` file inside `admin`:

```env
VITE_BACKEND_URL=http://localhost:4000
```

Variables starting with `VITE_` are public in the browser, so never put secrets in them. Restart the dev server after changing `.env`.

### Run Locally

```bash
npm run dev
```

If the student panel is already running on port 5173, Vite will use the next free port (for example `5174`). Make sure that port is allowed in the backend CORS settings.

### Production Build

```bash
npm run build
npm run preview
```

## Deployment (Netlify)

1. Create a **second** site on Netlify (separate from the student panel) and connect the same GitHub repository.
2. Build settings:
   - **Base directory:** `admin`
   - **Build command:** `npm run build`
   - **Publish directory:** `admin/dist`
3. Add the environment variable `VITE_BACKEND_URL` (the Render backend URL).
4. Keep `public/_redirects` in the project so page refreshes work with React Router:

   ```
   /*    /index.html   200
   ```

5. Add this site's URL to the allowed origins (CORS) in the backend.

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@karka.com` | `Karka@123` |
| Tutor 1 (Arjun) | `arjun@gmail.com` | `Arjun@123` |
| Tutor 2 (Meenakshi) | `meenakshi@gmail.com` | `Meenakshi@123` |
| Tutor 3 | `thamarai@email.com` | `Tutor@123` |

## Related

- Student panel: see `frontend/README.md`
- Backend API: see `backend/README.md`