// ═══════ PLANETS AI: LÍMITES GLOBALES EN NUBE (mensajes + adjuntos) ═══════
let cacheUso = { mensajes: 0, imagenes: 0, enlaces: 0, ancla: null };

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

// Sincronizar desde Supabase (llamar al login y cada minuto)

async function sincronizarUso() {
  if (!usuarioActual) return;
  try {
    const r = await pedirPermisoNube("check");
    if (r && r.uso) {
      cacheUso = r.uso;
      sincronizado = true; // ← MARCAR ÉXITO: Ya tenemos la verdad
      pintarChipLimite();  // Ahora sí pinta los números reales
      
      // Notificar a adjuntos.js si está cargado
      if (typeof actualizarCuotasVisibles === "function") actualizarCuotasVisibles();
    }
  } catch (e) {
    console.error("Sync fallo:", e);
    // Si falla la red, mantenemos 'sincronizado' como estaba 
    // (si era true, sigue mostrando lo último conocido; si era false, muestra ...)
  }
}

// ── MENSAJES ──
function pedirPermisoMensaje() {
  const LIMITE = limiteActual();
  if (cacheUso.mensajes >= LIMITE) {
    return { ok: false, reinicio: new Date(cacheUso.ancla).getTime() + 86400000 };
  }
  return { ok: true };
}

async function confirmarGastoMensaje() {
  const r = await pedirPermisoNube("add_msg");
  if (r && r.uso) {
    cacheUso = r.uso;
    pintarChipLimite();
    return { ok: true };
  }
  return { ok: false };
}

// ── IMÁGENES Y ENLACES ──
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

// ── CHIP VISUAL ──
let sincronizado = false; // ← NUEVA BANDERA GLOBAL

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
  // NUNCA mostrar 0/X prematuramente.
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

// ═══ ARRANQUE INTELIGENTE: esperar sesión + sincronizar inmediatamente ═══
function iniciarSistemaLimites() {
  // Si ya hay usuario logueado, sincronizar YA
  if (typeof usuarioActual !== "undefined" && usuarioActual) {
    sincronizarUso().then(() => {
      // Forzar repintado inmediato tras sync exitoso
      pintarChipLimite();
      
      // Segundo intento a los 2 segundos por si hubo latencia red
      setTimeout(sincronizarUso, 2000);
    });
  } else {
    // No hay usuario aún: escuchar evento auth para disparar sync
    const checkAuth = setInterval(() => {
      if (typeof usuarioActual !== "undefined" && usuarioActual) {
        clearInterval(checkAuth);
        sincronizarUso().then(pintarChipLimite);
        setTimeout(sincronizarUso, 2000); // Retry preventivo
      }
    }, 500); // Chequear cada medio segundo
    
    // Detener chequeo infinito después de 10 segundos
    setTimeout(() => clearInterval(checkAuth), 10000);
  }
  
  // Refresco periódico cada minuto (para cambios remotos)
  setInterval(sincronizarUso, 60000);
}

// Ejecutar al DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciarSistemaLimites);
} else {
  iniciarSistemaLimites();
}
