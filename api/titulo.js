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

Tu trabajo es identificar el tema central de la conversación y crear un título específico.

REGLAS:
- Utiliza entre 2 y 7 palabras.
- Resume el tema real, no copies literalmente la pregunta.
- Identifica el asunto concreto, producto, tecnología, problema o actividad.
- Si se habla de programación, identifica qué se está construyendo o solucionando.
- Si se habla de negocios, identifica el negocio o estrategia.
- Si se habla de aprendizaje, identifica el tema estudiado.
- Evita títulos genéricos como "Nueva conversación", "Consulta general", "Ayuda" o "Pregunta importante".
- No utilices siempre la misma estructura.
- No inventes temas que no aparecen en la conversación.
- Utiliza mayúsculas normales, sin escribir todo en mayúsculas.
- Sin comillas, emojis ni punto final.

Devuelve exclusivamente el título.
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
