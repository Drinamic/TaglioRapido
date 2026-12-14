# TaglioRapido

A Progressive Web App (PWA) for booking appointments with a barber. Clients pick an available time slot and book without creating an account; the barber manages availability and confirms or declines bookings from a protected dashboard.

The project is a full-stack monorepo: a NestJS REST API, a React + Vite PWA frontend, a PostgreSQL database managed with Prisma, and an Nginx reverse proxy, all packaged with Docker.

## Table of Contents

- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Installation and Setup](#installation-and-setup)
- [Docker / Docker Compose](#docker--docker-compose)
- [Development Workflow](#development-workflow)
- [API Overview](#api-overview)
- [Production Deployment](#production-deployment)
- [Screenshots](#screenshots)
- [Project Links](#project-links)

## Main Features

**Client (public)**

- Browse available slots and book an appointment (name and phone number, no registration).
- Receive a booking token and look up the booking status later (`/booking/check`).
- Booking flow can generate a WhatsApp deep link (`wa.me`) using the configured business number.
- Installable PWA with a web app manifest, icons and a service worker.

**Barber (authenticated)**

- Registration and JWT-based login.
- Dashboard with a calendar view of slots and bookings.
- Confirm or decline bookings (`PENDING`, `CONFIRMED`, `DECLINED`).
- Create single slots, generate slots for a day, or generate a whole week from the configured weekly hours.
- Settings page for the profile: weekly opening hours, closed dates and default slot duration.

**Backend**

- Global request validation (`class-validator`, whitelist and forbid unknown properties).
- Password hashing with `bcrypt`, JWT authentication via Passport.
- `/health` endpoint used by the Docker health check.

## Technology Stack

| Layer | Technologies |
|-------|--------------|
| Backend | NestJS 10, TypeScript, Passport (JWT), bcrypt, class-validator / class-transformer, date-fns |
| Database | PostgreSQL 15, Prisma 5 (schema and migrations) |
| Frontend | React 18, Vite 5, TypeScript, React Router 6, Zustand, Axios, Tailwind CSS, `vite-plugin-pwa` / Workbox |
| Infrastructure | Docker, Docker Compose, Nginx (reverse proxy), GitHub Actions, Docker Hub |

## Architecture

```
              ┌──────────────────────────────┐
  Browser ──▶ │ Nginx (ports 80 / 443)       │
              │  /api/*  ──▶ backend:3000    │
              │  /*      ──▶ frontend:80     │
              └───────┬──────────────┬───────┘
                      │              │
             ┌────────▼───────┐  ┌───▼──────────────┐
             │ NestJS API     │  │ React PWA        │
             │ (Prisma)       │  │ (static, Nginx)  │
             └────────┬───────┘  └──────────────────┘
                      │
             ┌────────▼───────┐
             │ PostgreSQL 15  │
             └────────────────┘
```

- In production, the `nginx` container is the single entry point. It forwards `/api/` to the backend (stripping the prefix) and everything else to the frontend container, and sets caching headers for PWA assets.
- The backend is organised in NestJS feature modules: `auth`, `barber`, `slots`, `bookings`, `prisma`.
- Data model (`backend/prisma/schema.prisma`): `Barber` has many `Slot`s; each `Slot` has at most one `Booking`; `Booking.status` is one of `PENDING`, `CONFIRMED`, `DECLINED`.

## Project Structure

```
.
├── backend/                  NestJS API
│   ├── prisma/               Prisma schema and migrations
│   ├── src/
│   │   ├── auth/             Register, login, JWT strategy and guard
│   │   ├── barber/           Public and private barber profile
│   │   ├── slots/            Slot listing, creation and generation
│   │   ├── bookings/         Booking creation, lookup and status updates
│   │   ├── prisma/           Prisma module and service
│   │   └── main.ts           Bootstrap (CORS, validation pipe)
│   ├── Dockerfile            Multi-stage production image
│   └── Dockerfile.dev        Development image (hot reload)
├── frontend/                 React + Vite PWA
│   ├── public/               Manifest, icons, service worker
│   └── src/
│       ├── api/              Axios client and API modules
│       ├── components/       Calendar, slot list, booking form, navbar
│       ├── hooks/            useAuth, useSlots
│       └── pages/            Booking and barber pages
├── nginx/nginx.conf          Reverse proxy configuration (production)
├── docker-compose.yml        Production stack (prebuilt images)
├── docker-compose.dev.yml    Development stack (builds locally, hot reload)
├── build-and-push.sh         Builds and pushes an arm64 image to Docker Hub
├── package.json              Root scripts for versioning and publishing images
└── .github/workflows/        CI: build and push Docker images
```

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose (recommended path)
- For running without Docker: Node.js 18 or later (the Docker images use Node 20), npm 9 or later, and a PostgreSQL instance

## Environment Variables

The repository does not provide a `.env.example`. Variables are read from a `.env` file in the repository root, which `docker-compose.yml` uses for variable substitution. Create it with the following keys:

| Variable | Used by | Description |
|----------|---------|-------------|
| `NODE_ENV` | backend | `development` or `production` |
| `PORT` | backend | API port (the Nginx config expects `3000`) |
| `DATABASE_URL` | Prisma | Full PostgreSQL connection string, required by the Prisma datasource |
| `DATABASE_HOST` / `DATABASE_PORT` | backend | Database host and port |
| `DATABASE_NAME` / `DATABASE_USER` / `DATABASE_PASSWORD` | backend, postgres | Database credentials |
| `JWT_SECRET` | backend | Secret used to sign JWTs |
| `JWT_EXPIRATION` | backend | Token lifetime (for example `7d`) |
| `WHATSAPP_BUSINESS_NUMBER` | backend | Phone number used to build the WhatsApp link |
| `FRONTEND_URL` | backend | Allowed CORS origin (defaults to `*` if unset) |
| `VITE_API_URL` | frontend | API base URL (falls back to `/api`) |
| `VITE_API_TARGET` | frontend (dev) | Backend target of the Vite dev proxy (defaults to `http://localhost:3000`) |
| `VITE_BARBER_ID` | frontend | Defined in the root `.env`; not referenced in the current frontend source |

> **Security note:** `.env` is listed in `.gitignore` and is no longer tracked. Never commit real credentials; use strong, unique values in production. Earlier commits in the Git history still contain the previous `.env` contents, so rotate any secret that was ever stored there (`JWT_SECRET`, database password).

## Installation and Setup

```bash
git clone https://github.com/Drinamic/TaglioRapido.git
cd TaglioRapido
```

The simplest way to run the project locally is the Docker development stack (see below). To run each service directly:

**Backend**

```bash
cd backend
npm install
npm run prisma:generate      # reads ../.env
npm run prisma:migrate       # applies migrations (dev)
npm run start:dev            # http://localhost:3000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev                  # Vite dev server, http://localhost:5173
```

## Docker / Docker Compose

### Development stack

`docker-compose.dev.yml` builds the backend and frontend from source with live reload and starts its own PostgreSQL. It does not depend on the root `.env`; development credentials are defined in the compose file.

```bash
docker compose -f docker-compose.dev.yml up --build
```

| Service | URL |
|---------|-----|
| Frontend (Vite HMR) | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| PostgreSQL | localhost:5432 |

Source folders are mounted as volumes, so code changes are picked up automatically. The development compose file does not run Prisma migrations; apply them yourself, for example with `docker compose -f docker-compose.dev.yml exec backend npx prisma migrate deploy` (requires `DATABASE_URL` to be set in the backend container).

### Production stack

`docker-compose.yml` runs prebuilt images from Docker Hub (`drinamic/taglio-rapido-backend`, `drinamic/taglio-rapido-frontend`) together with PostgreSQL and Nginx. See [Production Deployment](#production-deployment).

## Development Workflow

- **Backend scripts** (`backend/package.json`): `start:dev` (watch mode), `build`, `start:prod`, `lint`, `format`, `prisma:generate`, `prisma:migrate`, `prisma:studio`.
- **Frontend scripts** (`frontend/package.json`): `dev`, `build` (`tsc && vite build`), `preview`, `lint`.
- **Database changes:** edit `backend/prisma/schema.prisma`, then run `npm run prisma:migrate` in `backend/`. Migrations live in `backend/prisma/migrations`.
- **Releases:** the root `package.json` provides `patch|minor|major:backend` and `patch|minor|major:frontend`. Each bumps the version in the relevant `package.json` and runs `build-and-push.sh`, which builds a `linux/arm64` image and pushes `<version>-arm64` and `latest-arm64` tags to Docker Hub (requires `docker login`).
- **CI:** on every push to `main`, `.github/workflows/docker.yml` builds the backend and then the frontend image and pushes them with the `latest` tag (requires the `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` repository secrets).

There is no automated test suite in the repository at this time.

## API Overview

Routes are served by the backend without a global prefix; in production Nginx exposes them under `/api/`.

| Method | Route | Auth | Purpose |
|--------|-------|------|---------|
| GET | `/health` | none | Health check |
| POST | `/auth/register`, `/auth/login` | none | Barber registration and login |
| GET | `/barber/public` | none | Public barber information |
| GET, PATCH | `/barber/profile` | JWT | Read and update the barber profile |
| GET | `/slots/available/:barberId` | none | Available slots for a barber |
| GET, POST | `/slots` | JWT | List and create slots |
| POST | `/slots/generate`, `/slots/generate/week` | JWT | Generate slots for a day or a week |
| PATCH | `/slots/:id` | JWT | Update a slot |
| POST | `/bookings` | none | Create a booking |
| GET | `/bookings/check/:token` | none | Check a booking by token |
| GET | `/bookings` | JWT | List bookings |
| PATCH | `/bookings/:id/status` | JWT | Confirm or decline a booking |

## Production Deployment

The production stack is defined in `docker-compose.yml`:

1. Provide a `.env` file on the server with the variables listed above (production values).
2. Place TLS certificates in `nginx/certs/`. The Nginx container mounts this folder and publishes ports 80 and 443; the shipped `nginx.conf` only configures a plain HTTP server on port 80, so add an HTTPS `server` block if you terminate TLS here.
3. Start the stack:

   ```bash
   docker compose up -d
   ```

4. Apply database migrations against the production database (`npx prisma migrate deploy`). The production backend image does not run migrations automatically.

Notes:

- Image tags in `docker-compose.yml` are pinned (backend `1.0.2`, frontend `1.0.6`); update them after publishing new images. The scripted release pushes `-arm64` suffixed tags, so match the tag you actually published.
- The backend container has a Docker `HEALTHCHECK` on `/health`, and PostgreSQL has a `pg_isready` health check that gates backend start.

## Screenshots

_Screenshots are not available yet. Placeholders:_

| Booking page | Barber dashboard | Barber settings |
|--------------|------------------|-----------------|
| `docs/screenshots/booking.png` | `docs/screenshots/dashboard.png` | `docs/screenshots/settings.png` |

## Project Links

- Repository: https://github.com/Drinamic/TaglioRapido
- Docker Hub images: `drinamic/taglio-rapido-backend`, `drinamic/taglio-rapido-frontend`
