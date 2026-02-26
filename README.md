# MERN Auth Cookie Monolith (2026 Style, JavaScript Only)

## 1) Project Overview
This project is a learning-friendly but production-style MERN monolith split into:
- `backend` (Express + MongoDB + Mongoose API)
- `frontend` (React + Vite SPA)

It implements cookie-based authentication with access/refresh JWT tokens and a protected dashboard with CRUD for `Item`.

Auth approach used:
- Access token is returned in JSON and stored in Redux Toolkit in-memory state.
- Refresh token is stored in an `httpOnly` cookie only.
- Axios interceptor auto-refreshes access token via `/api/auth/refresh` and retries the failed request once.

## 2) Tech Stack
- Frontend: React 18, Vite, Redux Toolkit, React Router DOM, Axios, plain CSS
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, cookie-parser, CORS, dotenv
- Auth: JWT access + refresh tokens, refresh cookie rotation, protected routes

## 3) Folder Structure
```text
mern_auth_cookie/
  backend/
    src/
      app.js
      server.js
      config/
        db.js
        env.js
      constants/
        httpStatus.js
      controllers/
        auth.controller.js
        item.controller.js
      services/
        auth.service.js
        token.service.js
        item.service.js
      models/
        user.model.js
        item.model.js
      routes/
        auth.routes.js
        item.routes.js
      middlewares/
        auth.middleware.js
        error.middleware.js
        notFound.middleware.js
      utils/
        appError.js
        asyncHandler.js
        apiResponse.js
        cookieOptions.js
      validators/
        auth.validator.js
        item.validator.js
    .env.development
    .env.production
    .env.example
    package.json
  frontend/
    src/
      app/
        store.js
      features/
        auth/
          authSlice.js
        items/
          itemSlice.js
      services/
        axiosClient.js
      components/
        common/
          Button.jsx
          Input.jsx
          Loader.jsx
          ErrorMessage.jsx
        layout/
          AppLayout.jsx
          Navbar.jsx
        items/
          ItemForm.jsx
          ItemList.jsx
          ItemRow.jsx
      pages/
        LoginPage.jsx
        RegisterPage.jsx
        DashboardPage.jsx
      routes/
        ProtectedRoute.jsx
        PublicRoute.jsx
      utils/
        apiErrorMessage.js
      App.jsx
      App.css
      index.css
      main.jsx
    .env.development
    .env.production
    .env.example
    package.json
    vite.config.js
    index.html
  README.md
```

## 4) Features
- Auth flow:
  - Register
  - Login
  - Logout
  - Refresh access token
  - Fetch current user (`/me`)
- Protected dashboard:
  - Create item
  - Read items
  - Update item
  - Delete item
- Backend architecture:
  - Service layer, controller layer, middleware layer
  - Centralized error handling with consistent response shape
  - `AppError` + `asyncHandler`
  - ObjectId validation for safe updates/deletes
- Frontend architecture:
  - Redux Toolkit slices for auth + items
  - Axios client with refresh interceptor and retry-once behavior
  - Reusable UI components

## 5) Prerequisites
- Node.js 20+ (recommended)
- npm 10+ (recommended)
- MongoDB running locally (or MongoDB Atlas URI)

## 6) Installation Steps
From the project root:

```bash
cd backend
npm install
cd ../frontend
npm install
```

## 7) Environment Setup
Use separate environment files by mode:

```bash
# edit backend/.env.development
# edit backend/.env.production
# edit frontend/.env.development
# edit frontend/.env.production
```

Use `.env.example` files as key references only.

Backend loads env values using `NODE_ENV`:
- `NODE_ENV=development` -> loads `backend/.env.development`
- `NODE_ENV=production` -> loads `backend/.env.production`
- fallback (if file is missing): `backend/.env`

### Backend env keys
- `NODE_ENV`
- `PORT`
- `MONGO_URI`: local or Atlas URI
- `CLIENT_URL`: frontend origin (for CORS credentials)
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`: long random secrets
- `ACCESS_TOKEN_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_IN`
- `COOKIE_SECURE`, `COOKIE_SAME_SITE`
- `REFRESH_COOKIE_MAX_AGE`: cookie lifetime in ms (default 7 days)

### Frontend env key
- `VITE_API_BASE_URL=http://localhost:5000/api`

Important:
- Frontend env variables must start with `VITE_`.
- Never put secrets in frontend env files (browser can read them).

## 8) Run Commands
Run backend in development:
```bash
cd backend
npm run dev
```

Run frontend in development (another terminal):
```bash
cd frontend
npm run dev
```

Run backend in production mode:
```bash
cd backend
npm run start:prod
```

Build frontend for production:
```bash
cd frontend
npm run build
```

Preview built frontend:
```bash
cd frontend
npm run preview
```

Default URLs:
- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

## 9) Auth Flow Explanation (Cookie + Refresh)
Chosen strategy: **Access token in Redux state + Refresh token in httpOnly cookie**.

1. Register/Login:
   - Backend validates input and credentials.
   - Backend sets refresh token cookie (`httpOnly`).
   - Backend returns access token in JSON.
   - Frontend stores access token in Redux memory.
2. Protected API calls:
   - Axios request interceptor adds `Authorization: Bearer <accessToken>`.
3. Access token expiry:
   - API returns `401`.
   - Axios response interceptor calls `/api/auth/refresh` with cookie.
   - New access token is returned and request retries once.
4. Logout:
   - Backend clears refresh cookie and invalidates stored refresh token hash.
   - Frontend clears Redux auth state.

Cookie options used in backend:
- `httpOnly: true` (cannot be read by JS)
- `secure: true` in production, `false` in local dev
- `sameSite: "none"` in production cross-site, `"lax"` in local dev
- `maxAge: REFRESH_COOKIE_MAX_AGE`

## 10) API Endpoints
Base path: `/api`

### Health
- `GET /health`

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me` (protected, access token required)

### Items (all protected)
- `GET /items`
- `POST /items`
- `PUT /items/:id`
- `DELETE /items/:id`

## 11) Common Issues and Fixes
1. CORS credential errors:
   - Ensure backend `CLIENT_URL` exactly matches frontend URL.
   - Ensure frontend requests use `withCredentials: true`.
2. Refresh not working:
   - Check browser cookie exists for backend domain.
   - Verify `sameSite`/`secure` settings for your environment.
3. Unauthorized after reload:
   - Confirm `/auth/refresh` returns `200`.
   - Confirm refresh cookie not blocked by browser policy.
4. Mongo connection failure:
   - Start MongoDB service locally or use valid Atlas URI.
5. 401 on `/auth/me`:
   - Ensure access token is passed as Bearer token (done by Axios interceptor).

## 12) Scripts List
Backend (`backend/package.json`):
- `npm run dev` -> run API with nodemon in `NODE_ENV=development`
- `npm start` -> run API with node (uses current shell `NODE_ENV`)
- `npm run start:prod` -> run API in `NODE_ENV=production`

Frontend (`frontend/package.json`):
- `npm run dev` -> start Vite dev server in development mode
- `npm run build` -> production build mode
- `npm run preview` -> preview built app

## 13) Future Improvements
- Add refresh token device/session table (multiple device support)
- Add rate limiting and login attempt throttling
- Add form validation library (e.g., Zod + React Hook Form)
- Add tests (Jest/Supertest for backend, RTL for frontend)
- Add Docker compose for one-command local startup
- Add request logging and structured observability

---

## Command-Line Setup (Step by Step + Why)

### A) Create frontend with Vite (if starting from empty repo)
```bash
npm create vite@latest frontend -- --template react
```
- What: scaffolds React + Vite app in `frontend`.
- Why syntax: `-- --template react` passes template option to Vite initializer.

### B) Create backend workspace
```bash
mkdir backend
cd backend
npm init -y
```
- What: creates backend folder and base `package.json`.
- Why: `-y` skips interactive prompts for faster setup.

### C) Install backend dependencies
```bash
npm install express mongoose dotenv cors cookie-parser bcryptjs jsonwebtoken
```
- What: installs runtime backend/auth dependencies.
- Why: these are required for API, DB, cookies, CORS, hashing, JWT.

```bash
npm install -D nodemon cross-env
```
- What: installs dev tools for auto-reload and cross-platform `NODE_ENV` scripts.
- Why: `cross-env` keeps scripts consistent on Windows/macOS/Linux.

### D) Install frontend dependencies
```bash
cd ../frontend
npm install axios @reduxjs/toolkit react-redux react-router-dom
```
- What: installs API client, state management, and routing libs.
- Why: supports protected SPA auth + data flow.

### E) Start MongoDB local
```bash
mongod --dbpath "C:\\data\\db"
```
- What: starts local MongoDB daemon.
- Why syntax: `--dbpath` points to local database files on Windows.

If MongoDB runs as a Windows service:
```bash
net start MongoDB
```
- What: starts MongoDB service.
- Why: easier if installed as service.

### F) Optional MongoDB Atlas setup
1. Create cluster on Atlas portal.
2. Create DB user + network access.
3. Copy connection string into backend `.env` as `MONGO_URI`.
- Why: cloud-hosted DB for remote teams/deployments.
#   m e r n _ a u t h _ c o o k i e _ b a s e d  
 