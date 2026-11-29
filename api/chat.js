export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  try {
    const body = await req.json();
    const { mensaje } = body;

    // 1. Verificar si existe la llave (debug rápido)
    if (!process.env.XAI_API_KEY) {
      return new Response(JSON.stringify({ error: "Falta XAI_API_KEY en Vercel" }), { 
        headers: { 'Content-Type': 'application/json' }, 
        status: 500 
      });
    }

    // 2. Llamada simple a Grok (sin streams complejos aún)
    const resGrok = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.XAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "grok-beta", // Usa beta primero, suele ser más estable
        messages: [{ role: "user", content: mensaje || "Hola" }],
        stream: false // ⚠️ IMPORTANTE: Desactivamos stream temporalmente para probar conexión
      })
    });

    if (!resGrok.ok) {
      const errText = await resGrok.text();
      throw new Error(`Grok Error ${resGrok.status}: ${errText}`);
    }

    const data = await resGrok.json();
    
    // Devolvemos respuesta normal (no stream) para ver si llega algo
    return new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error("CRASH:", e.message);
    return new Response(JSON.stringify({ error: e.message }), { 
      headers: { 'Content-Type': 'application/json' }, 
      status: 500 
    });
  }
}
