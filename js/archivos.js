
(() => {
  "use strict";

  const LOGOS = {
    xlsx: "https://cdn.simpleicons.org/microsoftexcel/217346",
    docx: "https://cdn.simpleicons.org/microsoftword/2B579A",
    pptx: "https://cdn.simpleicons.org/microsoftpowerpoint/B7472A",
    pdf: "https://cdn.simpleicons.org/adobeacrobatreader/EC1C24"
  };

  const estilos = `
    .planets-archivo {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: 13px;
      width: min(100%, 760px);
      min-height: 68px;
      margin: 12px 0;
      padding: 11px 14px;
      background: #f5f5f5;
      border: 1px solid #d4d4d4;
      border-radius: 12px;
      color: #3f3f46;
      font-family: inherit;
    }

    .planets-archivo-logo {
      flex: 0 0 38px;
      width: 38px;
      height: 38px;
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
      flex: 0 0 36px;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: 1px solid #dedee1;
      border-radius: 9px;
      background: #eeeeef;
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
        min-height: 64px;
        padding: 9px 11px;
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

    const detalle = document.createElement("div");
    detalle.className = "planets-archivo-detalle";
    detalle.textContent = extension.toUpperCase() + " · Archivo generado";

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

    info.append(titulo, detalle);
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
