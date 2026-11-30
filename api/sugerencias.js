// ═══════ PLANETS AI: SUGERENCIAS DIARIAS (Groq gpt-oss-20b, invisible) ═══════
export const config = { runtime: 'edge' };

const TEMAS = {
  tierra: "biología, ecología y anatomía",
  mercurio: "cálculo, álgebra lineal y estadística",
  saturno: "programación, código y desarrollo de software",
  venus: "química general, orgánica e inorgánica",
  martes: "marketing, ventas y growth",
  neptuno: "innovación, startups y estrategia"
};

const FALLBACK = {
  tierra: ["¿Qué es la mitocondria?", "¿Cómo funciona la fotosíntesis?", "¿Qué hace el ADN?", "¿Por qué sudamos?"],
  mercurio: ["¿Qué es una derivada?", "¿Cómo resuelvo una integral?", "¿Qué es una matriz?", "¿Qué mide la desviación estándar?"],
  saturno: ["Hazme un juego en HTML", "¿Qué es una promesa en JS?", "Explícame recursión", "¿Cómo funciona una API?"],
  venus: ["¿Qué es un enlace covalente?", "¿Cómo balanceo una ecuación?", "¿Qué es el pH?", "¿Qué es la electronegatividad?"],
  martes: ["¿Cómo hago mi primera campaña?", "¿Qué es un embudo de ventas?", "¿Qué es el CAC?", "Dame ideas de slogans"],
  neptuno: ["¿Cómo valido mi idea de negocio?", "¿Qué es un MVP?", "Aplica SCAMPER a una cafetería", "¿Qué es design thinking?"]
};

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });

  const headers = { 'Content-Type': 'application/json' };
  try {
    const { planeta } = await req.json();
    const tema = TEMAS[planeta] || TEMAS.tierra;
    const fallback = FALLBACK[planeta] || FALLBACK.tierra;

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: `Genera exactamente 4 preguntas sugeridas que un usuario curioso le haría a un experto en ${tema}. En español, cortas (máximo 8 palabras cada una), variadas entre sí, interesantes y concretas. Sin numeración, sin comillas, sin emojis. Responde SOLO un JSON con esta forma: {"sugerencias":["...","...","...","..."]}` },
          { role: "user", content: "Dame las 4 preguntas de hoy." }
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
    let items = Array.isArray(parsed.sugerencias) ? parsed.sugerencias : [];
    items = items.filter(s => typeof s === "string" && s.trim()).map(s => s.trim().slice(0, 90)).slice(0, 4);
    if (items.length < 4) items = fallback;

    return new Response(JSON.stringify({ sugerencias: items }), { headers });

  } catch {
    // Si Groq falla, igual hay sugerencias (nunca queda vacío)
    return new Response(JSON.stringify({ sugerencias: FALLBACK.tierra }), { headers });
  }
}
