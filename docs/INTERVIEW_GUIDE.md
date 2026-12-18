# CampusLoop: Interview Guide for a Fresher

## 30-second pitch
"CampusLoop is a MERN lost-and-found system for a college campus. Students report lost or found items, search and
filter them, and claim a found item by describing proof of ownership. The finder approves or rejects the claim, and
approval marks the item Returned. Authentication uses JWT with bcrypt-hashed passwords, and the dashboard numbers are
computed live from MongoDB."

## How one request travels (say this clearly)
1. A React page calls a function in `services/*.js` (Axios).
2. An Axios interceptor adds `Authorization: Bearer <token>`.
3. Express routes the request; `protect` middleware verifies the JWT and loads the user.
4. The controller validates input (`utils/validators.js`), checks ownership/rules, and talks to Mongoose models.
5. MongoDB stores or returns documents; the controller replies `{ success, data }`.
6. Errors anywhere reach `errorHandler`, which returns a consistent JSON error and the right status code.

## Modules: what, why, how
| Module | What it does | Why | How (key idea) |
|---|---|---|---|
| Auth | Register, login, `/me` | Identify users securely | bcrypt hash in a `pre('save')` hook; JWT signed with `JWT_SECRET`; `password` has `select:false` so it is never returned |
| Auth on frontend | `AuthContext`, `ProtectedRoute` | Keep login state and guard pages | Token in localStorage; on load `/auth/me` verifies it; 401 from API logs the user out |
| Items | CRUD for lost/found | Core data | One `Item` model with a `type` field instead of two near-identical models; `findOwnedItem` enforces ownership (403) |
| Search/filter | `GET /items` | Find things fast | Builds a Mongo filter; user text is regex-escaped; enum filters validated; pagination with skip/limit |
| Claims | Submit, list, decide, withdraw | Verify ownership | Rules in `claimRules.js`; unique **partial** index blocks duplicate pending claims even under race conditions |
| Approval | `decideClaim` | Keep data consistent | Atomic `findOneAndUpdate` on status (Open→Returned, Pending→Approved), rollback if it loses a race, then reject other pending claims |
| Dashboard | `GET /dashboard/stats` | Overview | `countDocuments` queries in `Promise.all`; recent activity merged from items and claims |
| Profile | View/update details, my items, my claims | Self-service | `PUT /users/me` with validation; lists reuse the `mine` endpoints |

## Likely interview questions
- **Why JWT?** Stateless: the server does not store sessions; the token carries the user id and expires.
- **Why not store the password directly?** If the DB leaks, hashes (bcrypt, salted, slow) protect users.
- **How do you stop a user editing someone else's item?** Controller compares `item.reportedBy` with `req.user._id` and returns 403. UI hiding buttons is only cosmetic.
- **How do you prevent duplicate claims?** Check in code for a friendly message, plus a unique partial index in MongoDB as the real guarantee.
- **What if two approvals happen at once?** The item update only matches `status: 'Open'`, so only one wins; the other gets 409.
- **Why is `claims.owner` stored if it can be derived from the item?** Denormalised on purpose: "incoming claims" becomes one indexed query instead of a join.
- **How do you validate input?** Client-side for quick feedback; server-side always (validators reject non-strings, which blocks NoSQL operator injection like `{"$ne": ""}`).
- **What security measures exist?** bcrypt, JWT, helmet headers, CORS allow-list, rate limit on auth routes, 10 KB body limit, ownership checks, generic login error, secrets in `.env`.
- **What would you improve?** httpOnly cookies, refresh tokens, image upload, email notifications, transactions on a replica set, more automated UI tests.
- **Where did AI help?** Be specific and truthful using your own `CODE0_USAGE_LOG.md`.

## Be honest about verification
Say exactly what you ran yourself (unit tests, manual workflows from `docs/TESTING.md`) and what you did not.
Before the interview: run the app, click through every page, run `npm test`, and read `claimController.js` twice.
