# Aimlatch

Small Node.js web service for Render.

## Render settings
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Environment variable: `ADMIN_PASSWORD` = a strong, unique password
- Free instance is suitable for a test deployment only. In-memory statistics reset whenever the service restarts or spins down.

The public site has purchases disabled. The "Mám zájem" button records a non-binding interest, not an order. Admin panel: `/admin` (HTTP Basic Auth; username can be any text, password is `ADMIN_PASSWORD`).
