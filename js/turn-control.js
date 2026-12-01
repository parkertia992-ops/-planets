// ═══════════════════════════════════════════════
// TURN CONTROL — INTEGRIDAD Y REGISTRO DE TURNOS
// ═══════════════════════════════════════════════

async function registrarTurnoCompleto() {
  if (!usuarioActual) return { ok: true, omitido: true };

  const resultado = await pedirPermisoNube("add_msg");

  if (!resultado?.ok) {
    console.error("TURN CONTROL: no se pudo registrar el turno.", resultado);
    return { ok: false, error: resultado?.error || "registro_fallido" };
  }

  const uso = resultado.uso || {};
  const usados = Number(uso.mensajes) || 0;
  const limite = obtenerLimitePlan();

  pintarChipVisual(usados, limite);

  return { ok: true, uso };
}
