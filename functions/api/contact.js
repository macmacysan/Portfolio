// Optional Pages Function. Only the server selects the sender and recipient.
export async function onRequestPost({ request, env }, send = fetch) {
  const fail = status => Response.json({ ok: false }, { status });
  if (env.CONTACT_ENABLED !== "true" || !env.RESEND_API_KEY ||
      !env.CONTACT_FROM || !env.CONTACT_TO) return fail(503);
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(415);
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 24000) return fail(413);
  const data = await request.json().catch(() => null);
  const valid = (value, max) => typeof value === "string" && value.trim() && value.length <= max;
  if (!valid(data?.Name, 100) || !valid(data.message, 3000) ||
      !valid(data.email, 254) || !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(data.email) ||
      (data.Estimate && !valid(data.Estimate, 1200))) return fail(400);

  try {
    const result = await send("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.CONTACT_FROM, to: [env.CONTACT_TO], reply_to: data.email,
        subject: "New portfolio inquiry",
        text: [data.Name, data.email, data.message, data.Estimate].filter(Boolean).join("\n\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok || !(await result.json()).id) return fail(502);
    return Response.json({ ok: true });
  } catch {
    return fail(502);
  }
}
