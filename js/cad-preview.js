
(() => {
  const NS = "http://www.w3.org/2000/svg";
  let modal = null;

  function crearModal() {
    if (modal) return modal;

    modal = document.createElement("div");
    modal.className = "cad-modal";
    modal.innerHTML = `
      <div class="cad-ventana" role="dialog" aria-modal="true"
           aria-label="Vista previa CAD">
        <header class="cad-cabecera">
          <div>
            <strong>Vista previa CAD</strong>
            <span class="cad-nombre"></span>
          </div>
          <button class="cad-cerrar" type="button"
                  aria-label="Cerrar">×</button>
        </header>
        <div class="cad-lienzo">
          <div class="cad-cargando">Preparando plano...</div>
        </div>
        <footer class="cad-pie">
          <span class="cad-estado">Archivo DXF</span>
          <button class="cad-ajustar" type="button">Ajustar plano</button>
        </footer>
      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".cad-cerrar").addEventListener("click", cerrar);
    modal.querySelector(".cad-ajustar").addEventListener("click", ajustar);

    modal.addEventListener("click", e => {
      if (e.target === modal) cerrar();
    });

    return modal;
  }

  function cerrar() {
    if (!modal) return;
    modal.classList.remove("abierto");
    document.body.classList.remove("cad-modal-activo");
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") cerrar();
  });

  function numero(valor) {
    const n = Number(valor);
    return Number.isFinite(n) ? n : 0;
  }

  function leerPares(contenido) {
    const lineas = contenido.replace(/\r/g, "").split("\n");
    const pares = [];

    for (let i = 0; i + 1 < lineas.length; i += 2) {
      const codigo = Number(lineas[i].trim());
      if (!Number.isFinite(codigo)) continue;

      pares.push({
        codigo,
        valor: lineas[i + 1].trim()
      });
    }

    return pares;
  }

  function analizarDXF(contenido) {
    const pares = leerPares(contenido);
    const entidades = [];
    let enEntidades = false;
    let actual = null;

    function guardar() {
      if (actual) entidades.push(actual);
      actual = null;
    }

    for (const p of pares) {
      if (p.codigo === 0 && p.valor === "SECTION") {
        guardar();
        enEntidades = false;
        continue;
      }

      if (p.codigo === 2 && p.valor === "ENTITIES") {
        enEntidades = true;
        continue;
      }

      if (p.codigo === 0 && p.valor === "ENDSEC") {
        guardar();
        enEntidades = false;
        continue;
      }

      if (!enEntidades) continue;

      if (p.codigo === 0) {
        guardar();
        actual = { tipo: p.valor, datos: [] };
      } else if (actual) {
        actual.datos.push(p);
      }
    }

    guardar();

    const geometria = [];

    function valor(datos, codigo, defecto = 0) {
      const encontrado = datos.find(p => p.codigo === codigo);
      return encontrado ? numero(encontrado.valor) : defecto;
    }

    function puntosPolyline(datos) {
      const puntos = [];
      for (let i = 0; i < datos.length; i++) {
        if (datos[i].codigo !== 10) continue;

        let y = 0;
        for (let j = i + 1; j < datos.length; j++) {
          if (datos[j].codigo === 20) {
            y = numero(datos[j].valor);
            break;
          }
          if (datos[j].codigo === 10) break;
        }

        puntos.push({
          x: numero(datos[i].valor),
          y
        });
      }
      return puntos;
    }

    for (let i = 0; i < entidades.length; i++) {
      const entidad = entidades[i];
      const d = entidad.datos;

      if (entidad.tipo === "LINE") {
        geometria.push({
          tipo: "line",
          puntos: [
            { x: valor(d, 10), y: valor(d, 20) },
            { x: valor(d, 11), y: valor(d, 21) }
          ]
        });
      }

      if (entidad.tipo === "CIRCLE") {
        geometria.push({
          tipo: "circle",
          x: valor(d, 10),
          y: valor(d, 20),
          r: Math.abs(valor(d, 40))
        });
      }

      if (entidad.tipo === "ARC") {
        const cx = valor(d, 10);
        const cy = valor(d, 20);
        const r = Math.abs(valor(d, 40));
        let inicio = valor(d, 50);
        let fin = valor(d, 51);

        if (fin < inicio) fin += 360;

        const puntos = [];
        const pasos = Math.max(12, Math.ceil((fin - inicio) / 5));

        for (let j = 0; j <= pasos; j++) {
          const angulo = (inicio + (fin - inicio) * j / pasos) * Math.PI / 180;
          puntos.push({
            x: cx + Math.cos(angulo) * r,
            y: cy + Math.sin(angulo) * r
          });
        }

        geometria.push({ tipo: "polyline", puntos });
      }

      if (entidad.tipo === "LWPOLYLINE") {
        const puntos = puntosPolyline(d);
        if (puntos.length > 1) {
          geometria.push({
            tipo: "polyline",
            puntos,
            cerrada: (valor(d, 70) & 1) !== 0
          });
        }
      }

      if (entidad.tipo === "POLYLINE") {
        const puntos = [];

        while (i + 1 < entidades.length &&
               entidades[i + 1].tipo === "VERTEX") {
          i++;
          const vd = entidades[i].datos;
          puntos.push({
            x: valor(vd, 10),
            y: valor(vd, 20)
          });
        }

        const cerrada = (valor(d, 70) & 1) !== 0;

        if (puntos.length > 1) {
          geometria.push({
            tipo: "polyline",
            puntos,
            cerrada
          });
        }
      }

      if (entidad.tipo === "TEXT") {
        const texto = d.find(p => p.codigo === 1)?.valor || "";

        geometria.push({
          tipo: "text",
          x: valor(d, 10),
          y: valor(d, 20),
          alto: Math.max(0.1, valor(d, 40, 2)),
          texto
        });
      }
    }

    if (!geometria.length) {
      throw new Error("El DXF no contiene entidades compatibles para mostrar.");
    }

    return geometria;
  }

  function calcularLimites(geometria) {
    const xs = [];
    const ys = [];

    for (const g of geometria) {
      if (g.tipo === "line" || g.tipo === "polyline") {
        for (const p of g.puntos) {
          xs.push(p.x);
          ys.push(p.y);
        }
      }

      if (g.tipo === "circle") {
        xs.push(g.x - g.r, g.x + g.r);
        ys.push(g.y - g.r, g.y + g.r);
      }

      if (g.tipo === "text") {
        xs.push(g.x, g.x + g.alto * Math.max(1, g.texto.length) * 0.7);
        ys.push(g.y - g.alto, g.y + g.alto);
      }
    }

    let minX = Math.min(...xs);
    let maxX = Math.max(...xs);
    let minY = Math.min(...ys);
    let maxY = Math.max(...ys);

    if (!Number.isFinite(minX)) throw new Error("Geometría DXF inválida.");

    const ancho = Math.max(maxX - minX, 1);
    const alto = Math.max(maxY - minY, 1);
    const margen = Math.max(ancho, alto) * 0.07;

    return {
      minX: minX - margen,
      minY: minY - margen,
      ancho: ancho + margen * 2,
      alto: alto + margen * 2
    };
  }

  function elemento(tipo, atributos) {
    const el = document.createElementNS(NS, tipo);
    for (const [clave, valor] of Object.entries(atributos)) {
      el.setAttribute(clave, String(valor));
    }
    return el;
  }

  function dibujar(geometria, contenedor) {
    const limites = calcularLimites(geometria);
    const svg = elemento("svg", {
      viewBox: `${limites.minX} ${-limites.minY - limites.alto} ${limites.ancho} ${limites.alto}`,
      preserveAspectRatio: "xMidYMid meet",
      role: "img",
      "aria-label": "Dibujo técnico DXF"
    });

    svg.classList.add("cad-svg");

    const grupo = elemento("g", {
      transform: "scale(1,-1)"
    });

    const trazo = "#343b43";

    for (const g of geometria) {
      let el = null;

      if (g.tipo === "line") {
        el = elemento("line", {
          x1: g.puntos[0].x,
          y1: g.puntos[0].y,
          x2: g.puntos[1].x,
          y2: g.puntos[1].y
        });
      }

      if (g.tipo === "circle") {
        el = elemento("circle", {
          cx: g.x,
          cy: g.y,
          r: g.r
        });
      }

      if (g.tipo === "polyline") {
        const puntos = g.puntos.map(p => `${p.x},${p.y}`).join(" ");
        el = elemento(g.cerrada ? "polygon" : "polyline", {
          points: puntos
        });
      }

      if (g.tipo === "text") {
        el = elemento("text", {
          x: g.x,
          y: -g.y,
          "font-size": g.alto,
          transform: `scale(1,-1) translate(0,${-2 * g.y})`
        });
        el.textContent = g.texto;
      }

      if (el) {
        el.setAttribute("fill", "none");
        el.setAttribute("stroke", trazo);
        el.setAttribute("stroke-width", Math.max(limites.ancho, limites.alto) / 900);
        el.setAttribute("vector-effect", "non-scaling-stroke");

        if (g.tipo === "text") {
          el.setAttribute("fill", trazo);
          el.setAttribute("stroke", "none");
        }

        grupo.appendChild(el);
      }
    }

    svg.appendChild(grupo);
    contenedor.replaceChildren(svg);
  }

  function ajustar() {
    const svg = modal?.querySelector(".cad-svg");
    if (svg) svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  }

  function abrir(nombre, contenido) {
    const vista = crearModal();
    const lienzo = vista.querySelector(".cad-lienzo");

    vista.querySelector(".cad-nombre").textContent = nombre;
    lienzo.innerHTML = '<div class="cad-cargando">Preparando plano...</div>';

    vista.classList.add("abierto");
    document.body.classList.add("cad-modal-activo");

    try {
      const geometria = analizarDXF(contenido);
      dibujar(geometria, lienzo);

      vista.querySelector(".cad-estado").textContent =
        `${geometria.length} elementos CAD`;
    } catch (error) {
      lienzo.innerHTML = "";
      const mensaje = document.createElement("div");
      mensaje.className = "cad-error";
      mensaje.textContent = error.message || "No se pudo interpretar este DXF.";
      lienzo.appendChild(mensaje);

      vista.querySelector(".cad-estado").textContent = "No se pudo mostrar";
    }
  }

  window.PlanetsCADPreview = { abrir };
})();
