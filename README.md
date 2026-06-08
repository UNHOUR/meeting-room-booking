# Meeting Room Booking

A simple booking system for **Meeting Room A** and **Meeting Room B**, built to embed or link from a Canva website.

## Features

- Book either meeting room with date/time selection
- 60-minute slots: weekdays 8:00 AM – 7:00 PM, weekends 8:00 AM – 8:00 PM
- Conflict prevention so double-bookings are blocked
- Email confirmations (via [Resend](https://resend.com), optional)
- Admin dashboard to view and cancel bookings

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to book a room.

Admin dashboard: [http://localhost:3000/admin](http://localhost:3000/admin)  
Default password: `changeme` (set `ADMIN_PASSWORD` in `.env.local`)

## Email setup (optional)

1. Create a free account at [resend.com](https://resend.com)
2. Add your API key to `.env.local`:

```bash
RESEND_API_KEY=re_xxxxxxxx
FROM_EMAIL=bookings@yourdomain.com
```

Without an API key, bookings still work — confirmations are logged to the terminal instead.

## Connect to your Canva website

Canva websites cannot run custom booking logic directly. Use one of these options:

### Option A: Link button (easiest)

1. Run this app locally or deploy it (Vercel, Netlify, etc.)
2. In Canva, add a **Button** element
3. Set the link to your booking URL (e.g. `https://your-site.vercel.app`)

### Option B: Embed with iframe

1. Deploy the app so it has a public HTTPS URL
2. In Canva, add an **Embed** element
3. Paste this HTML (replace the URL):

```html
<iframe
  src="https://your-booking-app.vercel.app"
  width="100%"
  height="900"
  style="border:0; border-radius:16px;"
  title="Meeting room booking"
></iframe>
```

> **Note:** Canva embed support varies by plan. If iframe embed is not available, use Option A.

## Customize

Edit `src/lib/config.ts` to change:

- Room names, floor, and capacity
- Weekday and weekend business hours
- Slot duration (default: 60 minutes)

## Deploy later

When you're ready to go live:

```bash
npx vercel
```

Set `ADMIN_PASSWORD`, `RESEND_API_KEY`, and `FROM_EMAIL` in your hosting provider's environment variables.
