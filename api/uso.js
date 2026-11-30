// ═══════ PLANETS AI: CONTADOR GLOBAL EN NUBE (v2 - UPSERT REAL) ═══════
export const config = { runtime: 'edge' };

const SB = "https://koaojvrtqcowbrphycnb.supabase.co";
const VENTANA_MS = 24 * 60 * 60 * 1000;

function sbHeaders(token) {
  return {
    "apikey": process.env.SUPABASE_SERVICE_KEY,
    "Authorization": "Bearer " + (token || process.env.SUPABASE_SERVICE_KEY),
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates" // ← CLAVE MAGIA: Permite Upsert sin error
  };
}

async function getUsuario(accessToken) {
  if (!accessToken) return null;
  try {
    const res = await fetch(SB + "/auth/v1/user", {
      headers: { "apikey": process.env.SUPABASE_SERVICE_KEY, "Authorization": "Bearer " + accessToken }
    });
    if (!res.ok) return null;
    const u = await res.json();
    return u.id ? u : null;
  } catch { return null; }
}

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };

  try {
    const { accessToken, accion } = await req.json();
    const user = await getUsuario(accessToken);
    if (!user) return new Response(JSON.stringify({ error: "no_auth" }), { status: 401, headers });

    // 1. Obtener estado actual (para saber si venció la ventana)
    let resGet = await fetch(`${SB}/rest/v1/uso_diario?user_id=eq.${user.id}&select=*`, { 
      headers: sbHeaders() 
    });
    let dataGet = await resGet.json();
    let usoActual = dataGet[0];

    // Si no existe, creamos uno base
    if (!usoActual) {
      usoActual = { user_id: user.id, mensajes: 0, imagenes: 0, enlaces: 0, ancla: new Date().toISOString() };
    }

    // 2. Resetear si pasó 24h
    if (Date.now() >= new Date(usoActual.ancla).getTime() + VENTANA_MS) {
      usoActual.mensajes = 0;
      usoActual.imagenes = 0;
      usoActual.enlaces = 0;
      usoActual.ancla = new Date().toISOString();
    }

    // 3. Incrementar según acción
    const nuevoUso = { ...usoActual };
    if (accion === "add_msg") nuevoUso.mensajes++;
    if (accion === "add_img") nuevoUso.imagenes++;
    if (accion === "add_link") nuevoUso.enlaces++;

    // 4. GUARDAR CON UPSERT (Merge duplicates)
    // Esto reemplaza la fila completa si ya existe, o la crea si no. NUNCA falla por duplicados.
    const resSave = await fetch(`${SB}/rest/v1/uso_diario`, {
      method: "POST",
      headers: sbHeaders(),
      body: JSON.stringify(nuevoUso)
    });

    if (!resSave.ok) throw new Error("Supabase save failed: " + resSave.status);
    
    const savedData = await resSave.json();
    const resultadoFinal = Array.isArray(savedData) ? savedData[0] : savedData;

    return new Response(JSON.stringify({ ok: true, uso: resultadoFinal }), { headers });

  } catch (e) {
    console.error("uso v2 fail:", e);
    return new Response(JSON.stringify({ error: String(e.message) }), { status: 500, headers });
  }
}
