# testing

The GitHub Actions workflow validates backend JavaScript and builds the frontend on pushes to main and pull requests targeting main. Backend checks install from the lockfile, generate Prisma Client and syntax-check server.js and backend source modules. Frontend checks install from its lockfile and run npm run build.

For business logic changes, add focused tests for input validation, purchase state transitions, inventory invariants and authentication behavior. For UI changes, verify loading, empty, error and success states in the affected screen. Every PR should state what was tested and include relevant CI results. Do not mark a change verified until the corresponding checks have completed successfully.
