# MERN Authentication Mini Project

A full-stack registration and login application using React, Node.js, Express, MongoDB, and Nodemailer.

## Features
- User registration with name, email, and password
- Server-side validation and duplicate-email protection
- Password hashing with bcrypt
- Email verification link sent using Nodemailer
- Login is allowed only after email verification
- JWT-based authentication
- Protected profile endpoint
- Logout (removes the token from the browser)
- Responsive, simple UI

## Project structure
```text
mern-auth-mini-project/
  backend/
    config/db.js
    middleware/auth.js
    models/User.js
    routes/authRoutes.js
    utils/sendEmail.js
    .env.example
    package.json
    server.js
  frontend/
    src/
      App.jsx
      main.jsx
      index.css
    index.html
    package.json
    vite.config.js
```

## Requirements
- Node.js 18+
- MongoDB local server OR MongoDB Atlas connection string
- An email account/provider that supports SMTP (Gmail app password is one option)

## 1. Configure backend
Open a terminal in `backend` and run:
```bash
npm install
```
Copy `.env.example` to `.env` and fill in the values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern_auth_mini_project
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_character_google_app_password
MAIL_FROM="MERN Auth Mini Project <your_email@gmail.com>"
```

For Gmail, use a Google **App Password** (requires 2-Step Verification). Do not put your normal Gmail password in `SMTP_PASS`. Keep `.env` private and never commit it.

Start backend:
```bash
npm run dev
```
Backend runs at `http://localhost:5000`.

## 2. Configure frontend
Open another terminal in `frontend`:
```bash
npm install
npm run dev
```
Open the Vite URL, normally `http://localhost:5173`.

## 3. Test the flow
1. Register with an email address you can access.
2. Open the verification email and click its verification link.
3. Return to the app and log in.
4. After login, the app displays your protected profile.
5. Use Logout to clear the local session.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account and send verification email |
| GET | `/api/auth/verify-email?token=...` | Verify email |
| POST | `/api/auth/login` | Log in and receive JWT |
| GET | `/api/auth/me` | Get logged-in user's profile |

## Notes
- MongoDB stores the user name, normalized email, password hash, verification status, and verification-token metadata.
- The raw verification token is sent by email; only its SHA-256 hash is stored in MongoDB.
- JWT is returned to the frontend and stored in `localStorage` for this educational mini project. For production applications, prefer secure, HTTP-only cookies and add rate limiting, CSRF protections where applicable, password reset, and email resend flows.
- If SMTP is not configured correctly, registration will return an email-sending error. Check the backend terminal and SMTP settings.
