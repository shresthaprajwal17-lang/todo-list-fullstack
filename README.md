# To-Do List Full-Stack Application

A React + Vite frontend and Express + MongoDB backend with JWT authentication stored in an HttpOnly cookie.

## Requirements
- Node.js 18+ (Node.js 20+ recommended)
- MongoDB Atlas account or local MongoDB
- npm

## Project structure
- `backend/` Express REST API, MongoDB models, validation, JWT auth
- `frontend/` React dashboard and login/signup UI

## 1. Configure the backend
Open a terminal:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env`, then update:
- `MONGODB_URI` with your MongoDB Atlas connection string
- `JWT_SECRET` with a long random secret
- `CLIENT_ORIGIN` with `http://localhost:5173`

Example `.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER/todo_list?retryWrites=true&w=majority
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Do not commit `.env` or share your database password. Keep `.env.example` in GitHub with placeholder values only.

Start backend:

```bash
npm run dev
```

API health check: `http://localhost:5000/`

## 2. Start the frontend
Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## 3. How to use
1. Create an account on the Sign up screen.
2. Log in. The server sets the JWT in an HttpOnly cookie.
3. Create, edit, complete, and delete tasks from the dashboard.
4. Tasks are associated with the logged-in account.

## API endpoints
### Authentication
- `POST /api/auth/signup` — `{ "name": "...", "email": "...", "password": "..." }`
- `POST /api/auth/login` — `{ "email": "...", "password": "..." }`
- `GET /api/auth/me` — current account
- `POST /api/auth/logout` — clear authentication cookie

### Tasks (authentication required)
- `GET /api/tasks`
- `POST /api/tasks` — `{ "title": "...", "description": "...", "dueDate": "YYYY-MM-DD" }`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id` — update title, description, dueDate
- `PATCH /api/tasks/:id/complete` — `{ "isCompleted": true }`
- `DELETE /api/tasks/:id`

## Notes
- The cookie is `HttpOnly`, so frontend JavaScript cannot read the JWT. The browser sends it automatically with `credentials: "include"`.
- In production, serve frontend and backend over HTTPS and set `COOKIE_SECURE=true` (or update the cookie configuration accordingly). For cross-site production deployments, use `SameSite=None; Secure` and configure CORS with the exact frontend origin.
- This is a clean integrated reference implementation. Back up your existing project before merging it with this folder.
