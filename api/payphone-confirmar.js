// ═══════ PLANETS AI: CONFIRMAR PAGO + ACTIVAR PLAN ═══════
export const config = { runtime: 'edge' };

const SB = "https://koaojvrtqcowbrphycnb.supabase.co";

function sbHeaders() {
  const key = process.env.SUPABASE_SERVICE_KEY;

  return {
    "apikey": key,
    "Authorization": "Bearer " + key,
    "Content-Type": "application/json",
    "Accept-Profile": "public",
    "Content-Profile": "public"
  };
}

const PLANES = {
  orbita: 499,
  galaxia: 999
};

export default async function handler(req) {
  if (req.method !== "POST") {
    return new Response("Solo POST", { status: 405 });
  }

  const headers = { "Content-Type": "application/json" };

  try {
    const body = await req.json();
    const id = Number(body.id);
    const clientTxId = String(body.clientTxId || "");

    if (!Number.isSafeInteger(id) || id <= 0 || !clientTxId || clientTxId.length > 50) {
      return new Response(JSON.stringify({
        ok: false,
        error: "datos_invalidos"
      }), { status: 400, headers });
    }

    // 1. Consultar el pago registrado en nuestra base de datos
    const resPago = await fetch(
      `${SB}/rest/v1/pagos?client_tx_id=eq.${encodeURIComponent(clientTxId)}&select=id,client_tx_id,user_id,plan,estado,monto_centavos,moneda,payphone_transaction_id`,
      { headers: sbHeaders() }
    );

    if (!resPago.ok) {
      console.error("Error leyendo pago:", await resPago.text());
      throw new Error("No se pudo consultar el pago");
    }

    const pagos = await resPago.json();
    const pago = pagos[0];

    if (!pago) {
      return new Response(JSON.stringify({
        ok: false,
        error: "pago_no_encontrado"
      }), { status: 404, headers });
    }

   const planValido =
  typeof pago.plan === "string" &&
  Object.prototype.hasOwnProperty.call(PLANES, pago.plan);

const montoEsperado = planValido
  ? PLANES[pago.plan]
  : null;

if (
  !planValido ||
  Number(pago.monto_centavos) !== montoEsperado ||
  pago.moneda !== "USD"
) {
      console.error("Datos internos del pago no válidos:", pago.id);
      return new Response(JSON.stringify({
        ok: false,
        error: "pago_invalido"
      }), { status: 409, headers });
    }

    // 2. Si ya fue aprobado, no volver a consultar ni activar el plan
    if (pago.estado === "aprobado") {
      return new Response(JSON.stringify({
        ok: true,
        plan: pago.plan,
        yaProcesado: true
      }), { headers });
    }

    if (pago.estado !== "pendiente") {
      return new Response(JSON.stringify({
        ok: false,
        error: "pago_no_pendiente"
      }), { status: 409, headers });
    }

    // 3. Confirmar directamente con Payphone
    const resConfirm = await fetch(
      "https://pay.payphonetodoesposible.com/api/button/V2/Confirm",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + process.env.PAYPHONE_TOKEN,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id,
          clientTxId
        })
      }
    );

    const data = await resConfirm.json().catch(() => ({}));

    if (!resConfirm.ok) {
      console.error("Payphone Confirm falló:", data);
      return new Response(JSON.stringify({
        ok: false,
        error: "confirmacion_payphone_fallida"
      }), { status: 502, headers });
    }

    // 4. Validar todos los datos devueltos por Payphone
    const transactionId = Number(data.transactionId);

    const pagoValido =
      data.statusCode === 3 &&
      String(data.clientTransactionId) === clientTxId &&
      Number(data.amount) === montoEsperado &&
      data.currency === "USD" &&
      Number.isSafeInteger(transactionId) &&
      transactionId > 0;

    if (!pagoValido) {
      console.error("Respuesta de Payphone no coincide:", {
        statusCode: data.statusCode,
        clientTransactionId: data.clientTransactionId,
        amount: data.amount,
        currency: data.currency,
        transactionId: data.transactionId
      });

      return new Response(JSON.stringify({
        ok: false,
        estado: data.transactionStatus || "no_verificado",
        error: "pago_no_validado"
      }), { status: 409, headers });
    }

    // 5. Activar el plan y aprobar el pago en una sola transacción SQL
    const resActivar = await fetch(`${SB}/rest/v1/rpc/planets_confirmar_pago`, {
      method: "POST",
      headers: sbHeaders(),
      body: JSON.stringify({
        p_client_tx_id: clientTxId,
        p_payphone_transaction_id: transactionId
      })
    });

    const resultado = await resActivar.json().catch(() => null);

    if (!resActivar.ok) {
      console.error("Error activando pago:", resultado);
      throw new Error("No se pudo activar el plan");
    }

    if (!resultado || resultado.ok !== true) {
      return new Response(JSON.stringify({
        ok: false,
        error: resultado?.error || "activacion_no_confirmada"
      }), { status: 409, headers });
    }

  return new Response(JSON.stringify({
  ok: true,
  plan: resultado.plan || pago.plan,
  yaProcesado: resultado.already_processed === true
}), { headers });

  } catch (e) {
    console.error("confirmar:", e);
    return new Response(JSON.stringify({
      ok: false,
      error: "server_error"
    }), { status: 500, headers });
  }
}
