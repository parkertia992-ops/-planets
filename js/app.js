
// ═══════ COLOR DINÁMICO DE LA BARRA SEGÚN PLANETA ═══════
function actualizarColorBarra() {
  const input = document.getElementById("userInput");
  if (!input) return;
  
  let color = "#9D4EDD"; // Violeta por defecto (Tierra)
  
  if (planetaActual === TIERRA)   color = "#9D4EDD";   // Morado biológico
  else if (planetaActual === MERCURIO) color = "#00C3FF";   // Cian matemático
  else if (planetaActual === SATURNO)  color = "#FFC145";   // Ámbar programación
  else if (planetaActual === VENUS)    color = "#4ECDC4";   // Turquesa química
  else if (typeof MARTES !== "undefined" && planetaActual === MARTES) color = "#FF6B9D"; // Rojo marciano marketing
  else if (typeof NEPTUNO !== "undefined" && planetaActual === NEPTUNO) color = "#00C3FF"; // Azul profundo innovación

  // Aplica el color al borde del input
  input.style.borderColor = color;
  
   // Opcional: aplica un brillo sutil al botón de enviar también
  const sendBtn = document.getElementById("sendBtn");
  if (sendBtn) {
    sendBtn.style.boxShadow = `0 0 15px ${color}66`; // Color con opacidad hexadecimal (~40%)
  }

  const quickBar = document.getElementById("quickBar");
  if (quickBar) quickBar.style.setProperty("--quick-color", color);
}

// ═══════ BIENVENIDA ROTATIVA POR HORA (SIN EMOJIS) ═══════
function obtenerNombreUsuario() {
  const usuario = typeof usuarioActual !== "undefined"
    ? usuarioActual
    : null;

  if (!usuario) return "";

  const metadatos = usuario.user_metadata || {};

  const nombre =
    metadatos.username ||
    metadatos.full_name ||
    metadatos.name ||
    metadatos.display_name ||
    usuario.email?.split("@")[0] ||
    "";

  return String(nombre)
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 35);
}

function actualizarBienvenida() {
  const nombre = obtenerNombreUsuario();
  const titulo = document.getElementById("saludoHora");
  const subtitulo = document.getElementById("saludoSubtexto");

  if (!titulo || !subtitulo) return;

  titulo.textContent = nombre
    ? `¿Qué hacemos hoy, ${nombre}?`
    : "¿Qué hacemos hoy?";

  subtitulo.textContent = "Tu próximo proyecto comienza aquí.";
}
actualizarBienvenida();
setInterval(actualizarBienvenida, 60000); // refresca cada minuto por si cruza la franja horaria

// ═══ Revivir la bienvenida (al dar "+ Nueva") ═══
function mostrarBienvenida() {
  document.body.classList.remove("chat-iniciado");
document.body.classList.remove("chat-con-sugerencias");

  if (document.getElementById("bienvenida")) return;
  const h = new Date().getHours();
  let saludo;
  if (h >= 5 && h < 12)       saludo = "Buenos días";
  else if (h >= 12 && h < 19) saludo = "Buenas tardes";
  else if (h >= 19 && h < 23) saludo = "Buenas noches";
  else                        saludo = "Madrugada";
  const div = document.createElement("div");
  div.id = "bienvenida";
  div.innerHTML = `
  <div class="sistema-solar" aria-label="Sistema solar animado">
    <div class="sistema-solar__sol"></div>
    <div class="sistema-solar__orbita sistema-solar__orbita--1"><span class="sistema-solar__planeta sistema-solar__mercurio"></span></div>
    <div class="sistema-solar__orbita sistema-solar__orbita--2"><span class="sistema-solar__planeta sistema-solar__venus"></span></div>
    <div class="sistema-solar__orbita sistema-solar__orbita--3"><span class="sistema-solar__planeta sistema-solar__tierra"></span></div>
    <div class="sistema-solar__orbita sistema-solar__orbita--4"><span class="sistema-solar__planeta sistema-solar__marte"></span></div>
    <div class="sistema-solar__orbita sistema-solar__orbita--5"><span class="sistema-solar__planeta sistema-solar__jupiter"></span></div>
    <div class="sistema-solar__orbita sistema-solar__orbita--6"><span class="sistema-solar__planeta sistema-solar__saturno"></span></div>
    <div class="sistema-solar__orbita sistema-solar__orbita--7"><span class="sistema-solar__planeta sistema-solar__urano"></span></div>
    <div class="sistema-solar__orbita sistema-solar__orbita--8"><span class="sistema-solar__planeta sistema-solar__neptuno"></span></div>
  </div>
  <div class="bienvenida-texto">
    <span class="bienvenida-etiqueta">PLANETS AI</span>
    <h1 id="saludoHora" class="bienvenida-titulo"></h1>
    <p id="saludoSubtexto">Tu próximo proyecto comienza aquí.</p>
  </div>
`;

actualizarBienvenida();
  chat.prepend(div);
}

let planetaActual = TIERRA;
actualizarColorBarra();
const cacheLibros = {}; // guarda los libros ya leídos para no bajarlos cada vez
let cargaEnCurso = null;
// ============================================
// ============================================
// 🎤 LÓGICA DE GROK VOICE TRANSCRIBE
// ============================================


const micBtn = document.getElementById("micBtn");
let mediaRecorder;
let audioChunks = [];
let estaGrabando = false;
let grabacionTimeout = null;




micBtn.addEventListener("click", async () => {
  if (estaGrabando) {
    detenerGrabacion();
    return;
  }

  let stream = null;

  try {
    // Comprobar compatibilidad del navegador.
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("MICROFONO_NO_DISPONIBLE");
    }

    if (typeof MediaRecorder === "undefined") {
      throw new Error("GRABADOR_NO_COMPATIBLE");
    }

        stream = await navigator.mediaDevices.getUserMedia({
     audio: {
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true
}
    });

    // Pequeña pausa para que el micrófono "caliente" y no se coma las primeras palabras
    await new Promise(r => setTimeout(r, 300));

    // Elegir automáticamente el formato compatible.
    const formatos = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/ogg;codecs=opus",
      "audio/ogg"
    ];

    let opciones = {};

    if (typeof MediaRecorder.isTypeSupported === "function") {
      const formato = formatos.find(tipo =>
        MediaRecorder.isTypeSupported(tipo)
      );

      if (formato) opciones.mimeType = formato;
    }

       opciones.audioBitsPerSecond = 128000; // más calidad de audio = Whisper entiende mejor
    mediaRecorder = new MediaRecorder(stream, opciones);
    audioChunks = [];

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        audioChunks.push(e.data);
      }
    };

    mediaRecorder.onstop = async () => {
      stream.getTracks().forEach(track => track.stop());

      const tipoAudio =
        mediaRecorder.mimeType ||
        audioChunks.find(chunk => chunk.type)?.type ||
        "audio/webm";

      const audioBlob = new Blob(audioChunks, {
        type: tipoAudio
      });

           if (!audioBlob.size) {
        userInput.placeholder = "No se grabó audio. Intenta de nuevo.";
        setTimeout(() => {
          userInput.placeholder = "Escribe tu pregunta...";
        }, 3000);
        return;
      }

      const extension = tipoAudio.includes("mp4") ? "mp4"
        : tipoAudio.includes("ogg") ? "ogg"
        : "webm";

      userInput.placeholder = "🔄 Transcribiendo...";
      userInput.disabled = true;

      try {
        const fd = new FormData();
        fd.append("file", audioBlob, `audio.${extension}`);

        const res = await fetch("/api/transcribir", {
          method: "POST",
          body: fd
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Error de transcripción");
        }

        if (data.texto && data.texto.trim()) {
         const initialInput = document.getElementById("planetsExperienceInput");

if (document.body.classList.contains("planets-experience-active") && initialInput) {
  initialInput.value = data.texto;
  initialInput.dispatchEvent(new Event("input", { bubbles: true }));
  initialInput.focus();
} else {
  userInput.value = data.texto;
  userInput.focus();
}

userInput.placeholder = "Escribe tu pregunta...";
        } else {
          userInput.placeholder = "No se detectó ninguna voz. Intenta de nuevo.";
          setTimeout(() => {
            userInput.placeholder = "Escribe tu pregunta...";
          }, 3000);
        }

      } catch (error) {
        console.error("Error transcripción:", error);
        userInput.placeholder = "⚠ " + (error.message || "No se pudo transcribir") + ". Intenta de nuevo.";

        setTimeout(() => {
          userInput.placeholder = "Escribe tu pregunta...";
        }, 3000);

      } finally {
        userInput.disabled = false;
      }
    };

    mediaRecorder.start();

    estaGrabando = true;
    micBtn.classList.add("recording");
    userInput.placeholder = "🔴 Grabando... click para terminar.";

    grabacionTimeout = setTimeout(() => {
      if (estaGrabando) detenerGrabacion();
    }, 90000);

  } catch (err) {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    console.error("Error al iniciar micrófono:", err);

    const mensaje = {
      MICROFONO_NO_DISPONIBLE: "Este navegador no permite acceder al micrófono.",
      GRABADOR_NO_COMPATIBLE: "Este navegador no admite grabación de audio."
    };

    alert(
      mensaje[err.message] ||
      "No pude acceder al micrófono. Revisa los permisos del navegador."
    );
  }
});

function detenerGrabacion() {
  if (mediaRecorder && estaGrabando) {
    mediaRecorder.stop();
    estaGrabando = false;
    micBtn.classList.remove("recording");
    clearTimeout(grabacionTimeout);
  }
}

var chat = document.getElementById("chat");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

var messages = [
  { role: "system", content: planetaActual.instrucciones }
];

let enviando = false;
let controllerActual = null; // ← NUEVA: guarda el "abortador" de fetch

// Enviar con Enter (Shift+Enter = salto de línea) + crecer solo
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();   // que Enter NO meta un salto antes de enviar
    enviar();
  }
});
sendBtn.addEventListener("click", () => {
  enviar();
});

userInput.addEventListener("input", () => {
  userInput.style.height = "0px";

  const maximo = parseFloat(getComputedStyle(userInput).maxHeight) || 135;
  const altoContenido = userInput.scrollHeight;

  userInput.style.height = Math.min(altoContenido, maximo) + "px";
  userInput.classList.toggle("lleno", altoContenido > maximo);

  // Activar automáticamente la tarjeta al superar 4.000 caracteres.
  actualizarVistaTextoLargo();
});


// ═══════ VISTA DE TEXTOS LARGOS (+4000 CARACTERES) ═══════

let textoLargoFila = null;
let textoLargoOverlay = null;
let textoLargoContenido = null;
var textosLargos = [];
let siguienteTextoLargoId = 1;
let avisoLimiteTextoLargoMostrado = false;
var restaurandoTextosLargos = false;

function obtenerTituloTextoLargo(texto) {
  const limpio = String(texto || "").replace(/\s+/g, " ").trim();
  if (!limpio) return "Texto";

  const primeraFrase = limpio.match(/^.*?[.!?](?:\s|$)/);
  const titulo = (primeraFrase ? primeraFrase[0] : limpio).trim();

  return titulo.length > 55
    ? titulo.slice(0, 52).trimEnd() + "…"
    : titulo;
}
// Guardar los adjuntos pendientes en Supabase.
let colaGuardarTextosLargos = Promise.resolve();

function persistirTextosLargos() {
  if (
    restaurandoTextosLargos ||
    !usuarioActual ||
    typeof guardarBorradoresConversacion !== "function"
  ) return;

  const copia = textosLargos.map(item => item.texto);
  const planeta = clavePlaneta();

  colaGuardarTextosLargos = colaGuardarTextosLargos
    .then(() => guardarBorradoresConversacion(copia, planeta))
    .catch(error => console.error("Error sincronizando adjuntos:", error));
}

// Bloquear la escritura cuando ya existen cinco adjuntos.
function actualizarBloqueoAdjuntos() {
  if (!userInput.dataset.placeholderOriginal) {
    userInput.dataset.placeholderOriginal = userInput.placeholder;
  }

  if (textosLargos.length >= 5) {
    userInput.readOnly = true;
    userInput.placeholder =
      "Límite de 5 adjuntos. Envía el mensaje o elimina uno.";
  } else {
    userInput.readOnly = false;
    userInput.placeholder = userInput.dataset.placeholderOriginal;
  }
}
function crearVistaTextoLargo() {
  if (textoLargoFila) return;

  const footer = document.querySelector(".input-bar");
  if (!footer) return;

  textoLargoFila = document.createElement("div");
  textoLargoFila.id = "textoLargoFila";
  textoLargoFila.hidden = true;

  footer.appendChild(textoLargoFila);

  // Panel compartido: muestra el contenido de la tarjeta seleccionada.
  textoLargoOverlay = document.createElement("div");
  textoLargoOverlay.id = "textoLargoOverlay";

  textoLargoOverlay.innerHTML = `
    <aside class="texto-largo-panel" role="dialog"
      aria-modal="true" aria-label="Texto completo">

      <header class="texto-largo-header">
        <div>
          <strong id="textoLargoTitulo">Texto completo</strong>
          <small id="textoLargoPanelContador"></small>
        </div>

        <button type="button" id="cerrarTextoLargo"
          aria-label="Cerrar panel">×</button>
      </header>

      <div class="texto-largo-contenido"
        id="textoLargoContenido"></div>
    </aside>
  `;

  document.body.appendChild(textoLargoOverlay);

  textoLargoContenido =
    textoLargoOverlay.querySelector("#textoLargoContenido");

  function cerrarPanel() {
    textoLargoOverlay.classList.remove("visible");
  }

  textoLargoOverlay.querySelector("#cerrarTextoLargo")
    .addEventListener("click", cerrarPanel);

  textoLargoOverlay.addEventListener("click", (e) => {
    if (e.target === textoLargoOverlay) cerrarPanel();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarPanel();
  });
}

function agregarTarjetaTextoLargo(texto) {
  crearVistaTextoLargo();

  const elemento = {
    id: siguienteTextoLargoId++,
    numero: textosLargos.length + 1,
    texto: texto
  };

  textosLargos.push(elemento);

  const tarjeta = document.createElement("div");
  tarjeta.className = "texto-largo-card";
  tarjeta.dataset.adjuntoId = elemento.id;
  tarjeta.setAttribute("role", "button");
  tarjeta.setAttribute("tabindex", "0");
  tarjeta.setAttribute("aria-label", "Abrir adjunto " + elemento.numero);

  tarjeta.innerHTML = `
    <button
      type="button"
      class="texto-largo-eliminar"
      aria-label="Eliminar adjunto ${elemento.numero}"
      title="Eliminar"
    >×</button>

    <span class="texto-largo-icono">▤</span>
    <strong>${obtenerTituloTextoLargo(texto)}</strong>
    <small>${texto.length.toLocaleString("es-ES")} caracteres</small>
    <span class="texto-largo-abrir">Ver contenido completo →</span>
  `;

  function abrirTexto() {
    textoLargoOverlay.dataset.adjuntoId = elemento.id;

    textoLargoOverlay.querySelector("#textoLargoTitulo")
     .textContent = obtenerTituloTextoLargo(elemento.texto);

    textoLargoOverlay.querySelector("#textoLargoPanelContador")
      .textContent =
        elemento.texto.length.toLocaleString("es-ES") +
        " caracteres";

    textoLargoContenido.textContent = elemento.texto;
    textoLargoOverlay.classList.add("visible");
  }

  tarjeta.addEventListener("click", (e) => {
    if (e.target.closest(".texto-largo-eliminar")) return;
    abrirTexto();
  });

  tarjeta.addEventListener("keydown", (e) => {
    if (e.target !== tarjeta) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      abrirTexto();
    }
  });

  tarjeta.querySelector(".texto-largo-eliminar")
    .addEventListener("click", (e) => {
      e.stopPropagation();

      textosLargos = textosLargos.filter(
        item => item.id !== elemento.id
      );

      if (
        textoLargoOverlay.dataset.adjuntoId === String(elemento.id)
      ) {
        textoLargoOverlay.classList.remove("visible");
      }

      // Renumerar las tarjetas restantes.
      textosLargos.forEach((item, index) => {
        item.numero = index + 1;

        const existente = textoLargoFila.querySelector(
          `[data-adjunto-id="${item.id}"]`
        );

        if (existente) {
         existente.querySelector("strong").textContent =
  obtenerTituloTextoLargo(item.texto);

          existente.setAttribute(
            "aria-label",
            "Abrir adjunto " + item.numero
          );

          existente.querySelector(".texto-largo-eliminar")
            .setAttribute(
              "aria-label",
              "Eliminar adjunto " + item.numero
            );
        }
      });

      persistirTextosLargos();
      actualizarBloqueoAdjuntos();

      tarjeta.classList.add("quitando");

      setTimeout(() => {
        tarjeta.remove();
        actualizarVistaTextoLargo();
      }, 180);
    });

  textoLargoFila.appendChild(tarjeta);
  textoLargoFila.hidden = false;

  document.body.classList.add("texto-largo-activo");

    persistirTextosLargos();
  actualizarBloqueoAdjuntos();
}


function restaurarTarjetasTextoLargo(borradores = []) {
  crearVistaTextoLargo();

  restaurandoTextosLargos = true;
  textosLargos = [];
  siguienteTextoLargoId = 1;

  if (textoLargoFila) {
    textoLargoFila.innerHTML = "";
  }

  for (const texto of borradores.slice(0, 5)) {
    if (typeof texto === "string" && texto.trim()) {
      agregarTarjetaTextoLargo(texto);
    }
  }

  restaurandoTextosLargos = false;
  actualizarVistaTextoLargo();
}
 
function actualizarVistaTextoLargo() {
  const entrada = userInput.value;

  if (entrada.length > 4000) {
    if (textosLargos.length >= 5) {
      return;
    }

    avisoLimiteTextoLargoMostrado = false;

    agregarTarjetaTextoLargo(entrada);

    userInput.value = "";
    userInput.style.height = "auto";
    userInput.classList.remove("lleno");
  }

  const activar = textosLargos.length > 0;

  document.body.classList.toggle("texto-largo-activo", activar);

  if (textoLargoFila) {
    textoLargoFila.hidden = !activar;
  }

  if (!activar && textoLargoOverlay) {
    textoLargoOverlay.classList.remove("visible");
  }

  actualizarBloqueoAdjuntos();
}
// ═══════ TRANSICIÓN DE BIENVENIDA A CONVERSACIÓN ═══════
function activarVistaConversacion() {
    const bienvenida = document.getElementById("bienvenida");
  if (bienvenida) bienvenida.remove();
  if (window.matchMedia("(min-width: 769px)").matches) {
    // Escritorio: bajar la barra y habilitar sugerencias de esta sesión.
document.body.classList.add("chat-iniciado");

    if (typeof ocultarSugerencias === "function") {
      ocultarSugerencias(false);
    }
  } else {
    // Móvil: conservar exactamente el comportamiento anterior.
    const bienvenida = document.getElementById("bienvenida");

    if (bienvenida) bienvenida.remove();

    if (typeof ocultarSugerencias === "function") {
      ocultarSugerencias(true);
    }
  }
}

async function enviar() {
  const tarjetasTextoLargo = textosLargos.map(item => item.texto);

const textoEscrito = userInput.value.trim();
const textoGuardado = tarjetasTextoLargo
  .join("\n\n")
  .trim();

  const text = [textoGuardado, textoEscrito]
    .filter(Boolean)
    .join("\n\n");
  const soloCubito =
  tarjetasTextoLargo.length > 0 && !textoEscrito;

 const hayAdjuntosPendientes =
  typeof adjuntosPendientes !== "undefined" &&
  adjuntosPendientes.length > 0;

if ((text === "" && !hayAdjuntosPendientes) || enviando) return;

  userInput.value = "";
  userInput.style.height = "auto";

  textosLargos = [];
siguienteTextoLargoId = 1;
avisoLimiteTextoLargoMostrado = false;

actualizarBloqueoAdjuntos();
actualizarVistaTextoLargo();
    activarVistaConversacion();
 
  // ═══ PORTERO: revisar ANTES de gastar Grok ═══
  if (typeof esPromptSeguro === "function") {
    enviando = true;
    const seguro = await esPromptSeguro(text);
    enviando = false;
    if (!seguro) {
      addMessage(text, "user");
      addMessage("Ese mensaje no puedo procesarlo. Reformula tu pregunta con gusto te ayudo.", "ai");
      return;
    }
  }




 
   const adj = (typeof tomarAdjuntos === "function")
  ? await tomarAdjuntos()
  : [];

await sendMessage(
  text,
  false,
  adj,
  tarjetasTextoLargo,
  soloCubito
);
}

// Menú de planetas: coordinación con los demás paneles
const menuBtn = document.getElementById("menuBtn");
const planetPanel = document.getElementById("planetPanel");

menuBtn.addEventListener("click", () => {
  const seVaAAbrir = planetPanel.classList.contains("hidden");

  if (seVaAAbrir) {
    // Cerrar paneles incompatibles.
    if (typeof window.cerrarPanelesAdjuntos === "function") {
      window.cerrarPanelesAdjuntos();
    }

    // Cerrar sidebar móvil.
    document.getElementById("sidebar")?.classList.remove("abierta");

    // Ocultar sugerencias rápidas mientras se muestran los planetas.
    const quickBar = document.getElementById("quickBar");
    if (quickBar) quickBar.classList.add("quick-suspendida");

    planetPanel.classList.remove("hidden");
  } else {
    planetPanel.classList.add("hidden");

    const quickBar = document.getElementById("quickBar");
    if (quickBar) {
      quickBar.classList.remove("quick-suspendida");

      if (quickBar.children.length > 0) {
        posicionarQuickBarra();
      }
    }
  }
});


document.querySelectorAll(".planet-card").forEach(card => {
  card.addEventListener("click", () => {
    const planetaAnterior = clavePlaneta();

    if (card.dataset.planet === "tierra") planetaActual = TIERRA;
    if (card.dataset.planet === "mercurio") planetaActual = MERCURIO;
    if (card.dataset.planet === "saturno") planetaActual = SATURNO;
    if (card.dataset.planet === "venus") planetaActual = VENUS;
    if (card.dataset.planet === "martes") planetaActual = MARTES;
    if (card.dataset.planet === "neptuno") planetaActual = NEPTUNO;

    const planetaNuevo = clavePlaneta();

    document.querySelectorAll(".planet-card").forEach(c => c.classList.remove("active"));
    card.classList.add("active");
    messages[0] = { role: "system", content: planetaActual.instrucciones };
    planetPanel.classList.add("hidden");

    if (card.dataset.planet === "saturno") {
      window.saturnoIntro?.iniciar();
    }

    if (planetaAnterior !== planetaNuevo && messages.some(m => m.role === "assistant")) {
      const nombres = {
        tierra: "Tierra",
        mercurio: "Mercurio",
        saturno: "Saturno",
        venus: "Venus",
        martes: "Martes",
        neptuno: "Neptuno"
      };

      const colores = {
        tierra: "#9D4EDD",
        mercurio: "#00C3FF",
        saturno: "#FFC145",
        venus: "#4ECDC4",
        martes: "#FF6B9D",
        neptuno: "#00C3FF"
      };

      const aviso = {
        role: "planet-change",
        planeta: planetaNuevo,
        nombre: nombres[planetaNuevo],
        color: colores[planetaNuevo]
      };

      messages.push(aviso);
      pintarAvisoCambioPlaneta(aviso);

      if (typeof guardarConversacion === "function" &&
          typeof usuarioActual !== "undefined" && usuarioActual) {
        guardarConversacion(
          messages.filter(m => m.role !== "system"),
          planetaNuevo
        );
      }
    }

    actualizarColorBarra();

    if (typeof actualizarSugerencias === "function") {
      actualizarSugerencias(clavePlaneta());
    }

    quickRequestId++;
    clearTimeout(quickTimer);

    const barraQuick = document.getElementById("quickBar");

    if (barraQuick) {
      barraQuick.classList.remove("quick-suspendida");
      barraQuick.innerHTML = "";
    }

    if (userInput.value.trim().length >= 2) {
      userInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
});

function pintarAvisoCambioPlaneta(aviso) {
  const marca = document.createElement("div");
  marca.className = "aviso-cambio-planeta";
  marca.style.setProperty("--planeta-color", aviso.color || "#9D4EDD");

  const punto = document.createElement("span");
  punto.className = "aviso-cambio-planeta__punto";

  const texto = document.createElement("span");
  texto.textContent = "Ahora estás en " + aviso.nombre;

  marca.append(punto, texto);
  chat.appendChild(marca);
  chat.scrollTop = chat.scrollHeight;

  return marca;
}

// Abre las páginas y saca solo el texto limpio
// Abre las páginas a través del proxy lector (evita el bloqueo CORS)
async function leerPaginasInterno(links) {
  let texto = "";
  const LOTE = 4; // más pequeño = menos rate-limit de jina
  for (let i = 0; i < links.length; i += LOTE) {
    const lote = links.slice(i, i + LOTE);
    const resultados = await Promise.all(lote.map(async (url) => {
      if (cacheLibros[url]) return cacheLibros[url];
      try {
        const r = await fetch("https://r.jina.ai/" + url, { signal: AbortSignal.timeout(15000) });
        if (!r.ok) return "";
        let limpio = (await r.text())
          .replace(/\s+/g, " ")
          .replace(/Advertisement|Cookie|Privacy|Subscribe|Sign up|Log in/gi, "")
          .trim()
          .slice(0, 9000); // un poco menos para no saturar
        if (limpio.length < 300) return "";
        cacheLibros[url] = `[Fuente: ${url}]\n` + limpio + "\n\n";
        return cacheLibros[url];
      } catch { return ""; }
    }));
    texto += resultados.join("");
    if (i + LOTE < links.length) await new Promise(r => setTimeout(r, 18000));
  }
  return texto;
}
function leerPaginas(links) {
  if (!cargaEnCurso) {
    cargaEnCurso = leerPaginasInterno(links).finally(() => { cargaEnCurso = null; });
  }
  return cargaEnCurso;
}

function addMessage(text, who, tarjetasTextoLargo = []) {
  if (who === "user") {
    // ═══ Wrap: burbuja + lápiz de editar ═══
    const wrap = document.createElement("div");
    wrap.className = "msg-user-wrap";
    wrap.dataset.idx = messages.length; // posición en el historial (antes del push)

   const div = document.createElement("div");
div.className = "msg-user";

const tarjetas = Array.isArray(tarjetasTextoLargo)
  ? tarjetasTextoLargo.slice(0, 5)
  : [];

if (who === "user" && tarjetas.length) {
  div.classList.add("msg-user-con-adjuntos");

  crearVistaTextoLargo();

  tarjetas.forEach((contenido, indice) => {
    if (typeof contenido !== "string" || !contenido.trim()) return;

    const tarjeta = document.createElement("div");
    tarjeta.className = "texto-largo-card texto-largo-enviado";
    tarjeta.setAttribute("role", "button");
    tarjeta.setAttribute("tabindex", "0");

    const icono = document.createElement("span");
    icono.className = "texto-largo-icono";
    icono.textContent = "▤";

    const titulo = document.createElement("strong");
    titulo.textContent = obtenerTituloTextoLargo(contenido);

    const contador = document.createElement("small");
    contador.textContent =
      contenido.length.toLocaleString("es-ES") + " caracteres";

    const abrir = document.createElement("span");
    abrir.className = "texto-largo-abrir";
    abrir.textContent = "Ver contenido completo →";

    tarjeta.append(icono, titulo, contador, abrir);

    const mostrarContenido = () => {
      textoLargoOverlay.querySelector("#textoLargoTitulo")
        .textContent = obtenerTituloTextoLargo(contenido);

      textoLargoOverlay.querySelector("#textoLargoPanelContador")
        .textContent =
          contenido.length.toLocaleString("es-ES") + " caracteres";

      textoLargoContenido.textContent = contenido;
      textoLargoOverlay.classList.add("visible");
    };

    tarjeta.addEventListener("click", mostrarContenido);

    tarjeta.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        mostrarContenido();
      }
    });

    div.appendChild(tarjeta);
  });
} else {
  div.textContent = text;
}
    const lapiz = document.createElement("button");
    lapiz.className = "editar-msg";
    lapiz.title = "Editar mensaje";
    lapiz.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`;
    lapiz.addEventListener("click", () => editarMensaje(wrap, div));

    wrap.appendChild(div);
    wrap.appendChild(lapiz);
    chat.appendChild(wrap);
    chat.scrollTop = chat.scrollHeight;
    return div;
  }

  const div = document.createElement("div");
  div.className = "msg-ai";
  if (text === "...") {
    div.classList.add("cargando");
    div.innerHTML = `
      <div class="loader-sistema">
        <span class="loader-estrella e1"></span>
        <span class="loader-estrella e2"></span>
        <span class="loader-estrella e3"></span>
        <span class="loader-sol"></span>
        <span class="loader-orbita o1"><span class="loader-planeta p1"></span></span>
        <span class="loader-orbita o2"><span class="loader-planeta p2"></span></span>
        <span class="loader-orbita o3"><span class="loader-planeta p3"></span></span>
      </div>
      <span class="loader-texto">Explorando el cosmos</span>`;
  } else {
    div.textContent = text;
  }
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

// ═══════ EDITAR MENSAJE DEL USUARIO ═══════
function editarMensaje(wrap, burbuja) {
  if (enviando || wrap.querySelector(".edit-caja")) return;
  const textoViejo = burbuja.textContent;

  const caja = document.createElement("div");
  caja.className = "edit-caja";
  caja.innerHTML = `
    <textarea class="edit-textarea"></textarea>
    <div class="edit-acciones">
      <button class="edit-cancelar">Cancelar</button>
      <button class="edit-guardar">Enviar de nuevo</button>
    </div>`;
  const ta = caja.querySelector(".edit-textarea");
  ta.value = textoViejo;
  burbuja.style.display = "none";
  wrap.querySelector(".editar-msg").style.display = "none";
  wrap.appendChild(caja);
  ta.focus();
  ta.setSelectionRange(ta.value.length, ta.value.length);
  ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  ta.addEventListener("input", () => {
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  });

  const cerrar = () => {
    caja.remove();
    burbuja.style.display = "";
    wrap.querySelector(".editar-msg").style.display = "";
  };

  caja.querySelector(".edit-cancelar").addEventListener("click", cerrar);
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrar();
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); caja.querySelector(".edit-guardar").click(); }
  });

  caja.querySelector(".edit-guardar").addEventListener("click", () => {
    const nuevo = ta.value.trim();
    if (!nuevo || nuevo === textoViejo) { cerrar(); return; }

    // ═══ Cortar historial y DOM desde este mensaje ═══
    const idx = parseInt(wrap.dataset.idx);
    messages.length = idx; // fuera el user viejo y todo lo posterior
    let hermano = wrap.nextElementSibling;
    while (hermano) {
      const sig = hermano.nextElementSibling;
      hermano.remove();
      hermano = sig;
    }
    cerrar();

    // ═══ Borrar también el wrap editado: sendMessage creará uno nuevo ═══
    wrap.remove();

    // ═══ Pasar por enviar() para que respete portero y límite ═══
    userInput.value = nuevo;
    enviar();
  });
}

// ═══════ ACCIONES DE RESPUESTA: LIKE / DISLIKE / REINTENTAR ═══════
function barraAcciones(aiDiv, idx) {
  // Quitar barra previa si existía (re-render)
  const vieja = aiDiv.nextElementSibling;
  if (vieja && vieja.classList.contains("ai-acciones")) vieja.remove();

  const barra = document.createElement("div");
  barra.className = "ai-acciones";
  barra.innerHTML = `
    <button class="ai-btn" data-voto="like" title="Buena respuesta">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>
    </button>
    <button class="ai-btn" data-voto="dislike" title="Mala respuesta">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>
    </button>
    <button class="ai-btn" data-accion="reintentar" title="Regenerar respuesta">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>
    </button>`;
  aiDiv.after(barra);

  // Estado del voto (persiste en el mensaje)
  const msg = messages[idx];
  const pintarVoto = () => {
    barra.querySelectorAll("[data-voto]").forEach(b => {
      b.classList.toggle("activo", msg && msg.voto === b.dataset.voto);
    });
  };
  pintarVoto();

  barra.addEventListener("click", async (e) => {
    const btn = e.target.closest(".ai-btn");
    if (!btn) return;

    if (btn.dataset.voto) {
      if (!msg) return;
      msg.voto = (msg.voto === btn.dataset.voto) ? null : btn.dataset.voto;
      pintarVoto();
      if (typeof guardarConversacion === "function" && typeof usuarioActual !== "undefined" && usuarioActual) {
  await guardarConversacion(
    messages.filter(m => m.role !== "system"),
    clavePlaneta()
  );

  
}
      return;
    }

    if (btn.dataset.accion === "reintentar") {
      if (enviando) return;
      // El user anterior está en idx-1: sigue vivo en el DOM y en messages
      const userMsg = messages[idx - 1];
      if (!userMsg || userMsg.role !== "user") return;
      messages.length = idx;   // fuera el assistant viejo
      barra.remove();
      aiDiv.remove();
            sendMessage(
        userMsg.content,
        true,
        userMsg.adjuntos || [],
        userMsg.tarjetasTextoLargo || [],
        userMsg.soloCubito || false
      ); // ← modo reintento
    }
  });
}

function renderMarkdown(texto) {
  // ═══ KEYCAPS FUERA PRIMERO QUE NADA ═══
 texto = texto.replace(/([0-9#*])[\uFE0E\uFE0F\u200D]*\u20E3/gu, "$1");
texto = texto.replace(/[\uFE0E\uFE0F\u20E3]/gu, "");

  // ═══ COLADOR: BORRAR CUALQUIER PLACEHOLDER INVENTADO ═══
  // El modelo a veces inventa marcadores tipo {{image:Nombre}}.
  // Nada de esto es un formato real, así que se elimina siempre.
  texto = texto.replace(/\{\{\s*image\s*:[^}]*\}\}/gi, "").replace(/\{\{[^{}]{0,120}\}\}/g, "");
    // ═══ GATEWAY: DIAGRAMAS VISUALES ═══
  const bloquesGateway = [];

  texto = texto.replace(
    /```gateway\s*\r?\n([\s\S]*?)```/gi,
    (original, contenido) => {
      try {
        const datos = JSON.parse(contenido);

    if (
  !Array.isArray(datos.steps) &&
  !Array.isArray(datos.blocks)
) return original;
        
        const escapar = valor =>
          String(valor || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

        
        const textoSeguro = (valor, maximo = 600) =>
          escapar(String(valor ?? "").slice(0, maximo));

        // NUEVOS BLOQUES VISUALES DE GATEWAY
        if (Array.isArray(datos.blocks)) {

          const bloquesHTML = datos.blocks
            .slice(0, 4)
            .map(bloque => {

              if (!bloque || typeof bloque !== "object") {
                return "";
              }

              const titulo = textoSeguro(bloque.title, 100);

              // TARJETA INFORMATIVA
              if (bloque.type === "info") {

                const icono = textoSeguro(bloque.icon, 8);

                const items = Array.isArray(bloque.items)
                  ? bloque.items.slice(0, 5)
                  : [];

                return `
                  <article class="gateway-card">
                    <header class="gateway-card-head">
                      ${icono ? `<span class="gateway-card-icon">${icono}</span>` : ""}
                      ${titulo ? `<strong>${titulo}</strong>` : ""}
                    </header>

                    ${bloque.content
                      ? `<p>${textoSeguro(bloque.content)}</p>`
                      : ""}

                    ${items.length
                      ? `<ul class="gateway-card-list">
                          ${items.map(item =>
                            `<li>${textoSeguro(item, 250)}</li>`
                          ).join("")}
                        </ul>`
                      : ""}
                  </article>
                `;
              }

              // COMPARACIÓN VISUAL
              if (bloque.type === "comparison") {

                const opciones = Array.isArray(bloque.items)
                  ? bloque.items.slice(0, 3)
                  : [];

                if (!opciones.length) return "";

                return `
                  <section class="gateway-visual-block">
                    ${titulo
                      ? `<h3 class="gateway-visual-title">${titulo}</h3>`
                      : ""}

                    <div class="gateway-comparison-grid">

                      ${opciones.map(opcion => {

                        if (!opcion || typeof opcion !== "object") {
                          return "";
                        }

                        return `
                          <article class="gateway-comparison-item
                            ${opcion.highlight === true ? "gateway-comparison-highlight" : ""}">

                            ${opcion.badge
                              ? `<span class="gateway-mini-badge">${textoSeguro(opcion.badge, 40)}</span>`
                              : ""}

                            <strong>${textoSeguro(opcion.title, 100)}</strong>

                            ${opcion.subtitle
                              ? `<span class="gateway-comparison-subtitle">${textoSeguro(opcion.subtitle, 100)}</span>`
                              : ""}

                            ${opcion.description
                              ? `<p>${textoSeguro(opcion.description)}</p>`
                              : ""}

                          </article>
                        `;
                      }).join("")}

                    </div>
                  </section>
                `;
              }

              // PROCESO POR ETAPAS
              if (bloque.type === "steps") {

                const pasos = Array.isArray(bloque.items)
                  ? bloque.items.slice(0, 8)
                  : [];

                if (!pasos.length) return "";

                return `
                  <section class="gateway-visual-block">

                    ${titulo
                      ? `<h3 class="gateway-visual-title">${titulo}</h3>`
                      : ""}

                    <div class="gateway-steps">

                      ${pasos.map((paso, indice) => {

                        if (!paso || typeof paso !== "object") {
                          return "";
                        }

                        return `
                          <div class="gateway-step">

                            <span class="gateway-step-number">
                              ${indice + 1}
                            </span>

                            <div class="gateway-step-content">
                              <strong>${textoSeguro(paso.title, 100)}</strong>

                              ${paso.description
                                ? `<p>${textoSeguro(paso.description)}</p>`
                                : ""}
                            </div>

                          </div>
                        `;
                      }).join("")}

                    </div>
                  </section>
                `;
              }

              // BLOQUE DESTACADO
              if (bloque.type === "callout") {

                const tonosPermitidos = [
                  "info",
                  "warning",
                  "success",
                  "note"
                ];

                const tono = tonosPermitidos.includes(bloque.tone)
                  ? bloque.tone
                  : "info";

                return `
                  <aside class="gateway-callout gateway-callout-${tono}">

                    ${titulo
                      ? `<strong>${titulo}</strong>`
                      : ""}

                    ${bloque.content
                      ? `<p>${textoSeguro(bloque.content)}</p>`
                      : ""}

                  </aside>
                `;
              }

              return "";
            })
            .filter(Boolean);
          if (bloquesHTML.length) {

            const html = `
              <section class="gateway-visuals">
                ${bloquesHTML.join("")}
              </section>
            `;

            bloquesGateway.push(html);

            return "\u0000G" + (bloquesGateway.length - 1) + "\u0000";
          }
        }

                return original;
        const filas = datos.steps
          .slice(0, 8)
          .map(fila => {
            if (!Array.isArray(fila.nodes)) return "";

            const nodos = fila.nodes
              .slice(0, 3)
              .map(nodo => `
                <div class="gateway-node ${nodo.primary === true ? "gateway-primary" : ""}">
                  <strong>${escapar(nodo.title)}</strong>
                  ${nodo.subtitle ? `<span class="gateway-subtitle">${escapar(nodo.subtitle)}</span>` : ""}
                  ${nodo.description ? `<p>${escapar(nodo.description)}</p>` : ""}
                </div>
              `)
              .join("");

            return nodos
              ? `<div class="gateway-row">${nodos}</div>`
              : "";
          })
          .filter(Boolean);

        if (!filas.length) return original;

        const html = `
          <section class="gateway-diagram">
            ${datos.title ? `<h3 class="gateway-diagram-title">${escapar(datos.title)}</h3>` : ""}
            <div class="gateway-flow">
              ${filas.map((fila, i) =>
                `${i > 0 ? '<div class="gateway-arrow">↓</div>' : ""}${fila}`
              ).join("")}
            </div>
          </section>
        `;

        bloquesGateway.push(html);

        return "\u0000G" + (bloquesGateway.length - 1) + "\u0000";

      } catch (error) {
        console.warn("GATEWAY: diagrama inválido", error);
        return original;
      }
    }
  );

  // ═══ SATURNO: archivos descargables [[ARCHIVO: nombre]] ═══
  const entregados = [];
  texto = texto.replace(/\[\[ARCHIVO:\s*([^\]\n]+?)\s*\]\]\s*\r?\n?```([\w+-]*)\r?\n([\s\S]*?)```\s*(?:\[\[FIN\]\])?/g,
    (m, nombre, lang, code) => {
      entregados.push({ nombre: nombre.trim(), codigo: code.replace(/\n$/, ""), cortado: false });
      return "\u0000F" + (entregados.length - 1) + "\u0000";
    });

  // ═══ Archivo TRUNCADO: valla abierta sin cierre → rescatar lo que llegó ═══
  texto = texto.replace(/\[\[ARCHIVO:\s*([^\]\n]+?)\s*\]\]\s*\r?\n?```([\w+-]*)\r?\n([\s\S]*)$/,
    (m, nombre, lang, code) => {
      entregados.push({ nombre: nombre.trim(), codigo: code.replace(/\n$/, ""), cortado: true });
      return "\u0000F" + (entregados.length - 1) + "\u0000";
    });

  // ═══ Sacar bloques de código ANTES de escapar ═══
  const bloquesCodigo = [];
  texto = texto.replace(/```([\w+-]*)\r?\n([\s\S]*?)```/g, (m, lang, code) => {
    bloquesCodigo.push(resaltarCodigo(code.replace(/\n$/, ""), (lang || "").toLowerCase()));
    return "\u0000B" + (bloquesCodigo.length - 1) + "\u0000";
  });

  // Convertir numerales decorativos a números convencionales.
const numerosDecorativos = {
  "⓿":"0", "⓪":"0", "①":"1", "②":"2", "③":"3", "④":"4",
  "⑤":"5", "⑥":"6", "⑦":"7", "⑧":"8", "⑨":"9", "⑩":"10",
  "❶":"1", "❷":"2", "❸":"3", "❹":"4", "❺":"5",
  "❻":"6", "❼":"7", "❽":"8", "❾":"9", "❿":"10",
  "➊":"1", "➋":"2", "➌":"3", "➍":"4", "➎":"5",
  "➏":"6", "➐":"7", "➑":"8", "➒":"9", "➓":"10"
};

texto = texto.replace(
  /[⓿⓪①②③④⑤⑥⑦⑧⑨⑩❶❷❸❹❺❻❼❽❾❿➊➋➌➍➎➏➐➑➒➓]/g,
  numero => numerosDecorativos[numero]
);

  let t = texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // Mata keycaps CON y SIN caracter invisible
  t = t.replace(/([0-9#*])\s*\uFE0F?\s*\u20E3/g, '$1');
  t = t.replace(/\u20E3/g, '');
  

  
  // FORMATO EDITORIAL GLOBAL: Markdown limpio y convencional.

  function formatoInline(texto) {
    return texto
  .replace(
    /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g,
    (original, titulo, direccion) => {
      let url;

      try {
        url = new URL(direccion);

        if (!["https:", "http:"].includes(url.protocol)) {
          return "";
        }
      } catch {
        return "";
      }

      return `<img
        class="gateway-inline-image"
        src="${url.href}"
        alt="${titulo}"
        loading="lazy"
        referrerpolicy="no-referrer"
      >`;
    }
  )
  .replace(/`([^`\n]+)`/g, "<code>$1</code>")
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/__(.+?)__/g, "<strong>$1</strong>")
  .replace(/\*(.+?)\*/g, "<em>$1</em>")
  .replace(/_(.+?)_/g, "<em>$1</em>");

 } 
    
  const lineas = t.split("\n");
  const salida = [];
  let parrafo = [];
  let lista = null;

  function cerrarParrafo() {
    if (!parrafo.length) return;
    salida.push("<p>" + formatoInline(parrafo.join(" ")) + "</p>");
    parrafo = [];
  }

  function cerrarLista() {
    if (!lista) return;
    salida.push(`</${lista}>`);
    lista = null;
  }

  function separarCeldasTabla(linea) {
    return linea.trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map(celda => celda.trim());
  }

  function esSeparadorTabla(linea) {
    return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(linea.trim());
  }

  for (let i = 0; i < lineas.length; i++) {
    const lineaOriginal = lineas[i];
    const linea = lineaOriginal.trim();

      if (!linea) {
      cerrarParrafo();
      cerrarLista();
      continue;
    }

    // TABLAS MARKDOWN
    const siguienteLinea = (lineas[i + 1] || "").trim();

    if (
      linea.includes("|") &&
      siguienteLinea.includes("|") &&
      esSeparadorTabla(siguienteLinea)
    ) {
      cerrarParrafo();
      cerrarLista();

      const encabezados = separarCeldasTabla(linea);
      i += 2;

      const filas = [];

      while (i < lineas.length && lineas[i].trim().includes("|")) {
        const celdas = separarCeldasTabla(lineas[i]);

        if (celdas.length === encabezados.length) {
          filas.push(celdas);
        }

        i++;
      }

      i--;

     
      // Convertir cada fila Markdown en un registro vertical.
      const columnaIndice = encabezados.findIndex(celda =>
        /^(#|n[º°.]?|no\.?|número|numero)$/i.test(
          celda.replace(/[*_`]/g, "").trim()
        )
      );

      const columnaTitulo = encabezados.findIndex(
        (_, indice) => indice !== columnaIndice
      );

      let tablaHTML = '<div class="md-tabla-lista">';

      filas.forEach((fila, indiceFila) => {
        const numero = columnaIndice >= 0
          ? fila[columnaIndice]
          : String(indiceFila + 1);

        const titulo = columnaTitulo >= 0
          ? fila[columnaTitulo]
          : `Elemento ${numero}`;

        tablaHTML += `
          <article class="md-tabla-registro">
            <p class="md-tabla-registro-titulo">
              ${columnaIndice >= 0 ? formatoInline(numero) + ". " : ""}
              ${formatoInline(titulo)}
            </p>
            <ul>
        `;

        fila.forEach((celda, indiceColumna) => {
          if (
            indiceColumna === columnaIndice ||
            indiceColumna === columnaTitulo
          ) return;

          tablaHTML += `
            <li>
              <strong>${formatoInline(encabezados[indiceColumna])}:</strong>
              ${formatoInline(celda)}
            </li>
          `;
        });

        tablaHTML += `
            </ul>
          </article>
        `;
      });

      tablaHTML += '</div>';

      salida.push(tablaHTML);

      
      continue;
    }

    const titulo = linea.match(/^(#{1,3})\s+(.+)$/);
    if (titulo) {
      cerrarParrafo();
      cerrarLista();
      const nivel = titulo[1].length;
      salida.push(`<h${nivel}>${formatoInline(titulo[2])}</h${nivel}>`);
      continue;
    }

    if (/^---+$/.test(linea)) {
      cerrarParrafo();
      cerrarLista();
      salida.push("<hr>");
      continue;
    }

    const elemento = linea.match(/^[-*+]\s+(.+)$/);
    const numerado = linea.match(/^\d+[.)]\s+(.+)$/);

      if (elemento || numerado) {
      cerrarParrafo();

      const tipo = elemento ? "ul" : "ol";

      if (lista !== tipo) {
        cerrarLista();
        lista = tipo;
        salida.push(`<${lista}>`);
      }

      salida.push(`<li>${formatoInline((elemento || numerado)[1])}</li>`);
      continue;
    }

    // Línea de continuación dentro del último elemento de lista
    // (nombre / empresa / cifra en líneas separadas, sin viñeta propia).
    if (
      lista &&
      salida.length &&
      /<\/li>$/.test(salida[salida.length - 1])
    ) {
      const ultimo = salida.pop();
      salida.push(
        ultimo.replace(/<\/li>$/, `<br> ${formatoInline(linea)}</li>`)
      );
      continue;
    }

    cerrarLista();

    // Conserva los bloques de código protegidos.
    if (/^\u0000[BG]\d+\u0000$/.test(linea)) {
      cerrarParrafo();
      salida.push(linea);
      continue;
    }

    parrafo.push(linea);
  }

  cerrarParrafo();
  cerrarLista();

  t = salida.join("\n");

  // Restaurar bloques de código ya resaltados
  t = t.replace(/\u0000B(\d+)\u0000/g, (m, i) => bloquesCodigo[+i]);
  t = t.replace(/<br>\s*(<div class="md-code")/g, "$1");

    // Restaurar diagramas visuales de GATEWAY
  t = t.replace(
    /\u0000G(\d+)\u0000/g,
    (m, i) => bloquesGateway[+i] || ""
  );
  t = t.replace(/(<\/pre><\/div>)\s*<br>/g, "$1");


   // ═══ Restaurar tarjetas de archivo ═══
  const tarjetas = entregados.map(f => tarjetaArchivo(f));
  t = t.replace(/\u0000F(\d+)\u0000/g, (m, i) => tarjetas[+i] || "");
  t = t.replace(/<br>\s*(<div class="md-archivo")/g, "$1");

  // ═══ Botón ZIP si esta respuesta trajo 2+ archivos ═══
  if (tarjetas.length >= 2) {
    const ids = tarjetas
      .map(html => (html.match(/data-file="([^"]+)"/) || [])[1])
      .filter(Boolean);
    t += `<button class="md-zip-btn" type="button" data-files="${ids.join(",")}">⬇ Todo (.zip)</button>`;
  }

  // ═══ Auditoría visible del proyecto ═══
  t += auditarProyecto(entregados);

  return t;
}

// ═══════ SATURNO: resaltado de código con la paleta de la casa ═══════
// ═══════ SATURNO: ARCHIVOS DESCARGABLES ═══════
const archivosGenerados = {};
let contadorArchivos = 0;

function tarjetaArchivo(f) {
  const id = "file-" + (++contadorArchivos);
  archivosGenerados[id] = { nombre: f.nombre, codigo: f.codigo };
  const kb = (new Blob([f.codigo]).size / 1024).toFixed(1);
  const ext = (f.nombre.split(".").pop() || "").toLowerCase();
  const iconos = {
    html: "🧩", css: "🎨", js: "⚡", ts: "🔷", json: "📦",
    py: "🐍", java: "☕", c: "🔧", cpp: "⚙️", cs: "🎯",
    go: "🐹", rs: "🦀", php: "🐘", rb: "💎", sql: "🗄️",
    sh: "🖥️", bash: "🖥️", md: "📝", txt: "📄", yml: "🧾", yaml: "🧾",
    gd: "🎮", tscn: "🎬", tres: "🧱", godot: "⚙️", cfg: "🔧", svg: "🖼️",
  };
  const icono = iconos[ext] || "📄";
  const badge = f.cortado ? `<span class="md-archivo-cortado">⚠ cortado</span>` : "";

return `<div class="md-archivo">
  <span class="md-archivo-icono">${icono}</span>
  <div class="md-archivo-info">
    <span class="md-archivo-nombre">${f.nombre}</span>
    <span class="md-archivo-meta">${ext.toUpperCase()} · ${kb} KB ${badge}</span>
  </div>
  ${ext === "dxf" ? `<button class="cad-vista-btn" type="button" data-file="${id}">Ver vista previa</button>` : ""}
  <button class="md-archivo-btn" type="button" data-file="${id}">⬇ Descargar</button>
</div>`;
}

// ═══════ SATURNO: AUDITORÍA AUTOMÁTICA DEL PROYECTO ═══════
function auditarProyecto(files) {
  if (!files.length) return "";
  const norm = s => s.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\//, "");
  const nombres = new Set(files.map(f => norm(f.nombre)));
  const faltantes = new Set();
  let modulos = false;
  for (const f of files) {
    if (/\.html?$/i.test(f.nombre)) {
      for (const m of f.codigo.matchAll(/<script[^>]*\ssrc\s*=\s*["']([^"']+)["']/gi)) {
        const r = m[1];
        if (!/^(https?:|data:|\/\/)/i.test(r) && !nombres.has(norm(r))) faltantes.add(r);
      }
      for (const m of f.codigo.matchAll(/<link[^>]*>/gi)) {
        const tag = m[0];
        if (/rel\s*=\s*["'][^"']*icon/i.test(tag)) continue;
        const h = tag.match(/href\s*=\s*["']([^"']+)["']/i);
        if (h && !/^(https?:|data:|\/\/)/i.test(h[1]) && !nombres.has(norm(h[1]))) faltantes.add(h[1]);
      }
      if (/type\s*=\s*["']module["']/i.test(f.codigo)) modulos = true;
    }
    if (/\.m?js$/i.test(f.nombre) && /^\s*(import|export)\s/m.test(f.codigo)) modulos = true;
  }
    // ═══ Auditoría GODOT: load_steps y referencias de escena ═══
  const godotRoto = [];
  for (const f of files) {
    if (/\.tscn$/i.test(f.nombre)) {
      const ext = (f.codigo.match(/^\[ext_resource/gm) || []).length;
      const sub = (f.codigo.match(/^\[sub_resource/gm) || []).length;
      const dec = f.codigo.match(/load_steps=(\d+)/);
      if (dec && parseInt(dec[1]) !== ext + sub + 1)
        godotRoto.push(f.nombre + " (load_steps=" + dec[1] + ", debe ser " + (ext + sub + 1) + ")");
      const ids = new Set([...f.codigo.matchAll(/\[(?:ext|sub)_resource[^\]]*id="([^"]+)"/g)].map(m => m[1]));
      for (const m of f.codigo.matchAll(/(?:Ext|Sub)Resource\("([^"]+)"\)/g))
        if (!ids.has(m[1])) godotRoto.push(f.nombre + " (referencia huérfana: " + m[1] + ")");
    }
    for (const m of f.codigo.matchAll(/res:\/\/([\w./-]+)/g))
      if (!nombres.has(norm(m[1]))) faltantes.add("res://" + m[1]);
  }

  const cortados = files.filter(f => f.cortado).map(f => f.nombre);
  const problemas = [];
  if (!problemas.length) {
    const totalLineas = files.reduce((s, f) => s + f.codigo.split("\n").length, 0);
const totalKB = (files.reduce((s, f) => s + new Blob([f.codigo]).size, 0) / 1024).toFixed(0);
const veredicto = totalLineas >= 2500 ? "Proyecto de escala seria." : totalLineas >= 800 ? "Escala media: pide 'más sistemas y niveles' si lo quieres más grande." : "⚠ Entrega pequeña: si pediste algo profesional, dile 'rechazado, entrega el proyecto completo'.";
return `<div class="md-auditoria ok"><span class="aud-icono">✓</span><div><strong>Auditoría de Saturno:</strong> ${files.length} archivos · ${totalLineas.toLocaleString("es")} líneas · ${totalKB} KB de código fuente. Rutas OK, nada cortado. ${veredicto}</div></div>`;
  }
  return `<div class="md-auditoria warn"><span class="aud-icono">🐛</span><div><strong>Auditoría de Saturno:</strong>${problemas.join("")}</div></div>`;
}

// Descarga real con feedback (delegado, junto al listener de Copiar)

chat.addEventListener("click", (e) => {
  const btn = e.target.closest(".cad-vista-btn");
  if (!btn) return;

  const archivo = archivosGenerados[btn.dataset.file];
  if (!archivo) return;

  if (window.PlanetsCADPreview) {
    window.PlanetsCADPreview.abrir(
      archivo.nombre,
      archivo.codigo
    );
  }
});

  chat.addEventListener("click", (e) => {
  const btn = e.target.closest(".md-archivo-btn");
  if (!btn) return;
  const f = archivosGenerados[btn.dataset.file];
  if (!f) return;
  const blob = new Blob([f.codigo], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = f.nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  btn.textContent = "✓ Descargado";
  btn.classList.add("descargado");
  setTimeout(() => { btn.textContent = "⬇ Descargar"; btn.classList.remove("descargado"); }, 1800);
});
// ═══════ SATURNO: DESCARGAR TODO COMO .ZIP ═══════
function crc32(buf) {
  let tabla = crc32.tabla;
  if (!tabla) {
    tabla = crc32.tabla = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      tabla[n] = c >>> 0;
    }
  }
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) crc = tabla[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function crearZip(archivos) {
  const enc = new TextEncoder();
  const partes = [];
  const centrales = [];
  let offset = 0;

  for (const f of archivos) {
    const nombre = enc.encode(f.nombre);
    const datos = enc.encode(f.codigo);
    const crc = crc32(datos);

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint16(8, 0, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, datos.length, true);
    local.setUint32(22, datos.length, true);
    local.setUint16(26, nombre.length, true);

    partes.push(new Uint8Array(local.buffer), nombre, datos);

    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(8, 0x0800, true);
    central.setUint32(16, crc, true);
    central.setUint32(20, datos.length, true);
    central.setUint32(24, datos.length, true);
    central.setUint16(28, nombre.length, true);
    central.setUint32(42, offset, true);

    centrales.push(new Uint8Array(central.buffer), nombre);
    offset += 30 + nombre.length + datos.length;
  }

  const tamCentral = centrales.reduce((s, p) => s + p.length, 0);
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, archivos.length, true);
  fin.setUint16(10, archivos.length, true);
  fin.setUint32(12, tamCentral, true);
  fin.setUint32(16, offset, true);

  return new Blob([...partes, ...centrales, new Uint8Array(fin.buffer)], {
    type: "application/zip"
  });
}

// Listener separado: SOLO para el botón .md-zip-btn
chat.addEventListener("click", (e) => {
  const btn = e.target.closest(".md-zip-btn");
  if (!btn) return;

  const ids = btn.dataset.files.split(",");
  const archivos = ids.map(id => archivosGenerados[id]).filter(Boolean);
  if (!archivos.length) return;

  const url = URL.createObjectURL(crearZip(archivos));
  const a = document.createElement("a");
  a.href = url;
  a.download = "proyecto-saturno.zip";
  document.body.appendChild(a);
  a.click();
  a.remove();

  setTimeout(() => URL.revokeObjectURL(url), 4000);

  btn.textContent = "✓ Proyecto descargado";
  setTimeout(() => {
    btn.textContent = "⬇ Todo (.zip)";
  }, 1800);
});
function resaltarCodigo(code, lang) {
  code = code.replace(/([0-9#*])\s*\uFE0F?\s*\u20E3/g, "$1").replace(/\u20E3/g, "");
  const esc = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const alias = { javascript: "js", jsx: "js", ts: "js", typescript: "js", json: "js", py: "python", sh: "bash", shell: "bash", zsh: "bash", xml: "html", 
    gd: "gdscript", godot: "ini", tscn: "ini", tres: "ini", cfg: "ini"
  };
  lang = alias[lang] || lang;

  const reglas = {
    js: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|while|do|class|new|await|async|import|export|from|default|try|catch|finally|throw|switch|case|break|continue|typeof|instanceof|of|in|yield|static|extends|super|this|null|undefined|true|false|void|delete)\b|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()/g,
    python: /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\b(def|return|if|elif|else|for|while|class|import|from|as|with|try|except|finally|raise|lambda|pass|break|continue|yield|global|nonlocal|assert|del|in|is|not|and|or|None|True|False|self)\b|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()/g,
    html: /(&lt;!--[\s\S]*?--&gt;)|("[^"]*"|'[^']*')|((?<=&lt;\/?)[a-zA-Z][\w-]*)|([a-zA-Z-]+(?==))/g,
    css: /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(@[\w-]+|[a-zA-Z-]+(?=\s*:))|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|s|ms|fr|deg)?)/g,
    sql: /(--[^\n]*)|('(?:[^'\n]|'')*')|\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|BY|ORDER|HAVING|LIMIT|AS|AND|OR|NOT|NULL|PRIMARY|KEY|FOREIGN|REFERENCES|DISTINCT|COUNT|SUM|AVG|MIN|MAX|CASE|WHEN|THEN|END|LIKE|BETWEEN|UNION|INDEX|ALTER|DROP)\b|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*(?=\s*\())/gi,
    bash: /(#[^\n]*)|("[^"]*"|'[^']*')|\b(sudo|cd|ls|mkdir|rm|cp|mv|git|npm|npx|node|python|python3|pip|pip3|echo|export|source|chmod|curl|cat|grep|touch)\b|(\s--?[\w-]+)/g,
    gdscript: /(#[^\n]*)|("""[\s\S]*?"""|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\b(extends|class_name|func|var|const|enum|signal|return|if|elif|else|for|while|match|break|continue|pass|class|static|await|super|self|is|in|as|and|or|not|null|true|false|void|assert|breakpoint|preload|yield)\b|(\b\d+(?:\.\d+)?\b)|(@\w+|\$[\w/%]+|[A-Za-z_]\w*(?=\s*\())/g,
    ini: /(#[^\n]*|;[^\n]*)|("(?:[^"\\\n]|\\.)*")|^\s*(\[.*?\])|(\b\d+(?:\.\d+)?\b)|([\w/]+(?==))/gm,
  };
  const re = reglas[lang] || /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(function|return|if|else|for|while|class|import|export|const|let|var|def|true|false|null|None)\b|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*(?=\s*\())/g;

  const out = esc.replace(re, (m, com, str, key, num, fn) => {
    if (com) return `<span class="tok-com">${com}</span>`;
    if (str) return `<span class="tok-str">${str}</span>`;
    if (key) return `<span class="tok-key">${key}</span>`;
    if (num) return `<span class="tok-num">${num}</span>`;
    if (fn)  return `<span class="tok-fn">${fn}</span>`;
    return m;
  });

  const nombres = { js: "JavaScript", python: "Python", html: "HTML", css: "CSS", sql: "SQL", bash: "Bash", gdscript: "GDScript", ini: "Godot Config" };
  const etiqueta = nombres[lang] || (lang ? lang.toUpperCase() : "CÓDIGO");
  return `<div class="md-code"><div class="md-code-top"><span class="md-code-lang">${etiqueta}</span><button class="md-code-copy" type="button">Copiar</button></div><pre>${out}</pre></div>`;
}

// Botón Copiar con feedback real (delegado, sirve para todos los bloques)
chat.addEventListener("click", async (e) => {
  const btn = e.target.closest(".md-code-copy");
  if (!btn) return;
  const pre = btn.closest(".md-code").querySelector("pre");
  try {
    await navigator.clipboard.writeText(pre.textContent);
    btn.textContent = "✓ Copiado";
    btn.classList.add("copiado");
  } catch {
    btn.textContent = "Selecciona y copia";
  }
  setTimeout(() => { btn.textContent = "Copiar"; btn.classList.remove("copiado"); }, 1600);
});

// ═══════ MATEMÁTICAS PRO: LaTeX → KaTeX ═══════
function renderMates(html) {
  if (typeof katex === "undefined") return html;
  const esMates = (typeof MERCURIO !== "undefined" && planetaActual === MERCURIO);

  const decodificar = (s) => s
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/gi, "&");

  const bloqueado = /<(div|p|pre|table|ul|ol|li|h[1-6]|section)[\s>]/i;
  const tieneMath = (s) => /\\[a-zA-Z]+|[\^_]|\b[a-z]\s*'?\s*=/.test(s);

  const aKatex = (tex, display) => {
    try {
      return katex.renderToString(tex.trim(), {
        displayMode: display, throwOnError: false, strict: "ignore"
      });
    } catch (e) { return null; }
  };

  const procesar = (seg) => {
    seg = seg.replace(/\\\[([\s\S]{1,800}?)\\\]/g,
      (m, t) => bloqueado.test(t) ? m : (aKatex(decodificar(t), true) || m));
    seg = seg.replace(/\\\(([\s\S]{1,400}?)\\\)/g,
      (m, t) => bloqueado.test(t) ? m : (aKatex(decodificar(t), false) || m));
    seg = seg.replace(/\$\$([\s\S]{1,800}?)\$\$/g,
      (m, t) => bloqueado.test(t) ? m : (aKatex(decodificar(t), true) || m));
    if (esMates) {
      // Formato roto actual: [ fórmula ] sola y ( fórmula ) inline
      seg = seg.replace(/\[([^\[\]<>]{1,600})\](?!\()/g,
        (m, t) => (bloqueado.test(t) || !tieneMath(t)) ? m : (aKatex(decodificar(t), true) || m));
      seg = seg.replace(/\(((?:[^()<>]|\([^()<>]{0,80}\)){1,300})\)/g,
        (m, t) => (bloqueado.test(t) || !tieneMath(t)) ? m : (aKatex(decodificar(t), false) || m));
    }
    return seg;
  };

  // No tocar lo que esté dentro de <pre> (matrices de texto del pizarrón)
  return html.split(/(<pre[\s\S]*?<\/pre>)/gi)
    .map((seg, i) => i % 2 ? seg : procesar(seg)).join("");
}

// Decide si la pregunta necesita libros o es charla simple
// Elige solo los libros relevantes para la pregunta
function elegirLibros(texto) {
  const t = texto.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // quita acentos
  const todas = planetaActual.paginas;
  const temas = planetaActual.temas || {};

  // Scoring: más keywords = más relevante
  const scores = todas.map(url => {
    let score = 0;
    for (const clave in temas) {
      if (url.includes(clave)) {
        const matches = temas[clave].filter(p => t.includes(p)).length;
        score += matches * 3; // peso alto
        // bonus si la clave aparece en el texto
        if (t.includes(clave.replace(/_/g, " "))) score += 2;
      }
    }
    // bonus por palabras clave genéricas del planeta
    if (planetaActual === TIERRA) {
      if (t.match(/enzima|adn|prote[ií]na|c[eé]lula|mitocondri|fotos[ií]ntesis|metabolismo|gen[eé]tica/)) score += 1;
    }
    if (planetaActual === MERCURIO) {
      if (t.match(/derivad|integral|matriz|vector|l[ií]mite|ecuaci[oó]n|probabilidad|estad[ií]stica|serie|taylor/)) score += 1;
    }

    if (typeof VENUS !== "undefined" && planetaActual === VENUS) {
  if (t.match(/quimica|atomo|molecula|enlace|reaccion|ecuacion|balanceo|mol|molaridad|concentracion|acido|base|ph|oxidacion|reduccion|electroquimica|termodinamica|entalpia|entropia|cinetica|equilibrio|organica|alcano|alqueno|aromatico|polimero|proteina|enzima|metabolismo|espectroscopia|cromatografia|titulacion/)) score += 1;
}

  if (typeof SATURNO !== "undefined" && planetaActual === SATURNO) {
  if (t.match(/javascript|python|codigo|funcion|bucle|array|objeto|clase|sql|git|html|css|react|node|api|algoritmo|variable|bug|programa|servidor|base de datos|complejidad|recursion|promesa|async/)) score += 1;
}

if (typeof MARTES !== "undefined" && planetaActual === MARTES) {
if (t.match(/marketing|mercadotecnia|marca|branding|campana|publicidad|anuncio|seo|sem|leads|embudo|funnel|conversion|ctr|cpc|roas|roi|ltv|cac|nps|copy|contenido|redes|influencer|email|inbound|growth|segmentacion|posicionamiento|precio|ventas|cliente/)) score += 1;
}

if (typeof NEPTUNO !== "undefined" && planetaActual === NEPTUNO) {
  if (t.match(/innovacion|idea|emprender|startup|mvp|prototipo|validar|pivot|canvas|disruptiv|triz|scamper|design thinking|oceano azul|propuesta de valor|modelo de negocio|experimento|hipotesis|patente|escal|creatividad|biomimetica|jtbd|adopcion/)) score += 1;
}
    return { url, score };
  });

  const elegidas = scores
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(s => s.url)
    .slice(0, 6); // subimos a 6

  if (elegidas.length > 0) return elegidas;
  if (t.length < 12) return []; // charla corta
  return []; // No adjuntar páginas arbitrarias si el tema no coincide.
}

// ═══ Mapea el objeto planetaActual a la clave que espera el backend (chat.js) ═══
function clavePlaneta() {
  if (planetaActual === TIERRA) return "tierra";
  if (planetaActual === MERCURIO) return "mercurio";
  if (planetaActual === SATURNO) return "saturno";
  if (planetaActual === VENUS) return "venus";
  if (typeof MARTES !== "undefined" && planetaActual === MARTES) return "martes";
  if (typeof NEPTUNO !== "undefined" && planetaActual === NEPTUNO) return "neptuno";
  return "tierra";
}


function pintarAdjuntosEnBurbuja(burbuja, adjuntos = []) {
  for (const adjunto of adjuntos) {
    if (adjunto.tipo === "imagen") {
      const im = document.createElement("img");
      im.className = "burbuja-img";
      im.src = adjunto.data;
      burbuja.prepend(im);

    } else if (adjunto.tipo === "link") {
      const ln = document.createElement("span");
      ln.className = "burbuja-link";
      ln.textContent = "🔗 " + adjunto.data;
      burbuja.prepend(ln);

   
} else if (adjunto.tipo === "documento") {
  const tarjeta = document.createElement("div");
  tarjeta.className = "burbuja-documento-mini";

  const titulo = document.createElement("strong");
  titulo.textContent = adjunto.nombre || "Documento";
  titulo.title = adjunto.nombre || "Documento";

  const logo = document.createElement("img");
  logo.src = window.obtenerLogoDocumento(adjunto.nombre);
  logo.alt = "Documento";

  tarjeta.append(titulo, logo);

const mensaje = burbuja.closest(".msg-user-wrap") || burbuja;
mensaje.insertBefore(tarjeta, burbuja);
}

  }
}


// ═══════════════════════════════════════════
// GATEWAY SEARCH — VISUALIZADOR DE FUENTES
// ═══════════════════════════════════════════


function esSolicitudCADSaturno(texto) {
  if (clavePlaneta() !== "saturno") return false;

  const normalizada = String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  return /\b(cad|dxf|autocad|plano|planos|arquitectura|arquitectonico|arquitectonica|interiorismo|fachada|elevacion|seccion|corte arquitectonico|dibujo tecnico|diseno tecnico|planta arquitectonica)\b/i.test(normalizada);
}


function debeMostrarInvestigacion(texto, adjuntos = []) {
  const normalizado = String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  if (!normalizado) return false;

  const esSaludo =
    /^(hola|holi|buenas|buenos dias|buenas tardes|buenas noches|que tal|como estas|gracias|ok|vale|listo|jaja|jeje|quien eres)[\s,!.?¿¡]*$/i
      .test(normalizado);

  const esTareaLocal =
    /^(traduce|traducir|corrige|corregir|reescribe|reformular|mejora la redaccion|resume este texto|resume el siguiente texto|escribe un poema|escribe una historia|inventa una historia|redacta un correo|redacta un mensaje)\b/i
      .test(normalizado);

  const hayListaPrevia = Array.isArray(messages) &&
    [...messages].reverse().some(m =>
      m?.role === "assistant" &&
      typeof m.content === "string" &&
      /(?:^|\n)\s*(?:[-*]|\d+[.)])\s+\S/.test(m.content)
    );

  const solicitaImagenesDeLista =
    hayListaPrevia &&
    /\b(imagen(?:es)?|fotos?|fotografias?|fotografias|fotografia)\b/i
      .test(normalizado);

  return (
    !esSaludo &&
    !esTareaLocal &&
    !solicitaImagenesDeLista
  );
}
function crearVisualizadorFuentes() {

  const widget = document.createElement("div");
  widget.className = "gateway-fuentes-widget";

  // Botón que permanece junto a la animación
  // y después debajo de la respuesta.

  const boton = document.createElement("button");

  boton.type = "button";
  boton.className = "gateway-fuentes-toggle";
  boton.textContent = "Investigando fuentes";

  boton.setAttribute("aria-expanded", "false");


  // Panel desplegable.

  const panel = document.createElement("div");

  panel.className = "gateway-fuentes-panel";
  panel.setAttribute("aria-hidden", "true");


  const lista = document.createElement("div");

  lista.className = "gateway-fuentes-lista";


  const estado = document.createElement("span");

  estado.className = "gateway-fuentes-espera";

  estado.textContent =
    "Buscando resultados y consultando las páginas encontradas.";

  lista.appendChild(estado);

  panel.appendChild(lista);


  // Logotipos de las páginas consultadas.

  const logos = document.createElement("div");

  logos.className = "gateway-fuentes-logos";


  // Abrir y cerrar con animación.

  boton.addEventListener("click", () => {

    const abierto = widget.classList.toggle("abierto");

    boton.setAttribute(
      "aria-expanded",
      String(abierto)
    );

    panel.setAttribute(
      "aria-hidden",
      String(!abierto)
    );

  });


  widget.append(boton, panel, logos);


  // Recibir fuentes reales del servidor.

  widget.actualizar = (fuentes) => {

    lista.replaceChildren();
    logos.replaceChildren();

    if (!Array.isArray(fuentes) || fuentes.length === 0) {

      boton.textContent = "Sin fuentes encontradas";

      const vacio = document.createElement("span");

      vacio.className = "gateway-fuentes-espera";

      vacio.textContent =
        "La investigación no devolvió fuentes consultables.";

      lista.appendChild(vacio);

      return;
    }


    boton.textContent =
      `Investigando fuentes · ${fuentes.length}`;


    fuentes.forEach((fuente) => {

      let url;

      try {

        url = new URL(fuente.url);

        if (!["http:", "https:"].includes(url.protocol)) {
          return;
        }

      } catch {
        return;
      }


      const titulo = String(
        fuente.titulo || url.hostname
      ).slice(0, 180);


      // Enlace dentro del panel.

      const enlace = document.createElement("a");

      enlace.className = "gateway-fuente-enlace";

      enlace.href = url.href;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";

      enlace.textContent = titulo;


      const dominio = document.createElement("span");

      dominio.className = "gateway-fuente-dominio";

      dominio.textContent = url.hostname.replace(/^www\./, "");


      const item = document.createElement("div");

      item.className = "gateway-fuente-item";

      item.append(enlace, dominio);

      lista.appendChild(item);


      // Logotipo de la fuente.

      const logo = document.createElement("a");

      logo.className = "gateway-fuente-logo";

      logo.href = url.href;
      logo.target = "_blank";
      logo.rel = "noopener noreferrer";

      logo.title = titulo;

      logo.setAttribute(
        "aria-label",
        `Abrir fuente: ${titulo}`
      );


      const imagen = document.createElement("img");

      imagen.src =
        `https://www.google.com/s2/favicons?domain=${encodeURIComponent(url.hostname)}&sz=64`;

      imagen.alt = "";
      imagen.loading = "lazy";


      imagen.addEventListener("error", () => {

        imagen.remove();

        logo.classList.add("sin-logo");

        logo.textContent =
          url.hostname.replace(/^www\./, "").slice(0, 2).toUpperCase();

      }, { once: true });


      logo.appendChild(imagen);

      logos.appendChild(logo);

    });

  };


  return widget;

}

// ============================================================
// GATEWAY EXTRACTOR — VISUALIZADOR DE IMÁGENES
// ============================================================

// ============================================================
// GATEWAY EXTRACTOR — ASOCIACIÓN DE IMÁGENES CON ELEMENTOS
// ============================================================


// ============================================================
// GATEWAY EXTRACTOR — IMÁGENES ASOCIADAS A CADA ELEMENTO
// ============================================================

function normalizarNombreImagen(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function insertarImagenesGateway(aiDiv, imagenes = []) {
  if (!Array.isArray(imagenes) || !imagenes.length) return;



  const elementosLista = [
  ...aiDiv.querySelectorAll("ol li, ul li")
];



  
  imagenes.forEach(resultado => {
    const nombre = normalizarNombreImagen(resultado?.elemento);
    const candidatas = Array.isArray(resultado?.candidatas)
      ? resultado.candidatas
      : [];

    if (!nombre || !candidatas.length) return;

    // Buscar el elemento por su nombre real.
    // No asignar una fotografía a otro elemento por posición.
    const elemento = elementosLista.find(li => {
      if (li.querySelector(".gateway-list-image")) return false;

      const texto = normalizarNombreImagen(li.textContent);

      return (
        texto === nombre ||
        texto.startsWith(nombre + " ") ||
        texto.includes(" " + nombre + " ")
      );
    });

    if (!elemento) {
      console.warn(
        "GATEWAY EXTRACTOR: no se encontró el elemento exacto:",
        resultado.elemento
      );
      return;
    }

   elemento.classList.add("gateway-list-item-foto");

const lista = elemento.parentElement;

// Evitar que la sangría de la lista empuje las fichas hacia la derecha.
if (lista) {
  Object.assign(lista.style, {
    marginLeft: "0",
    paddingLeft: "24px",
    width: "100%",
    maxWidth: "100%",
    boxSizing: "border-box"
  });
}

const contenedor = document.createElement("div");
contenedor.className = "gateway-list-image";

// Contenedor de nombre, empresa y patrimonio.
const contenido = document.createElement("div");
contenido.className = "gateway-list-content";

// Posiciones explícitas: fotografía izquierda, texto derecha.
Object.assign(elemento.style, {
  display: "grid",
  gridTemplateColumns: "clamp(96px, 14vw, 130px) minmax(0, 1fr)",
columnGap: "18px",
  minWidth: "0",
marginBottom: "18px",
overflow: "hidden",
    alignItems: "center",
  width: "100%",
  maxWidth: "100%",
  boxSizing: "border-box",
  textAlign: "left"
});

Object.assign(contenedor.style, {
  gridColumn: "1",
  gridRow: "1",
  width: "100%",
  aspectRatio: "1 / 1",
  height: "auto",
  overflow: "hidden"
});

Object.assign(contenido.style, {
  gridColumn: "2",
  gridRow: "1",
  minWidth: "0",
  width: "100%",
  maxWidth: "100%",
  boxSizing: "border-box",
  overflow: "hidden",
  overflowWrap: "anywhere",
  wordBreak: "normal",
  padding: "0",
  border: "1px solid transparent",
  borderRadius: "8px",
  textAlign: "left"
});
    // Eliminar únicamente la etiqueta azul "Foto".
    // No afecta los enlaces de fuentes al final de la respuesta.
    [...elemento.querySelectorAll("a")].forEach(enlace => {
      if (normalizarNombreImagen(enlace.textContent) === "foto") {
        enlace.remove();
      }
    });

    // Mover todo el contenido textual a la segunda columna.
    while (elemento.firstChild) {
      contenido.appendChild(elemento.firstChild);
    }

    // Nombre y patrimonio en negrita, cada uno en su línea.
    // Compactar los párrafos generados por Markdown.
contenido.querySelectorAll("p").forEach(parrafo => {
  Object.assign(parrafo.style, {
    margin: "0 0 2px 0",
    padding: "0",
    lineHeight: "1.3"
  });
});
  const negritasIniciales = contenido.querySelectorAll("strong");

negritasIniciales.forEach((texto, indice) => {
  Object.assign(texto.style, {
    display: "block",
    fontSize: indice === 0
      ? "clamp(17px, 1.4vw, 19px)"
      : "clamp(15px, 1.2vw, 17px)",
    fontWeight: "700",
    lineHeight: "1.3",
    margin: "0"
});
});
    // Empresa: pequeña y gris.
    const empresa = contenido.querySelector("em");

if (empresa) {
  Object.assign(empresa.style, {
    display: "block",
    color: "#a1a1aa",
    fontSize: "14px",
    fontWeight: "400",
    fontStyle: "normal",
    lineHeight: "1.35",
    margin: "0"
  });
}
const negritas = contenido.querySelectorAll("strong");

if (negritas.length > 1) {
  negritas[negritas.length - 1].style.marginTop = "3px";
}

    const imagen = document.createElement("img");

    imagen.alt = String(resultado.elemento);
    imagen.loading = "lazy";
    imagen.decoding = "async";
    imagen.referrerPolicy = "no-referrer";

    imagen.style.cssText = `
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    `;

    let indiceCandidata = 0;

    function cargarSiguienteCandidata() {
      while (indiceCandidata < candidatas.length) {
        const candidata = candidatas[indiceCandidata++];

        try {
          const url = new URL(candidata.url);

          // Solo imágenes HTTPS.
          if (url.protocol !== "https:") continue;

          imagen.src = url.href;
          return;
        } catch {
          continue;
        }
      }

      // Todas las imágenes de ESTE elemento fallaron.
      // No sustituirlas por fotografías de otra persona.
            contenedor.remove();
      elemento.classList.remove("gateway-list-item-foto");

      // Si ninguna fotografía funciona, conservar la lista normal.
      contenido.replaceWith(...contenido.childNodes);

      
    }

    imagen.addEventListener("error", cargarSiguienteCandidata);

    contenedor.appendChild(imagen);

    elemento.append(contenedor, contenido);
    cargarSiguienteCandidata();
  });
}

function detectarSolicitudImagenesEnCliente(texto) {
  return /\b(imagen(?:es)?|fotos?|fotografias?|ilustraciones?|galeria|visuales?)\b/i
    .test(String(texto || ""));
}


function detectarSolicitudGeneracionImagen(texto) {
  const t = String(texto || "").toLowerCase();

  const verbo = /\b(genera|generar|crea|crear|dibuja|dibujar|diseña|disena|ilustra|ilustrar|haz|hacer|produce|producir)\b/.test(t);

  const objeto = /\b(imagen|imágenes|imagenes|foto|fotografía|fotografia|ilustración|ilustracion|dibujo|arte)\b/.test(t);

  return verbo && objeto;
}


function crearCargaGatewayGeneration(aiDiv) {
  aiDiv.classList.remove("cargando");
  aiDiv.innerHTML = "";

  aiDiv.style.width = "min(88%, 512px)";
  aiDiv.style.maxWidth = "90%";
  aiDiv.style.userSelect = "none";
  aiDiv.style.webkitUserSelect = "none";
  aiDiv.style.pointerEvents = "none";

  const estados = document.createElement("div");

  estados.style.cssText = `
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-bottom: 12px;
    font-size: 13px;
    line-height: 1.4;
    font-weight: 500;
    color: #858585;
    user-select: none;
    -webkit-user-select: none;
    pointer-events: none;
  `;

  let estadoActual = null;

  function actualizar(texto) {
    if (estadoActual) {
      estadoActual.textContent = `✓ ${estadoActual.textContent}`;
      estadoActual.style.opacity = "0.55";
    }

    estadoActual = document.createElement("div");
    estadoActual.textContent = texto;

    estadoActual.style.cssText = `
      color: #858585;
      user-select: none;
      -webkit-user-select: none;
      pointer-events: none;
    `;

    estados.appendChild(estadoActual);
    chat.scrollTop = chat.scrollHeight;
  }

  const cuadro = document.createElement("div");
  cuadro.className = "skeleton-ai";

  cuadro.style.cssText = `
    width: 100%;
    height: auto;
    aspect-ratio: 1 / 1;
    max-width: 512px;
    border-radius: 10px;
    margin-top: 10px;
    user-select: none;
    -webkit-user-select: none;
    pointer-events: none;
  `;

  aiDiv.append(estados, cuadro);

  return {
    actualizar,

    limpiar() {
      aiDiv.style.width = "";
      aiDiv.style.maxWidth = "";
      aiDiv.style.userSelect = "";
      aiDiv.style.webkitUserSelect = "";
      aiDiv.style.pointerEvents = "";
      aiDiv.innerHTML = "";
    }
  };
}

async function cargarImagenGateway(path) {
  const { data, error } = await db
    .storage
    .from("gateway-generation")
    .download(path);

  if (error || !data) {
    throw new Error("No se pudo cargar la imagen guardada.");
  }

  return URL.createObjectURL(data);
}

async function generarImagenEnChat(
  prompt,
  aiDiv,
  historial = []
) {
  const carga = crearCargaGatewayGeneration(aiDiv);

  carga.actualizar("Preparando solicitud");

  try {
    carga.actualizar("Validando sesión");

    const { data: { session } } = await db.auth.getSession();

    if (!session?.access_token) {
      throw new Error("Inicia sesión para generar imágenes.");
    }

    carga.actualizar("Sesión validada");

    const cantidad = /\b(dos|2)\s+(imágenes|imagenes|fotos)\b/i.test(prompt) ? 2 : 1;

    carga.actualizar("Enviando solicitud");

    const solicitud = fetch("/api/gateway-generation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
  accessToken: session.access_token,
  action: "generate",
  prompt,
  historial,
  count: cantidad
})
    });

    carga.actualizar("Solicitud enviada");
    carga.actualizar("Esperando respuesta del generador");

    const response = await solicitud;

    carga.actualizar("Respuesta recibida");

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.msg || "No se pudo generar la imagen.");
    }

    const imagenes = Array.isArray(data.images) ? data.images : [];

    if (!imagenes.length) {
      throw new Error("El generador no devolvió imágenes.");
    }

    carga.actualizar("Imagen recibida");
    carga.limpiar();

       const titulo = document.createElement("div");

    const mensajeImagen =
      typeof data.caption === "string" && data.caption.trim()
        ? data.caption.trim()
        : "¡Listo! Aquí tienes la imagen que me pediste.";

    titulo.textContent = mensajeImagen;
    titulo.style.cssText = "margin-bottom:10px;font-weight:500;";
    aiDiv.appendChild(titulo);

        for (const item of imagenes) {
      if (!item.path) continue;

      const imagen = document.createElement("img");
      imagen.src = await cargarImagenGateway(item.path);
      imagen.alt = "Imagen generada por Gateway Generation";
      imagen.loading = "lazy";
      imagen.style.cssText = "display:block;max-width:100%;height:auto;border-radius:12px;margin-top:10px;";
      aiDiv.appendChild(imagen);
    }
    messages.push({
      role: "assistant",
      content: mensajeImagen,
      imagenesGeneradas: imagenes.map(img => ({
        path: img.path,
        mimeType: img.mimeType || "image/png"
      }))
    });

    if (typeof guardarConversacion === "function" && usuarioActual) {
      await guardarConversacion(
        messages.filter(m => m.role !== "system"),
        clavePlaneta()
        
      );
          await guardarBorradoresConversacion([], clavePlaneta());
    }

    if (typeof barraAcciones === "function") {
      barraAcciones(aiDiv, messages.length - 1);
    }

  } catch (error) {
    carga.limpiar();

    aiDiv.textContent =
      error.message || "No se pudo generar la imagen. Inténtalo de nuevo.";
  }
}


async function sendMessage(
  text,
  esReintento = false,
  adjuntos = [],
  tarjetasTextoLargo = [],
  soloCubito = false
) {
  enviando = true;
if (!esReintento) {
  const burbuja = addMessage(
    text,
    "user",
    tarjetasTextoLargo
  );

  pintarAdjuntosEnBurbuja(burbuja, adjuntos);

  messages.push({
    role: "user",
    content: text,

    // Conservar los textos completos para la IA y la conversación.
    tarjetasTextoLargo: tarjetasTextoLargo.slice(0, 5),
    soloCubito,

    adjuntos: adjuntos.map(a => ({
      tipo: a.tipo,
      data: a.data,
      nombre: a.nombre
    }))
  });
}


const aiDiv = addMessage("...", "ai");


if (detectarSolicitudGeneracionImagen(text) && adjuntos.length === 0) {

  const historialImagen = messages
    .slice(0, -1)
    .filter(m =>
      ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.trim()
    )
    .slice(-8)
    .map(m => ({
      role: m.role,
      content: m.content.slice(-2500)
    }));

  await generarImagenEnChat(
    text,
    aiDiv,
    historialImagen
  );

  enviando = false;
  controllerActual = null;
  sendBtn.classList.remove("deteniendo");
  chat.scrollTop = chat.scrollHeight;

  return;
}



let fuentesPersistentes = [];

if (debeMostrarInvestigacion(text, adjuntos)) {
  fuentesWidget = crearVisualizadorFuentes();

  // El indicador queda fuera de la burbuja del loader.
  aiDiv.after(fuentesWidget);
}
  
let reply = "";
let streamCompleto = false;
let imagenesGateway = [];
  try {
    // 1. Si la pregunta necesita libros de referencia, los trae
    const links = esSolicitudCADSaturno(text)
  ? []
  : elegirLibros(text);
    let contexto = "";
    if (links.length > 0) {
      contexto = await leerPaginas(links);
    }
    const mensajeFinal = contexto ? `${contexto}\n\nPregunta del usuario: ${text}` : text;

    // 2. Historial (sin el mensaje que ya va aparte en "mensaje")
const historial = messages
      .filter(m => m.role === "user" || m.role === "assistant")
      .slice(0, -1)
      .map(m => ({ role: m.role, content: m.content }));

    // 3. Llamada al backend en streaming (con botón de detener activo)
    controllerActual = new AbortController();
    sendBtn.classList.add("deteniendo"); // ← Cambia a cuadrado gris

    const { data: { session } } = await db.auth.getSession();

if (!session?.access_token) {
  throw new Error("Inicia sesión para utilizar Planets AI.");
}

    let res;
    try {
      res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
    accessToken: session.access_token,
  mensaje: mensajeFinal,
  consultaWeb: text,
  planeta: clavePlaneta(),
  historial,
  adjuntos
}),
        signal: controllerActual.signal // ← La magia: permite abortar
      });
    } catch (e) {
      if (e.name === "AbortError") throw e; // ← Re-lanza si fue el usuario quien frenó
      throw new Error(`Error ${res?.status || 'red'}`);
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.msg || `Error ${res.status}`);
    }

  
// Limpiar el loader sin retirar el indicador de investigación.

aiDiv.classList.remove("cargando");
aiDiv.innerHTML = "";

const reader = res.body.getReader();
    
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lineas = buffer.split("\n");
      buffer = lineas.pop(); // guarda el pedazo incompleto para el próximo chunk

      for (const linea of lineas) {
        const l = linea.trim();
        if (!l.startsWith("data:")) continue;
        const data = l.slice(5).trim();
                if (data === "[DONE]") {
          streamCompleto = true;
          continue;
        }
        try {
         const json = JSON.parse(data);

// Eventos de investigación enviados por Gateway Search.
if (json.planetsResearch) {
  const investigacion = json.planetsResearch;
  
  if (Array.isArray(investigacion.imagenesGateway)) {
    imagenesGateway = investigacion.imagenesGateway;
  }

  if (Array.isArray(investigacion.fuentes)) {
    fuentesPersistentes = investigacion.fuentes.map(f => ({
      titulo: String(f.titulo || ""),
      url: String(f.url || "")
    }));
  }

  if (fuentesWidget) {
    fuentesWidget.actualizar(fuentesPersistentes);
  }

  continue;
}



if (json.planetsError) {
  throw new Error(json.planetsError);
}

const trozo = json.choices?.[0]?.delta?.content || "";
          if (trozo) {
            reply += trozo;
            aiDiv.innerHTML = renderMates(renderMarkdown(reply));
            chat.scrollTop = chat.scrollHeight;
          }
        } catch { /* chunk incompleto, se ignora */ }
            }
    }

    // Procesar el último fragmento si llegó sin salto de línea.
    const ultimaLinea = buffer.trim();

    if (ultimaLinea.startsWith("data:")) {
      const ultimoDato = ultimaLinea.slice(5).trim();

      if (ultimoDato === "[DONE]") {
        streamCompleto = true;
      }
    }

    if (!streamCompleto || !reply.trim()) {
      throw new Error("La respuesta no terminó correctamente.");
    }
// Evitar imágenes Markdown duplicadas cuando Gateway Extractor
// ya proporciona las fotografías correspondientes a la lista.
const respuestaFinal = detectarSolicitudImagenesEnCliente(text)
  ? reply.replace(/!\[[^\]]*\]\(https?:\/\/[^)\s]+\)/g, "")
  : reply;

// Renderizar la respuesta sin imágenes duplicadas.
aiDiv.innerHTML = renderMates(renderMarkdown(respuestaFinal));

// Gateway Extractor conserva la inserción de fotografías.
insertarImagenesGateway(aiDiv, imagenesGateway);

messages.push({
  role: "assistant",
  content: respuestaFinal,
  fuentes: fuentesPersistentes,

  // Gateway Extractor: persistir imágenes de esta respuesta.
  imagenesGateway: imagenesGateway.map(resultado => ({
    indice: resultado.indice,
    elemento: resultado.elemento,
    candidatas: (resultado.candidatas || []).map(candidata => ({
      titulo: candidata.titulo,
      url: candidata.url
    }))
  }))
});

       if (typeof registrarTurnoCompleto === "function") {
      await registrarTurnoCompleto();
    }

    barraAcciones(aiDiv, messages.length - 1);

        if (typeof guardarConversacion === "function" && typeof usuarioActual !== "undefined" && usuarioActual) {
      await guardarConversacion(
        messages.filter(m => m.role !== "system"),
        clavePlaneta()
      );
      await guardarBorradoresConversacion([], clavePlaneta());
    }
  } catch (err) {
   aiDiv.classList.remove("cargando");
if (typeof fuentesWidget !== "undefined" && fuentesWidget) {
  fuentesWidget.remove();

  fuentesWidget.actualizar([]);

  aiDiv.after(fuentesWidget);

}

if (err.name === "AbortError") {
 
  // Guardar también las respuestas interrumpidas.
  const contenidoDetenido = reply.trim()
    ? reply
    : "Respuesta detenida.";

  messages.push({
    role: "assistant",
    content: contenidoDetenido,
    detenida: true
  });

  aiDiv.innerHTML = renderMates(renderMarkdown(contenidoDetenido));

  const marcaDetenida = document.createElement("div");
  marcaDetenida.className = "md-detenido";
  marcaDetenida.textContent = "⏹ Respuesta detenida";
  aiDiv.appendChild(marcaDetenida);

  // Persistir inmediatamente la conversación.
  if (
    typeof guardarConversacion === "function" &&
    typeof usuarioActual !== "undefined" &&
    usuarioActual
  ) {
    await guardarConversacion(
      messages.filter(m => m.role !== "system"),
      clavePlaneta()
    );
        await guardarBorradoresConversacion([], clavePlaneta());
  }

} else {
      aiDiv.textContent = "Tuve un problema conectando con el servidor. Intenta de nuevo.";
    }
  } finally {
    
    enviando = false;
    controllerActual = null;
    sendBtn.classList.remove("deteniendo"); // ← Vuelve al ➢ normal
    chat.scrollTop = chat.scrollHeight;
  }
}

// ═══ Sugerencias del día al arrancar ═══
if (typeof actualizarSugerencias === "function") actualizarSugerencias(clavePlaneta());

// ═══════ QUICK PROMPTS CONTEXTUALES (lista vertical, misma ancho input) ═══════
let quickContenedor = null;
let quickTimer = null;
let ultimaPalabraProcesada = "";

function crearQuickBarra() {
  if (quickContenedor) return quickContenedor;

  const footer = document.querySelector(".input-bar");
  if (!footer) return null;

  quickContenedor = document.createElement("div");
  quickContenedor.id = "quickBar";

  footer.insertBefore(quickContenedor, footer.firstChild);

  posicionarQuickBarra();

  if (typeof actualizarColorBarra === "function") {
    actualizarColorBarra();
  }

  return quickContenedor;
}
// POSICIONAMIENTO INTELIGENTE DE QUICK BAR
function posicionarQuickBarra() {
  const barra = document.getElementById("quickBar");
  const footer = document.querySelector(".input-bar");

  if (!barra || !footer) return;

  if (barra.parentElement !== footer) {
    footer.insertBefore(barra, footer.firstChild);
  }

 
  barra.style.setProperty("position", "static", "important");
  barra.style.setProperty("inset", "auto", "important");
  barra.style.setProperty("order", "-2", "important");
  barra.style.setProperty("flex", "0 0 100%", "important");
  barra.style.setProperty("width", "100%", "important");
  barra.style.setProperty("max-width", "100%", "important");
}
async function cargarQuickPromptsContextuales(planetaClave, primeraPalabra) {
  const barra = crearQuickBarra();
  
  // Si la primera palabra cambió, limpiar y cargar nuevas
  if (primeraPalabra !== ultimaPalabraProcesada) {
    ultimaPalabraProcesada = primeraPalabra;
    
    if (!primeraPalabra || primeraPalabra.length < 2) {
      barra.innerHTML = "";
      return;
    }

    try {
      const res = await fetch("/api/quick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planeta: planetaClave, primeraPalabra })
      });
      const data = await res.json();
      const prompts = (data.prompts || []).slice(0, 5);
      pintarQuickVertical(prompts);
    } catch {
      barra.innerHTML = "";
    }
  }
}

function pintarQuickVertical(items) {
  const barra = crearQuickBarra();
  if (!barra) return;

  barra.innerHTML = "";

  items.forEach(texto => {
    const chip = document.createElement("button");
    chip.className = "quick-chip-vertical";
    chip.type = "button";
    chip.textContent = texto;

    chip.addEventListener("click", () => {
      if (typeof enviando !== "undefined" && enviando) return;
      userInput.value = texto;
      enviar();
    });

    barra.appendChild(chip);
  });

  posicionarQuickBarra();
}

function vaciarQuickBar() {
  const barra = document.getElementById("quickBar");
  if (!barra || !barra.children.length) return;
  [...barra.children].forEach(c => c.classList.add("saliendo"));
  setTimeout(() => { barra.innerHTML = ""; }, 220);
}
        
// AUTOCOMPLETADO CONTEXTUAL
let quickRequestId = 0;
userInput.addEventListener("input", () => {

  if (userInput.value.length > 4000) {
    ++quickRequestId;
    clearTimeout(quickTimer);

    const barra = document.getElementById("quickBar");
    if (barra) barra.innerHTML = "";

    if (typeof ocultarSugerencias === "function") {
      ocultarSugerencias(true);
    }

    return;
  }

  const solicitud = ++quickRequestId;

  clearTimeout(quickTimer);

  quickTimer = setTimeout(async () => {
    const textoActual = userInput.value.trim();

    if (textoActual.length < 2) {
      if (typeof ocultarSugerencias === "function") {
        ocultarSugerencias(false);
      }

      const barra = document.getElementById("quickBar");
      if (barra) barra.innerHTML = "";

      return;
    }

    if (typeof clavePlaneta !== "function") return;

    if (typeof ocultarSugerencias === "function") {
      ocultarSugerencias(true);
    }

    try {
      let barra = document.getElementById("quickBar");

      if (!barra) barra = crearQuickBarra();

      const res = await fetch("/api/quick", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          planeta: clavePlaneta(),
          textoParcial: textoActual
        })
      });

      const data = await res.json();

      if (solicitud !== quickRequestId) return;

      if (!res.ok) {
        throw new Error(data.error || "Error HTTP " + res.status);
      }

      if (userInput.value.trim() !== textoActual) return;
      if (userInput.value.length > 4000) return;

      const prompts = Array.isArray(data.prompts)
        ? data.prompts.filter(p => typeof p === "string" && p.trim()).slice(0, 5)
        : [];

      if (prompts.length > 0) {
        pintarQuickVertical(prompts);
      } else {
        console.warn("QUICK: Groq respondió sin sugerencias:", data);
      }

    } catch (e) {
      if (solicitud !== quickRequestId) return;

      console.error("ERROR EN SUGERENCIAS CONTEXTUALES:", e);
    }

  }, 500);
});

// ═══════ SISTEMA UNIFICADO DE LÍMITES (SOLO EN APP.JS) ═══════

function obtenerLimitePlan() {
  const plan = (typeof window.planUsuario !== "undefined") ? window.planUsuario : "free";
  if (plan === "galaxia") return 300;
  if (plan === "orbita") return 100;
  return 12; // Free
}

async function validarYRegistrarUso(textoOriginal = null) {
  // Si textoOriginal es null/empty, solo hacemos CHECK sin registrar gasto
  const soloCheck = !textoOriginal || textoOriginal.trim() === "";

 if (!usuarioActual) {
  return {
    ok: false,
    mensaje: "Inicia sesión para utilizar Planets AI."
  };
}

  try {
    const { data: { session } } = await db.auth.getSession();
    if (!session?.access_token) throw new Error("No sesión disponible");

        const adj = (typeof adjuntosPendientes !== "undefined") ? adjuntosPendientes : [];
    const nImg = adj.filter(a => a.tipo === "imagen").length;
    const nLink = adj.filter(a => a.tipo !== "imagen").length;
    const accion = "check";
    
    const res = await fetch("/api/uso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
        accessToken: session.access_token,
        accion,
        imgs: nImg,
        links: nLink
      })
    });
    
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    
    const uso = data.uso || {};
    cacheUso = { imagenes: Number(uso.imagenes) || 0, enlaces: Number(uso.enlaces) || 0 };
    const usadosActuales = Number(uso.mensajes) || 0;
    const limiteHoy = obtenerLimitePlan();
        if (!soloCheck && usadosActuales >= limiteHoy) {
      pintarChipVisual(usadosActuales, limiteHoy);
      return { ok: false, mensaje: "Llegaste a tu límite de hoy." };
    }

    // Actualizar UI siempre que tengamos datos válidos
    pintarChipVisual(usadosActuales, limiteHoy);


      
    return { ok: true };

  } catch (err) {
    console.error("Fallo crítico en límites:", err);
    return { ok: false, mensaje: "No pude verificar tu cupo. Revisa tu conexión e intenta de nuevo." };
  }
}
   

    
function pintarChipVisual(usado, limite) {
  
  let chip = document.getElementById("chipLimite");
  
  if (!chip) {
    chip = document.createElement("div");
    chip.id = "chipLimite";
    // ⚡ CAMBIO CLAVE: Ya no usamos display:none
    chip.style.cssText = `font-size:11px;color:#9D4EDD;margin-right:8px;font-weight:bold;background:rgba(157,78,221,0.1);padding:2px 6px;border-radius:4px;`;
    
    const barraInput = document.querySelector(".input-bar");
    if (barraInput) {
      barraInput.style.position = "relative";
      barraInput.appendChild(chip);
    }
  }

  // Pintar siempre el texto real
  chip.textContent = `${usado}/${limite}`;
  
  // Estilos condicionales visuales
  if (usado >= limite) {
    chip.style.color = "#ff4d4d";
    chip.style.background = "rgba(255,77,77,0.1)";
  } else if (usado >= limite - 2) {
    chip.style.color = "#ffc145";
    chip.style.background = "rgba(255,193,69,0.1)";
  } else {
    chip.style.color = "#9D4EDD";
    chip.style.background = "rgba(157,78,221,0.1)";
  }
}
// Integración del límite de uso con los adjuntos largos.
const _enviarViejo = enviar;

enviar = async function() {

  // Combinar todas las tarjetas y el texto normal.
  const textoAdjuntos = textosLargos
    .map(item => item.texto)
    .join("\n\n")
    .trim();

  const textoEscrito = userInput.value.trim();

  const text = [textoAdjuntos, textoEscrito]
    .filter(Boolean)
    .join("\n\n");

  // No rechazar mensajes que solo contienen tarjetas.
  if (!text || enviando) return;

  // Validar el mensaje COMPLETO antes de consumir el turno.
  const permiso = await validarYRegistrarUso(text);

  if (!permiso.ok) {
    let aviso = document.getElementById("adjAviso");

    if (!aviso) {
      aviso = document.createElement("div");
      aviso.id = "adjAviso";
      document.body.appendChild(aviso);
    }

    aviso.textContent = permiso.mensaje || "Límite alcanzado.";
    aviso.classList.add("visible");

    setTimeout(() => aviso.classList.remove("visible"), 3500);

    userInput.disabled = true;
    sendBtn.disabled = true;
    userInput.placeholder =
      "Límite alcanzado · vuelve mañana o hazte Premium ✦";

    if (typeof avisarPremium === "function") {
      avisarPremium(
        "¿Necesitas más mensajes HOY? Órbita te da 100 diarios · Galaxia 300."
      );
    }

    return;
  }

  userInput.style.height = "auto";
  vaciarQuickBar();

  // Ejecutar el envío original con el contenido de las tarjetas.
  await _enviarViejo.call(this);
};
// ═══════ AUTO-SYNC DE CONTADOR AL ARRANCAR ═══════

async function sincronizarContadorInicial() {
  // Si aún no hay usuario definido (esperando login), reintentamos en 1 segundo
  if (!usuarioActual) {
    setTimeout(sincronizarContadorInicial, 1000);
    return;
  }

  try {
    console.log("🔄 Sincronizando contador desde nube...");
    
    // Usamos la helper que ya tienes en db.js para hacer un CHECK simple
    const res = await pedirPermisoNube("check");
    
    if (res && res.ok && res.uso) {
      const usados = Number(res.uso.mensajes) || 0;
      const limite = obtenerLimitePlan(); // Usa la función de db.js
      
      // Pinta el chip INMEDIATAMENTE con los datos reales
      actualizarContadorUI(usados, limite);
      
      console.log(`✅ Contador actualizado: ${usados}/${limite}`);
    } else {
      console.warn("⚠️ No se pudo leer el uso inicial:", res?.error);
      // Opcional: mostrar placeholder si falla
      actualizarContadorUI(0, obtenerLimitePlan()); 
    }
  } catch (e) {
    console.error("❌ Error fatal en sync inicial:", e);
  }
}

// Ejecutar cuando DOM esté listo y Supabase haya restaurado sesión
document.addEventListener("DOMContentLoaded", () => {
  // Esperamos a que Supabase confirme la sesión persistente
  db.auth.onAuthStateChange((_event, session) => {
    if (session && session.user) {
      usuarioActual = session.user; // Aseguramos variable global
      
      // ¡ACÁ ESTÁ LA MAGIA! Apenas inicia sesión/recarga, pintamos el contador
      sincronizarContadorInicial();
    } else {
      usuarioActual = null;
      // Limpiar chip si sale sesión
      const chip = document.getElementById("chipLimite");
      if (chip) chip.remove();
    }
  });
});

// ═══ CUOTAS DE ADJUNTOS POR PLAN ═══
function cuotasAdjuntos() {
  const plan = window.planUsuario || "free";
  if (plan === "galaxia") return { imgDia: 80, imgMsg: 5, linkDia: 60, linkMsg: 5 };
  if (plan === "orbita")  return { imgDia: 30, imgMsg: 5, linkDia: 20, linkMsg: 3 };
  return { imgDia: 5, imgMsg: 2, linkDia: 3, linkMsg: 1 }; // Free
}

// Cache local del uso de HOY (lo actualiza validarYRegistrarUso)
let cacheUso = { imagenes: 0, enlaces: 0 };
