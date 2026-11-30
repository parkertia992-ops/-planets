// ═══════ PLANETS AI: QUICK PROMPTS CONTEXTUALES (gpt-oss-20b) ═══════
export const config = { runtime: 'edge' };

const TEMAS = {
  tierra:   "biología celular, ecología y genética",
  mercurio: "cálculo, álgebra lineal y estadística",
  saturno:  "JavaScript, Python y desarrollo web",
  venus:    "química orgánica, inorgánica y analítica",
  martes:   "marketing digital, branding y ventas",
  neptuno:  "innovación, startups y design thinking"
};

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };

  try {
    const { planeta, primeraPalabra } = await req.json();
    const tema = TEMAS[planeta] || TEMAS.tierra;

    // Si no hay primera palabra, devolver vacío (no mostrar nada)
    if (!primeraPalabra || primeraPalabra.trim().length < 2) {
      return new Response(JSON.stringify({ prompts: [] }), { headers });
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: `Eres un experto en ${tema}. El usuario escribió "${primeraPalabra}" como primera palabra de su pregunta. Genera exactamente 5 continuaciones útiles para esa pregunta inicial. En español, máximo 8 palabras cada una, variadas, concretas e interesantes. Sin numeración, sin comillas, sin emojis. Responde SOLO un JSON: {"prompts":["...","...","...","...","..."]}` },
          { role: "user", content: `Primera palabra: "${primeraPalabra}". Dame las 5 continuaciones.` }
        ],
        response_format: { type: "json_object" },
        reasoning_effort: "low",
        max_completion_tokens: 400,
        temperature: 1
      })
    });

    if (!res.ok) throw new Error("groq " + res.status);

    const data = await res.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    let items = Array.isArray(parsed.prompts) ? parsed.prompts : [];
    items = items.filter(s => typeof s === "string" && s.trim()).map(s => s.trim().slice(0, 60)).slice(0, 5);

    return new Response(JSON.stringify({ prompts: items }), { headers });

  } catch {
    return new Response(JSON.stringify({ prompts: [] }), { headers });
  }
}
