// ═══════ PLANETS AI: PORTERO ANTI-INYECCIÓN (Groq + Llama Prompt Guard 2) ═══════
const GROQ_API_KEY = "gsk_TU-KEY-AQUI"; // ← tu key de console.groq.com

const cacheGuard = new Map();

async function escanearSegmento(texto) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + GROQ_API_KEY
    },
    body: JSON.stringify({
      model: "meta-llama/llama-prompt-guard-2-22m",
      messages: [{ role: "user", content: texto }],
      max_tokens: 4,
      temperature: 0
    }),
    signal: AbortSignal.timeout(4000)
  });
  if (!res.ok) throw new Error("guard " + res.status);
  const data = await res.json();
  const etiqueta = (data.choices?.[0]?.message?.content || "").toUpperCase();
  return !etiqueta.includes("INJECTION");
}

// Devuelve true si el mensaje es seguro, false si es ataque.
// Fail-open: si Groq falla, deja pasar (la app nunca se rompe por el portero).
async function esPromptSeguro(texto) {
  if (!GROQ_API_KEY || GROQ_API_KEY.includes("TU-KEY")) return true;
  const clave = texto.slice(0, 1200);
  if (cacheGuard.has(clave)) return cacheGuard.get(clave);

  try {
    // 512 tokens de contexto: trocear en ~400 chars y escanear en paralelo.
    // Solo los primeros 3 segmentos: los ataques van al inicio del mensaje.
    const segmentos = [];
    for (let i = 0; i < Math.min(clave.length, 1200); i += 400) {
      segmentos.push(clave.slice(i, i + 400));
    }
    const resultados = await Promise.all(segmentos.map(escanearSegmento));
    const seguro = resultados.every(Boolean);
    cacheGuard.set(clave, seguro);
    return seguro;
  } catch (e) {
    console.error("Guardia no disponible:", e.message);
    return true; // fail-open
  }
}