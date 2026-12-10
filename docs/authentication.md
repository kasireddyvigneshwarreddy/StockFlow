# authentication

Registration uses POST /api/auth/register with name, email and password. The backend validates input, normalizes email, hashes the password with bcrypt and stores the user. Login uses POST /api/auth/login and returns a signed JWT plus a safe profile after password verification.

The frontend stores the token under stockflow-token and verifies restored sessions with GET /api/auth/me using Authorization: Bearer <token>. Logout removes the token and user state. If verification fails, the frontend clears the stale token and returns to the sign-in screen. Never expose passwordHash in an API response.
