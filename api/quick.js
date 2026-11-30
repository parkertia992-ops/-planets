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

    const { planeta, textoParcial } = await req.json(); // ← CAMBIO: ahora recibimos TODO el texto
    
    if (!textoParcial || textoParcial.trim().length < 2) {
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
          { 
            role: "system", 
            content: `Eres un asistente predictivo especializado en ${tema}. Hoy es ${new Date().getFullYear()}. Tu tarea es completar automáticamente la frase que el usuario está escribiendo actualmente. Debes sugerir exactamente 5 preguntas completas, naturales y específicas relacionadas con ese tema, basándote estrictamente en el inicio de la frase proporcionada ("${textoParcial}"). Las sugerencias deben ser coherentes gramaticalmente con lo que ya escribió el usuario. NUNCA menciones años pasados ni futuros incorrectos; usa SOLO el año actual (${new Date().getFullYear()}) si necesitas referirte a fechas.`
          },
          { 
            role: "user", 
            content: `Inicio de frase: "${textoParcial}"\nGenera 5 preguntas completas terminadas.`
          }
        ],
        response_format: { type: "json_object" },
        reasoning_effort: "low",
        max_completion_tokens: 400,
        temperature: 0.8 // Baja temperatura para mayor precisión/contextualización
      })
    });
  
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
