# security

Keep environment files and real credentials out of Git. Use a long, unpredictable JWT_SECRET in each deployed environment and use HTTPS in production. Passwords are hashed with bcrypt before storage. API responses must return a safe user projection and must never expose passwordHash. Validate all user-controlled fields on the server even when browser forms perform client-side validation. Validate numeric quantities, identifiers, email addresses and status values before database writes.

Stock updates, sale creation and stock movement creation should remain inside one database transaction. Use conditional updates where concurrent requests could otherwise oversell inventory. Set FRONTEND_URL to the exact trusted frontend origins rather than a wildcard for authenticated production APIs. Pull requests should be reviewed for secrets, unvalidated writes, sensitive response fields, and route authorization.
