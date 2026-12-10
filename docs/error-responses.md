# error responses

Successful API responses normally include success:true and data. Error responses include success:false and a human-readable message. Common statuses are 400 for invalid input, 401 for missing or invalid authentication, 404 for a missing resource or route, 409 for duplicate values or conflicting updates, and 500 for unexpected server failures.

Clients should display safe error messages rather than stack traces. When available, include the X-Request-Id response header in support diagnostics so maintainers can locate the corresponding request. A 409 response should prompt the client to refresh the affected data before retrying.
