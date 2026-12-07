
(() => {
  "use strict";

  let creandoArchivo = false;

  function detectarFormato(texto) {
    const normalizado = String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    const pideCrear =
      /\b(crea|crear|genera|generar|haz|hacer|prepara|preparar|elabora|elaborar|construye|construir|diseña|disena|exporta|exportar)\b/i
        .test(normalizado);

    if (!pideCrear) return null;

    if (/\b(pdf|documento pdf)\b/i.test(normalizado)) return "pdf";

    if (/\b(excel|xlsx|hoja de calculo|tabla de excel|archivo de excel)\b/i.test(normalizado)) {
      return "xlsx";
    }

    if (/\b(word|docx|documento word)\b/i.test(normalizado)) return "docx";

    if (/\b(powerpoint|power point|pptx|presentacion|diapositivas)\b/i.test(normalizado)) {
      return "pptx";
    }

    return null;
  }

  async function generarArchivoPlanets({
    prompt,
    tipo,
    nombre,
    contenedor
  } = {}) {
    if (typeof db === "undefined") {
      throw new Error("No se pudo acceder a la sesión.");
    }

    if (!window.PlanetsArchivos) {
      throw new Error("No se encontró el visor de documentos.");
    }

    const solicitud = String(prompt || "").trim();
    const formato = String(tipo || "").toLowerCase();

    if (!solicitud) {
      throw new Error("Escribe qué documento necesitas.");
    }

    if (!["pdf", "xlsx", "docx", "pptx"].includes(formato)) {
      throw new Error("Ese formato no está disponible.");
    }

    const { data: { session } } = await db.auth.getSession();

    if (!session?.access_token) {
      throw new Error("Inicia sesión para crear documentos.");
    }

    const respuesta = await fetch("/api/generar-archivo", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        accessToken: session.access_token,
        prompt: solicitud,
        tipo: formato,
        nombre: nombre || ""
      })
    });

    if (!respuesta.ok) {
      const error = await respuesta.json().catch(() => ({}));
      throw new Error(error.msg || "No se pudo crear el documento.");
    }

    const blob = await respuesta.blob();

    if (!blob.size) {
      throw new Error("El documento recibido está vacío.");
    }

    const nombreServidor = respuesta.headers.get("X-Archivo-Nombre");

   const nombreFinal = nombreServidor
  ? decodeURIComponent(nombreServidor)
  : (nombre || "Documento Planets." + formato);

// Asegurar que la conversación exista antes de guardar el archivo.
if (
  typeof guardarConversacion === "function" &&
  typeof messages !== "undefined" &&
  typeof clavePlaneta === "function"
) {
  await guardarConversacion(
    messages.filter(m => m.role !== "system"),
    clavePlaneta()
  );
}

if (!usuarioActual || !conversacionActualId) {
  throw new Error("No se pudo identificar la conversación para guardar el documento.");
}

// Ubicación privada: usuario / conversación / archivo.
const archivoId = crypto.randomUUID();
const ruta = `${usuarioActual.id}/${conversacionActualId}/${archivoId}.${formato}`;

const { error: errorSubida } = await db.storage
  .from("documentos-planets")
  .upload(ruta, blob, {
    contentType: blob.type || "application/octet-stream",
    upsert: false
  });

if (errorSubida) {
  console.error("Error guardando documento:", errorSubida);
  throw new Error("El documento se creó, pero no se pudo guardar en tu cuenta.");
}

// Registrar los datos del archivo en la conversación.
const { data: conversacion, error: errorLectura } = await db
  .from("conversations")
  .select("archivos")
  .eq("id", conversacionActualId)
  .eq("user_id", usuarioActual.id)
  .single();

if (errorLectura) throw errorLectura;

const archivos = Array.isArray(conversacion.archivos)
  ? conversacion.archivos
  : [];

archivos.push({
  id: archivoId,
  nombre: nombreFinal,
  tipo: formato,
  mensajeIndex: messages.filter(m => m.role !== "system").length,
  ruta
});

const { error: errorRegistro } = await db
  .from("conversations")
  .update({ archivos })
  .eq("id", conversacionActualId)
  .eq("user_id", usuarioActual.id);

if (errorRegistro) throw errorRegistro;

return window.PlanetsArchivos.mostrar({
  nombre: nombreFinal,
  tipo: formato,
  blob,
  contenedor
});
  }

  async function procesarSolicitud(prompt, tipo) {
    if (creandoArchivo || enviando) return;

    creandoArchivo = true;
    enviando = true;

    const entrada = document.getElementById("userInput");
    const boton = document.getElementById("sendBtn");

    if (entrada) {
      entrada.value = "";
      entrada.style.height = "auto";
    }

    if (typeof activarVistaConversacion === "function") {
      activarVistaConversacion();
    }

    const burbujaUsuario = addMessage(prompt, "user");

    messages.push({
      role: "user",
      content: prompt
    });

  const burbujaIA = addMessage("Preparando tu documento...", "ai");

const grupoDocumento = document.createElement("div");
grupoDocumento.className = "msg-ai-documento-grupo";

chat.insertBefore(grupoDocumento, burbujaIA);
grupoDocumento.appendChild(burbujaIA);
    try {
      if (typeof esPromptSeguro === "function") {
        const seguro = await esPromptSeguro(prompt);

        if (!seguro) {
          throw new Error("No puedo procesar esa solicitud. Reformúlala.");
        }
      }

      if (boton) boton.disabled = true;

      await generarArchivoPlanets({
        prompt,
        tipo,
        contenedor: grupoDocumento
      });

      burbujaIA.firstChild?.nodeType === Node.TEXT_NODE
        ? burbujaIA.firstChild.remove()
        : null;

      const mensajeFinal = "Documento creado correctamente.";
      burbujaIA.prepend(document.createTextNode(mensajeFinal));

      messages.push({
        role: "assistant",
        content: mensajeFinal
      });

      if (
        typeof guardarConversacion === "function" &&
        typeof usuarioActual !== "undefined" &&
        usuarioActual &&
        typeof clavePlaneta === "function"
      ) {
        try {
          await guardarConversacion(
            messages.filter(m => m.role !== "system"),
            clavePlaneta()
          );
        } catch (error) {
          console.error("No se pudo guardar la conversación:", error);
        }
      }

    } catch (error) {
      console.error("Generador de documentos:", error);

      burbujaIA.textContent =
        error.message || "No pudimos crear el documento.";

      messages.push({
        role: "assistant",
        content: burbujaIA.textContent
      });

    } finally {
      creandoArchivo = false;
      enviando = false;

      if (boton) boton.disabled = false;

      if (typeof chat !== "undefined") {
        chat.scrollTop = chat.scrollHeight;
      }
    }
  }

  // Intercepta únicamente solicitudes explícitas de creación.
  // Los demás mensajes siguen utilizando el envío normal de app.js.
  const botonEnviar = document.getElementById("sendBtn");
  const entrada = document.getElementById("userInput");

  if (botonEnviar) {
    botonEnviar.addEventListener("click", evento => {
      const prompt = entrada?.value.trim() || "";
      const tipo = detectarFormato(prompt);

      if (!tipo) return;

      evento.preventDefault();
      evento.stopImmediatePropagation();

      procesarSolicitud(prompt, tipo);
    }, true);
  }

  if (entrada) {
    entrada.addEventListener("keydown", evento => {
      if (evento.key !== "Enter" || evento.shiftKey) return;

      const prompt = entrada.value.trim();
      const tipo = detectarFormato(prompt);

      if (!tipo) return;

      evento.preventDefault();
      evento.stopImmediatePropagation();

      procesarSolicitud(prompt, tipo);
    }, true);
  }
async function restaurarArchivosConversacion(
  archivos,
  mensajeIndex,
  contenedor
) {
  if (!Array.isArray(archivos) || !usuarioActual) return;

  const destino = contenedor instanceof Element
    ? contenedor
    : document.getElementById("chat");

  for (const archivo of archivos) {
    // Al restaurar un mensaje, cargar solamente sus documentos.
    if (
      Number.isInteger(mensajeIndex) &&
      archivo.mensajeIndex !== mensajeIndex
    ) continue;

    // Los archivos antiguos, sin índice, se conservan al final.
    if (
      !Number.isInteger(mensajeIndex) &&
      Number.isInteger(archivo.mensajeIndex)
    ) continue;

    try {
      const { data, error } = await db.storage
        .from("documentos-planets")
        .download(archivo.ruta);

      if (error) throw error;

      window.PlanetsArchivos.mostrar({
        nombre: archivo.nombre,
        tipo: archivo.tipo,
        blob: data,
        contenedor: destino
      });

    } catch (error) {
      console.error(
        "Error restaurando documento:",
        archivo.nombre,
        error
      );
    }
  }
}
