// ═══════ PLANETS AI: SUPABASE (AUTH + CONVERSACIONES) ═══════
const SUPABASE_URL = "https://koaojvrtqcowbrphycnb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ENB1UWA5SCbEp_m_QvJ6Tg_7bmSfsIw";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true }
});

var usuarioActual = null;
var conversacionActualId = null;

// ═══ Persistencia de la conversación activa entre recargas ═══
function claveConvActiva() {
  const uid = (usuarioActual && usuarioActual.id) ? usuarioActual.id : "invitado";
  return "planets_conv_activa_" + uid;
}
function guardarConvActiva(id) {
  if (!id) return;
  try { localStorage.setItem(claveConvActiva(), id); } catch {}
}
function leerConvActiva() {
  try { return localStorage.getItem(claveConvActiva()) || null; } catch { return null; }
}
function borrarConvActiva() {
  try { localStorage.removeItem(claveConvActiva()); } catch {}
}

// ── AUTH ──
async function registrar(email, password) {
  const { data, error } = await db.auth.signUp({ email, password });
  if (error) throw error;
  return data; // si session es null -> hay que confirmar correo
}

async function entrar(email, password) {
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function salir() {
  await db.auth.signOut({ scope: "local" });
}

// ── CONVERSACIONES ──
async function listarConversaciones() {
  const { data, error } = await db
    .from("conversations")
    .select("id, titulo, planeta, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) { console.error("listar:", error); return []; }
  return data || [];
}

async function cargarConversacion(id) {
  const { data, error } = await db
    .from("conversations")
    .select("*")
    .eq("id", id)
    .single();
  if (error) { console.error("cargar:", error); return null; }
  return data;
}

async function guardarConversacion(mensajesSinSystem, planetaNombre) {
  if (!usuarioActual || mensajesSinSystem.length === 0) return;
  // Título provisional mientras Grok piensa el definitivo
  let titulo = (mensajesSinSystem.find(m => m.role === "user")?.content || "Nueva conversación")
    .slice(0, 60);

  // Solo en la PRIMERA respuesta completa: pedirle a Grok el nombre del chat
  const esPrimerTurno = mensajesSinSystem.filter(m => m.role === "user").length === 1
    && mensajesSinSystem.some(m => m.role === "assistant");
  if (esPrimerTurno && !conversacionActualId) {
    const primero = mensajesSinSystem.find(m => m.role === "user").content;
    const respuesta = mensajesSinSystem.find(m => m.role === "assistant").content;
    const bonito = await generarTitulo(primero, respuesta);
   if (bonito) {
  const titulosExistentes = await listarConversaciones();

  const normalizar = s =>
    s.toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

  const buscado = normalizar(bonito);

  const coincidencias = titulosExistentes.filter(
    c => normalizar(c.titulo) === buscado
  );

    titulo = coincidencias.length > 0
    ? `${bonito} (${coincidencias.length + 1})`
    : bonito;
  }
  }

  const fila = {
    user_id: usuarioActual.id,
    titulo,
    planeta: planetaNombre,
    mensajes: mensajesSinSystem,
    updated_at: new Date().toISOString()
  };
  if (conversacionActualId) {
    const { error } = await db.from("conversations")
      .update(fila).eq("id", conversacionActualId);
    if (error) console.error("update:", error);
  } else {
        const { data, error } = await db.from("conversations")
      .insert(fila).select("id").single();
    if (error) { console.error("insert:", error); return; }
    conversacionActualId = data.id;
    guardarConvActiva(data.id); // ← NUEVA LÍNEA: persistir al crear chat
  }
  if (typeof pintarSidebar === "function") pintarSidebar();
}
// Guardar los textos largos en la misma conversación y cuenta.
async function guardarBorradoresConversacion(borradores, planetaNombre) {
  if (!usuarioActual) return;

  const fila = {
    borradores: Array.isArray(borradores) ? borradores : [],
    updated_at: new Date().toISOString()
  };

  if (conversacionActualId) {
    const { error } = await db
      .from("conversations")
      .update(fila)
      .eq("id", conversacionActualId)
      .eq("user_id", usuarioActual.id);

    if (error) console.error("Error guardando borradores:", error);
    return;
  }

  if (!fila.borradores.length) return;

  const titulo = String(fila.borradores[0])
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60) || "Borrador";

  const { data, error } = await db
    .from("conversations")
    .insert({
      user_id: usuarioActual.id,
      titulo,
      planeta: planetaNombre,
      mensajes: [],
      borradores: fila.borradores,
      updated_at: fila.updated_at
    })
    .select("id")
    .single();

  if (error) {
    console.error("Error creando borrador:", error);
    return;
  }

  conversacionActualId = data.id;
  guardarConvActiva(data.id);

  if (typeof pintarSidebar === "function") pintarSidebar();
}
async function borrarConversacion(id) {
  const { error } = await db.from("conversations").delete().eq("id", id);
  if (error) console.error("borrar:", error);
  if (conversacionActualId === id) conversacionActualId = null;
  if (typeof pintarSidebar === "function") pintarSidebar();
}

// ── El backend bautiza el chat con un nombre corto ──
async function generarTitulo(primerMensaje, primeraRespuesta) {
  try {
    const res = await fetch("/api/titulo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ primero: primerMensaje, respuesta: primeraRespuesta })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.titulo || null;
  } catch { return null; }
}

async function restaurarUltimaConv() {
  if (!usuarioActual) return;

  let idGuardado = leerConvActiva();

  try {
    // Si este dispositivo no conoce la conversación,
    // buscar la última que tenga borradores guardados.
    if (!idGuardado) {
      const { data, error } = await db
        .from("conversations")
        .select("id")
        .eq("user_id", usuarioActual.id)
        .not("borradores", "eq", "[]")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (data) idGuardado = data.id;
    }

    if (!idGuardado) return;

    if (typeof mostrarSkeletonConversacion === "function") {
      mostrarSkeletonConversacion();
    }

    const conv = await cargarConversacion(idGuardado);

    if (
      conv &&
      (
        (Array.isArray(conv.mensajes) && conv.mensajes.length > 0) ||
        (Array.isArray(conv.borradores) && conv.borradores.length > 0)
      )
    ) {
      if (typeof abrirConversacion === "function") {
        await abrirConversacion(idGuardado);
      }
    } else {
      borrarConvActiva();

      if (typeof mostrarBienvenida === "function") {
        mostrarBienvenida();
      }
    }
  } catch (error) {
    console.error("Error restaurando conversación:", error);
    borrarConvActiva();
  }
}
// ═══ Helper para llamar al contador en nube ═══
async function pedirPermisoNube(accion) {
  if (!usuarioActual) return { ok: false, error: "no_user" };
  try {
    const { data: { session } } = await db.auth.getSession();
    if (!session || !session.access_token) return { ok: false, error: "no_session" };
    
    const res = await fetch("/api/uso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        accessToken: session.access_token, 
        accion 
      })
    });
    
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } catch (e) {
    console.error("pedirPermisoNube fail:", e);
    return { ok: false, error: e.message };
  }
}

// ═══════ FUNCIONES DE SOPORTE PARA LÍMITES (requeridas por app.js) ═══════

/** Obtiene el límite de mensajes según el plan actual */
function obtenerLimitePlan() {
  const plan = (typeof window.planUsuario !== "undefined") ? window.planUsuario : "free";
  if (plan === "galaxia") return 300;
  if (plan === "orbita") return 100;
  return 12; // Free por defecto
}

/** Constante de ventana temporal (24 horas en ms) */
const VENTANA_MS = 24 * 60 * 60 * 1000;

/** Actualiza el chip visual junto al botón de enviar */
function actualizarContadorUI(usado, limite) {
  // Buscamos el elemento donde muestras "X/Y". 
  // Si usas un ID específico como #chipLimite, cámbialo aquí.
  let chip = document.getElementById("chipLimite");
  
  // Si no existe, lo creamos dinámicamente dentro de la barra de inputs
  if (!chip) {
    chip = document.createElement("div");
    chip.id = "chipLimite";
    chip.style.cssText = "font-size:12px; color:#aaa; margin-right:8px; white-space:nowrap;";
    
    const barraInput = document.querySelector(".input-bar");
    if (barraInput) {
      // Insertarlo ANTES del botón de enviar o dentro del contenedor flexible
      barraInput.insertBefore(chip, barraInput.firstChild);
    }
  }
  
  // Pintar los números
  chip.textContent = `${usado}/${limite}`;
  
  // Estilos condicionales
  if (usado >= limite) {
    chip.style.color = "#ff4d4d"; // Rojo agotado
    chip.title = "Límite alcanzado. Se reinicia mañana.";
  } else if (usado >= limite - 2) {
    chip.style.color = "#ffc145"; // Ámbar aviso
    chip.title = "Te quedan pocos mensajes hoy.";
  } else {
    chip.style.color = "#9D4EDD"; // Violeta normal
    chip.title = "Mensajes disponibles hoy.";
  }
}

