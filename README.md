# CampusLoop: Smart Campus Lost & Found

CampusLoop is a full-stack MERN web application where students report lost items, list found items,
search the board and send ownership claims. The finder reviews each claim and approves or rejects it.

> **Project status:** Project status: The application has been developed with the core MERN features implemented. Frontend build, lint checks and available unit tests have been completed. The application was launched locally and screenshots were captured. Full end-to-end API testing with MongoDB remains to be completed. Refer to docs/TESTING.md for testing instructions and results.
> Follow [docs/TESTING.md](docs/TESTING.md) to run and record the real results before submitting.

## Problem statement
Students regularly lose ID cards, books, wallets, bottles and earphones on campus. There is no organised way to report
them, list found belongings, or verify who really owns an item.

## Solution
One central platform: report lost or found items, search and filter them, claim a found item by describing proof of
ownership, and let the finder approve or reject. Approving marks the item **Returned** and shares contact details.

## Features
- Register, login, logout, JWT sessions, bcrypt-hashed passwords, protected routes, form validation
- Report, view, edit and delete **lost** and **found** items (owner only)
- Search by name; filter by category, location, status; clear filters; empty states; pagination
- Claims: proof-of-ownership message, duplicate-pending and self-claim prevention, owner-only approve/reject,
  approval sets item to Returned and auto-rejects other pending claims, claimants can withdraw pending claims
- Dashboard: total / lost / found / pending claims / returned and recent activity, all computed from MongoDB
- Profile: your details (editable), your reported items, your claims
- Responsive navy-and-teal UI with sidebar navigation, loading states, toasts and confirmation dialogs

## Technologies
| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, JavaScript, React Router DOM 6, Axios, CSS3 |
| Backend | Node.js, Express 4, JavaScript |
| Database | MongoDB, Mongoose 8 |
| Security | bcryptjs (bcrypt algorithm), jsonwebtoken, helmet, cors, express-rate-limit |
| Tooling | Git/GitHub, Postman or curl, VS Code, Claude, ChatGPT, node:test + supertest|
> **Why `bcryptjs`?** It implements the same bcrypt algorithm in pure JavaScript, so `npm install` works on every
> OS without a C++ build toolchain.

## Architecture
```mermaid
flowchart LR
  subgraph Browser
    UI[React pages and components] --> CTX[AuthContext and Toasts]
    UI --> SVC[services/*.js Axios]
  end
  SVC -- "HTTPS JSON + JWT" --> API
  subgraph Server[Express API]
    API[routes] --> MW[auth, validateObjectId] --> CTL[controllers] --> RULES[validators and claimRules]
    CTL --> MOD[Mongoose models]
    EH[errorHandler]
  end
  MOD --> DB[(MongoDB: users, items, claims)]
```

### Folder structure
```
CampusLoop/
├── client/                 React + Vite app
│   └── src/
│       ├── components/     reusable UI (ItemCard, ItemForm, ConfirmDialog, FormField, ...)
│       ├── context/        AuthContext, ToastContext
│       ├── hooks/          useAuth, useToast, useApi
│       ├── layouts/        AppLayout (sidebar shell)
│       ├── pages/          11 required pages (+ 404)
│       ├── services/       one Axios file per API area
│       └── utils/          validators, formatters, constants
├── server/
│   ├── config/             env.js, db.js
│   ├── controllers/        auth, user, item, claim, dashboard
│   ├── middleware/         auth (JWT), validateObjectId, notFound, errorHandler
│   ├── models/             User, Item, Claim
│   ├── routes/             one router per resource
│   ├── utils/              validators, claimRules, ApiError, seed.js
│   ├── tests/              unit/ (no DB) and api/ (needs MongoDB)
│   ├── app.js              Express app (exported for tests)
│   └── server.js           DB connect + listen
├── docs/                   TESTING, CODE0 log, INTERVIEW guide, screenshots note
├── package.json            root helper scripts
└── .env.example            overview of all env variables
```

## Database design
| Collection | Key fields | Notes |
|---|---|---|
| **users** | name, email (unique), password (hash, `select:false`), department, phone, timestamps | hash never returned |
| **items** | type (`lost`/`found`), name, description, category, location, date, status (`Open`/`Returned`), reportedBy → User, returnedTo → User, returnedAt, timestamps | indexes: `{type,status,createdAt}`, `{reportedBy,createdAt}`, `{category}` |
| **claims** | item → Item, claimant → User, owner → User, message, status (`Pending`/`Approved`/`Rejected`), decisionNote, decidedAt, timestamps | unique partial index on `{item,claimant}` where `status = Pending`; indexes on `{owner,status}`, `{claimant}` |

Relationships: one User reports many Items; one Item receives many Claims; a Claim belongs to one claimant User.
`claims.owner` copies the item's reporter so "incoming claims" is a single indexed query.

## API documentation
Base URL `http://localhost:5000/api`. All routes except register, login and health need `Authorization: Bearer <token>`.
Success: `{ "success": true, "data": {...} }`. Error: `{ "success": false, "message": "...", "errors": { "field": "..." } }`.

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/health` | Liveness check | public |
| POST | `/auth/register` | Create account `{name,email,password}` → 201 `{user,token}` | public |
| POST | `/auth/login` | `{email,password}` → `{user,token}`; 401 on bad credentials | public |
| GET | `/auth/me` | Current user | user |
| GET | `/users/me` | Profile + counts | user |
| PUT | `/users/me` | Update `{name,department,phone}` | user |
| GET | `/items` | List. Query: `type, search, category, location, status, page, limit` | user |
| GET | `/items/mine` | Items I reported | user |
| GET | `/items/:id` | Detail + `isOwner`, `pendingClaims`, `viewerClaim` | user |
| POST | `/items` | Create `{type,name,description,category,location,date}` | user |
| PUT | `/items/:id` | Edit (owner, item must be Open) | owner |
| DELETE | `/items/:id` | Delete item and its claims | owner |
| PATCH | `/items/:id/status` | Mark a **lost** item `Returned` | owner |
| POST | `/claims` | Claim a found item `{itemId,message}` | user (not owner) |
| GET | `/claims/mine` | Claims I sent | user |
| GET | `/claims/incoming?status=` | Claims on my found items | owner |
| PATCH | `/claims/:id/decision` | `{decision:"approve"\|"reject", note?}` | item owner |
| DELETE | `/claims/:id` | Withdraw my pending claim | claimant |
| GET | `/dashboard/stats` | Campus totals, my numbers, recent activity | user |

Status codes used: 200, 201, 400 (validation / bad id), 401 (no or bad token), 403 (not the owner), 404, 409 (conflict:
duplicate claim, already decided, item already returned), 413, 429 (rate limit), 500.

Privacy rule: the claimant and the item owner can see each other's **email only after a claim is approved**.

## Installation
Requirements: Node.js 20+, npm, and MongoDB (local Community Server **or** a free MongoDB Atlas cluster).

```bash
# 1. install everything (root + server + client)
npm run install:all

# 2. backend config
cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env
#    edit server/.env: set JWT_SECRET (and MONGO_URI if you use Atlas)
#    generate a secret:  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3. frontend config
cp client/.env.example client/.env
```

### Environment variables
| File | Variable | Meaning |
|---|---|---|
| server/.env | `PORT` | API port (default 5000) |
| | `MONGO_URI` | MongoDB connection string |
| | `MONGO_URI_TEST` | Separate DB for API tests (name must contain "test"; it is wiped) |
| | `JWT_SECRET` | Secret used to sign tokens (16+ chars, keep private) |
| | `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| | `CLIENT_URL` | Allowed CORS origin(s) |
| client/.env | `VITE_API_URL` | API base URL including `/api` |

## Run
```bash
# MongoDB must be running first (e.g. `mongod`, or the "MongoDB" Windows service, or use Atlas)
npm run dev          # starts API on :5000 and web app on :5173 together
# or separately:
npm run server       # terminal 1
npm run client       # terminal 2
npm run seed         # optional demo data (only into an empty DB; add `-- --force` to reset)
```
Open http://localhost:5173. Demo users after seeding: `aarav@campusloop.test`, `diya@campusloop.test`,
`kabir@campusloop.test`, all with password `Password@123` (development only).

Production build of the frontend: `npm run build` (output in `client/dist`).

## Testing
```bash
npm run test:unit    # server + client unit tests (no database needed)
npm test             # all server tests (API tests run only if MONGO_URI_TEST is set) + client unit tests
npm run lint         # ESLint on the client
npm run build        # production build of the client
```
The manual checklist for the 12 required workflows (with curl/Postman examples) is in
[docs/TESTING.md](docs/TESTING.md).

## Known limitations
- Tokens are stored in `localStorage` (simple, but exposed to XSS). httpOnly cookies are the stronger option.
- No email verification, password reset, or image upload.
- Claim approval uses ordered atomic updates, not a multi-document transaction (standalone MongoDB has none).
- Location filter is a text match, not a fixed list of campus places.
- No real-time notifications; users see new claims when they open the page.
- Category list is duplicated in `server/utils/constants.js` and `client/src/utils/constants.js`.
- Automated API tests and the browser UI were not executed in the environment where this code was generated.

## Code0 AI development experience
See [docs/CODE0_USAGE_LOG.md](docs/CODE0_USAGE_LOG.md). It is a **template**: fill it in only with real Code0 sessions
you performed yourself. Do not describe Code0 usage that did not happen.

## Interview preparation
See [docs/INTERVIEW_GUIDE.md](docs/INTERVIEW_GUIDE.md).

## Uploading to GitHub
```bash
git init
git add .
git status                      # confirm no .env file and no node_modules are listed
git commit -m "Initial commit: CampusLoop MERN app"
git branch -M main
git remote add origin https://github.com/<your-username>/campusloop.git   # create the empty repo on GitHub first
git push -u origin main
```
Never commit `server/.env` or `client/.env`. If a secret is ever pushed, rotate it (generate a new `JWT_SECRET`).
