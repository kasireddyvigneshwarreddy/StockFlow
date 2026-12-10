# operations runbook

Routine checks: confirm the backend process is running, request GET / and GET /api/health, confirm database connectivity, verify the frontend can reach the configured API URL, and review the latest GitHub Actions run before deployment.

For an API incident, capture the response status and request identifier. For a database incident, check file permissions and the SQLite path. For authentication failures, verify the server JWT secret and token expiry. For an inventory discrepancy, inspect stock movement records before making an adjustment. Make a database backup before repair work and document the reason for every manual stock correction.
