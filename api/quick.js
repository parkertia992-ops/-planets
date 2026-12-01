

// ═══════ PLANETS AI: QUICK PROMPTS CONTEXTUALES (gpt-oss-20b) ═══════
export const config = { runtime: 'edge' };

const TEMAS = {
  tierra:   "biología celular ecología y genética",
  mercurio: "cálculo álgebra lineal y estadística",
  saturno:  "JavaScript Python y desarrollo web",
  venus:    "química orgánica inorgánica analítica",
  martes:   "marketing digital branding y ventas",
  neptuno:  "innovación startups y design thinking"
};

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };

  try {
    const { planeta, textoParcial } = await req.json(); 
    
    // Validación básica
    if (!textoParcial || textoParcial.trim().length < 2) {
      return new Response(JSON.stringify({ prompts: [] }), { headers });
    }

    const tema = TEMAS[planeta] || TEMAS.tierra;
    const añoActual = new Date().getFullYear(); 

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.GROQ_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          { 
            role: "system", 
            content: "Eres un asistente predictivo especializado en " + tema +
". Hoy es " + añoActual +
". Tu tarea es completar la frase que el usuario está escribiendo: " + textoParcial +
". Genera exactamente 5 preguntas completas, naturales y específicas. " +
"IMPORTANTE: responde exclusivamente con un objeto JSON válido que tenga esta estructura exacta: " +
'{"prompts":["pregunta 1","pregunta 2","pregunta 3","pregunta 4","pregunta 5"]}. ' +
"No utilices ninguna otra propiedad. No escribas texto fuera del JSON."
          },
          { 
            role: "user", 
            content: "Inicio de frase: \"" + textoParcial + "\"\nGenera 5 preguntas completas terminadas."
          }
        ],
        // La respuesta debe tener obligatoriamente esta estructura:
// { "prompts": ["pregunta 1", "pregunta 2", ...] }
        response_format: { type: "json_object" },
        reasoning_effort: "low",
        max_completion_tokens: 400,
        temperature: 0.8
      })
    });

    if (!res.ok) throw new Error("groq " + res.status);

    const data = await res.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    
    let items = Array.isArray(parsed.prompts) ? parsed.prompts : [];
    items = items.filter(s => typeof s === "string" && s.trim()).map(s => s.trim().slice(0, 60)).slice(0, 5);

    return new Response(JSON.stringify({ prompts: items }), { headers });

  } catch (e) {
    console.error("quick fail:", e);
    return new Response(JSON.stringify({ prompts: [] }), { headers });
  }
}
