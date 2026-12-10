# backup restore

The current Prisma schema uses SQLite and DATABASE_URL determines the database file path. For a consistent backup, pause writes or use SQLite's supported backup mechanism rather than copying a database file while transactions are active. Store backups outside the repository and restrict access because the database contains business and user records.

To restore, stop the backend, preserve the current database for rollback, restore the selected backup to the configured path, restart the API, check GET /api/health and verify products, suppliers, purchases, sales and stock history. Never commit database files or backups to Git. Production deployments should define backup retention and off-site storage.
