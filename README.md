# MENTOR REFERENCE: LU 4.7 — The Friday Deploy Disaster

This is the mentor reference repository. It contains the fully solved `server.js` and `src/user.controller.js` files. 

Students are tasked with finding and fixing bugs in the starter code. Below is the grading key explaining the root cause and the expected fix for each bug. Use this to evaluate their GitHub PRs and Video Walkthroughs.

---

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure your environment variables:

   For windows
   ```bash
   copy .env.example .env
   ```

   For mac
   ```bash
   cp .env.example .env
   ```

   *Fill in your local `DATABASE_URL` and set `FRONTEND_ORIGIN` to `http://localhost:5173` (or your preferred frontend port).*
3. Push the database schema:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

---

## Grading Key: The 8 Bugs

### Bug 01 — Missing `await` on Prisma call
* **File:** `src/user.controller.js` (`getUser`)
* **Root Cause:** `prisma.user.findUnique()` returns a Promise. Without `await`, the variable holds the pending Promise, not the data. Accessing `.name` on a Promise returns `undefined` silently.
* **Expected Fix:** Add `await` before the Prisma call.

### Bug 02 — Incorrect HTTP status code
* **File:** `src/user.controller.js` (`createUser`)
* **Root Cause:** Creating a resource should return HTTP 201 Created, not 200 OK. 
* **Expected Fix:** Change `res.status(200)` to `res.status(201)`.

### Bug 03 — No null check before property access
* **File:** `src/user.controller.js` (`getUser`)
* **Root Cause:** If a user ID doesn't exist, Prisma returns `null`. Accessing properties on `null` throws a TypeError and crashes the request.
* **Expected Fix:** Add an explicit null check: `if (!user) return next(new AppError('User not found', 404));`

### Bug 04 — Missing input validation
* **File:** `src/user.controller.js` (`createUser`)
* **Root Cause:** Passing `req.body` directly to the DB without checking for required fields causes raw Prisma schema errors.
* **Expected Fix:** Destructure the body and check fields: `if (!name || !email) return next(new AppError('Missing fields', 400));`

### Bug 05 — CORS middleware missing
* **File:** `server.js`
* **Root Cause:** Browsers block cross-origin requests by default. Without `cors()`, the frontend cannot communicate with the API.
* **Expected Fix:** `require('cors')` and add `app.use(cors({ origin: process.env.FRONTEND_ORIGIN }));`

### Bug 06 — Hardcoded PORT and DB URL
* **File:** `server.js`
* **Root Cause:** Database credentials were hardcoded in the source file, causing a massive security leak. The port was also hardcoded, breaking cloud deployments.
* **Expected Fix:** Add `require('dotenv').config();`. Read port from `process.env.PORT`. Remove the inline URL from `new PrismaClient()` so it defaults to reading the `.env` variable automatically.

### Bug 07 — Black hole catch block
* **File:** `src/user.controller.js` (`createUser` catch block)
* **Root Cause:** `console.log(error)` logs the error but does not send an HTTP response. The request hangs infinitely.
* **Expected Fix:** Replace `console.log(error)` with `next(error)` to forward it to the central error handler.

### Bug 08 — P2002 duplicate email swallowed
* **File:** `src/user.controller.js` (`createUser` catch block)
* **Root Cause:** (Tied to Bug 07). Because the catch block doesn't use `next(error)`, Prisma's P2002 (duplicate unique field) error never reaches the central handler, meaning the client never gets the 409 Conflict response.
* **Expected Fix:** Fixed simultaneously by changing the catch block to `next(error)`.