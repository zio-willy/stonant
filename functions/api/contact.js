export async function onRequestPost({ request, env }) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };

  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers });

  if (!env.RESEND_API_KEY || !env.STONANT_FROM_EMAIL) {
    return json({
      error: "The contact form is not configured yet. Please try again later."
    }, 503);
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return json({ error: "Invalid request." }, 415);
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: "Invalid form submission." }, 400);
  }

  // Honeypot field: bots often fill hidden inputs. Return a neutral success.
  if (typeof data.website === "string" && data.website.trim() !== "") {
    return json({ ok: true });
  }

  const name = String(data.name || "").trim();
  const email = String(data.email || "").trim();
  const topic = String(data.topic || "").trim();
  const message = String(data.message || "").trim();
  const privacy = data.privacy === "on" || data.privacy === true;

  const allowedTopics = [
    "Artist & Demo Submissions",
    "Business & Partnerships",
    "General Enquiries"
  ];

  if (
    name.length < 2 || name.length > 100 ||
    email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !allowedTopics.includes(topic) ||
    message.length < 5 || message.length > 5000 ||
    !privacy
  ) {
    return json({ error: "Please check the fields and try again." }, 400);
  }

  const safeName = name.replace(/[\r\n]/g, " ");
  const safeEmail = email.replace(/[\r\n]/g, "");

  const payload = {
    from: env.STONANT_FROM_EMAIL,
    to: ["stonant@asterkarma.com"],
    reply_to: safeEmail,
    subject: `[STONANT website] ${topic}`,
    text:
      `New message from the STONANT website\n\n` +
      `Name: ${safeName}\n` +
      `Email: ${safeEmail}\n` +
      `Topic: ${topic}\n\n` +
      `Message:\n${message}\n`
  };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      // Do not expose provider details or secrets to site visitors.
      return json({ error: "We could not send your message right now. Please try again later." }, 502);
    }
    return json({ ok: true });
  } catch {
    return json({ error: "We could not send your message right now. Please try again later." }, 502);
  }
}
