/**
 * Optional Cloudflare Pages Function: POST /api/contact
 *
 * To use this instead of Web3Forms:
 * 1. In config.js, set contact.mode = 'cloudflare'
 * 2. In Cloudflare Pages -> Settings -> Environment Variables, add:
 *      RESEND_API_KEY   = your Resend API key (https://resend.com)
 *      CONTACT_TO_EMAIL = your personal email where you want to receive messages
 *      CONTACT_FROM_EMAIL = e.g. "azertt Site <contact@yourdomain.com>" (verified in Resend)
 */
export async function onRequestPost(context) {
  const headers = { 'Content-Type': 'application/json' };

  try {
    const body = await context.request.json();
    const name = String(body.name || '').trim().slice(0, 80);
    const email = String(body.email || '').trim().slice(0, 120);
    const topic = String(body.topic || 'General Inquiry').trim().slice(0, 80);
    const message = String(body.message || '').trim().slice(0, 2500);

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: 'All fields are required.' }), { status: 400, headers });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: 'Invalid email address.' }), { status: 400, headers });
    }

    const apiKey = context.env.RESEND_API_KEY;
    const toEmail = context.env.CONTACT_TO_EMAIL;
    const fromEmail = context.env.CONTACT_FROM_EMAIL || 'azertt <onboarding@resend.dev>';

    if (!apiKey || !toEmail) {
      return new Response(
        JSON.stringify({ error: 'Server mail environment variables are not configured yet.' }),
        { status: 500, headers }
      );
    }

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[azertt] ${topic} from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      return new Response(JSON.stringify({ error: 'Email service rejected request.', detail: errText }), {
        status: 502,
        headers,
      });
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request payload.' }), { status: 400, headers });
  }
}
