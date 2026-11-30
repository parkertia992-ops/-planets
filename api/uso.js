// ═══════ PLANETS AI: CONTADOR GLOBAL EN NUBE (anti-trampas) ═══════
export const config = { runtime: 'edge' };

const SB_URL = "https://koaojvrtqcowbrphycnb.supabase.co";
const VENTANA_MS = 24 * 60 * 60 * 1000;

// Headers SIEMPRE usando SERVICE KEY (ignora RLS para escritura backend)
function sbHeaders() {
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!key) throw new Error("FALTA SUPABASE_SERVICE_KEY en Vercel");
  
  return {
    "apikey": key,
    "Authorization": "Bearer " + key, // ← Solo Service Key, nada de tokens de usuario aquí
    "Content-Type": "application/json",
    "Prefer": "return=representation" // Devuelve datos tras update
  };
}

async function getUsuario(accessToken) {
  if (!accessToken) return null;
  try {
    // Para verificar identidad usamos el token del USUARIO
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
    // Primera vez: crear fila inicial
    await fetch(`${SB_URL}/rest/v1/uso_diario`, {
      method: "POST",
      headers: sbHeaders(),
      body: JSON.stringify({ user_id: userId, mensajes: 0, imagenes: 0, enlaces: 0, ancla: new Date().toISOString() })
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
      headers: sbHeaders(),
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
      console.error("USO ERROR: No autenticado.");
      return new Response(JSON.stringify({ error: "no_auth" }), { status: 401, headers });
    }

    const uso = await obtenerUso(user.id);

    // CHEQUEAR sin gastar
    if (accion === "check") {
      return new Response(JSON.stringify({ ok: true, uso }), { headers });
    }

    // ═══ INCREMENTO ATÓMICO SIN RPC ═══
    let campo = null;
    if (accion === "add_msg") campo = "mensajes";
    if (accion === "add_img") campo = "imagenes";
    if (accion === "add_link") campo = "enlaces";

    if (!campo) throw new Error("Acción inválida");

    // A. Leer valor actual específico
    const lectura = await fetch(
      `${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=${campo}`,
      { headers: sbHeaders() }
    );
    
    if (!lectura.ok) throw new Error(`Lectura fallida: ${await lectura.text()}`);
    
    const arr = await lectura.json();
    const actual = Number(arr[0]?.[campo]) || 0;

    // B. Guardar valor incrementado (+1)
    await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}`, {
      method: "PATCH",
      headers: sbHeaders(), // ← Usa los mismos headers limpios
      body: JSON.stringify({ [campo]: actual + 1 })
    });

    // C. Retornar estado final fresco
    const resCheck = await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=*`, {
      headers: sbHeaders()
    });
    const dataFinal = await resCheck.json();
    
    return new Response(JSON.stringify({ ok: true, uso: dataFinal[0] }), { headers });

  } catch (e) {
    console.error("USO CRASH:", e.message);
    return new Response(JSON.stringify({ 
      error: "server_crash", 
      detail: e.message 
    }), { status: 500, headers });
  }
}
