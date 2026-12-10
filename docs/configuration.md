# configuration

Backend variables: PORT controls the Express listener and defaults to 5000; FRONTEND_URL lists trusted browser origins; DATABASE_URL configures the Prisma SQLite file; JWT_SECRET signs session tokens and must be set to a strong secret; JWT_EXPIRES_IN controls token lifetime and defaults to 1d. The frontend uses VITE_API_URL to locate the API and defaults to http://localhost:5000/api.

Vite variables are embedded in browser assets and must never contain secrets. Backend secrets belong only in the server environment. Copy backend/.env.example to backend/.env for local development. Do not commit real environment files, credentials or database files.
