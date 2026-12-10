# deployment

Build the frontend from frontend with npm ci and npm run build. Set VITE_API_URL to the deployed backend API base URL before building, then publish the generated dist directory using a static hosting provider. Deploy the backend on a supported Node.js runtime. From backend, run npm ci, set environment variables, run npx prisma generate and apply checked-in migrations with npx prisma migrate deploy.

Backend configuration includes PORT, FRONTEND_URL, DATABASE_URL, JWT_SECRET and optional JWT_EXPIRES_IN. The current Prisma schema uses SQLite, so DATABASE_URL must point to a writable SQLite file unless the Prisma provider and migration history are deliberately changed. After deployment, call GET / and GET /api/health, confirm database connectivity, sign in, and complete a test inventory workflow before opening the application to users.
