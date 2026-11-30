// ═══════ PLANETS AI: LÍMITE GLOBAL EN NUBE (mismo en todos los dispositivos) ═══════
let cacheUso = { mensajes: 0, imagenes: 0, enlaces: 0, ancla: null };

function limiteActual() {
  const plan = (typeof window.planUsuario !== "undefined") ? window.planUsuario : "free";
  if (plan === "galaxia") return 300;
  if (plan === "orbita") return 100;
  return 12;
}

// Cargar el uso real desde Supabase al arrancar/login
async function sincronizarUso() {
  if (!usuarioActual) return;
  const r = await pedirPermisoNube("check");
  if (r && r.uso) {
    cacheUso = r.uso;
    pintarChipLimite();
  }
}

function pedirPermisoMensaje() {
  // Verificar contra el CACHE local primero (rápido)
  const LIMITE = limiteActual();
  if (cacheUso.mensajes >= LIMITE) {
    return { ok: false, restantes: 0, reinicio: new Date(cacheUso.ancla).getTime() + 86400000 };
  }
  
  // Pedir permiso REAL a la nube (aquí se gasta el cupo global)
  // Nota: esto es ASÍNCRONO pero sendMessage ya es async, así que podemos esperar
  return { ok: true, pendientes: true }; // flag para que app.js espere confirmación
}

// Versión asíncrona para usar en sendMessage/enviar
async function confirmarGastoMensaje() {
  const r = await pedirPermisoNube("add_msg");
  if (r && r.uso) {
    cacheUso = r.uso;
    pintarChipLimite();
    return { ok: true, restantes: limiteActual() - r.uso.mensajes };
  }
  return { ok: false };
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
  chip.textContent = cacheUso.mensajes + "/" + LIMITE;
  chip.classList.toggle("aviso", cacheUso.mensajes >= LIMITE - 2 && cacheUso.mensajes < LIMITE);
  chip.classList.toggle("agotado", cacheUso.mensajes >= LIMITE);
  if (cacheUso.mensajes >= LIMITE && cacheUso.ancla) {
    const h = new Date(new Date(cacheUso.ancla).getTime() + 86400000).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
    chip.title = "Se reinicia mañana a las " + h;
  } else {
    chip.title = "Mensajes disponibles hoy (global)";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setInterval(sincronizarUso, 60000); // refrescar cada minuto por si cambió en otro lado
});
