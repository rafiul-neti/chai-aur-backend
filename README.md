# Chai Aur Backend

A REST API for a YouTube-style video platform, built with **TypeScript, Express 5, MongoDB, and Cloudinary**. It covers authentication, video publishing, comments, likes, tweets, playlists, subscriptions, and channel dashboards, and it is deployed as a Vercel serverless function.

**Live deployment:** [https://chai-aur-backend-zeta.vercel.app](https://chai-aur-backend-zeta.vercel.app)

**Health check:** [https://chai-aur-backend-zeta.vercel.app/api/v1/healthcheck](https://chai-aur-backend-zeta.vercel.app/api/v1/healthcheck)

## Overview

The API follows a layered Express structure: routes forward requests to controllers, controllers hold business logic, and Mongoose models handle persistence. JWTs (refresh and access tokens) protect private routes, while bcrypt hashes passwords. Images and videos are uploaded through Multer to temporary storage and then stored on Cloudinary.

All API routes are versioned under `/api/v1`:

| Area | Base route |
| --- | --- |
| Health check | `/api/v1/healthcheck` |
| Users and auth | `/api/v1/users` |
| Videos | `/api/v1/videos` |
| Comments | `/api/v1/comments` |
| Likes | `/api/v1/likes` |
| Tweets | `/api/v1/tweets` |
| Playlists | `/api/v1/playlist` |
| Subscriptions | `/api/v1/subscriptions` |
| Dashboard | `/api/v1/dashboard` |

## Architecture

```mermaid
flowchart TB
    Client["Client (frontend / Postman)"]

    subgraph Vercel["Vercel"]
        Rewrite["Rewrites: /* to /api"]
        Handler["api/index.ts<br/>serverless handler + cached DB connection"]
    end

    subgraph Express["Express app (src/app.ts)"]
        Middleware["Middleware<br/>CORS, cookies, JSON, Multer"]
        Routes["Routes<br/>/api/v1/*"]
        Controllers["Controllers"]
        Models["Mongoose models"]
        Errors["404 + global error handler"]
    end

    DB[("MongoDB Atlas")]
    Cloud[("Cloudinary")]

    Client -->|HTTPS| Rewrite
    Rewrite --> Handler
    Handler --> Middleware
    Middleware --> Routes
    Routes --> Controllers
    Controllers --> Models
    Models <--> DB
    Controllers -->|image and video uploads| Cloud
    Middleware -.-> Errors
    Handler -.->|reused connection| DB
```

## The `api/` Folder

The `api/` folder is the **Vercel serverless entrypoint**. Vercel does not call `app.listen()`, so the application needs a handler that it can invoke per request.

- `api/index.ts` exports an async handler that first connects to MongoDB (reusing the connection on warm invocations), then forwards the request to the Express app.
- `vercel.json` rewrites every incoming path to `/api`, so all routes continue to be handled by Express at `/api/v1/*`.
- Local development does not use this folder; `src/index.ts` connects to the database and calls `app.listen()` as usual.
- It contains no business logic. Controllers, routes, and models stay in `src/`.

```text
api/
  index.ts          # Vercel serverless entrypoint
src/
  app.ts            # Express app, middleware, route mounting
  index.ts          # Local server bootstrap (connect DB + listen)
  config/           # Environment configuration
  constants.ts      # Shared constants (database name, cookie options)
  controllers/      # Request handlers and business logic
  db/               # MongoDB connection helper
  middlewares/      # Auth, Multer, and error handling
  models/           # Mongoose schemas and models
  routes/           # Express routers for each feature
  types/            # Shared TypeScript interfaces
  utils/            # ApiError, ApiResponse, Cloudinary, pagination helpers
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| Language | TypeScript (strict mode) |
| Runtime | Node.js |
| Web framework | Express 5 |
| Database | MongoDB Atlas with Mongoose 9 |
| Authentication | JWT access and refresh tokens, bcrypt password hashing |
| Media storage | Multer for multipart uploads, Cloudinary for images and videos |
| HTTP helpers | CORS, cookie-parser |
| Configuration | dotenv |
| Tooling | tsx (dev/watch), TypeScript compiler, Biome (lint and format) |
| Deployment | Vercel serverless functions |

## Dependencies

### Runtime dependencies

| Package | Purpose |
| --- | --- |
| `express` | HTTP server and routing |
| `mongoose` | MongoDB ODM and schema validation |
| `mongoose-aggregate-paginate-v2` | Pagination plugin used by the video model |
| `bcrypt` | Password hashing and verification |
| `jsonwebtoken` | Signs and verifies access and refresh tokens |
| `cookie-parser` | Reads JWTs from HTTP-only cookies |
| `cors` | Configures cross-origin access |
| `dotenv` | Loads environment variables |
| `multer` | Handles multipart form uploads to temporary storage |
| `cloudinary` | Uploads and manages images/videos in Cloudinary |

### Development dependencies

| Package | Purpose |
| --- | --- |
| `typescript` | Type checking and compilation |
| `tsx` | Runs TypeScript directly in development with watch mode |
| `@biomejs/biome` | Linting and formatting |
| `@types/bcrypt`, `@types/cookie-parser`, `@types/cors`, `@types/express`, `@types/jsonwebtoken`, `@types/multer`, `@types/node` | TypeScript type definitions for the runtime packages |

## Getting Started

### Prerequisites

- Node.js 20 or newer (Node.js 22 LTS recommended)
- A MongoDB database (MongoDB Atlas or a local instance)
- A Cloudinary account (required for avatar, thumbnail, and video uploads)

### Installation

1. Clone the repository and enter the project directory:

   ```bash
   git clone <repository-url>
   cd chai-aur-backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your environment file from the example:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env`.

4. Fill in the values in `.env` (see the table below).

5. Start the development server:

   ```bash
   npm run dev
   ```

   The API runs at `http://localhost:5000` by default.

6. Verify it is running:

   ```bash
   curl http://localhost:5000/api/v1/healthcheck
   ```

### Environment variables

| Variable | Description |
| --- | --- |
| `NODE_ENV` | Runtime environment, e.g. `development` or `production` |
| `PORT` | Port for the local server (defaults to `5000`) |
| `MONGODB_URI` | MongoDB connection string **without** the database name; the app appends `/chaitube` |
| `CORS_ORIGIN` | Allowed frontend origin (defaults to `*`) |
| `BCRYPT_SALT_ROUND` | Number of bcrypt hashing rounds |
| `ACCESS_TOKEN_SECRET` | Secret used to sign access tokens |
| `ACCESS_TOKEN_EXPIRY` | Access token lifetime, e.g. `1d` |
| `REFRESH_TOKEN_SECRET` | Secret used to sign refresh tokens |
| `REFRESH_TOKEN_EXPIRY` | Refresh token lifetime, e.g. `10d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run the API in watch mode with `tsx` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server from `dist/src/index.js` |
| `npm test` | Placeholder; no test suite is configured |

### Deploying to Vercel

1. Import the repository into Vercel (or run `vercel --prod` from the project root).
2. Add every variable from the table above in **Project Settings → Environment Variables**. Do not commit `.env`.
3. In MongoDB Atlas, allow access from Vercel's dynamic IPs (for example `0.0.0.0/0`) under **Network Access**.
4. Deploy. Vercel runs `npm run build`, then routes all requests through `api/index.ts` as configured in `vercel.json`.

## Limitations

- **No automated tests.** `npm test` is still a placeholder, and there is no CI test pipeline.
- **Vercel request limits.** Serverless functions have a request body limit of approximately 4.5 MB, so large video uploads will fail. The function timeout is configured to 30 seconds in `vercel.json`.
- **Ephemeral filesystem.** Uploaded files are written to the OS temp directory and then sent to Cloudinary. Nothing is persisted on the server; the app relies on Cloudinary for media storage.
- **Cold starts and database connections.** Serverless invocations may be slow on a cold start, and each instance maintains its own MongoDB connection. Connection limits and Atlas network access must be managed for heavier traffic.
- **Minimal security hardening.** There is no rate limiting, security-header middleware (such as Helmet), or dedicated validation library; inputs are validated with manual checks.
- **Limited account features.** Authentication is JWT-based only. Email verification, password reset, account deletion, and role-based permissions are not implemented.
- **Single CORS origin.** `CORS_ORIGIN` accepts one origin (or `*`), not a per-environment allowlist.
- **Documentation format.** The API is documented through the included Postman collection (`chai-backend.postman_collection.json`); there is no OpenAPI/Swagger specification.
- **Learning-project scope.** The codebase is intended as a learning/demo backend and has not been audited for production-scale security, load, or reliability.
