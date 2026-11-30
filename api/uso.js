// ═══════ PLANETS AI: CONTADOR GLOBAL EN NUBE (anti-trampas) ═══════
export const config = { runtime: 'edge' };

const SB_URL = "https://koaojvrtqcowbrphycnb.supabase.co";
const VENTANA_MS = 24 * 60 * 60 * 1000;

function sbHeaders(token) {
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!key) throw new Error("FALTA SUPABASE_SERVICE_KEY en Vercel");
  
  return {
    "apikey": key,
    "Authorization": "Bearer " + (token || key), // Usa token usuario si hay, sino service_key
    "Content-Type": "application/json"
  };
}

async function getUsuario(accessToken) {
  if (!accessToken) return null;
  try {
    const res = await fetch(SB_URL + "/auth/v1/user", {
      headers: { 
        "apikey": process.env.SUPABASE_SERVICE_KEY, 
        "Authorization": "Bearer " + accessToken 
      }
    });
    if (!res.ok) return null;
    const u = await res.json();
    return u.id ? u : null;
  } catch { return null; }
}

async function obtenerUso(userId) {
  let res = await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${userId}&select=*`, { 
    headers: sbHeaders() 
  });
  let data = await res.json();
  
  if (!data[0]) {
    // Primera vez: crear fila
    await fetch(`${SB_URL}/rest/v1/uso_diario`, {
      method: "POST",
      headers: { ...sbHeaders(), "Prefer": "return=minimal" },
      body: JSON.stringify({ user_id: userId, mensajes: 0, imagenes: 0, enlaces: 0 })
    });
    data = [{ user_id: userId, mensajes: 0, imagenes: 0, enlaces: 0, ancla: new Date().toISOString() }];
  }
  
  const uso = data[0];
  
  // ¿Ventana vencida? Resetear automáticamente
  if (Date.now() >= new Date(uso.ancla).getTime() + VENTANA_MS) {
    uso.mensajes = 0;
    uso.imagenes = 0;
    uso.enlaces = 0;
    uso.ancla = new Date().toISOString();
    await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${userId}`, {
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
    const { accessToken, accion } = await req.json(); 
    
    // Validación estricta de auth
    const user = await getUsuario(accessToken);
    if (!user) {
      console.error("USO ERROR: No autenticado. Token inválido.");
      return new Response(JSON.stringify({ error: "no_auth" }), { status: 401, headers });
    }

    const uso = await obtenerUso(user.id);

    // CHEQUEAR sin gastar (para saber si puede enviar)
    if (accion === "check") {
      return new Response(JSON.stringify({ ok: true, uso }), { headers });
    }

        // ═══ INCREMENTO VIA PATCH SIMPLE (sin depender de RPC) ═══
let campo = null;
if (accion === "add_msg") campo = "mensajes";
if (accion === "add_img") campo = "imagenes";
if (accion === "add_link") campo = "enlaces";

if (!campo) throw new Error("Acción inválida");

// Leer valor actual + sumar 1
const lectura = await fetch(
  `${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=${campo}`,
  { headers: sbHeaders() }
);
const arr = await lectura.json();
const actual = Number(arr[0]?.[campo]) || 0;

// Escribir valor incrementado
await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}`, {
  method: "PATCH",
  headers: { ...sbHeaders(), "Prefer": "return=minimal" },
  body: JSON.stringify({ [campo]: actual + 1 })
});

    if (!resPatch.ok) {
      const errText = await resPatch.text();
      console.error("RPC falló:", errText);
      throw new Error("Incremento fallido: " + errText);
    }

    // Obtener estado ACTUALIZADO tras el incremento
    const resCheck = await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=*`, {
      headers: sbHeaders()
    });
    const dataFinal = await resCheck.json();
    
    return new Response(JSON.stringify({ ok: true, uso: dataFinal[0] }), { headers });

    

  } catch (e) {
    console.error("USO CRASH:", e.message, e.stack);
    return new Response(JSON.stringify({ 
      error: "server_crash", 
      detail: e.message 
    }), { status: 500, headers });
  }
}
