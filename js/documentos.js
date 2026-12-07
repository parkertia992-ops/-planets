
(() => {
  const boton = document.getElementById("attachFiles");
  const input = document.getElementById("documentInput");

  if (!boton || !input) return;

  const MAX_BYTES = 8 * 1024 * 1024;
  const MAX_ADJUNTOS = 5;

  const formatos = [
    ".pdf",
    ".docx",
    ".xlsx",
    ".pptx",
    ".txt",
    ".csv"
  ];

  function aviso(texto) {
    if (typeof avisoAdj === "function") {
      avisoAdj(texto);
    } else {
      alert(texto);
    }
  }

  function leerArchivo(file) {
    return new Promise((resolve, reject) => {
      const lector = new FileReader();

      lector.onload = () => resolve(lector.result);
      lector.onerror = () => reject(
        new Error("No se pudo leer el archivo seleccionado.")
      );

      lector.readAsDataURL(file);
    });
  }

  boton.addEventListener("click", () => {
    input.click();
  });

  input.addEventListener("change", async () => {
    const archivos = Array.from(input.files || []);
    input.value = "";

    if (!archivos.length) return;

    const pendientes =
      typeof adjuntosPendientes !== "undefined"
        ? adjuntosPendientes.length
        : 0;

    if (pendientes + archivos.length > MAX_ADJUNTOS) {
      aviso("Puedes adjuntar un máximo de 5 archivos por mensaje.");
      return;
    }

    for (const archivo of archivos) {
      const extension = "." + archivo.name.split(".").pop().toLowerCase();

      if (!formatos.includes(extension)) {
        aviso("Formato no admitido: " + archivo.name);
        return;
      }

      if (archivo.size > MAX_BYTES) {
        aviso(archivo.name + " supera el límite de 8 MB.");
        return;
      }
    }

    boton.disabled = true;
    boton.classList.add("cargando");

    try {
      const {
        data: { session },
        error
      } = await db.auth.getSession();

      if (error || !session?.access_token) {
        throw new Error("Inicia sesión para adjuntar documentos.");
      }

      let procesados = 0;

      for (const archivo of archivos) {
        const contenido = await leerArchivo(archivo);

        const respuesta = await fetch("/api/procesar-documento", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            accessToken: session.access_token,
            nombre: archivo.name,
            archivo: contenido
          })
        });

        const resultado = await respuesta.json().catch(() => ({}));

        if (!respuesta.ok || !resultado.ok) {
          throw new Error(
            resultado.msg || "No se pudo procesar " + archivo.name
          );
        }

        if (typeof window.agregarDocumentoPendiente !== "function") {
          throw new Error("No se pudo conectar el sistema de adjuntos.");
        }

        window.agregarDocumentoPendiente(resultado.documento);
        procesados++;
      }

      if (procesados > 0) {
        if (typeof window.cerrarPanelesAdjuntos === "function") {
          window.cerrarPanelesAdjuntos();
        }
      }

    } catch (error) {
      aviso(error.message || "No se pudieron adjuntar los documentos.");
    } finally {
      boton.disabled = false;
      boton.classList.remove("cargando");
    }
  });
})();
