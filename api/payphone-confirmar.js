// ═══════ PLANETS AI: CONFIRMAR PAGO + ACTIVAR PLAN (invisible) ═══════
export const config = { runtime: 'edge' };

const SB = "https://koaojvrtqcowbrphycnb.supabase.co";
const sbHeaders = () => ({
  "apikey": process.env.SUPABASE_SERVICE_KEY,
  "Authorization": "Bearer " + process.env.SUPABASE_SERVICE_KEY,
  "Content-Type": "application/json"
});

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });
  const headers = { 'Content-Type': 'application/json' };

  try {
    const { id, clientTxId } = await req.json();
    if (!id || !clientTxId) return new Response(JSON.stringify({ ok: false }), { status: 400, headers });

    // 1. Confirmar con Payphone (obligatorio < 5 min o se revierte)
    const resConfirm = await fetch("https://pay.payphonetodoesposible.com/api/button/V2/Confirm", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.PAYPHONE_TOKEN,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ id: Number(id), clientTxId: String(clientTxId) })
    });
    const data = await resConfirm.json();

    if (data.statusCode !== 3) {
      return new Response(JSON.stringify({ ok: false, estado: data.transactionStatus || "desconocido" }), { headers });
    }

    // 2. Buscar la intención de pago (y verificar que no esté ya consumada)
    const resPago = await fetch(`${SB}/rest/v1/pagos?client_tx_id=eq.${encodeURIComponent(clientTxId)}&select=*`, { headers: sbHeaders() });
    const pagos = await resPago.json();
    const pago = pagos[0];
    if (!pago) return new Response(JSON.stringify({ ok: false, error: "pago_no_encontrado" }), { headers });
    if (pago.estado === "aprobado") {
      return new Response(JSON.stringify({ ok: true, plan: pago.plan, yaProcesado: true }), { headers });
    }

    // 3. Activar el plan por 30 días (upsert del perfil)
    const hasta = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await fetch(`${SB}/rest/v1/perfiles?on_conflict=user_id`, {
      method: "POST",
      headers: { ...sbHeaders(), "Prefer": "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ user_id: pago.user_id, plan: pago.plan, pagado_hasta: hasta })
    });

    // 4. Marcar el pago como consumado (nunca doble abono)
    await fetch(`${SB}/rest/v1/pagos?client_tx_id=eq.${encodeURIComponent(clientTxId)}`, {
      method: "PATCH",
      headers: { ...sbHeaders(), "Prefer": "return=minimal" },
      body: JSON.stringify({ estado: "aprobado" })
    });

    return new Response(JSON.stringify({ ok: true, plan: pago.plan }), { headers });

  } catch (e) {
    console.error("confirmar:", e);
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers });
  }
}
