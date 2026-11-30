// ═══════ PLANETS AI: SOPORTE PRIORITARIO (solo premium, correo invisible) ═══════
export const config = { runtime: 'edge' };

const SB = "https://koaojvrtqcowbrphycnb.supabase.co";

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };

  try {
    const { mensaje, accessToken } = await req.json();
    if (!mensaje || mensaje.trim().length < 5) {
      return new Response(JSON.stringify({ ok: false, error: "mensaje_corto" }), { status: 400, headers });
    }

    // 1. ¿Quién eres? (verificar sesión real)
    const resUser = await fetch(SB + "/auth/v1/user", {
      headers: {
        "apikey": process.env.SUPABASE_SERVICE_KEY,
        "Authorization": "Bearer " + accessToken
      }
    });
    if (!resUser.ok) return new Response(JSON.stringify({ ok: false, error: "no_autenticado" }), { status: 401, headers });
    const user = await resUser.json();

    // 2. ¿Eres premium vigente? (nadie gratis usa el soporte prioritario)
    const resPerfil = await fetch(`${SB}/rest/v1/perfiles?user_id=eq.${user.id}&select=plan,pagado_hasta`, {
      headers: {
        "apikey": process.env.SUPABASE_SERVICE_KEY,
        "Authorization": "Bearer " + process.env.SUPABASE_SERVICE_KEY
      }
    });
    const perfiles = await resPerfil.json();
    const perfil = perfiles[0];
    const esPremium = perfil && perfil.plan !== "free" && perfil.pagado_hasta && new Date(perfil.pagado_hasta) > new Date();
    if (!esPremium) {
      return new Response(JSON.stringify({ ok: false, error: "no_premium" }), { status: 403, headers });
    }

    // 3. Enviar el correo (tu dirección vive SOLO aquí, jamás en el navegador)
    const nombrePlan = perfil.plan === "galaxia" ? "GALAXIA 🌌" : "ÓRBITA ✦";
    const resEmail = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "Planets AI Soporte <onboarding@resend.dev>",
        to: ["parkertia992@gmail.com"],
        reply_to: user.email,
        subject: `[Soporte ${nombrePlan}] ${user.email}`,
        text: `Plan: ${perfil.plan}\nUsuario: ${user.email}\nID: ${user.id}\nFecha: ${new Date().toISOString()}\n\nMensaje:\n${mensaje.trim().slice(0, 3000)}`
      })
    });

    if (!resEmail.ok) {
      const err = await resEmail.text();
      console.error("resend:", err);
      return new Response(JSON.stringify({ ok: false, error: "envio_fallo" }), { status: 502, headers });
    }

    return new Response(JSON.stringify({ ok: true }), { headers });

  } catch (e) {
    console.error("soporte:", e);
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers });
  }
}
