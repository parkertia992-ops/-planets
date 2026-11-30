// ═══════ PLANETS AI: LÍMITE GLOBAL EN NUBE (mismo en todos los dispositivos) ═══════
let cacheUso = { mensajes: 0, imagenes: 0, enlaces: 0, ancla: null };
let sincronizado = false; // Bandera para saber si ya bajamos datos reales

function limiteActual() {
  const plan = (typeof window.planUsuario !== "undefined") ? window.planUsuario : "free";
  if (plan === "galaxia") return 300;
  if (plan === "orbita") return 100;
  return 12;
}

function cuotasAdjuntos() {
  const plan = (typeof window.planUsuario !== "undefined") ? window.planUsuario : "free";
  if (plan === "galaxia") return { imgMsg: 5, imgDia: 80, linkMsg: 5, linkDia: 60 };
  if (plan === "orbita")  return { imgMsg: 5, imgDia: 30, linkMsg: 3, linkDia: 20 };
  return { imgMsg: 5, imgDia: 5, linkMsg: 3, linkDia: 6 };
}

// Cargar el uso real desde Supabase al arrancar/login
async function sincronizarUso() {
  if (!usuarioActual) return;
  try {
    const r = await pedirPermisoNube("check");
    if (r && r.uso) {
      cacheUso = r.uso;
      sincronizado = true; // ← MARCAR ÉXITO: Ya tenemos la verdad
      pintarChipLimite();  
      
      // Notificar a adjuntos.js si está cargado
      if (typeof actualizarCuotasVisibles === "function") actualizarCuotasVisibles();
    }
  } catch (e) {
    console.error("Sync fallo:", e);
    // Si falla la red, mantenemos 'sincronizado' como estaba 
    // (si era true, sigue mostrando lo último conocido; si era false, muestra ...)
  }
}

function pedirPermisoMensaje() {
  // Verificar contra el CACHE local primero (rápido)
  const LIMITE = limiteActual();
  if (cacheUso.mensajes >= LIMITE) {
    return { ok: false, restantes: 0, reinicio: new Date(cacheUso.ancla).getTime() + 86400000 };
  }
  
  // Pedir permiso REAL a la nube (aquí se gasta el cupo global)
  return { ok: true, pendientes: true }; 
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

function puedeSubirImagenes(cantidad) {
  const c = cuotasAdjuntos();
  return (cacheUso.imagenes + cantidad) <= c.imgDia;
}

function puedePegarEnlaces(cantidad) {
  const c = cuotasAdjuntos();
  return (cacheUso.enlaces + cantidad) <= c.linkDia;
}

async function confirmarGastoImagenes(cantidad) {
  for (let i = 0; i < cantidad; i++) {
    const r = await pedirPermisoNube("add_img");
    if (r && r.uso) cacheUso = r.uso;
  }
  pintarChipLimite();
  if (typeof actualizarCuotasVisibles === "function") actualizarCuotasVisibles();
}

async function confirmarGastoEnlaces(cantidad) {
  for (let i = 0; i < cantidad; i++) {
    const r = await pedirPermisoNube("add_link");
    if (r && r.uso) cacheUso = r.uso;
  }
  pintarChipLimite();
  if (typeof actualizarCuotasVisibles === "function") actualizarCuotasVisibles();
}

function pintarChipLimite() {
  const LIMITE = limiteActual();
  let chip = document.getElementById("chipLimite");
  
  // Crear chip si no existe
  if (!chip) {
    chip = document.createElement("div");
    chip.id = "chipLimite";
    const barra = document.querySelector(".input-bar");
    if (barra) barra.appendChild(chip);
  }

  // ═══ BLINDAJE ANTI-RESET ═══
  // Si aún NO hemos bajado los datos reales de Supabase, mostrar cargando (...)
  if (!sincronizado && usuarioActual) {
    chip.textContent = ".../" + LIMITE;
    chip.classList.add("cargando-limite");
    return; // Sale aquí, no toca cacheUso
  }
  
  // Una vez sincronizado, usa los datos reales
  chip.textContent = cacheUso.mensajes + "/" + LIMITE;
  chip.classList.remove("cargando-limite");
  
  // Estilos de aviso/agotado solo si ya sabemos la verdad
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
