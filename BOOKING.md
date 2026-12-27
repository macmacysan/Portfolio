# Connect the discovery call calendar to n8n

The default browser demo creates fictional weekday slots in the visitor’s time zone. It sends no personal data. The email link is a fallback. Calls default to 30 minutes. To change this, update the label in src/Scheduler.tsx and durationMinutes in functions/api/booking.js together.

## Connect

The live site is markverdadero.pages.dev on Cloudflare Pages, which runs functions/api/booking.js at /api/booking. Copies on Vercel or GitHub Pages do not run it. Leave booking off there.

1. In n8n, create a POST Webhook with the path portfolio-booking and Header Auth. Set the header name to X-Booking-Key and use a new long random secret. Set the response mode to use a Respond to Webhook node. Build the [workflow](#workflow) and publish it. n8n must be reachable from the internet over HTTPS.
2. In Cloudflare, open Workers & Pages, the markverdadero project, then Settings > Variables and Secrets. Add these for Production:

   | Name | Value |
   | --- | --- |
   | BOOKING_ENABLED | true |
   | N8N_BOOKING_URL | The webhook's production URL, for example https://your-n8n-address/webhook/portfolio-booking. The /webhook-test/ address is rejected. |
   | N8N_BOOKING_SECRET | The Header Auth value from step 1. Select Encrypt. |

3. Redeploy so the function receives the settings, then test it against a private calendar.
4. Add VITE_BOOKING_ENABLED=true in the same place and redeploy. This shows the calendar and changes the Contact button to Book a call. It is public and read at build time, so never put a secret in a VITE variable. To turn booking off, remove it and redeploy.

Visitors only ever call /api/booking on the portfolio's own origin. The n8n address and secret stay on the server. Keep calendar tokens in n8n.

Cloudflare's rate limiting rules need a custom domain on your Cloudflare account and cannot be added to a pages.dev address. Until you have one, limit requests in n8n or its own proxy.

If n8n is already proxied under the portfolio's own domain, leave N8N_BOOKING_URL unset and use N8N_BOOKING_PATH=/webhook/portfolio-booking instead. The proxy must pass X-Booking-Key through.

## Test locally

Build with VITE_BOOKING_ENABLED=true, then serve `dist` with Cloudflare's local server and a stand-in for n8n. Plain http is accepted for localhost only.

    npx wrangler pages dev dist -b BOOKING_ENABLED=true -b N8N_BOOKING_URL=http://localhost:5678/webhook/portfolio-booking -b N8N_BOOKING_SECRET=stand-in

`npm run dev` does not run Pages Functions.

## Workflow

Use a Switch node on the Webhook node's body.action. Return a single JSON object for each branch.

**availability** — Read body.from and body.to (UTC, 60-day window), body.durationMinutes and body.timeZone. Generate times using your work hours, time zone, breaks and notice period. Remove busy slots using your calendar. Return future starts with an explicit UTC offset. Do not return private event details. For example, using illustrative dates:

    {"slots":["2030-05-07T02:00:00Z","2030-05-07T03:00:00Z"]}

Return an empty slots array when full. The browser converts each start to the visitor's local time.

**book** — Example incoming body:

    {"action":"book","meetingPlatform":"Zoom","requestId":"48dbfbbb-3da1-4c49-91fa-0749b179770a","start":"2030-05-07T02:00:00.000Z","durationMinutes":30,"timeZone":"Asia/Manila","name":"Example","email":"visitor@example.org","interest":"Keep my apps in sync","industry":"Photography","website":"","tools":"Google Calendar","tasks":["Copying data"],"budget":"Need an estimate","timeline":"Flexible","company":"Example Studio","workflow":"I copy requests from Gmail into Sheets.","topic":"Booking reminders","estimate":""}

Use requestId for idempotency so retries return the original result. Validate start against your own allowed times. Use a serialized or atomic reservation step to prevent concurrent bookings. Recheck calendar conflicts, create the event, invite the attendee and send confirmation through your calendar or email integration. Return HTTP 409 if the slot has gone. Return HTTP 200 with {"confirmed":true} only after reserving the appointment. Other responses leave the form available to retry. No calendar credentials or meeting links are required in the browser.

Test with a private calendar before enabling real bookings. Check that two different requests for one time cannot both succeed and that retries do not create duplicate events.

The time zone defaults to the visitor’s browser setting. Use start as the exact UTC appointment time and timeZone for local display. The form requires a main goal (interest), name, email and meeting platform. In n8n, route meetingPlatform to Zoom or Google Meet. Create the meeting and include its link in the calendar invitation before returning confirmed. For pre-call research, use company (business name), website (public site or profile), workflow (current process), tools and tasks (steps that slow the visitor down). Optional project answers arrive as empty strings or an empty tasks array when skipped. Budget ranges are in USD and describe the visitor’s plans.
