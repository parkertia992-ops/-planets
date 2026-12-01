// ═══════════════════════════════════════════════
// TURN CONTROL — INTEGRIDAD Y REGISTRO DE TURNOS
// ═══════════════════════════════════════════════

async function registrarTurnoCompleto() {
  if (!usuarioActual) {
    return { ok: false, error: "no_user" };
  }

  const resultado = await pedirPermisoNube("check");

  if (!resultado?.ok) {
    console.error("TURN CONTROL: no se pudo actualizar el contador.", resultado);
    return {
      ok: false,
      error: resultado?.error || "consulta_fallida"
    };
  }

  const uso = resultado.uso || {};

  const usados = Number(uso.mensajes) || 0;
  const limite = obtenerLimitePlan();

  if (typeof cacheUso !== "undefined") {
    cacheUso.imagenes = Number(uso.imagenes) || 0;
    cacheUso.enlaces = Number(uso.enlaces) || 0;
  }

  pintarChipVisual(usados, limite);

  return { ok: true, uso };
}
