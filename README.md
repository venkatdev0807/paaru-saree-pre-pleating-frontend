# Paaru's Saree Pre-Pleating — Frontend Application

**Tagline:** Drape It, Flaunt It, Follow It.  
**Backend API:** `https://paaru-saree-pre-pleating-backend.onrender.com`

## Setup & Scripts

```bash
npm install
cp .env.example .env
npm run dev
npm run build
```

## Environment Variables (`.env`)

```env
VITE_API_BASE_URL=https://paaru-saree-pre-pleating-backend.onrender.com
VITE_WHATSAPP_NUMBER=918978450813
```

## Architecture Summary

- **Central API Client:** `src/services/api.js` (Axios instance with strict `{ requiresAuth: true }` JWT handling for admin routes only).
- **Official Logo:** `/assets/aistudio/WhatsApp_Image_2026-12-22_at_11.08.07_AM_0b5371e5.jpeg` (used across header, footer, login, and admin sidebar unless overridden by live `profile_image`).
- **No Sample Data:** All mock/dev fixtures have been removed; every section fetches directly from the live Render + TiDB Cloud MySQL API.
- **Full API Inventory:** See [`API_INTEGRATION.md`](./API_INTEGRATION.md).
