# Express Auth API

A small, secure REST API for user authentication built with **Express 5**, **TypeScript**, **Prisma**, and **Passport**.

## Features

- Email/password registration and login (bcrypt hashing)
- Social login with **Google** and **Discord** (OAuth 2.0)
- Secure session cookies stored in the database
- Role-based access control (`USER` / `ADMIN`)
- Profile update and password change
- Admin user management
- Request validation with Zod
- Rate limiting on login and register
- Centralized error handling

## Tech Stack

| Layer      | Technology                                               |
| ---------- | -------------------------------------------------------- |
| Runtime    | Node.js, TypeScript                                      |
| Framework  | Express 5                                                |
| Database   | MariaDB / MySQL + Prisma ORM                             |
| Auth       | Passport (local, Google OAuth 2.0, Discord OAuth 2.0)    |
| Sessions   | express-session + `@quixo3/prisma-session-store`         |
| Security   | bcrypt, Helmet, CORS, express-rate-limit                 |
| Validation | Zod                                                      |

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd express_auth
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="mysql://user:password@localhost:3306/express_auth"
PORT=3000
COOKIE_SECRET="at-least-32-characters-long-secret"

ADMIN_NAME="admin"
ADMIN_PASSWORD="Admin@12345"
ADMIN_EMAIL="admin@example.com"

DISCORD_CLIENT_ID=""
DISCORD_CLIENT_SECRET=""
DISCORD_CALLBACK_URL="http://localhost:3000/api/auth/discord/redirect"

GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GOOGLE_CALLBACK_URL="http://localhost:3000/api/auth/google/redirect"
```

| Variable                | Required | Notes                                      |
| ----------------------- | -------- | ------------------------------------------ |
| `DATABASE_URL`          | Yes      | MySQL/MariaDB connection string            |
| `PORT`                  | No       | Defaults to `3000`                         |
| `COOKIE_SECRET`         | Yes      | Minimum 32 characters                      |
| `ADMIN_NAME`            | Yes      | 3-20 chars (letters, numbers, underscores) |
| `ADMIN_PASSWORD`        | Yes      | 8-100 characters                           |
| `ADMIN_EMAIL`           | Yes      | Used by the seed script                    |
| `DISCORD_CLIENT_ID`     | Yes      | From the Discord Developer Portal          |
| `DISCORD_CLIENT_SECRET` | Yes      | From the Discord Developer Portal          |
| `DISCORD_CALLBACK_URL`  | Yes      | Must match the Discord app redirect URL    |
| `GOOGLE_CLIENT_ID`      | Yes      | From Google Cloud Console                  |
| `GOOGLE_CLIENT_SECRET`  | Yes      | From Google Cloud Console                  |
| `GOOGLE_CALLBACK_URL`   | Yes      | Must match the Google OAuth redirect URL   |

### 3. Set up the database

```bash
npx prisma migrate dev     # run migrations
npx prisma db seed         # create the admin user
```

### 4. Run the server

```bash
npm run dev                # development (auto-restart)
```

The API is available at `http://localhost:3000`.

## Scripts

| Command             | Description                     |
| ------------------- | ------------------------------- |
| `npm run dev`       | Start with auto-reload (tsx)    |
| `npm run typecheck` | Type-check with `tsc --noEmit`  |
| `npm test`          | Placeholder (no tests yet)      |

## API Endpoints

All responses are JSON. Errors look like:

```json
{ "ok": false, "message": "Invalid credentials." }
```

### Health

| Method | Endpoint | Description        |
| ------ | -------- | ------------------ |
| GET    | `/`      | API health check   |

### Auth — `/api/auth`

| Method | Endpoint            | Auth | Description                              |
| ------ | ------------------- | ---- | ---------------------------------------- |
| POST   | `/register`         | —    | Create a local account                   |
| POST   | `/login`            | —    | Login with username or email + password  |
| GET    | `/google`           | —    | Redirect to Google OAuth consent screen  |
| GET    | `/google/redirect`  | —    | Google OAuth callback                    |
| GET    | `/discord`          | —    | Redirect to Discord OAuth consent screen |
| GET    | `/discord/redirect` | —    | Discord OAuth callback                   |
| GET    | `/status`           | —    | Current authenticated user (401 if none) |
| POST   | `/logout`           | —    | Destroy session and clear cookie         |

**`POST /api/auth/register`**

```json
{
  "username": "alice_1",
  "email": "alice@example.com",
  "password": "Password123"
}
```

`email` and `displayName` are optional. Username: 4-50 lowercase letters, numbers, underscores. Password: 8-100 characters.

**`POST /api/auth/login`**

```json
{
  "identifier": "alice_1",
  "password": "Password123"
}
```

`identifier` can be either your username or your email.

### Users — `/api/users` (login required)

| Method | Endpoint   | Description                                  |
| ------ | ---------- | -------------------------------------------- |
| GET    | `/profile` | Get the logged-in user's profile             |
| PATCH  | `/profile` | Update `username`, `email`, or `displayName` |
| PATCH  | `/password` | Change password                              |

**`PATCH /api/users/password`**

```json
{
  "currentPassword": "Password123",
  "newPassword": "NewPassword456"
}
```

Accounts created through Google/Discord don't have a password yet — they can set one by sending only `newPassword`.

### Admin — `/api/admin` (ADMIN role required)

| Method | Endpoint          | Description                                      |
| ------ | ----------------- | ------------------------------------------------ |
| GET    | `/users`          | List all users                                   |
| GET    | `/users/:id`      | Get one user                                     |
| PATCH  | `/users/:id/role` | Promote/demote (`{ "role": "ADMIN" \| "USER" }`) |
| DELETE | `/users/:id`      | Delete a user                                    |

Admins cannot change their own role or delete their own account, and cannot delete another admin.

## Authentication Flow

1. On login (local or OAuth), Passport serializes the user ID into the session.
2. The session is stored in the database via `PrismaSessionStore`.
3. The browser receives an `HttpOnly` cookie named `connect.sid`.
4. On each request, Passport loads the user from the database (`passwordHash` is never selected).
5. `requireAuth` protects user routes; `requireAdmin` protects admin routes.

### OAuth account linking

If a Google or Discord account has a verified email that matches an existing local account, the social identity is linked to that account automatically. Unverified emails are rejected to prevent account takeover.

## Validation Rules

| Field         | Rules                                             |
| ------------- | ------------------------------------------------- |
| `username`    | 4-50 chars, lowercase letters/numbers/underscores |
| `password`    | 8-100 chars (spaces are preserved)                |
| `displayName` | 4-50 chars                                        |
| `email`       | Valid email, trimmed and lowercased               |

## Rate Limiting

`POST /api/auth/login` and `POST /api/auth/register` are limited to **10 requests per 15 minutes per IP**. Exceeding the limit returns `429 Too Many Requests`.

## Project Structure

```
src/
├── configs/        # Environment validation and Passport setup
├── controllers/    # Route handlers (auth, users, admin)
├── lib/            # Prisma client instance
├── middlewares/    # Auth guards, error handler, 404 handler
├── routes/         # Express routers
├── schemas/        # Zod schemas
├── strategies/     # Passport strategies (local, Google, Discord)
├── types/          # TypeScript types and Prisma select helpers
├── utils/          # Helpers (bcrypt, normalization, CustomError)
├── validators/     # Schema runners
└── index.ts        # App entry point

prisma/
├── schema.prisma   # Data models
├── seed.ts         # Admin user seed
└── migrations/     # Database migrations
```

## Security Notes

- Passwords are hashed with bcrypt (12 salt rounds) and never returned in responses.
- Session cookies are `HttpOnly`; in production they are `Secure` and `SameSite=None`.
- CORS allows only the origins listed in `src/index.ts`.
- All request bodies are validated with Zod before use.
- OAuth emails are only linked when the provider marks them verified.

## Production Checklist

- Set `NODE_ENV=production` (enables `trust proxy` and secure cookies).
- Update `allowedOrigins` in `src/index.ts` to your real frontend URL.
- Set `DISCORD_CALLBACK_URL` and `GOOGLE_CALLBACK_URL` to your production domain.
- Run `npx prisma migrate deploy` on the server.
- Use a long random `COOKIE_SECRET`.
- Run the app directly with `npx tsx src/index.ts` instead of watch mode.
