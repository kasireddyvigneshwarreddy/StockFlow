# release checklist

Before release, review merged changes, confirm GitHub Actions is green, verify backend environment variables, generate Prisma Client, apply migrations and build the frontend with the production API URL. Confirm CORS allows only intended frontend origins.

Smoke-test sign-in and session restoration, product create/update, stock IN/OUT adjustments, purchase creation and receipt, sale creation and stock deduction, stock history and database health. After release, monitor API errors and database availability. Keep a rollback plan and a recent verified database backup.
