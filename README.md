# FinFlow - Complete MERN Stack (Fixed CORS & Body Parser)

### Key Fixes Included:
1. **Body-Parser Order**: `app.use(express.json())` and `app.use(express.urlencoded())` are placed before routes in `backend/server.js`, eliminating `Cannot destructure property 'email' of 'req.body'`.
2. **CORS Flexibility**: Configured dynamic regular expression in `backend/server.js` accepting `localhost`, `127.0.0.1`, and local network/VM IPs (e.g. `192.168.56.1:5173`).
3. **Mongoose v8 pre-save Hook**: Fixed `User.js` pre-save hook to eliminate unhandled promise/callback collisions.
4. **Dynamic Frontend Host API**: `frontend/src/config/app.config.js` dynamically uses `window.location.hostname:5000` so browsing over LAN automatically contacts the correct backend host.
5. **Multi-Cadence Recurrence**: Supports monthly, custom days (e.g., 28 days), and yearly recurrences.
