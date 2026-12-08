
(() => {
  "use strict";

 const LOGOS = {
  xlsx: "/assets/logos/excel.png",
  xls: "/assets/logos/excel.png",
  docx: "/assets/logos/word.png",
  doc: "/assets/logos/word.png",
  pptx: "/assets/logos/powerpoint.png",
  ppt: "/assets/logos/powerpoint.png",
  pdf: "/assets/logos/pdf.png"
};

  const estilos = `
   .planets-archivo {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 17px;
  width: min(680px, calc(100vw - 340px));
  min-height: 76px;
  margin: 12px 0;
  padding: 13px 18px;
  background: #f5f5f5;
  border: 1px solid #d4d4d4;
  border-radius: 12px;
  color: #3f3f46;
  font-family: inherit;
}
   .planets-archivo-logo {
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  object-fit: contain;
}

    .planets-archivo-info {
      flex: 1;
      min-width: 0;
    }

    .planets-archivo-titulo {
      display: block;
      overflow: hidden;
      color: #27272a;
      font-size: 14px;
      font-weight: 650;
      text-decoration: none;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .planets-archivo-titulo:hover {
      text-decoration: underline;
    }

    .planets-archivo-detalle {
      margin-top: 4px;
      color: #71717a;
      font-size: 11px;
    }

    .planets-archivo-descargar {
  display: flex;
  flex: 0 0 34px;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  color: #52525b;
  cursor: pointer;
}



    .planets-archivo-descargar:hover {
      background: #e5e5e7;
      border-color: #c4c4c8;
    }

    .planets-archivo-descargar svg {
      width: 18px;
      height: 18px;
    }

   @media (max-width: 600px) {
  .planets-archivo {
    width: 100%;
    min-height: 66px;
    gap: 12px;
    padding: 10px 12px;
  }

  .planets-archivo-logo {
    flex-basis: 38px;
    width: 38px;
    height: 38px;
  }
}

.planets-pdf-preview {
  position: fixed;
  inset: 0;
  z-index: 999999;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f4f4f5;
  color: #27272a;
}

.planets-pdf-preview-pages {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow: auto;
  padding: 20px 12px;
  box-sizing: border-box;
}

.planets-pdf-preview-canvas {
  display: block;
  flex: 0 0 auto;
  height: auto;
  max-width: none;
  margin: 0 auto;
  background: #fff;
  box-shadow: 0 2px 14px rgba(0,0,0,.12);
}

.planets-pdf-preview-bar {
  position: relative;
  z-index: 2;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 58px;
  padding: 9px 14px;
  box-sizing: border-box;
  background: #fff;
  border-top: 1px solid #e4e4e7;
}

.planets-pdf-preview-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
}

.planets-pdf-preview-actions button {
  padding: 8px 11px;
  border: 1px solid #e4e4e7;
  border-radius: 8px;
  background: #fff;
  color: #3f3f46;
  cursor: pointer;
}

.planets-pdf-preview-actions button:disabled {
  opacity: .4;
  cursor: default;
}

.planets-pdf-preview-close {
  position: absolute;
  top: 14px;
  right: 16px;
  z-index: 3;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e4e4e7;
  border-radius: 50%;
  background: #fff;
  color: #27272a;
  font-size: 21px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
}

@media (max-width: 600px) {
  .planets-pdf-preview-pages {
    padding: 12px 4px;
  }

  .planets-pdf-preview-bar {
    gap: 5px;
    padding: 8px 5px;
  }

  .planets-pdf-preview-actions {
    gap: 3px;
  }

  .planets-pdf-preview-actions button {
    padding: 7px;
    font-size: 11px;
  }

  .planets-pdf-preview-close {
    top: 9px;
    right: 9px;
  }
}
  `;

  function instalarEstilos() {
    if (document.getElementById("planets-archivos-estilos")) return;

    const style = document.createElement("style");
    style.id = "planets-archivos-estilos";
    style.textContent = estilos;
    document.head.appendChild(style);
  }
  let pdfjsCarga = null;

  function cargarPDFJS() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsCarga) return pdfjsCarga;

    pdfjsCarga = new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";

      script.onload = () => {
        if (!window.pdfjsLib) {
          reject(new Error("No se pudo iniciar el visor PDF."));
          return;
        }

        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        resolve(window.pdfjsLib);
      };

      script.onerror = () => {
        reject(new Error("No se pudo cargar el visor PDF."));
      };

      document.head.appendChild(script);
    }).catch(error => {
      pdfjsCarga = null;
      throw error;
    });

    return pdfjsCarga;
  }

  async function abrirPrevisualizacionPDF(url, nombre) {
    const visor = document.createElement("section");
    visor.className = "planets-pdf-preview";
    visor.setAttribute("role", "dialog");
    visor.setAttribute("aria-modal", "true");

    const barra = document.createElement("header");
    barra.className = "planets-pdf-preview-bar";

    const titulo = document.createElement("strong");
    titulo.textContent = nombre;

    const acciones = document.createElement("div");
    acciones.className = "planets-pdf-preview-actions";

    const anterior = document.createElement("button");
    anterior.textContent = "Anterior";

    const info = document.createElement("span");
    info.textContent = "Cargando...";

    const siguiente = document.createElement("button");
    siguiente.textContent = "Siguiente";

    const zoomMenos = document.createElement("button");
    zoomMenos.textContent = "−";

    const zoomMas = document.createElement("button");
    zoomMas.textContent = "+";

    const descargar = document.createElement("button");
    descargar.textContent = "Descargar";

     const cerrar = document.createElement("button");
    cerrar.className = "planets-pdf-preview-close";
    cerrar.type = "button";
    cerrar.textContent = "×";
    cerrar.title = "Cerrar documento";
    cerrar.setAttribute("aria-label", "Cerrar documento");

    acciones.append(
          anterior,
      info,
      siguiente,
      zoomMenos,
      zoomMas,
      descargar
    );

    barra.append(titulo, acciones);

    const paginas = document.createElement("div");
    paginas.className = "planets-pdf-preview-pages";

    const canvas = document.createElement("canvas");
    canvas.className = "planets-pdf-preview-canvas";

       paginas.appendChild(canvas);
    visor.append(paginas, barra, cerrar);
    document.body.appendChild(visor);
    let documento;
    let paginaActual = 1;
    let zoom = 1;
    let renderActual = null;
    let cerrado = false;

    function cerrarVisor() {
      cerrado = true;

      if (renderActual) {
        try {
          renderActual.cancel();
        } catch (_) {}
      }

      document.removeEventListener("keydown", teclaEscape);
      visor.remove();
    }

    function teclaEscape(evento) {
      if (evento.key === "Escape") cerrarVisor();
    }

    cerrar.addEventListener("click", cerrarVisor);

    descargar.addEventListener("click", () => {
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = nombre;
      enlace.click();
    });

    anterior.addEventListener("click", () => {
      if (paginaActual > 1) {
        paginaActual--;
        dibujarPagina();
      }
    });

    siguiente.addEventListener("click", () => {
      if (documento && paginaActual < documento.numPages) {
        paginaActual++;
        dibujarPagina();
      }
    });

    zoomMenos.addEventListener("click", () => {
      zoom = Math.max(0.5, zoom - 0.2);
      dibujarPagina();
    });

    zoomMas.addEventListener("click", () => {
      zoom = Math.min(3, zoom + 0.2);
      dibujarPagina();
    });

    document.addEventListener("keydown", teclaEscape);

    async function dibujarPagina() {
      if (!documento || cerrado) return;

      if (renderActual) {
        try {
          renderActual.cancel();
        } catch (_) {}
      }

      const pagina = await documento.getPage(paginaActual);
      if (cerrado) return;

      const base = pagina.getViewport({ scale: 1 });

          const anchoDisponible = Math.max(
        200,
        paginas.clientWidth - 28
      );

      const altoDisponible = Math.max(
        200,
        paginas.clientHeight - 28
      );

      const escalaBase = Math.min(
        anchoDisponible / base.width,
        altoDisponible / base.height,
        2.5
      );

      const viewport = pagina.getViewport({
        scale: escalaBase * zoom
      });

      // Renderizado físico de alta densidad, independiente
      // del tamaño CSS visible en la pantalla.
      const densidad = Math.min(
        window.devicePixelRatio || 1,
        3
      );

      canvas.width = Math.ceil(viewport.width * densidad);
      canvas.height = Math.ceil(viewport.height * densidad);

      canvas.style.width = Math.ceil(viewport.width) + "px";
      canvas.style.height = Math.ceil(viewport.height) + "px";

      const contexto = canvas.getContext("2d", {
        alpha: false
      });

      contexto.setTransform(
        densidad,
        0,
        0,
        densidad,
        0,
        0
      );

      contexto.fillStyle = "#ffffff";
      contexto.fillRect(
        0,
        0,
        viewport.width,
        viewport.height
      );

      renderActual = pagina.render({
        canvasContext: contexto,
        viewport
      });

      try {
        await renderActual.promise;
      } catch (error) {
        if (error.name !== "RenderingCancelledException") {
          throw error;
        }
        return;
      }

      if (cerrado) return;

      info.textContent =
        paginaActual + " / " + documento.numPages;

      anterior.disabled = paginaActual <= 1;
      siguiente.disabled =
        paginaActual >= documento.numPages;
    }

    try {
      const pdfjs = await cargarPDFJS();

      documento = await pdfjs.getDocument(url).promise;

      if (!cerrado) {
        await dibujarPagina();
      }
    } catch (error) {
      console.error("Error en visor PDF:", error);

      cerrarVisor();
      window.open(url, "_blank", "noopener");
    }
  }
  function mostrar({ nombre, tipo, blob, contenedor } = {}) {
    if (!(blob instanceof Blob)) {
      throw new TypeError("El archivo debe recibirse como Blob.");
    }

    const extension = String(tipo || "pdf")
      .toLowerCase()
      .replace(".", "");

    const logoUrl = LOGOS[extension] || LOGOS.pdf;
    const nombreFinal = String(nombre || "Documento")
      .replace(/[\\/:*?"<>|]/g, "-")
      .slice(0, 120);

    instalarEstilos();

    const url = URL.createObjectURL(blob);
    const barra = document.createElement("div");
    barra.className = "planets-archivo";

    const logo = document.createElement("img");
    logo.className = "planets-archivo-logo";
    logo.src = logoUrl;
    logo.alt = extension.toUpperCase();

    const info = document.createElement("div");
    info.className = "planets-archivo-info";

    const titulo = document.createElement("a");
    titulo.className = "planets-archivo-titulo";
    titulo.href = url;
    titulo.target = "_blank";
    titulo.rel = "noopener";
    titulo.textContent = nombreFinal;
        if (extension === "pdf") {
      titulo.addEventListener("click", evento => {
        evento.preventDefault();
        abrirPrevisualizacionPDF(url, nombreFinal);
      });
    }

   
    const descargar = document.createElement("button");
    descargar.className = "planets-archivo-descargar";
    descargar.type = "button";
    descargar.title = "Descargar archivo";
    descargar.setAttribute("aria-label", "Descargar " + nombreFinal);

    descargar.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3v12"></path>
        <path d="m7 10 5 5 5-5"></path>
        <path d="M5 20h14"></path>
      </svg>
    `;

    descargar.addEventListener("click", () => {
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = nombreFinal;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
    });

   info.append(titulo);
    barra.append(logo, info, descargar);

    const destino = contenedor instanceof Element
      ? contenedor
      : document.getElementById("chat");

    if (!destino) {
      URL.revokeObjectURL(url);
      throw new Error("No se encontró el chat.");
    }

    destino.appendChild(barra);
    barra.scrollIntoView({ block: "nearest", behavior: "smooth" });

    return {
      elemento: barra,
      destruir() {
        barra.remove();
        URL.revokeObjectURL(url);
      }
    };
  }

  window.PlanetsArchivos = Object.freeze({ mostrar });

  window.addEventListener("planets:archivo-generado", evento => {
    try {
      mostrar(evento.detail || {});
    } catch (error) {
      console.error("Error mostrando el archivo:", error);
    }
  });
})();
