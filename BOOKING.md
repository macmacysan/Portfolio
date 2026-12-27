# Connect the discovery call calendar to n8n

Until live booking is on, the calendar offers weekday hours in the visitor’s time zone as suggestions. They are not checked against a real calendar. Submitting opens an email in the visitor’s own app, and Mark confirms by reply. The site itself sends nothing. Calls default to 30 minutes. To change this, update the label in src/Scheduler.tsx and durationMinutes in functions/api/booking.js together.

## Connect

1. In n8n, create a POST Webhook with Header Auth. Set the header name to X-Booking-Key and use a new secret. Set response mode to Respond to Webhook. Activate the production workflow.
2. Reverse proxy its production path, for example /webhook/portfolio-booking, under the same HTTPS origin as the portfolio. Route only that path to n8n. Keep its editor private. The proxy must pass X-Booking-Key through and the webhook must reject requests without valid authentication. A local n8n instance needs a reachable server-side connection.
3. Deploy functions/api/booking.js as a Pages Function or serve an equivalent POST /api/booking. Configure server-only BOOKING_ENABLED=true, N8N_BOOKING_PATH=/webhook/portfolio-booking and N8N_BOOKING_SECRET matching Header Auth. Rate limit requests at the edge. Keep calendar tokens in n8n. Never put secrets in VITE variables.
4. Set VITE_BOOKING_ENABLED=true at build time and rebuild only after the server is ready. Vite by itself does not run Pages Functions. Unset this flag and rebuild to return to the simulation.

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
