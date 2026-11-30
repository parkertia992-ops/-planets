// ═══════ PLANETS AI: CONTADOR GLOBAL EN NUBE (anti-trampas) ═══════
export const config = { runtime: 'edge' };

const SB = "https://koaojvrtqcowbrphycnb.supabase.co";
const VENTANA_MS = 24 * 60 * 60 * 1000;

function sbHeaders(token) {
  return {
    "apikey": process.env.SUPABASE_SERVICE_KEY,
    "Authorization": "Bearer " + (token || process.env.SUPABASE_SERVICE_KEY),
    "Content-Type": "application/json"
  };
}

async function getUsuario(accessToken) {
  if (!accessToken) return null;
  const res = await fetch(SB + "/auth/v1/user", {
    headers: { "apikey": process.env.SUPABASE_SERVICE_KEY, "Authorization": "Bearer " + accessToken }
  });
  if (!res.ok) return null;
  const u = await res.json();
  return u.id ? u : null;
}

// Obtener o crear fila de uso (con reset automático si pasó 24h)
async function obtenerUso(userId) {
  let res = await fetch(`${SB}/rest/v1/uso_diario?user_id=eq.${userId}&select=*`, { headers: sbHeaders() });
  let data = await res.json();
  
  if (!data[0]) {
    // Primera vez: crear fila
    await fetch(`${SB}/rest/v1/uso_diario`, {
      method: "POST",
      headers: { ...sbHeaders(), "Prefer": "return=minimal" },
      body: JSON.stringify({ user_id: userId, mensajes: 0, imagenes: 0, enlaces: 0 })
    });
    data = [{ user_id: userId, mensajes: 0, imagenes: 0, enlaces: 0, ancla: new Date().toISOString() }];
  }
  
  const uso = data[0];
  
  // ¿Ventana vencida? Resetear
  if (Date.now() >= new Date(uso.ancla).getTime() + VENTANA_MS) {
    uso.mensajes = 0;
    uso.imagenes = 0;
    uso.enlaces = 0;
    uso.ancla = new Date().toISOString();
    await fetch(`${SB}/rest/v1/uso_diario?user_id=eq.${userId}`, {
      method: "PATCH",
      headers: { ...sbHeaders(), "Prefer": "return=minimal" },
      body: JSON.stringify({ mensajes: 0, imagenes: 0, enlaces: 0, ancla: uso.ancla })
    });
  }
  
  return uso;
}

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };

  try {
    const { accessToken, accion } = await req.json(); // accion: 'check_msg'|'add_msg'|'check_img'|'add_img'|etc
    const user = await getUsuario(accessToken);
    if (!user) return new Response(JSON.stringify({ error: "no_auth" }), { status: 401, headers });

    const uso = await obtenerUso(user.id);

    // 1. CHEQUEAR sin gastar (para saber si puede enviar)
    if (accion === "check") {
      return new Response(JSON.stringify({ ok: true, uso }), { headers });
    }

    // 2. INCREMENTAR (se llama cuando YA envió o seleccionó)
    const nuevo = { ...uso };
    if (accion === "add_msg") nuevo.mensajes++;
    if (accion === "add_img") nuevo.imagenes++;
    if (accion === "add_link") nuevo.enlaces++;

    await fetch(`${SB}/rest/v1/uso_diario?user_id=eq.${user.id}`, {
      method: "PATCH",
      headers: { ...sbHeaders(), "Prefer": "return=representation" },
      body: JSON.stringify({ 
        mensajes: nuevo.mensajes, 
        imagenes: nuevo.imagenes, 
        enlaces: nuevo.enlaces 
      })
    });

    return new Response(JSON.stringify({ ok: true, uso: nuevo }), { headers });

  } catch (e) {
    console.error("uso:", e);
    return new Response(JSON.stringify({ error: "server" }), { status: 500, headers });
  }
}
