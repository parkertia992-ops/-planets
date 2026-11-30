// ═══════ PLANETS AI: CONTADOR GLOBAL EN NUBE (versión blindada v2) ═══════
export const config = { runtime: 'edge' };

const SB_URL = "https://koaojvrtqcowbrphycnb.supabase.co";
const VENTANA_MS = 24 * 60 * 60 * 1000;

function sbHeaders() {
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!key) throw new Error("FALTA SUPABASE_SERVICE_KEY");
  
  return {
    "apikey": key,
    "Authorization": "Bearer " + key, // Siempre service_role para escritura total
    "Content-Type": "application/json",
    "Prefer": "return=representation" // Devuelve datos tras update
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
      
      // Si NO existe fila, CREARLA AHORA MISMO (con service_key ignorando RLS)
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
        // Retornar estado inicial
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

      // ═══ INCREMENTO ATÓMICO VIA RPC (Evita carreras) ═══
    let campo = null;
    if (accion === "add_msg") campo = "mensajes";
    if (accion === "add_img") campo = "imagenes";
    if (accion === "add_link") campo = "enlaces";

    if (!campo) throw new Error("Acción inválida");

    // Llamada directa a la función PostgreSQL
    const resRpc = await fetch(`${SB_URL}/rest/v1/rpc/incrementar_campo`, {
      method: "POST",
      headers: sbHeaders(),
      body: JSON.stringify({
        p_user_id: user.id,
        p_campo: campo
      })
    });

    if (!resRpc.ok) {
      const errText = await resRpc.text();
      console.error("RPC Falló:", errText);
      throw new Error(`Incremento fallido: ${errText}`);
    }

    // Retornar estado actualizado (opcional, para UI)
    const resCheck = await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=*`, {
      headers: sbHeaders()
    });
    const dataFinal = await resCheck.json();
    
    return new Response(JSON.stringify({ ok: true, uso: dataFinal[0] }), { headers });
