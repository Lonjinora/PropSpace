# PropSpace

A full-stack real-time property listing application where users can list, browse, search, update and delete properties for rent or sale. Includes JWT authentication, a personal dashboard ("My Listings"), and account/profile management.

- **Frontend:** React (Vite) + React Router + Axios
- **Backend:** Node.js + Express
- **Database:** MongoDB (database name: `projectDB`)

```
propspace/
├── server/   # Express API (layered: routes → controllers → services → repositories)
└── client/   # React single-page app
```

## Features

### Authentication & accounts
- Registration with unique email + username; passwords are **salted and hashed** with bcrypt.
- Login issues a **JWT** stored client-side; protected routes require a valid, non-expired token.
- Profile read/write (name, phone, avatar URL) and secure password change (verifies the old password first).

### Property listings (CRUD)
- **Create** listings with title, description, price, location (city/country), property type (Apartment/House/Studio) and image URLs.
- **Public feed:** anyone can browse and filter by city, price range, type, purpose, or a text search.
- **Private feed:** authenticated users get a "My Listings" view of only their own listings.
- **Update / Delete:** only the author may modify or remove a listing — enforced server-side (ownership check returns `403` for non-authors).

## Prerequisites

- Node.js 18+ and npm
- A running MongoDB instance

### Option A — MongoDB via Docker (quickest)
```bash
docker run -d --name propspace-mongo -p 27017:27017 mongo:7
```

### Option B — Local MongoDB
Install MongoDB Community Server and ensure `mongod` is listening on `mongodb://127.0.0.1:27017`.

## Setup & run

Open two terminals — one for the API, one for the client.

### 1. Backend
```bash
cd server
cp .env.example .env        # adjust values if needed
npm install
npm run seed                # optional: loads demo users + properties
npm run dev                 # starts API on http://localhost:5000
```

Demo accounts (after seeding) — password for both is `password123`:
- `alice@example.com`
- `bob@example.com`

### 2. Frontend
```bash
cd client
cp .env.example .env        # VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev                 # starts client on http://localhost:5173
```

Open http://localhost:5173.

## Environment variables

### `server/.env`
| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | API port | `5000` |
| `NODE_ENV` | environment | `development` |
| `MONGODB_URI` | Mongo connection string (db must be `projectDB`) | `mongodb://127.0.0.1:27017/projectDB` |
| `JWT_SECRET` | secret used to sign tokens | `change-me-...` |
| `JWT_EXPIRES_IN` | token lifetime | `7d` |
| `CLIENT_ORIGIN` | allowed CORS origin(s), comma-separated | `http://localhost:5173` |

### `client/.env`
| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_URL` | base URL of the backend API | `http://localhost:5000/api` |

## API reference

Base path: `/api`

### Auth
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | – | Create account, returns `{ user, token }` |
| POST | `/auth/login` | – | Log in, returns `{ user, token }` |
| GET | `/auth/me` | Bearer | Current user |

### Users / profile
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/users/me` | Bearer | Get profile |
| PUT | `/users/me` | Bearer | Update name/phone/avatarUrl |
| PUT | `/users/me/password` | Bearer | Change password (verifies current) |

### Properties
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/properties` | – | Public feed. Query: `city, minPrice, maxPrice, propertyType, purpose, q, page, limit` |
| GET | `/properties/mine` | Bearer | Listings authored by the current user |
| GET | `/properties/:id` | – | Single listing |
| POST | `/properties` | Bearer | Create listing |
| PUT | `/properties/:id` | Bearer (author) | Update listing |
| DELETE | `/properties/:id` | Bearer (author) | Delete listing |

### HTTP status codes
- `200 OK` / `201 Created` — success
- `400 Bad Request` — validation / malformed payload
- `401 Unauthorized` — missing/invalid token
- `403 Forbidden` — authenticated but not the resource owner
- `404 Not Found` — resource does not exist
- `409 Conflict` — duplicate email/username

## Architecture notes

**Backend** follows a clean layered structure:
- **Routes** parse params, run validation middleware and delegate.
- **Controllers** translate HTTP ↔ service calls.
- **Services** hold business rules (validation, ownership enforcement, filtering).
- **Repositories** are the only place that touch Mongoose models.

**Frontend** best practices:
- Data fetching via a `useFetch` hook that runs once on mount and **aborts in-flight requests on unmount** (cleanup) to prevent memory leaks.
- A centralized Axios instance with **request/response interceptors** that attach the JWT and handle expired sessions globally.
- **Route guards** (`ProtectedRoute`) redirect unauthenticated users to `/login`.
- Reusable components (`PropertyCard`, `FilterSidebar`, `InputField`, state views) and explicit **loading / empty / error** UI states.
- Client-side **form validation** blocks malformed submissions before hitting the network.
