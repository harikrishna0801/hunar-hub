# Dev tools

One-off diagnostic scripts used during development. Not part of the app runtime.

- `check_admin.js` — prints the admin user's DB row and tests common passwords against its bcrypt hash. `node src/db/dev-tools/check_admin.js`
- `fix_admin_password.js` — resets the admin's password hash to match the documented demo password (`admin123`) only if it doesn't already. `node src/db/dev-tools/fix_admin_password.js`
- `test_auth.js` — exercises the full login path (DB lookup → bcrypt → JWT sign/verify) against the three demo accounts without needing the HTTP server running. `node src/db/dev-tools/test_auth.js`

Safe to run against a local dev database; not needed for normal setup (`npm run migrate` + `node src/db/seed.js` is sufficient).
