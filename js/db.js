// ═══════ PLANETS AI: SUPABASE (AUTH + CONVERSACIONES) ═══════
const SUPABASE_URL = "https://koaojvrtqcowbrphycnb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ENB1UWA5SCbEp_m_QvJ6Tg_7bmSfsIw";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true }
});

let usuarioActual = null;
let conversacionActualId = null;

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

// ═══════ LOGIN CON GOOGLE ═══════
async function entrarConGoogle() {
  const { error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin + "/" } // vuelve a tu app después del login
  });
  if (error) console.error("Google:", error);
}

async function salir() {
  await db.auth.signOut({ scope: "local" }); // solo este dispositivo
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
    if (bonito) titulo = bonito;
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
  }
  if (typeof pintarSidebar === "function") pintarSidebar();
}

async function borrarConversacion(id) {
  const { error } = await db.from("conversations").delete().eq("id", id);
  if (error) console.error("borrar:", error);
  if (conversacionActualId === id) conversacionActualId = null;
  if (typeof pintarSidebar === "function") pintarSidebar();
}

// ── Grok bautiza el chat con un nombre corto ──
async function generarTitulo(primerMensaje, primeraRespuesta) {
  try {
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + API_KEY },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: "Genera un título de máximo 5 palabras para esta conversación. Resume el tema central, no repitas la pregunta literal. Sin comillas, sin punto final, sin emojis. Responde SOLO el título, nada más." },
          { role: "user", content: "Usuario: " + primerMensaje.slice(0, 300) + "\n\nIA: " + (primeraRespuesta || "").slice(0, 300) }
        ],
        max_tokens: 20,
        temperature: 0.3
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    let titulo = (data.choices[0].message.content || "").trim()
      .replace(/^["'«]+|["'»]+$/g, "")
      .replace(/[.\s]+$/, "")
      .slice(0, 60);
    return titulo || null;
  } catch { return null; }
}
