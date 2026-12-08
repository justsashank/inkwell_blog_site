<<<<<<< HEAD
# ✒️ Inkwell

**A calm, editorial home for long-form writing.**

Inkwell is a modern publishing platform designed for people who love to write, read, and share meaningful stories. Inspired by the simplicity of Medium, Substack, and Ghost, it focuses on distraction-free reading, effortless writing, and a clean editorial experience.

The platform is being developed in structured phases, starting with its core infrastructure and authentication system, followed by publishing capabilities and social reading features.

---

## ✨ Features

### Phase 1 — Foundation & Authentication
- Full-stack monorepo architecture.
- User registration and authentication.
- Secure login and logout flows.
- JWT-based access token authentication.
- HTTP-only refresh cookies with token rotation.
- Password hashing using bcrypt.
- Forgot-password and reset-password flows.
- MongoDB-backed user management.
- Shared validation schemas using Zod.

### Phase 2 — Writing & Publishing
- Create, edit, and delete stories.
- Draft management.
- Automatic draft saving with debouncing.
- Publish and unpublish functionality.
- Rich-text editing powered by Tiptap.
- Slash-command editor menu.
- Support for headings, lists, quotes, code blocks, and links.
- Automatic excerpt generation and reading-time estimation.
- Sanitized and constrained editor content.

### Upcoming Features
- Personalized reading feed.
- Author profiles.
- Search and discovery.
- Likes, bookmarks, and comments.
- Social graph and following system.
- Notifications.
- Image uploads and media management.
- Newsletter subscriptions.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Routing | React Router |
| State Management | Zustand |
| Server State | TanStack Query |
| Forms & Validation | React Hook Form, Zod |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Rich Text Editor | Tiptap |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Security | Helmet, CORS, Rate Limiting |
| Logging | Pino |
| Containerization | Docker |

---

## 🏗️ Project Architecture

The project follows a modular monorepo structure with separate frontend, backend, and shared validation packages.

```text
inkwell/
│
├── client/                 # React frontend
│   ├── src/
│   └── ...
│
├── server/                 # Express REST API
│   ├── src/
│   └── ...
│
├── shared/                 # Shared schemas and API types
│   ├── src/
│   └── ...
│
├── docker-compose.yml
├── package.json
├── package-lock.json
├── .env.example
└── README.md
```

### Application Architecture

- **Client:** Handles the user interface, routing, forms, and application state.
- **Server:** Provides REST APIs, authentication, business logic, and database operations.
- **Shared:** Contains reusable Zod validation schemas and TypeScript API types.

All API endpoints use the `/api/v1` prefix.

Standard API response structure:

```json
{
  "data": {},
  "error": null,
  "meta": {}
}
```

---

## 🚀 Getting Started

Follow these steps to run Inkwell locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) 20.11+
- [npm](https://www.npmjs.com/) 10+
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) or a running MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd inkwell
```

### 2. Configure Environment Variables

Create your environment file from the example:

```bash
cp .env.example .env
```

Open `.env` and configure the required values.

**Important:** Replace both JWT secrets with independent, cryptographically secure random values of at least 32 characters.

### 3. Start MongoDB

```bash
docker compose up -d
```

### 4. Install Dependencies

Run this command from the repository root:

```bash
npm install
```

### 5. Build Shared Schemas

```bash
npm run build --workspace shared
```

### 6. Seed Demo Accounts

```bash
npm run seed
```

The seed script creates ten demo user accounts.

**Demo credentials:**

- Password: `InkwellDemo!2026`
- Accounts: 10 seeded demo users

### 7. Start the Application

```bash
npm run dev
```

The frontend and backend should now be running.

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend Health Check | http://localhost:4000/health |
| API Base URL | http://localhost:4000/api/v1 |

---

## 🔐 Authentication & Security

Inkwell implements several security measures to protect user accounts and authentication sessions.

- Password hashing using bcrypt with cost factor 12.
- Short-lived JWT access tokens.
- Randomly generated refresh tokens.
- SHA-256 hashing of refresh tokens before database storage.
- HTTP-only refresh cookies.
- Refresh token rotation.
- Helmet security headers.
- Credentialed CORS with origin allowlisting.
- Authentication rate limiting.
- JSON request body size limits.
- Centralized error handling.
- Time-limited password reset tokens.

**Production considerations:**

Before deployment, additional measures should include:

- HTTPS enforcement.
- Production environment configuration.
- Distributed rate limiting.
- Refresh-token reuse detection and session records.
- A deployment-appropriate CSRF protection strategy.
- Production email delivery.
- Secure secrets management.

---

## 📡 API Documentation

Base URL:

```text
http://localhost:4000/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create a new account |
| POST | `/auth/login` | Authenticate a user |
| POST | `/auth/refresh` | Rotate refresh token |
| POST | `/auth/logout` | Revoke refresh token |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset account password |
| GET | `/auth/me` | Retrieve signed-in profile |

### System Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API health |

### Posts & Publishing Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/posts` | Create a new draft |
| GET | `/posts/mine` | List author's posts |
| GET | `/posts/:slug` | Retrieve a published story or own draft |
| PATCH | `/posts/:id` | Update a post |
| POST | `/posts/:id/publish` | Publish a story |
| POST | `/posts/:id/unpublish` | Move a story back to drafts |
| DELETE | `/posts/:id` | Delete an owned post |

---

## ✍️ Writing & Publishing System

The writing experience is powered by **Tiptap**, providing a structured rich-text editing environment.

### Editor Capabilities

- Paragraphs and headings.
- Ordered and unordered lists.
- Blockquotes.
- Code blocks.
- Links.
- Image URL insertion.
- Slash-command menu.

### Content Management

Post content is stored as a constrained Tiptap JSON tree.

The backend handles:

- Unsupported node and mark removal.
- Link protocol validation.
- Excerpt generation.
- Reading-time estimation using plain text.
- Draft and published status management.

Draft autosaving is debounced to reduce unnecessary API requests.

**Current limitation:** Image insertion currently accepts image URLs. A validated Cloudinary/S3 media upload pipeline is planned for a later development phase.

---

## 🗺️ Development Roadmap

Inkwell is being developed incrementally, with each phase introducing a new layer of functionality.

- [x] **Phase 1:** Monorepo and project foundation.
- [x] **Phase 1:** Shared validation and API types.
- [x] **Phase 1:** MongoDB integration.
- [x] **Phase 1:** Authentication and account management.
- [x] **Phase 2:** Draft creation and editing.
- [x] **Phase 2:** Autosave functionality.
- [x] **Phase 2:** Publishing and unpublishing.
- [x] **Phase 2:** Initial Tiptap writing interface.
- [ ] **Phase 3:** Reading feed and story discovery.
- [ ] **Phase 3:** Author profiles and social graph.
- [ ] **Phase 3:** Likes, bookmarks, and comments.
- [ ] **Phase 4:** Search and notifications.
- [ ] **Phase 5:** Media upload pipeline and moderation.
- [ ] **Phase 5:** Email delivery and newsletter subscriptions.
- [ ] **Phase 6:** Unit, integration, and Playwright tests.
- [ ] **Phase 6:** CI, linting, and formatting workflows.

*Note: The feed, discovery, profile, and search experiences are planned features and are not yet implemented.*

---

## 🧪 Testing & Quality

The project is planned to include:

- Unit testing.
- API integration testing.
- End-to-end testing with Playwright.
- Authentication and authorization test coverage.
- Input validation and security testing.
- CI-based build and quality checks.

---

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your implementation.
5. Submit a pull request with a clear description.

---

## 📄 License

A license has not yet been specified. Licensing details will be added in a future release.

---

<p align="center">
  <strong>Inkwell — Make room for meaningful words.</strong>
  <br />
  <sub>Built for stories worth reading.</sub>
</p>
=======
# Inkwell

Inkwell is a calm, editorial social publishing platform for long-form writing. Reading is the primary experience; writing is the second; social interaction stays deliberately quiet.

## Product status

This repository contains the five implementation phases in one monorepo: authentication and scaffolding, the Tiptap writing workflow, feed and social features, search and notifications, and a quality/security foundation. The core app is runnable locally with MongoDB. Optional Cloudinary uploads require credentials. Password-reset email uses a development adapter that writes the reset URL to the server log.

## Stack

- **Client:** React 18, Vite, strict TypeScript, React Router 6, TanStack Query, Zustand, React Hook Form, Zod, Tailwind CSS, Radix UI packages, Framer Motion packages, Tiptap.
- **Server:** Node.js 20+, Express 4, TypeScript, REST `/api/v1`, Mongoose, MongoDB, bcrypt, JWT, httpOnly refresh cookies, Helmet, CORS, express-rate-limit, express-mongo-sanitize, Pino and Zod.
- **Shared:** Zod request schemas and shared types.
- **Quality:** Vitest, Testing Library, Supertest, mongodb-memory-server, Playwright, ESLint, Prettier, Husky/lint-staged and GitHub Actions.

## Repository structure

```text
inkwell/
├── .github/workflows/ci.yml
├── .husky/pre-commit
├── client/
│   ├── e2e/auth-and-writing.spec.ts
│   └── src/
│       ├── components/       # Site shell, post cards, error boundary
│       ├── lib/              # API client, auth store, shared view types
│       ├── pages/            # Feed, editor, article, profile, search, settings
│       └── styles/           # Design tokens and editorial UI
├── server/
│   └── src/
│       ├── config/           # Environment and Mongo connection
│       ├── middleware/       # Auth, async wrapper, error envelope
│       ├── models/           # User, Post and social graph models
│       ├── routes/           # Auth, posts, social, media
│       ├── utils/            # Logging and Tiptap content sanitation
│       ├── app.test.ts
│       └── seed.ts
├── shared/src/               # Shared Zod schemas and API types
├── docker-compose.yml
├── eslint.config.mjs
├── .env.example
├── package.json
└── README.md
```

## Local setup

### Requirements

- Node.js 20.11 or newer (Node 22 recommended)
- npm 10+
- Docker Desktop / Docker Engine
- A Cloudinary account only if you want image uploads

Use Node.js 22 LTS for local development. Node.js 24 is outside the pinned
project range; keep `nvm use` or a compatible Node version manager aligned with
the repository's `.nvmrc`.

### Run

```bash
# 1. Create your local environment file
cp .env.example .env

# 2. Replace JWT secrets in .env with independent random strings (32+ chars)

# 3. Start MongoDB as a single-node replica set (transactions are used for social counters)
docker compose up -d

# 4. Install all workspace dependencies from the repository root
npm install

# 5. Seed demo users, 40 published stories and a starter follow graph
npm run seed

# 6. Start the API and Vite client
npm run dev
```

Open **http://localhost:5173**. API health: **http://localhost:4000/health**.

The MongoDB replica-set health check initiates `rs0` on first startup. The default connection string is `mongodb://127.0.0.1:27017/inkwell?replicaSet=rs0`. For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string; Atlas replica sets support the transactions used by follow and like counters.

### Windows setup without Docker

If Docker Desktop is unavailable, install MongoDB Community Server with the
MongoDB Shell (`mongosh`) and make the Windows service available on
`127.0.0.1:27017`. Transactions require a replica set, so a standalone service
is not sufficient even if ordinary CRUD queries work.

1. Add MongoDB's `bin` directory to `PATH`.
2. Start MongoDB using a data directory that you control.
3. Start it with replica-set mode:

```powershell
mongod --dbpath C:\data\inkwell --replSet rs0 --bind_ip 127.0.0.1
```

In a separate PowerShell window, initialize the replica set:

```powershell
mongosh "mongodb://127.0.0.1:27017" --eval 'try { rs.status() } catch (e) { rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]}) }'
```

Wait until `mongosh --eval "rs.status().members[0].stateStr"` returns `PRIMARY`.
Then keep `.env` pointed to:

```text
MONGODB_URI=mongodb://127.0.0.1:27017/inkwell?replicaSet=rs0
```

Use the Docker workflow if Docker Desktop is installed:

```powershell
docker compose up -d mongo
docker compose ps
docker compose exec mongo mongosh --quiet --eval "rs.status().members[0].stateStr"
```

Do not run `npm run seed` until the database reports `PRIMARY`. The seed script
creates or updates only idempotent records and closes its database connection
after success or failure.

### Demo account

- Email: `mira@example.com`
- Password: `InkwellDemo!2026`
- Other demo usernames: `arjun-notes`, `elena-reads`, `noah-journal`, `ananya-ink`, `sam-fields`, `leah-chen`, `dev-mehta`, `olivia-page`, `kai-morgan`.

Change demo credentials before exposing a seeded environment publicly.

## Environment variables

| Variable | Required | Description |
|---|---:|---|
| `NODE_ENV` | No | `development`, `test` or `production` |
| `PORT` | No | API port, default `4000` |
| `MONGODB_URI` | Yes | MongoDB URI; local default is in `.env.example` |
| `CLIENT_ORIGIN` | No | Exact allowed browser origin |
| `JWT_ACCESS_SECRET` | Yes | At least 32 characters; access-token signing secret |
| `JWT_REFRESH_SECRET` | Yes | At least 32 characters; reserved for refresh-token signing/session evolution; current opaque refresh tokens are stored as SHA-256 hashes |
| `ACCESS_TOKEN_TTL` | No | Access token lifetime, default `15m` |
| `REFRESH_TOKEN_DAYS` | No | Refresh cookie lifetime, default `30` days |
| `COOKIE_DOMAIN` | No | Cookie domain override |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret; server only |
| `VITE_API_URL` | No | Client API base URL; defaults to local API |

Never commit `.env` or production secrets.

## Architecture decisions

1. **Editorial reading surface:** one centered reading column, serif story typography, quiet metadata, no ad slots or trending rail, mobile bottom navigation and a neutral light/dark token system.
2. **Tiptap JSON, not stored HTML:** editor content is validated against a constrained schema and sanitized server-side. The article view renders supported nodes and marks rather than injecting arbitrary HTML.
3. **Short access / rotating refresh:** access JWTs are short-lived. Refresh tokens are random opaque values, stored only as SHA-256 hashes and rotated through an httpOnly cookie scoped to `/api/v1/auth`.
4. **MongoDB transactions for multi-document counters:** follow/unfollow and like/unlike operations update their relationship document and denormalized counters in a transaction. Local Mongo runs as a replica set for this reason.
5. **Idempotency through unique indexes:** Follow, Like and Bookmark have compound unique indexes. Post slugs and account identifiers are unique.
6. **Cursor pagination:** feed pages use a stable timestamp + ObjectId cursor so stories with equal publication timestamps are not skipped.
7. **Search:** MongoDB weighted text index ranks title, tags and excerpt. User lookup is a bounded prefix/substring query. For larger installations, move to Atlas Search or a dedicated search service.
8. **Media:** the browser compresses supported images to WebP and checks the 5 MB limit; the server signs direct Cloudinary uploads. Add an account-level Cloudinary upload preset with a 5 MB max-file-size policy before production. The API rejects uploads if Cloudinary credentials are absent.
9. **Email:** password reset link creation is complete, but the development adapter logs the link. Connect a transactional email provider before production.
10. **State:** TanStack Query owns remote data; Zustand owns session/UI state. The client refresh interceptor serializes concurrent refresh attempts.

## API reference

All API responses use `{ data, error, meta }`. Errors use `{ code, message }`; pagination cursors are returned in `meta.nextCursor`.

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| POST | `/api/v1/auth/register` | No | Register and issue access + refresh tokens |
| POST | `/api/v1/auth/login` | No | Sign in |
| POST | `/api/v1/auth/logout` | No | Revoke refresh token and clear cookie |
| POST | `/api/v1/auth/refresh` | Cookie | Rotate refresh token and issue access token |
| GET | `/api/v1/auth/me` | Yes | Current user |
| POST | `/api/v1/auth/forgot-password` | No | Create reset link; development link is logged |
| POST | `/api/v1/auth/reset-password` | No | Consume reset token and change password |

### Posts and feeds

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| POST | `/api/v1/posts` | Yes | Create a draft |
| GET | `/api/v1/posts/mine` | Yes | List own drafts and published stories |
| GET | `/api/v1/posts/draft/:id` | Yes | Read an owned story for editing |
| GET | `/api/v1/posts/:slug` | Optional | Read a published story (or own draft with valid access token) |
| GET | `/api/v1/posts/:slug/related` | No | Find up to three related stories |
| GET | `/api/v1/posts/:id/social-state` | Yes | Read the current user's like/bookmark state |
| PATCH | `/api/v1/posts/:id` | Yes | Update title, content, cover image and tags |
| POST | `/api/v1/posts/:id/publish` | Yes | Publish a complete story |
| POST | `/api/v1/posts/:id/unpublish` | Yes | Return story to draft |
| DELETE | `/api/v1/posts/:id` | Yes | Delete owned story |
| GET | `/api/v1/feed?tab=discover&cursor=` | Optional | Cursor-paginated public feed |
| GET | `/api/v1/feed?tab=following&cursor=` | Yes | Cursor-paginated feed from followed writers |

### Social, profiles and comments

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| GET | `/api/v1/users/:username` | Optional | Public profile and published stories |
| POST | `/api/v1/users/:id/follow` | Yes | Toggle follow/unfollow |
| POST | `/api/v1/posts/:id/like` | Yes | Toggle like/unlike |
| POST | `/api/v1/posts/:id/bookmark` | Yes | Toggle bookmark |
| GET | `/api/v1/users/:username/bookmarks` | Owner | Own saved stories |
| GET | `/api/v1/users/:username/likes` | Owner | Own liked stories |
| GET | `/api/v1/posts/:id/comments` | No | List comments and one-level replies |
| POST | `/api/v1/posts/:id/comments` | Yes | Add comment or reply (`parent` optional) |
| PATCH | `/api/v1/comments/:id` | Owner | Edit own comment |
| DELETE | `/api/v1/comments/:id` | Owner | Delete own comment and its replies |

### Search, notifications and settings

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| GET | `/api/v1/search?q=` | No | Search published stories, tags and writers |
| GET | `/api/v1/notifications` | Yes | Latest notifications and unread count |
| PATCH | `/api/v1/notifications/read-all` | Yes | Mark all notifications read |
| PATCH | `/api/v1/notifications/:id/read` | Yes | Mark one notification read |
| PATCH | `/api/v1/settings/profile` | Yes | Update display name, bio, avatar URL and links |
| PATCH | `/api/v1/settings/theme` | Yes | Save light, dark or system preference |
| PATCH | `/api/v1/settings/password` | Yes | Change password |
| DELETE | `/api/v1/settings/account` | Yes | Delete account and associated activity |
| POST | `/api/v1/media/sign` | Yes | Validate metadata and sign Cloudinary upload |
| GET | `/health` | No | Health check |

## Quality commands

```bash
npm run lint
npm test
npm run build
npm run format
```

For browser end-to-end checks, start MongoDB, seed the demo accounts, start the app with `npm run dev` in one terminal, then run:

```bash
npx playwright install chromium
npm run test:e2e
```

The server test suite uses `mongodb-memory-server`; the client test suite uses Vitest + Testing Library. GitHub Actions runs lint, tests and production builds on pushes and pull requests. Playwright is available as a local E2E suite and is intentionally separate from the default CI job because it requires a running app and seeded database.

## Known boundaries before public production

- Email delivery is a logged development adapter; integrate Resend, SES or Postmark and add rate limits/abuse monitoring for reset requests.
- Cloudinary direct upload requires valid credentials and an account upload preset configured with a 5 MB maximum. The browser compresses to WebP and enforces the same limit, but production policy must also be enforced by Cloudinary.
- The current user search is MongoDB regex matching, not typo-tolerant autocomplete. Use Atlas Search at scale.
- Feed and search are bounded at the API layer; add observability, caching and background jobs as traffic grows.
- Social actions are transaction-backed, but account deletion and cascading cleanup should be moved to a retryable background job for high-volume accounts.
- Refresh rotation is implemented; production hardening should add per-device session records, refresh-token reuse detection, distributed rate limiting, CSRF review for the chosen domain topology, audit logging and secret rotation.
- A full moderation/reporting queue, spam controls, newsletter subscriptions, analytics, custom domains and export tools are natural next product milestones.

## Suggested next steps

1. Connect a real email provider and add email verification.
2. Add moderation, reporting, spam throttling and a clear community policy.
3. Add privacy-conscious analytics and author readership insights.
4. Add newsletter subscriptions and scheduled email digests.
5. Add profile links and image upload management, post scheduling, drafts history and export.
6. Add Atlas Search, caching, observability and background workers as usage grows.
>>>>>>> 5fff9de (Update existing project files)
