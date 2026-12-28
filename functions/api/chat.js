/* Cloudflare Pages Function: POST /api/chat
   Visitor service assistant backend. Configure in Cloudflare Pages settings:
   MODEL_API_KEY (secret), MODEL_NAME, MODEL_API_BASE (OpenAI-compatible).
   Without MODEL_API_KEY it returns a human-handoff reply, never an error page. */

const SYSTEM_PROMPT = `You are the LentoTech website assistant. LentoTech helps with
API/intermediate sourcing, FDF/HPAPI, CDMO partner matching and a product catalog.
Answer briefly using general site information only. Never quote prices, promise
supply, lead times or qualifications, and never give medical advice. Partner
capabilities are always subject to project confirmation. If you do not know,
say so and ask the visitor to email info@lentotech.com with product name/CAS,
quantity and target market. Reply in the visitor's language.`;

export async function onRequestPost({ request, env }) {
  const json = (obj, status = 200) =>
    new Response(JSON.stringify(obj), {
      status,
      headers: { "Content-Type": "application/json" },
    });

  if (!env.MODEL_API_KEY) {
    return json({
      reply:
        "Our assistant is being set up. Please email info@lentotech.com with the product name/CAS, quantity and target market, and our team will reply.",
      handoff: true,
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const clean = messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant"))
    .map((m) => ({ role: m.role, content: String(m.content || "").slice(0, 1000) }));
  if (!clean.length) return json({ error: "no messages" }, 400);

  const base = env.MODEL_API_BASE || "https://api.openai.com/v1";
  const model = env.MODEL_NAME || "gpt-4o-mini";
  const resp = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.MODEL_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...clean],
      max_tokens: 500,
      temperature: 0.3,
    }),
  });
  if (!resp.ok) {
    return json({
      reply:
        "I could not answer just now. Please email info@lentotech.com and our team will help.",
      handoff: true,
    });
  }
  const data = await resp.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  return json({ reply: reply || "Please email info@lentotech.com for help." });
}
