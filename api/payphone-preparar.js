// ═══════ PLANETS AI: PREPARAR COBRO PAYPHONE (invisible) ═══════
export const config = { runtime: 'edge' };

const PLANES = {
  orbita:  { monto: 499, nombre: "Plan Órbita · 100 mensajes/día" },
  galaxia: { monto: 999, nombre: "Plan Galaxia · 300 mensajes/día" }
};

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };
  if (
  !process.env.SUPABASE_SERVICE_KEY ||
  !process.env.PAYPHONE_TOKEN
) {
  console.error("Faltan credenciales de Supabase o Payphone.");

  return new Response(
    JSON.stringify({ error: "configuracion_pago_incompleta" }),
    { status: 500, headers }
  );
}

  try {
    const { plan, accessToken } = await req.json();
    if (typeof accessToken !== "string" || !accessToken.trim()) {
  return new Response(
    JSON.stringify({ error: "no_autenticado" }),
    { status: 401, headers }
  );
}
   if (
  typeof plan !== "string" ||
  !Object.prototype.hasOwnProperty.call(PLANES, plan)
) {
  return new Response(
    JSON.stringify({ error: "plan_invalido" }),
    { status: 400, headers }
  );
}

const elegido = PLANES[plan];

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
    const clientTxId = crypto.randomUUID();

    // 3. Registrar la intención de pago antes de abrir Payphone
    const resPago = await fetch("https://koaojvrtqcowbrphycnb.supabase.co/rest/v1/pagos", {
      method: "POST",
      headers: {
        "apikey": process.env.SUPABASE_SERVICE_KEY,
        "Authorization": "Bearer " + process.env.SUPABASE_SERVICE_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
        "Accept-Profile": "public",
        "Content-Profile": "public"
      },
      body: JSON.stringify({
        client_tx_id: clientTxId,
        user_id: user.id,
        plan,
        estado: "pendiente",
        monto_centavos: elegido.monto,
        moneda: "USD"
      })
    });

    if (!resPago.ok) {
      console.error("No se pudo registrar el pago:", await resPago.text());
      return new Response(JSON.stringify({ error: "registro_pago_fallido" }), {
        status: 500,
        headers
      });
    }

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

        const data = await resPrepare.json().catch(() => ({}));

  if (!resPrepare.ok || (!data.payWithCard && !data.payWithPayPhone)) {
  console.error("Payphone Prepare falló:", data);

  // Payphone respondió que no pudo preparar el formulario.
  // Esta intención ya no debe permanecer como pendiente.
  const resEstado = await fetch(
    `https://koaojvrtqcowbrphycnb.supabase.co/rest/v1/pagos?client_tx_id=eq.${encodeURIComponent(clientTxId)}`,
    {
      method: "PATCH",
      headers: {
        "apikey": process.env.SUPABASE_SERVICE_KEY,
        "Authorization": "Bearer " + process.env.SUPABASE_SERVICE_KEY,
        "Content-Type": "application/json",
        "Accept-Profile": "public",
        "Content-Profile": "public",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        estado: "fallido"
      })
    }
  );

  if (!resEstado.ok) {
    console.error(
      "No se pudo actualizar el estado del pago:",
      await resEstado.text()
    );
  }

  return new Response(
    JSON.stringify({ error: "payphone_fallo" }),
    { status: 502, headers }
  );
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
