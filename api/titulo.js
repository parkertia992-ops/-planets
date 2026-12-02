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
          {
  role: "system",
  content: `
Eres el sistema encargado de nombrar conversaciones de Planets AI.

TU trabajo es ver que es el primer mensaje y crearle un titulo unico, no repetido, utiliza nombres
unicos, solo responde el nombre del chat y ya, no digas nada de que te activaste, solo pon el nombre y ya
`
},
        ],
        max_tokens: 30,
        temperature: 0.65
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
