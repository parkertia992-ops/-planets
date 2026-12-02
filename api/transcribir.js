// ═══════ PLANETS AI: TRANSCRIPCIÓN DE VOZ (backend invisible) ═══════
export const config = { runtime: 'edge' };

const XAI_KEY = process.env.XAI_API_KEY;

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });

  try {
    // Recibir el audio como FormData desde el frontend
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file) {
      return new Response(JSON.stringify({ error: "sin_audio" }), { 
        status: 400, headers: { 'Content-Type': 'application/json' } 
      });
    }

       // Re-armar el FormData para xAI (la API espera formato multipart)
    const nuevoForm = new FormData();
    nuevoForm.append("model", "grok-voice-transcribe-2.0");
    nuevoForm.append("language", "es");
    nuevoForm.append("file", file, file.name || "audio.webm"); // el "file" debe ir al final del form

    const res = await fetch("https://api.x.ai/v1/stt", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${XAI_KEY}`
      },
      body: nuevoForm
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("xAI audio:", res.status, errText);
      return new Response(JSON.stringify({ error: "transcripcion_fallo" }), { 
        status: 502, headers: { 'Content-Type': 'application/json' } 
      });
    }

    const data = await res.json();
    return new Response(JSON.stringify({ texto: data.text || "" }), {
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (e) {
    console.error("transcribir:", e);
    return new Response(JSON.stringify({ error: "server_error" }), { 
      status: 500, headers: { 'Content-Type': 'application/json' } 
    });
  }
}
