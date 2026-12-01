// ═══════ PLANETS AI: CONTADOR GLOBAL EN NUBE (Versión Final Estable) ═══════
export const config = { runtime: 'edge' };

const SB_URL = "https://koaojvrtqcowbrphycnb.supabase.co";
const VENTANA_MS = 24 * 60 * 60 * 1000;

async function getUsuario(accessToken) {
  if (!accessToken) return null;
  try {
    const res = await fetch(SB_URL + "/auth/v1/user", {
      headers: { 
        "apikey": process.env.SUPABASE_SERVICE_KEY, 
        "Authorization": "Bearer " + accessToken,
        "Accept-Profile": "public"
      }
    });
    if (!res.ok) return null;
    const u = await res.json();
    return u.id ? u : null;
  } catch { return null; }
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

    let campo = null;
    if (accion === "add_msg") campo = "mensajes";
    if (accion === "add_img") campo = "imagenes";
    if (accion === "add_link") campo = "enlaces";

    // CHEQUEAR sin gastar (para saber si puede enviar)
    if (accion === "check") {
      // Leer estado actual
      const lectura = await fetch(
        `${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=*`,
        { headers: sbHeaders() }
      );
      
      if (!lectura.ok) throw new Error(`Lectura fallida: ${await lectura.text()}`);
      
      const arr = await lectura.json();
      
      // Si NO existe fila, CREARLA AHORA MISMO
      if (!arr[0]) {
        await fetch(`${SB_URL}/rest/v1/uso_diario`, {
          method: "POST",
          headers: sbHeaders(),
          body: JSON.stringify({ 
            user_id: user.id, 
            mensajes: 0, 
            imagenes: 0, 
            enlaces: 0, 
            ancla: new Date().toISOString() 
          })
        });
        return new Response(JSON.stringify({ ok: true, uso: { user_id: user.id, mensajes: 0, imagenes: 0, enlaces: 0, ancla: new Date().toISOString() } }), { headers });
      }
      
      const uso = arr[0];
      
      // ¿Ventana vencida? Resetear automáticamente
      if (Date.now() >= new Date(uso.ancla).getTime() + VENTANA_MS) {
        uso.mensajes = 0;
        uso.imagenes = 0;
        uso.enlaces = 0;
        uso.ancla = new Date().toISOString();
        
        await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}`, {
          method: "PATCH",
          headers: sbHeaders(),
          body: JSON.stringify({ mensajes: 0, imagenes: 0, enlaces: 0, ancla: uso.ancla })
        });
      }
      
      return new Response(JSON.stringify({ ok: true, uso }), { headers });
    }

    // ═══ INCREMENTO VIA PATCH SIMPLE (Sin RPC complicada) ═══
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
    const escritura = await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}`, {
      method: "PATCH",
      headers: sbHeaders(),
      body: JSON.stringify({ [campo]: actual + 1 })
    });

    if (!escritura.ok) throw new Error(`Escritura fallida: ${await escritura.text()}`);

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
