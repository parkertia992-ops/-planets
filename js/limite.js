// ═══════ PLANETS AI: LÍMITE DINÁMICO SEGÚN PLAN (12 / 50 / 200 por 24h) ═══════
const VENTANA_MS = 24 * 60 * 60 * 1000;

function limiteActual() {
  const plan = (typeof window.planUsuario !== "undefined") ? window.planUsuario : "free";
  if (plan === "galaxia") return 300;
  if (plan === "orbita") return 100;
  return 12;
}

function claveLimite() {
  const uid = (typeof usuarioActual !== "undefined" && usuarioActual) ? usuarioActual.id : "invitado";
  return "planets_limite_" + uid;
}

function leerLimite() {
  try {
    const raw = localStorage.getItem(claveLimite());
    if (!raw) return { usados: 0, ancla: null };
    const e = JSON.parse(raw);
    if (e.ancla && Date.now() >= e.ancla + VENTANA_MS) return { usados: 0, ancla: null };
    return e;
  } catch { return { usados: 0, ancla: null }; }
}

function guardarLimite(e) {
  localStorage.setItem(claveLimite(), JSON.stringify(e));
}

function pedirPermisoMensaje() {
  const LIMITE = limiteActual();
  const e = leerLimite();
  if (e.usados >= LIMITE) {
    return { ok: false, restantes: 0, reinicio: e.ancla + VENTANA_MS };
  }
  e.usados++;
  if (!e.ancla) e.ancla = Date.now();
  guardarLimite(e);
  pintarChipLimite();
  return { ok: true, restantes: LIMITE - e.usados, reinicio: e.ancla + VENTANA_MS };
}

function pintarChipLimite() {
  const LIMITE = limiteActual();
  let chip = document.getElementById("chipLimite");
  if (!chip) {
    chip = document.createElement("div");
    chip.id = "chipLimite";
    const barra = document.querySelector(".input-bar");
    if (barra) barra.appendChild(chip);
  }
  const e = leerLimite();
  chip.textContent = e.usados + "/" + LIMITE;
  chip.classList.toggle("aviso", e.usados >= LIMITE - 2 && e.usados < LIMITE);
  chip.classList.toggle("agotado", e.usados >= LIMITE);
  if (e.usados >= LIMITE && e.ancla) {
    const h = new Date(e.ancla + VENTANA_MS).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
    chip.title = "Se reinicia mañana a las " + h;
  } else {
    chip.title = "Mensajes disponibles hoy";
  }
}

setInterval(pintarChipLimite, 30000);
document.addEventListener("DOMContentLoaded", pintarChipLimite);
