# troubleshooting

If the API does not start, check Node.js version, port 5000 availability, backend/.env and the SQLite file path. After Prisma schema changes, run npx prisma generate and apply local migrations. If the browser reports a network or CORS error, verify the backend process, VITE_API_URL and FRONTEND_URL; the browser origin must match an allowed origin exactly.

If authentication fails, confirm the frontend and backend target the same environment, check JWT_SECRET and token expiry, and clear a stale stockflow-token before signing in again. If the frontend build fails, run npm ci in frontend and resolve the first compiler error before investigating follow-on messages. Capture HTTP status and X-Request-Id when reporting an API failure.
