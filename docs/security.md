# Security

Keep environment files and real credentials out of Git. Use a long, unpredictable JWT_SECRET in each deployed environment and use HTTPS in production. Access tokens are signed with HS256 and the API explicitly verifies only HS256 tokens. Treat the signing secret as a production secret and rotate it if exposure is suspected. Passwords are hashed with bcrypt before storage.

Authentication middleware must validate the Bearer header and token payload, then load only the user's public profile fields. API responses and request context must never expose passwordHash. Validate all user-controlled fields on the server even when browser forms perform client-side validation. Validate numeric quantities, identifiers, email addresses and status values before database writes.

Login requests are limited to 10 attempts per client address per 15 minutes, and registration is limited to 5 attempts per client address per hour. The current limiter stores counters in process memory: it protects a single running API process, but counters are not shared across multiple instances and reset when the process restarts. Use a shared store (for example, Redis) before horizontally scaling the API. When deploying behind a reverse proxy, configure Express proxy trust only for the known proxy hops so client IP-based limits use the correct address.

Stock updates, sale creation and stock movement creation should remain inside one database transaction. Use conditional updates where concurrent requests could otherwise oversell inventory. Set FRONTEND_URL to the exact trusted frontend origins rather than a wildcard for authenticated production APIs. Pull requests should be reviewed for secrets, unvalidated writes, sensitive response fields, and route authorization.
