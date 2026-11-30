// ═══════ PLANETS AI: SIDEBAR DE CONVERSACIONES + AUTH UI ═══════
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

// ── Abrir una conversación guardada ──

  async function abrirConversacion(id) {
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

  chat.innerHTML = "";
  const bienvenida = document.getElementById("bienvenida");
  if (bienvenida) bienvenida.remove();
  let idxRestaurado = 1;
  for (const m of conv.mensajes) {
    if (m.role === "user") {
      idxRestaurado++;
      const burbuja = addMessage(m.content, "user");
      burbuja.parentElement.dataset.idx = idxRestaurado;
    }
    else if (m.role === "assistant") {
      const div = addMessage("", "ai");
      div.innerHTML = renderMates(renderMarkdown(m.content));
      if (typeof barraAcciones === "function") barraAcciones(div, idxRestaurado);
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
  chat.innerHTML = "";
  if (typeof mostrarBienvenida === "function") mostrarBienvenida();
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

// Toggle sidebar en móvil
const sidebarEl = document.getElementById("sidebar");
document.getElementById("sidebarToggle").addEventListener("click", () => {
  sidebarEl.classList.toggle("abierta");
});

// ── Arranque: sesión persistida o modal ──
db.auth.onAuthStateChange((evento, session) => {
  async function sincronizarUso() {
  if (!usuarioActual) return;
  try {
    const r = await pedirPermisoNube("check");
    if (r && r.uso) {
      cacheUso = r.uso; // ← Esto sobreescribe el cache local con los datos REALES de la nube
      pintarChipLimite(); // Refresca el chip inmediatamente
      if (typeof actualizarCuotasVisibles === "function") actualizarCuotasVisibles();
    }
  } catch (e) {
    console.error("Sync uso fail:", e);
    // Si falla la red, mantenemos el último cache conocido (no resetear a 0)
  }
}
       // ═══ NUEVO: cargar contador global de la nube ═══
   if (typeof sincronizarUso === "function") sincronizarUso();
 } else {
    usuarioActual = null;
    conversacionActualId = null;
    authOverlay.classList.remove("oculto");
    if (listaConv) listaConv.innerHTML = "";
    chat.innerHTML = "";
    messages.length = 0;
    messages.push({ role: "system", content: planetaActual.instrucciones });
    if (typeof mostrarBienvenida === "function") mostrarBienvenida();
  }
});

// ── Ojito: mostrar/ocultar contraseña ──
const togglePassBtn = document.getElementById("togglePass");
if (togglePassBtn) {
  togglePassBtn.addEventListener("click", () => {
    const viendo = authPass.type === "text";
    authPass.type = viendo ? "password" : "text";
    togglePassBtn.classList.toggle("viendo", !viendo);
    togglePassBtn.title = viendo ? "Mostrar contraseña" : "Ocultar contraseña";
    authPass.focus();
  });
}

// ═══════ RESPONSIVE: backdrop del sidebar + autocerrado ═══════
(function () {
  const sb = document.getElementById("sidebar");
  if (!sb) return;

  // Crear el fondo oscuro para cerrar tocando fuera
  const backdrop = document.createElement("div");
  backdrop.id = "sidebarBackdrop";
  document.body.appendChild(backdrop);

  // El backdrop sigue a la clase .abierta (sin tocar el toggle existente)
  new MutationObserver(() => {
    backdrop.classList.toggle("visible", sb.classList.contains("abierta"));
  }).observe(sb, { attributes: true, attributeFilter: ["class"] });

  // Tocar fuera cierra el sidebar
  backdrop.addEventListener("click", () => sb.classList.remove("abierta"));

  // Al abrir una conversación o dar "+ Nueva", el sidebar se cierra solo
  document.addEventListener("click", (e) => {
    if (window.innerWidth > 768) return;
    if (e.target.closest(".conv-item") || e.target.closest("#nuevaConvBtn")) {
      setTimeout(() => sb.classList.remove("abierta"), 150);
    }
  }, true);
})();
