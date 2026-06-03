# Temple Management Frontend

Modern MUI + Vite frontend for the Temple Management backend.

## Setup

1. Copy `.env.example` to `.env`
2. Set `VITE_API_BASE_URL` to your backend URL
3. Run `npm install`
4. Run `npm run dev`

## Included screens

- Responsive navigation with profile dropdown, theme toggle, and Kannada/English toggle
- Home page with hero banner, quick links, and upcoming events
- Seva catalog with booking CTA
- Booking page with calendar, confirmation modal, and QR display
- Donation flow with Razorpay checkout and downloadable receipt
- Events page with optional gallery and admin add form
- Admin dashboard with metrics, charts, booking moderation, and catalog management

## API integration

The frontend uses `src/api/templeApi.js` for all backend requests.
JWT is stored in `localStorage` under `temple_auth_token`.
# Temple-frontend
