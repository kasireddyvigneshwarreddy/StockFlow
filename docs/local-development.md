# local development

Prerequisites: Node.js 22, npm, Git and an editor. Backend setup: cd backend, npm ci, copy .env.example .env, set DATABASE_URL to file:./dev.db and set a strong JWT_SECRET, run npx prisma generate, run npx prisma migrate dev, then npm run dev. On macOS/Linux use cp instead of copy. The API listens on port 5000 by default.

Frontend setup in a second terminal: cd frontend, npm ci, npm run dev. Vite normally serves http://localhost:5173. Set VITE_API_URL=http://localhost:5000/api when using a non-default backend address. Keep local database files and secrets out of commits. Before opening a PR, run the frontend production build and the backend checks used by GitHub Actions.
