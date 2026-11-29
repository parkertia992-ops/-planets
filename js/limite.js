// ═══════ PLANETS AI: LÍMITE DE 12 MENSAJES / 24H EXACTAS ═══════
const LIMITE_MENSAJES = 12;
const VENTANA_MS = 24 * 60 * 60 * 1000; // 24 horas exactas

function claveLimite() {
  const uid = (typeof usuarioActual !== "undefined" && usuarioActual) ? usuarioActual.id : "invitado";
  return "planets_limite_" + uid;
}

function leerLimite() {
  try {
    const raw = localStorage.getItem(claveLimite());
    if (!raw) return { usados: 0, ancla: null };
    const e = JSON.parse(raw);
    // ¿La ventana ya venció? Reiniciar exacto a las 24h del ancla
    if (e.ancla && Date.now() >= e.ancla + VENTANA_MS) {
      return { usados: 0, ancla: null };
    }
    return e;
  } catch { return { usados: 0, ancla: null }; }
}

function guardarLimite(e) {
  localStorage.setItem(claveLimite(), JSON.stringify(e));
}

// Devuelve { ok, restantes, reinicio } — llamar ANTES de sendMessage
function pedirPermisoMensaje() {
  const e = leerLimite();
  if (e.usados >= LIMITE_MENSAJES) {
    return { ok: false, restantes: 0, reinicio: e.ancla + VENTANA_MS };
  }
  e.usados++;
  if (!e.ancla) e.ancla = Date.now(); // el primer mensaje ancla la ventana
  guardarLimite(e);
  pintarChipLimite();
  return { ok: true, restantes: LIMITE_MENSAJES - e.usados, reinicio: e.ancla + VENTANA_MS };
}

// ── Chip visual junto al input ──
function pintarChipLimite() {
  let chip = document.getElementById("chipLimite");
  if (!chip) {
    chip = document.createElement("div");
    chip.id = "chipLimite";
    const barra = document.querySelector(".input-bar");
    if (barra) barra.appendChild(chip);
  }
  const e = leerLimite();
  chip.textContent = e.usados + "/" + LIMITE_MENSAJES;
  chip.classList.toggle("aviso", e.usados >= 10 && e.usados < LIMITE_MENSAJES);
  chip.classList.toggle("agotado", e.usados >= LIMITE_MENSAJES);
  if (e.usados >= LIMITE_MENSAJES && e.ancla) {
    const h = new Date(e.ancla + VENTANA_MS).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
    chip.title = "Se reinicia mañana a las " + h;
  } else {
    chip.title = "Mensajes disponibles hoy";
  }
}

// Revisar cada 30s: si la ventana vence estando idle, el chip se actualiza solo
setInterval(pintarChipLimite, 30000);
document.addEventListener("DOMContentLoaded", pintarChipLimite);