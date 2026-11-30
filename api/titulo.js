// ═══════ PLANETS AI: BAUTIZADOR DE CHATS (invisible) ═══════
export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });

  try {
    const { primero, respuesta } = await req.json();

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.XAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "grok-3-latest",
        messages: [
          { role: "system", content: "Genera un título de máximo 5 palabras para esta conversación. Resume el tema central, no repitas la pregunta literal. Sin comillas, sin punto final, sin emojis. Responde SOLO el título, nada más." },
          { role: "user", content: "Usuario: " + (primero || "").slice(0, 300) + "\n\nIA: " + (respuesta || "").slice(0, 300) }
        ],
        max_tokens: 20,
        temperature: 0.3
      })
    });

    if (!res.ok) return new Response(JSON.stringify({ titulo: null }), {
      headers: { 'Content-Type': 'application/json' }
    });

    const data = await res.json();
    const titulo = (data.choices?.[0]?.message?.content || "").trim()
      .replace(/^["'«]+|["'»]+$/g, "")
      .replace(/[.\s]+$/, "")
      .slice(0, 60);

    return new Response(JSON.stringify({ titulo: titulo || null }), {
      headers: { 'Content-Type': 'application/json' }
    });

  } catch {
    return new Response(JSON.stringify({ titulo: null }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
