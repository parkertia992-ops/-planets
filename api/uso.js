// ═══════ PLANETS AI: CONTADOR GLOBAL EN NUBE ═══════
export const config = { runtime: 'edge' };

const SB_URL = "https://koaojvrtqcowbrphycnb.supabase.co";
const VENTANA_MS = 24 * 60 * 60 * 1000;

function sbHeaders() {
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!key) throw new Error("FALTA SUPABASE_SERVICE_KEY");
  
  return {
    "apikey": key,
    "Authorization": "Bearer " + key,
    "Content-Type": "application/json",
    "Prefer": "return=representation",
    "Accept-Profile": "public",
    "Content-Profile": "public"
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
  } catch { 
    return null; 
  }
}

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };

  try {
    const { accessToken, accion } = await req.json(); 
    
    const user = await getUsuario(accessToken);
    if (!user) {
      console.error("USO ERROR: No autenticado.");
      return new Response(JSON.stringify({ error: "no_auth" }), { status: 401, headers });
    }
    if (accion !== "check") {
  return new Response(JSON.stringify({
    ok: false,
    error: "accion_no_permitida"
  }), {
    status: 400,
    headers
  });
}

    let campo = null;
    if (accion === "add_msg") campo = "mensajes";
    if (accion === "add_img") campo = "imagenes";
    if (accion === "add_link") campo = "enlaces";

    // ── CHECK ──
    if (accion === "check") {
      const lectura = await fetch(
        `${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=*`,
        { headers: sbHeaders() }
      );
      
      if (!lectura.ok) throw new Error(`Lectura fallida: ${await lectura.text()}`);
      
      const arr = await lectura.json();
      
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
        return new Response(JSON.stringify({ 
          ok: true, 
          uso: { user_id: user.id, mensajes: 0, imagenes: 0, enlaces: 0, ancla: new Date().toISOString() } 
        }), { headers });
      }
      
      const uso = arr[0];
      
      if (uso.ancla && Date.now() >= new Date(uso.ancla).getTime() + VENTANA_MS) {
        const nuevoAncla = new Date().toISOString();
        await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}`, {
          method: "PATCH",
          headers: sbHeaders(),
          body: JSON.stringify({ mensajes: 0, imagenes: 0, enlaces: 0, ancla: nuevoAncla })
        });
        uso.mensajes = 0;
        uso.imagenes = 0;
        uso.enlaces = 0;
        uso.ancla = nuevoAncla;
      }
      
      return new Response(JSON.stringify({ ok: true, uso }), { headers });
    }


        // ── CONSUMIR: mensaje + imágenes + links en UN solo viaje, con tope duro ──
    if (accion === "consumir") {
      const body = await req.clone().json().catch(() => ({}));
      const imgs = Math.max(0, Math.min(10, Number(body.imgs) || 0));
      const links = Math.max(0, Math.min(10, Number(body.links) || 0));

      const lectura = await fetch(
        `${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=*`,
        { headers: sbHeaders() }
      );
      if (!lectura.ok) throw new Error(`Lectura fallida: ${await lectura.text()}`);
      const arr = await lectura.json();
      const uso = arr[0] || { mensajes: 0, imagenes: 0, enlaces: 0 };

      // Tope duro EN EL SERVIDOR: aunque el frontend mienta, aquí no pasa
      const LIMITE = 300; // techo absoluto (Galaxia). El plan real lo aplica el frontend.
      const total = (Number(uso.mensajes)||0) + 1 + imgs + links;
      if ((Number(uso.mensajes)||0) >= LIMITE) {
        return new Response(JSON.stringify({ ok: false, error: "limite", uso }), { status: 403, headers });
      }

      const escritura = await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}`, {
        method: "PATCH",
        headers: sbHeaders(),
        body: JSON.stringify({
          mensajes: (Number(uso.mensajes)||0) + 1,
          imagenes: (Number(uso.imagenes)||0) + imgs,
          enlaces:  (Number(uso.enlaces)||0)  + links
        })
      });
      if (!escritura.ok) throw new Error(`Escritura fallida: ${await escritura.text()}`);

      const resFinal = await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=*`, { headers: sbHeaders() });
      const dataFinal = await resFinal.json();
      return new Response(JSON.stringify({ ok: true, uso: dataFinal[0] }), { headers });
    }
    // ── ADD ──
    if (!campo) throw new Error("Acción inválida");

    const lectura = await fetch(
      `${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}&select=${campo}`,
      { headers: sbHeaders() }
    );
    
    if (!lectura.ok) throw new Error(`Lectura fallida: ${await lectura.text()}`);
    
    const arr = await lectura.json();
    const actual = Number(arr[0]?.[campo]) || 0;
       // Tope duro por plan (el frontend puede mentir; el servidor no)
    const topes = { mensajes: 300, imagenes: 80, enlaces: 60 };
    if (actual >= topes[campo]) {
      return new Response(JSON.stringify({ ok: false, error: "limite", uso: arr[0] }), { status: 403, headers });
    }
    const escritura = await fetch(`${SB_URL}/rest/v1/uso_diario?user_id=eq.${user.id}`, {
      method: "PATCH",
      headers: sbHeaders(),
      body: JSON.stringify({ [campo]: actual + 1 })
    });

    if (!escritura.ok) throw new Error(`Escritura fallida: ${await escritura.text()}`);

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
