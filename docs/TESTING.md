# Testing Guide

## 1. What was actually run when this project was generated
| Check | Result |
|---|---|
| Server `node --check` on every file | Passed |
| Server unit tests (`validators`, `claimRules`): 17 tests | **Passed** |
| Client unit tests (`validators`): 5 tests | **Passed** |
| Client bundle compile (esbuild, JSX + import paths) | Passed |
| Custom unused-import scan | Passed |
| `npm install`, ESLint, `vite build` | **Not run** (no network in the build environment) |
| API workflow tests (`server/tests/api`) | **Written but not run** (needs MongoDB + supertest) |
| Browser UI, MongoDB integration, Postman checks | **Not run** |

Record your own results in section 4 after running the steps below.

## 2. Automated tests
```bash
npm run test:unit            # no database needed
```
API tests (need MongoDB running):
```bash
# in server/.env set:  MONGO_URI_TEST=mongodb://127.0.0.1:27017/campusloop_test
npm run test:api --prefix server
```
They create users, items and claims in the `*_test` database, check every workflow below, and delete the data.
Without `MONGO_URI_TEST` they are skipped with a message.

## 3. Manual checklist (browser or Postman)
Start with `npm run seed -- --force` for demo data, or register fresh users. Use two browsers (or one normal + one
private window) to act as two students.

| # | Workflow | Steps | Expected |
|---|---|---|---|
| 1 | Registration | Register with valid details | Redirect to dashboard; password hash never visible in network responses |
| 2 | Login | Log out, log in | Dashboard loads; refresh keeps you logged in |
| 3 | Invalid login | Wrong password / unknown email | Same message "Invalid email or password" |
| 4 | Create lost item | Report an item, type "I lost something" | Appears in Lost items |
| 5 | Create found item | Report, type "I found something" | Appears in Found items |
| 6 | Search & filter | Search "wallet", pick a category, location, status, then Clear filters | List narrows; empty-state shown for no match; filters reset |
| 7 | Edit/delete own item | Edit, then delete (confirm dialog) | Updates saved; deletion needs confirmation |
| 8 | Submit claim | As another user open a found item, send claim | "Claim sent"; second claim blocked; own item cannot be claimed |
| 9 | Approve claim | As finder, Incoming claims → Approve | Item becomes Returned; other pending claims Rejected; emails visible to both |
| 10 | Reject claim | Reject a different claim | Claim Rejected; item still Open |
| 11 | Unauthorized | Call the decision endpoint as a non-owner; open someone else's `/items/:id/edit` | 403 / error message |
| 12 | Dashboard | Compare numbers to the lists | Counts match the data; change after each action |

### curl examples
```bash
API=http://localhost:5000/api
curl -s -X POST $API/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Passw0rd123"}'
TOKEN=<paste token from the response>
curl -s $API/dashboard/stats -H "Authorization: Bearer $TOKEN"
curl -s "$API/items?type=found&search=wallet" -H "Authorization: Bearer $TOKEN"
curl -s $API/items                         # expect 401: no token
```

## 4. Your test record (fill in honestly)
| Date | Tester | Check | Pass/Fail | Notes |
|---|---|---|---|---|
| | | | | |
