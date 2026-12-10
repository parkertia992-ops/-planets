
var chat = document.getElementById("chat");
const listaConv = document.getElementById("listaConversaciones");
const authOverlay = document.getElementById("authOverlay");
const authEmail = document.getElementById("authEmail");
const authPass = document.getElementById("authPass");
const authBtn = document.getElementById("authBtn");
const authToggle = document.getElementById("authToggle");
const authMsg = document.getElementById("authMsg");
const userEmailSpan = document.getElementById("userEmail");
let modoRegistro = false;

// ── Pintar la lista ──
async function pintarSidebar() {
  if (!usuarioActual || !listaConv) return;
  const convs = await listarConversaciones();
  listaConv.innerHTML = "";
  if (!convs.length) {
    listaConv.innerHTML = '<div class="conv-vacia">Aún no hay conversaciones</div>';
    return;
  }
  for (const c of convs) {
    const item = document.createElement("div");
    item.className = "conv-item" + (c.id === conversacionActualId ? " activa" : "");
    item.innerHTML = `<span class="conv-titulo"></span><button class="conv-borrar" title="Borrar">×</button>`;
    const spanTitulo = item.querySelector(".conv-titulo");
    spanTitulo.textContent = c.titulo;

    item.addEventListener("click", (e) => {
      if (e.target.closest(".conv-borrar") || e.target.closest(".conv-rename")) return;
      abrirConversacion(c.id);
    });

    item.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      mostrarMenuConv(e.clientX, e.clientY, c, item, spanTitulo);
    });

    item.querySelector(".conv-borrar").addEventListener("click", async (e) => {
      e.stopPropagation();
      await borrarConversacion(c.id);
      if (conversacionActualId === null && typeof nuevaConversacion === "function") nuevaConversacion();
    });

    listaConv.appendChild(item);
  }
}

// ═══════ MENÚ CONTEXTUAL DE CONVERSACIONES ═══════
let menuConv = null;

function cerrarMenuConv() {
  if (menuConv) { menuConv.remove(); menuConv = null; }
}

function mostrarMenuConv(x, y, conv, item, spanTitulo) {
  cerrarMenuConv();
  menuConv = document.createElement("div");
  menuConv.className = "conv-menu";
  menuConv.innerHTML = `
    <button class="conv-menu-item" data-accion="renombrar">✎ Renombrar</button>
    <button class="conv-menu-item peligro" data-accion="eliminar">🗑 Eliminar</button>
  `;
  document.body.appendChild(menuConv);

  const r = menuConv.getBoundingClientRect();
  menuConv.style.left = Math.min(x, window.innerWidth - r.width - 8) + "px";
  menuConv.style.top = Math.min(y, window.innerHeight - r.height - 8) + "px";

  menuConv.addEventListener("click", async (e) => {
    const btn = e.target.closest(".conv-menu-item");
    if (!btn) return;
    e.stopPropagation();
    const accion = btn.dataset.accion;
    cerrarMenuConv();

    if (accion === "eliminar") {
      await borrarConversacion(conv.id);
      if (conversacionActualId === null && typeof nuevaConversacion === "function") nuevaConversacion();
      return;
    }

    if (accion === "renombrar") {
      if (item.querySelector(".conv-rename")) return;
      const input = document.createElement("input");
      input.className = "conv-rename";
      input.value = conv.titulo;
      spanTitulo.replaceWith(input);
      input.focus();
      input.select();

      let cerrado = false;
      const guardar = async () => {
        if (cerrado) return;
        cerrado = true;
        const nuevo = input.value.trim().slice(0, 60) || conv.titulo;
        if (nuevo !== conv.titulo) {
          await db.from("conversations").update({ titulo: nuevo }).eq("id", conv.id);
        }
        pintarSidebar();
      };
      input.addEventListener("blur", guardar);
      input.addEventListener("keydown", (ev) => {
        ev.stopPropagation();
        if (ev.key === "Enter") input.blur();
        if (ev.key === "Escape") { input.value = conv.titulo; input.blur(); }
      });
      input.addEventListener("click", (ev) => ev.stopPropagation());
      input.addEventListener("contextmenu", (ev) => ev.stopPropagation());
    }
  });
}

document.addEventListener("click", (e) => {
  if (menuConv && !e.target.closest(".conv-menu")) cerrarMenuConv();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarMenuConv(); });
document.addEventListener("scroll", cerrarMenuConv, true);
window.addEventListener("resize", cerrarMenuConv);


async function restaurarImagenesGeneradas(div, imagenes = []) {
  const rutas = imagenes
    .map(img => typeof img === "string" ? img : img?.path)
    .filter(path => typeof path === "string" && path.length > 0)
    .slice(0, 2);

  if (!rutas.length) return;

  try {
    for (const path of rutas) {
      const url = await cargarImagenGateway(path);

      const img = document.createElement("img");
      img.src = url;
      img.alt = "Imagen generada por Gateway Generation";
      img.loading = "lazy";
      img.style.cssText = "display:block;max-width:100%;height:auto;border-radius:12px;margin-top:10px;";

      div.appendChild(img);
    }

  } catch (error) {
    console.error("No se pudo restaurar una imagen generada:", error);
  }
}

// ── Abrir una conversación guardada ──

function mostrarSkeletonConversacion() {
  Array.from(chat.children).forEach(elemento => {
    if (elemento.id !== "planetsExperience") {
      elemento.remove();
    }
  });

  const skeletonUser = document.createElement("div");
  skeletonUser.className = "skeleton-user";

  for (let i = 0; i < 3; i++) {
    skeletonUser.appendChild(document.createElement("span"));
  }

  const skeletonAI = document.createElement("div");
  skeletonAI.className = "skeleton-ai";

  for (let i = 0; i < 4; i++) {
    skeletonAI.appendChild(document.createElement("span"));
  }

  chat.append(skeletonUser, skeletonAI);
}
  async function abrirConversacion(id) {
  mostrarSkeletonConversacion();

  const conv = await cargarConversacion(id);
  if (!conv) return;
  conversacionActualId = conv.id;
  guardarConvActiva(conv.id); // ← NUEVA: persistir al abrir manual

  const mapa = { tierra: typeof TIERRA !== "undefined" ? TIERRA : null,
    mercurio: typeof MERCURIO !== "undefined" ? MERCURIO : null,
    saturno: typeof SATURNO !== "undefined" ? SATURNO : null,
    venus: typeof VENUS !== "undefined" ? VENUS : null,
    martes: typeof MARTES !== "undefined" ? MARTES : null,
    neptuno: typeof NEPTUNO !== "undefined" ? NEPTUNO : null };
  if (mapa[conv.planeta]) {
    planetaActual = mapa[conv.planeta];
    if (typeof actualizarColorBarra === "function") actualizarColorBarra();
  }

  messages.length = 0;
  messages.push({ role: "system", content: planetaActual.instrucciones });
  for (const m of conv.mensajes) messages.push(m);

   Array.from(chat.children).forEach(elemento => {
  if (
    elemento.id !== "bienvenida" &&
    elemento.id !== "planetsExperience"
  ) {
    elemento.remove();
  }
});
if (typeof restaurarTarjetasTextoLargo === "function") {
  restaurarTarjetasTextoLargo(
    Array.isArray(conv.borradores) ? conv.borradores : []
  );
}
  // Una conversación guardada utiliza el compositor inferior,
// pero nunca muestra las sugerencias de una bienvenida nueva.
document.body.classList.add("chat-iniciado");
document.body.classList.remove("chat-con-sugerencias");
    window.PlanetsExperience?.mostrarConversacion();

  const bienvenida = document.getElementById("bienvenida");
  if (bienvenida) bienvenida.remove();
    let idxRestaurado = 1;
  const archivosConversacion = Array.isArray(conv.archivos) ? conv.archivos : [];
let indiceNoSistema = 0;

const ultimoAvisoPlaneta = conv.mensajes.reduce(
  (ultimo, m, i) => m.role === "planet-change" ? i : ultimo,
  -1
);

for (const m of conv.mensajes) {
  const indiceMensajeActual = indiceNoSistema++;

  if (m.role === "planet-change" && indiceMensajeActual === ultimoAvisoPlaneta) {
    pintarAvisoCambioPlaneta(m);
  }
  else if (m.role === "user") {
      idxRestaurado++;
           const burbuja = addMessage(
  m.content,
  "user",
  m.tarjetasTextoLargo || []
);
      pintarAdjuntosEnBurbuja(burbuja, m.adjuntos || []);
      burbuja.parentElement.dataset.idx = idxRestaurado;
    }
    else if (m.role === "assistant") {
  const div = addMessage("", "ai");


div.innerHTML = renderMates(renderMarkdown(m.content));

// Restaurar imágenes privadas creadas por Gateway Generation.
if (
  Array.isArray(m.imagenesGeneradas) &&
  m.imagenesGeneradas.length > 0
) {
  await restaurarImagenesGeneradas(div, m.imagenesGeneradas);
}

// Restaurar las imágenes originales de Gateway Extractor.

if (
  Array.isArray(m.imagenesGateway) &&
  m.imagenesGateway.length > 0
) {
  insertarImagenesGateway(div, m.imagenesGateway);
}

if (m.detenida) {
    const marcaDetenida = document.createElement("div");
    marcaDetenida.className = "md-detenido";
    marcaDetenida.textContent = "⏹ Respuesta detenida";
    div.appendChild(marcaDetenida);
  }

  // Restaurar las fuentes originales de Gateway Search.
  if (Array.isArray(m.fuentes) && m.fuentes.length > 0) {
    const fuentesWidget = crearVisualizadorFuentes();
    fuentesWidget.actualizar(m.fuentes);
    div.after(fuentesWidget);
  }

  // Restaurar la tarjeta del archivo ANTES de la barra de like/dislike/reintentar,
  // para que quede arriba de esos botones (y no al final del chat).
  const archivosDeEsteMensaje = archivosConversacion.filter(
    a => a.mensajeIndex === indiceMensajeActual
  );
  if (archivosDeEsteMensaje.length && typeof restaurarArchivosConversacion === "function") {
    await restaurarArchivosConversacion(archivosDeEsteMensaje, div);
  }

  if (typeof barraAcciones === "function") {
    barraAcciones(div, idxRestaurado);
  }
}
  }
  pintarSidebar();
}

// ── Nueva conversación ──
function nuevaConversacion() {
  conversacionActualId = null;
  borrarConvActiva(); // al dar "+ Nueva", olvidar la anterior
  messages.length = 0;
  messages.push({ role: "system", content: planetaActual.instrucciones });
  Array.from(chat.children).forEach(elemento => {
  if (elemento.id !== "planetsExperience") {
    elemento.remove();
  }
});
  if (typeof restaurarTarjetasTextoLargo === "function") {
  restaurarTarjetasTextoLargo([]);
}
  if (typeof mostrarBienvenida === "function") mostrarBienvenida();
  window.PlanetsExperience?.mostrarInicio();
  pintarSidebar();
}


// ── Entrar universal: si no existe la cuenta, se crea sola ──
authBtn.addEventListener("click", async () => {
  const email = authEmail.value.trim();
  const pass = authPass.value;
  if (!email || pass.length < 6) {
    authMsg.textContent = "Correo válido y contraseña de 6+ caracteres.";
    return;
  }
  authBtn.disabled = true;
  authMsg.textContent = "";
  try {
    // 1. Intentar entrar normal
    await entrar(email, pass);
  } catch (e) {
    // 2. ¿No existe la cuenta? Crearla en silencio y entrar
    try {
      const data = await registrar(email, pass);
      if (!data.session) {
        // Cuenta creada pero Supabase pide confirmar correo
        authMsg.textContent = "Cuenta creada. Revisa tu correo para confirmarla y luego entra.";
      }
      // si hay session, onAuthStateChange ya ocultó el login: éxito total
    } catch (e2) {
      // 3. Si el registro dice "ya existe" => la contraseña estaba mal
      const msg = (e2.message || "").toLowerCase();
      authMsg.textContent = (msg.includes("already") || msg.includes("registered") || msg.includes("exists"))
        ? "Contraseña incorrecta."
        : "No se pudo entrar. Revisa tus datos.";
    }
  }
  authBtn.disabled = false;
});


authPass.addEventListener("keydown", (e) => { if (e.key === "Enter") authBtn.click(); });

document.getElementById("logoutBtn").addEventListener("click", salir);
document.getElementById("nuevaConvBtn").addEventListener("click", nuevaConversacion);

// Toggle unificado de la barra lateral: móvil y escritorio
const sidebarEl = document.getElementById("sidebar");
const sidebarBackdropEl = document.getElementById("sidebarBackdrop");
const sidebarCollapseBtn = document.getElementById("sidebarCollapseBtn");

function cerrarSidebarMovil() {
  sidebarEl.classList.remove("abierta");
  sidebarBackdropEl?.classList.remove("visible");
}

if (sidebarCollapseBtn) {
  sidebarCollapseBtn.addEventListener("click", () => {
    if (window.matchMedia("(max-width: 768px)").matches) {
      const seVaAAbrir = !sidebarEl.classList.contains("abierta");

      if (seVaAAbrir) {
        document.getElementById("planetPanel")?.classList.add("hidden");

        if (typeof window.cerrarPanelesAdjuntos === "function") {
          window.cerrarPanelesAdjuntos();
        }

        const quickBar = document.getElementById("quickBar");
        if (quickBar) quickBar.classList.remove("quick-suspendida");
      }

      sidebarEl.classList.toggle("abierta");
      sidebarBackdropEl?.classList.toggle("visible");
    } else {
      document.body.classList.toggle("sidebar-colapsado");
    }
  });
}

sidebarBackdropEl?.addEventListener("click", cerrarSidebarMovil);

    
// ── Arranque: sesión persistida o modal ──
db.auth.onAuthStateChange((evento, session) => {
 if (session && session.user) {
        usuarioActual = session.user;
   if (typeof actualizarBienvenida === "function") {
  actualizarBienvenida();
}
   if (typeof persistirTextosLargos === "function") {
  persistirTextosLargos();
}
    authOverlay.classList.add("oculto");
    if (userEmailSpan) userEmailSpan.textContent = session.user.email;
    pintarSidebar();
    if (typeof cargarPlanUsuario === "function") cargarPlanUsuario();
    if (typeof sincronizarUso === "function") sincronizarUso();
    
    // ═══ FIX CRÍTICO: FORZAR SINCRONIZACIÓN INMEDIATA ═══
    // No confiar solo en iniciarSistemaLimites: llamar directo aquí también
    if (typeof sincronizarUso === "function") {
        sincronizarUso().catch(e => console.error("Sync inmediato falló:", e));
    }
    
    // Restaurar última conversación activa
    setTimeout(() => {
      if (typeof restaurarUltimaConv === "function") restaurarUltimaConv();
    }, 300);
} else {
    usuarioActual = null;
    conversacionActualId = null;
   if (typeof actualizarBienvenida === "function") {
  actualizarBienvenida();
}
    authOverlay.classList.remove("oculto");
    if (listaConv) listaConv.innerHTML = "";
   Array.from(chat.children).forEach(elemento => {
  if (
    elemento.id !== "bienvenida" &&
    elemento.id !== "planetsExperience"
  ) {
    elemento.remove();
  }
});
    messages.length = 0;
    messages.push({ role: "system", content: planetaActual.instrucciones });
    if (typeof mostrarBienvenida === "function") mostrarBienvenida();
  }
});
