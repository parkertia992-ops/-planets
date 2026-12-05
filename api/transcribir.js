// ═══════ PLANETS AI: GATEWAY VOICE — TRANSCRIPCIÓN DE VOZ ═══════
export const config = { runtime: 'edge' };

const GROQ_KEY = process.env.GROQ_API_KEY;

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file) {
      return new Response(JSON.stringify({ error: "sin_audio" }), {
        status: 400, headers: { 'Content-Type': 'application/json' }
      });
    }

    const nuevoForm = new FormData();
    nuevoForm.append("model", "whisper-large-v3-turbo");
nuevoForm.append("language", "es");
nuevoForm.append("temperature", "0");
nuevoForm.append("response_format", "verbose_json");
nuevoForm.append(
  "prompt",
  "Transcribe únicamente palabras que se escuchen claramente. No inventes frases ni completes silencios."
);
nuevoForm.append("file", file, file.name || "audio.webm");

    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_KEY}`
      },
      body: nuevoForm
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Gateway Voice:", res.status, errText);
      return new Response(JSON.stringify({ error: "transcripcion_fallo" }), {
        status: 502, headers: { 'Content-Type': 'application/json' }
      });
    }

   const data = await res.json();

let texto = data.text || "";

if (
  Array.isArray(data.segments) &&
  data.segments.some(segmento =>
    typeof segmento.no_speech_prob === "number"
  )
) {
  texto = data.segments
    .filter(segmento =>
      typeof segmento.no_speech_prob === "number" &&
      segmento.no_speech_prob < 0.6
    )
    .map(segmento => segmento.text || "")
    .join("")
    .trim();
}
   return new Response(JSON.stringify({ texto }), {
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error("transcribir:", e);
    return new Response(JSON.stringify({ error: "server_error" }), {
      status: 500, headers: { 'Content-Type': 'application/json' }
    });
  }
}
