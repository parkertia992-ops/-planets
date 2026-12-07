
(() => {
  "use strict";

  async function generarArchivoPlanets({
    prompt,
    tipo,
    nombre,
    contenedor
  } = {}) {
    if (!window.db && typeof db === "undefined") {
      throw new Error("No se pudo acceder a la sesión.");
    }

    if (!window.PlanetsArchivos) {
      throw new Error("No se encontró el visor de archivos.");
    }

    const solicitud = String(prompt || "").trim();
    const formato = String(tipo || "").toLowerCase();

    if (!solicitud) {
      throw new Error("Escribe qué documento necesitas.");
    }

    if (!["pdf", "xlsx", "docx", "pptx"].includes(formato)) {
      throw new Error("El formato solicitado no está disponible.");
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

    return window.PlanetsArchivos.mostrar({
      nombre: nombreFinal,
      tipo: formato,
      blob,
      contenedor
    });
  }

  window.generarArchivoPlanets = generarArchivoPlanets;
})();
