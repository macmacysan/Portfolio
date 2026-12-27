import { z } from "zod";

const zone = z.string().max(80).refine(value => {
  try { new Intl.DateTimeFormat("en",{timeZone:value}); return true; }
  catch { return false; }
});
const instant = z.iso.datetime({offset:true});
const input = z.discriminatedUnion("action", [
  z.strictObject({action:z.literal("availability"),timeZone:zone}),
  z.strictObject({
    action:z.literal("book"),timeZone:zone,start:instant,requestId:z.uuid(),
    name:z.string().trim().min(1).max(100),email:z.email().max(254),
    meetingPlatform:z.enum(["Zoom","Google Meet"]),
    interest:z.string().trim().min(1).max(100),
    industry:z.string().max(100), tools:z.string().max(250),
    website:z.union([z.literal(""),z.httpUrl().max(400)]),
    tasks:z.array(z.string().max(100)).max(8),
    budget:z.string().max(100), timeline:z.string().max(100),
    company:z.string().max(120).default(""), workflow:z.string().max(800).default(""),
    topic:z.string().max(1200),estimate:z.string().max(1200)
  })
]);
const reply = (body,status=200) => Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const fail = status => reply({ok:false},status);

// Visitors only call /api/booking. N8N_BOOKING_URL is a full server-side address;
// N8N_BOOKING_PATH is for n8n proxied under the portfolio's own origin.
function webhookUrl(env,origin) {
  const path = /^\/webhook\/[a-zA-Z0-9_-]+$/;
  if (!env.N8N_BOOKING_URL) return path.test(env.N8N_BOOKING_PATH) ? origin+env.N8N_BOOKING_PATH : null;
  if (!URL.canParse(env.N8N_BOOKING_URL)) return null;
  const url = new URL(env.N8N_BOOKING_URL);
  const secure = url.protocol==="https:" || (url.protocol==="http:" && url.hostname==="localhost");
  return secure && path.test(url.pathname) && !url.username && !url.password && !url.search && !url.hash ? url.href : null;
}

export async function onRequestPost({request,env},send=fetch) {
  const origin = new URL(request.url).origin;
  const webhook = webhookUrl(env,origin);
  if (env.BOOKING_ENABLED !== "true" || !env.N8N_BOOKING_SECRET || !webhook) return fail(503);
  if (request.headers.get("origin") !== origin) return fail(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(415);
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 16000) return fail(413);
  const parsed = input.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) return fail(400);
  const payload = parsed.data;
  const now = Date.now(), end = now + 60*86400000;
  const inRange = value => Date.parse(value)>now && Date.parse(value)<=end;
  if (payload.action==="book" && !inRange(payload.start)) return fail(409);
  const body = payload.action==="availability"
    ? {...payload,from:new Date(now).toISOString(),to:new Date(end).toISOString()}
    : payload;
  try {
    // Cloudflare rejects redirect:"error". With "manual", a redirect fails the ok check below.
    const response = await send(webhook,{
      method:"POST",redirect:"manual",signal:AbortSignal.timeout(12000),
      headers:{"Content-Type":"application/json","X-Booking-Key":env.N8N_BOOKING_SECRET},
      body:JSON.stringify({...body,durationMinutes:30})
    });
    if (response.status===409 && payload.action==="book") return fail(409);
    if (!response.ok) return fail(502);
    const data = await response.json();
    if (payload.action==="book") return data?.confirmed===true ? reply({confirmed:true}) : fail(502);
    const slots = z.array(instant).max(3000).parse(data.slots);
    return reply({slots:[...new Set(slots.filter(inRange).map(t=>new Date(t).toISOString()))].sort()});
  } catch { return fail(502); }
}
