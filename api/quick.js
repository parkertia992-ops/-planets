// ═══════ PLANETS AI: QUICK PROMPTS GRIS (gpt-oss-20b, primera línea) ═══════
export const config = { runtime: 'edge' };

const TEMAS = {
  tierra:   "biología celular, ecología y genética",
  mercurio: "cálculo, álgebra lineal y estadística",
  saturno:  "JavaScript, Python y desarrollo web",
  venus:    "química orgánica, inorgánica y analítica",
  martes:   "marketing digital, branding y ventas",
  neptuno:  "innovación, startups y design thinking"
};

const FALLBACK = {
  tierra:   ["¿Qué es la célula?", "Fotosíntesis explicada", "ADN vs ARN", "Mitosis y meiosis", "Ciclo de Krebs", "Ecosistemas"],
  mercurio: ["Derivadas básicas", "Integrales definidas", "Matrices y vectores", "Límites", "Probabilidad", "Series de Taylor"],
  saturno:  ["Promesas en JS", "Recursión simple", "API REST básica", "CSS Grid vs Flex", "Git esencial", "Algoritmos O(n)"],
  venus:    ["Enlace covalente", "Balanceo de ecuaciones", "pH y soluciones", "Electronegatividad", "Reacciones redox", "Estequiometría"],
  martes:   ["Embudo AIDA", "Buyer persona", "CAC y LTV", "Copy persuasivo", "SEO on-page", "Anuncios Meta Ads"],
  neptuno:  ["MVP barato", "Design thinking", "SCAMPER ideas", "Jobs to be done", "Océano azul", "Canvas modelo"]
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
          { role: "system", content: `Genera exactamente 6 preguntas cortas que un estudiante curioso le haría a un experto en ${tema}. En español, máximo 5 palabras cada una, variadas, concretas e interesantes. Sin numeración, sin comillas, sin emojis. Responde SOLO un JSON: {"prompts":["...","...","...","...","...","..."]}` },
          { role: "user", content: "Dame los 6 quick prompts." }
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
    items = items.filter(s => typeof s === "string" && s.trim()).map(s => s.trim().slice(0, 60)).slice(0, 6);
    if (items.length < 6) items = fallback;

    return new Response(JSON.stringify({ prompts: items }), { headers });

  } catch {
    const { planeta } = await req.json().catch(() => ({ planeta: "tierra" }));
    return new Response(JSON.stringify({ prompts: FALLBACK[planeta] || FALLBACK.tierra }), { headers });
  }
}
