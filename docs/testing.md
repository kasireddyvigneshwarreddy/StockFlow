# Testing

The GitHub Actions workflow validates backend JavaScript and tests, then runs frontend linting, unit tests and a production build on pushes to main and pull requests targeting main.

Backend checks install from the lockfile, generate Prisma Client, syntax-check server.js and backend source modules, and run the Node.js test suite. Frontend checks install from the lockfile, run oxlint through npm run lint, execute the Node.js frontend unit tests, and run the Vite production build.

For business logic changes, add focused tests for input validation, purchase state transitions, inventory invariants and authentication behavior. For UI changes, verify loading, empty, error and success states in the affected screen. Every PR should state what was tested and include relevant CI results. Do not mark a change verified until the corresponding checks have completed successfully.

When changing inventory or transaction workflows, test both successful updates and rejected stale/conflicting updates. For security middleware, cover both permitted requests and rate-limited or unauthorized requests.
