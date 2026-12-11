const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
});

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  const requestUrl = new URL(request.url);
  if (origin && new URL(origin).origin !== requestUrl.origin) return json({ ok: false, error: "Request could not be verified." }, 403);
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > 12000) return json({ ok: false, error: "Message is too large." }, 413);
  let data;
  try { data = await request.json(); }
  catch { return json({ ok: false, error: "Please submit a valid message." }, 400); }
  if (typeof data.companyWebsite === "string" && data.companyWebsite.trim()) return json({ ok: true });
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";
  if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || message.length < 10 || message.length > 6000) return json({ ok: false, error: "Please check your details and try again." }, 400);
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = env;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
    console.error("Contact form is not configured: required environment variables are missing.");
    return json({ ok: false, error: "The contact form is temporarily unavailable. Please email us directly." }, 503);
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: CONTACT_FROM_EMAIL, to: [CONTACT_TO_EMAIL], reply_to: email, subject: "New website inquiry from " + name, text: "Name: " + name + "\nEmail: " + email + "\n\nProject details:\n" + message })
    });
    if (!response.ok) {
      const details = await response.text();
      console.error("Resend email delivery failed:", response.status, details.slice(0, 1000));
      return json({ ok: false, error: "We couldn't send your message right now. Please email us directly." }, 502);
    }
    return json({ ok: true });
  } catch (error) {
    console.error("Contact email request failed:", error);
    return json({ ok: false, error: "We couldn't send your message right now. Please email us directly." }, 502);
  }
}
