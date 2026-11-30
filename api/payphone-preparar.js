// ═══════ PLANETS AI: PREPARAR COBRO PAYPHONE (invisible) ═══════
export const config = { runtime: 'edge' };

const PLANES = {
  orbita:  { monto: 499, nombre: "Plan Órbita · 100 mensajes/día" },
  galaxia: { monto: 999, nombre: "Plan Galaxia · 300 mensajes/día" }
};

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };

  try {
    const { plan, accessToken } = await req.json();
    const elegido = PLANES[plan];
    if (!elegido) return new Response(JSON.stringify({ error: "plan_invalido" }), { status: 400, headers });

    // 1. Verificar QUIÉN es (token de sesión de Supabase, no confiamos en el cliente)
    const resUser = await fetch("https://koaojvrtqcowbrphycnb.supabase.co/auth/v1/user", {
      headers: {
        "apikey": process.env.SUPABASE_SERVICE_KEY,
        "Authorization": "Bearer " + accessToken
      }
    });
    if (!resUser.ok) return new Response(JSON.stringify({ error: "no_autenticado" }), { status: 401, headers });
    const user = await resUser.json();

    // 2. Identificador único de esta transacción
    const clientTxId = (user.id.slice(0, 8) + "-" + Date.now()).slice(0, 50);

    // 3. Registrar la intención de pago (service key, solo servidor)
    await fetch("https://koaojvrtqcowbrphycnb.supabase.co/rest/v1/pagos", {
      method: "POST",
      headers: {
        "apikey": process.env.SUPABASE_SERVICE_KEY,
        "Authorization": "Bearer " + process.env.SUPABASE_SERVICE_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({ client_tx_id: clientTxId, user_id: user.id, plan, estado: "pendiente" })
    });

    // 4. Preparar el cobro real en Payphone (montos en CENTAVOS)
    const resPrepare = await fetch("https://pay.payphonetodoesposible.com/api/button/Prepare", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.PAYPHONE_TOKEN,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: elegido.monto,
        amountWithoutTax: elegido.monto,
        amountWithTax: 0,
        tax: 0,
        clientTransactionId: clientTxId,
        currency: "USD",
        storeId: process.env.PAYPHONE_STORE_ID,
        reference: elegido.nombre,
        responseUrl: "https://planets-five-gamma.vercel.app/pago.html",
        cancellationUrl: "https://planets-five-gamma.vercel.app/",
        lang: "es",
        timeZone: -5
      })
    });

    const data = await resPrepare.json();
    if (!data.payWithCard && !data.payWithPayPhone) {
      return new Response(JSON.stringify({ error: "payphone_fallo" }), { status: 502, headers });
    }

    return new Response(JSON.stringify({
      urlTarjeta: data.payWithCard || null,
      urlPayphone: data.payWithPayPhone || null
    }), { headers });

  } catch (e) {
    console.error("preparar:", e);
    return new Response(JSON.stringify({ error: "server_error" }), { status: 500, headers });
  }
}
