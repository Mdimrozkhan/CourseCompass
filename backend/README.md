# Admin Backend (Node.js + Express + TypeScript)

Admin-only authentication service with MongoDB, JWT auth, and protected routes.

## Stack
- Express + TypeScript (CommonJS)
- MongoDB (Mongoose)
- JWT (jsonwebtoken)
- Password hashing (bcryptjs)
- Validation (zod)

## Project Structure
```
backend/
  src/
    app.ts
    server.ts
    config/
      env.ts
      db.ts
    models/
      Admin.ts
    controllers/
      auth.controller.ts
    middleware/
      auth.ts
    routes/
      auth.routes.ts
      admin.routes.ts
    types/
      express.d.ts
  package.json
  tsconfig.json
  .env.example
  .gitignore
```

## Setup
1. Copy env file
```
cp .env.example .env
```
Edit `.env` values. Example:
```
NODE_ENV=development
PORT=4000
MONGO_URI=mongodb+srv://BakraBhai:0817%40gmail.com@bakrabhai.enn5rcg.mongodb.net/
JWT_SECRET=super_secret_change_me
CORS_ORIGIN=http://localhost:3000
```

2. Install dependencies
```
npm install
```

3. Run in dev
```
npm run dev
```
Server: http://localhost:4000
- Health: GET `/health`
- Public auth:
  - POST `/api/auth/admin/signup` { email, password }
  - POST `/api/auth/admin/login` { email, password }
- Protected admin:
  - GET `/api/admin/secret` with header `Authorization: Bearer <token>`

## API Examples
- Signup
```
POST /api/auth/admin/signup
Content-Type: application/json
{
  "email": "admin@example.com",
  "password": "Password123"
}
```
- Login
```
POST /api/auth/admin/login
Content-Type: application/json
{
  "email": "admin@example.com",
  "password": "Password123"
}
```
Response:
```
{
  "token": "<JWT>",
  "admin": { "id": "...", "email": "admin@example.com" }
}
```
- Protected route
```
GET /api/admin/secret
Authorization: Bearer <JWT>
```

## Integrating with Next.js admin login page
In `src/app/admin/login/page.tsx`, POST to the backend login endpoint and store the token (for demo) or in a secure cookie if you add an API route:
```ts
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';
const res = await fetch(`${API_BASE}/api/auth/admin/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const data = await res.json();
if (res.ok) {
  localStorage.setItem('admin_token', data.token); // or use httpOnly cookie via Next.js route handler
}
```
Then call protected endpoint:
```ts
const token = localStorage.getItem('admin_token');
const res = await fetch(`${API_BASE}/api/admin/secret`, {
  headers: { Authorization: `Bearer ${token}` }
});
```

## Notes
- Use a strong `JWT_SECRET` in production and rotate periodically.
- Consider storing JWT in httpOnly cookies via a Next.js route handler to mitigate XSS token theft.
- Add rate limiting and helmet for production hardening.
