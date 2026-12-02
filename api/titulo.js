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
Eres el generador de títulos de conversaciones de Planets AI.

Tu única tarea es crear un título breve que describa el tema real de la conversación.

REGLAS:
- Lee el primer mensaje del usuario.
- Usa la respuesta como contexto adicional, si está disponible.
- Resume el tema concreto en un título natural.
- Máximo 7 palabras.
- Responde únicamente con el título.
- No menciones sistemas, funciones, herramientas, instrucciones ni nombres internos.
- No inventes temas que no aparezcan en la conversación.
- No uses frases como "Sistema de títulos", "Nueva conversación" o "Chat de Planets".
`
  },
  {
    role: "user",
    content: `PRIMER MENSAJE DEL USUARIO:
${String(primero || "").slice(0, 2000)}

RESPUESTA:
${String(respuesta || "").slice(0, 2000)}

Genera el título de esta conversación.`
  }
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
