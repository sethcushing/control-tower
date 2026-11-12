# Auth testing (ISCT)
- Login body: {"identifier": "admin", "password": "vertiv2026"} at POST /api/auth/login (identifier = username or email)
- Cookies: access_token (60 min) + refresh_token (7 days), httpOnly, secure, samesite=none
- GET /api/auth/me returns user; POST /api/auth/refresh issues new access cookie
- Lockout: 5 failed logins for same identifier -> HTTP 429 for 15 min (collection login_attempts). Use a throwaway identifier when testing lockout, NOT "admin".
- Invited users: must_change_password=true until POST /api/auth/change-password
- bcrypt hashes in users.password_hash start with $2b$
