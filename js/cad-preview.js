
(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  let modal = null;
  let capasActuales = [];
  let geometriaActual = [];
  let nombreActual = "";

  const PALETA_ACI = {
    1: "#e53935",
    2: "#e6b422",
    3: "#36a852",
    4: "#16a6b6",
    5: "#4267d5",
    6: "#b04ab7",
    7: "#343b43",
    8: "#777777",
    9: "#aaaaaa",
    250: "#333333",
    251: "#555555",
    252: "#777777",
    253: "#999999",
    254: "#bbbbbb",
    255: "#dddddd"
  };

  function colorACI(numeroColor) {
    const n = Math.abs(Number(numeroColor));

    if (PALETA_ACI[n]) return PALETA_ACI[n];

    if (n >= 10 && n <= 249) {
      const base = Math.floor(n / 10);
      const variante = n % 10;

      const tonos = [
        "#ff0000", "#ff7f00", "#ffff00", "#7fff00",
        "#00ff00", "#00ff7f", "#00ffff", "#007fff",
        "#0000ff", "#7f00ff", "#ff00ff", "#ff007f"
      ];

      const baseColor = tonos[(base - 1) % tonos.length];

      if (variante === 0) return baseColor;

      const intensidad = 0.15 + variante * 0.085;

      return mezclarColor("#ffffff", baseColor, intensidad);
    }

    return "#343b43";
  }

  function mezclarColor(a, b, cantidad) {
    const convertir = color => [
      parseInt(color.slice(1, 3), 16),
      parseInt(color.slice(3, 5), 16),
      parseInt(color.slice(5, 7), 16)
    ];

    const A = convertir(a);
    const B = convertir(b);

    return "#" + A.map((v, i) =>
      Math.round(v + (B[i] - v) * cantidad)
        .toString(16)
        .padStart(2, "0")
    ).join("");
  }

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

        <div class="cad-contenido">

          <aside class="cad-panel-capas">
            <div class="cad-capas-cabecera">
              <strong>Capas</strong>
              <span class="cad-capas-total">0</span>
            </div>

            <div class="cad-capas-acciones">
              <button type="button" data-cad-capas="todas">
                Mostrar todas
              </button>

              <button type="button" data-cad-capas="ninguna">
                Ocultar todas
              </button>
            </div>

            <div class="cad-lista-capas"></div>
          </aside>

          <main class="cad-lienzo">
            <div class="cad-cargando">Preparando plano...</div>
          </main>

        </div>

        <footer class="cad-pie">
          <span class="cad-estado">Archivo DXF</span>
          <span class="cad-coordenadas">Vista previa</span>
        </footer>
      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".cad-cerrar")
      .addEventListener("click", cerrar);

    modal.addEventListener("click", e => {
      if (e.target === modal) cerrar();
    });

    modal.querySelectorAll("[data-cad-capas]").forEach(boton => {
      boton.addEventListener("click", () => {
        const mostrar = boton.dataset.cadCapas === "todas";

        capasActuales.forEach(capa => {
          capa.visible = mostrar && !capa.congelada;
        });

        pintarCapas();
        actualizarVisibilidad();
      });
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

  function numero(valor, defecto = 0) {
    const n = Number(valor);
    return Number.isFinite(n) ? n : defecto;
  }

  function leerPares(contenido) {
    const lineas = String(contenido)
      .replace(/\r/g, "")
      .split("\n");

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

  function obtenerValor(datos, codigo, defecto = null) {
    const encontrado = datos.find(p => p.codigo === codigo);
    return encontrado ? encontrado.valor : defecto;
  }

  function obtenerNumero(datos, codigo, defecto = 0) {
    return numero(obtenerValor(datos, codigo), defecto);
  }

  function extraerSecciones(pares) {
    const secciones = {};
    let seccion = null;
    let actual = null;

    function guardar() {
      if (actual && seccion) {
        secciones[seccion].push(actual);
      }

      actual = null;
    }

    for (const p of pares) {
      if (p.codigo === 0 && p.valor === "SECTION") {
        guardar();
        seccion = null;
        continue;
      }

      if (p.codigo === 2 && seccion === null) {
        seccion = p.valor;

        if (!secciones[seccion]) {
          secciones[seccion] = [];
        }

        continue;
      }

      if (p.codigo === 0 && p.valor === "ENDSEC") {
        guardar();
        seccion = null;
        continue;
      }

      if (!seccion) continue;

      if (p.codigo === 0) {
        guardar();
        actual = {
          tipo: p.valor,
          datos: []
        };
      } else if (actual) {
        actual.datos.push(p);
      }
    }

    guardar();

    return secciones;
  }

  function analizarCapas(registros) {
    const capas = new Map();

    capas.set("0", {
      nombre: "0",
      color: "#343b43",
      colorACI: 7,
      visible: true,
      bloqueada: false,
      congelada: false,
      grosor: 0.18,
      tipoLinea: "CONTINUOUS"
    });

    for (const registro of registros || []) {
      if (registro.tipo !== "LAYER") continue;

      const d = registro.datos;
      const nombre = obtenerValor(d, 2, "0");

      const colorOriginal = obtenerNumero(d, 62, 7);
      const congelada = (obtenerNumero(d, 70) & 1) !== 0;
      const bloqueada = (obtenerNumero(d, 70) & 4) !== 0;

      const colorTrue = obtenerValor(d, 420);

      capas.set(nombre, {
        nombre,
        color: colorTrue !== null
          ? "#" + numero(colorTrue).toString(16).padStart(6, "0").slice(-6)
          : colorACI(colorOriginal),
        colorACI: Math.abs(colorOriginal),
        visible: colorOriginal >= 0 && !congelada,
        bloqueada,
        congelada,
        grosor: obtenerNumero(d, 370, -1) / 100,
        tipoLinea: obtenerValor(d, 6, "CONTINUOUS")
      });
    }

    return [...capas.values()];
  }

  function leerPuntos(datos) {
    const puntos = [];
    let punto = null;

    for (const p of datos) {
      if (p.codigo === 10) {
        if (punto) puntos.push(punto);

        punto = {
          x: numero(p.valor),
          y: 0,
          bulge: 0
        };
      } else if (punto && p.codigo === 20) {
        punto.y = numero(p.valor);
      } else if (punto && p.codigo === 42) {
        punto.bulge = numero(p.valor);
      }
    }

    if (punto) puntos.push(punto);

    return puntos;
  }

  function interpolarArco(cx, cy, radio, inicio, fin) {
    let diferencia = fin - inicio;

    while (diferencia < 0) diferencia += Math.PI * 2;

    const pasos = Math.min(
      180,
      Math.max(8, Math.ceil(Math.abs(diferencia) * 12))
    );

    const puntos = [];

    for (let i = 0; i <= pasos; i++) {
      const angulo = inicio + diferencia * i / pasos;

      puntos.push({
        x: cx + Math.cos(angulo) * radio,
        y: cy + Math.sin(angulo) * radio
      });
    }

    return puntos;
  }

  function puntosArcoBulge(a, b, bulge) {
    if (!bulge) return [a, b];

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const cuerda = Math.hypot(dx, dy);

    if (!cuerda) return [a, b];

    const angulo = 4 * Math.atan(bulge);
    const radio = cuerda / (2 * Math.sin(Math.abs(angulo) / 2));

    const altura = cuerda / (2 * Math.tan(angulo / 2));

    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;

    const cx = mx - dy / cuerda * altura;
    const cy = my + dx / cuerda * altura;

    const inicio = Math.atan2(a.y - cy, a.x - cx);

    return interpolarArco(
      cx,
      cy,
      Math.abs(radio),
      inicio,
      inicio + angulo
    );
  }

  function expandirBulges(puntos, cerrada) {
    if (puntos.length < 2) return puntos;

    const salida = [];

    for (let i = 0; i < puntos.length; i++) {
      const actual = puntos[i];
      const siguiente = puntos[(i + 1) % puntos.length];

      salida.push({
        x: actual.x,
        y: actual.y
      });

      if (i === puntos.length - 1 && !cerrada) continue;

      if (actual.bulge) {
        const arco = puntosArcoBulge(actual, siguiente, actual.bulge);
        salida.push(...arco.slice(1, -1));
      }
    }

    return salida;
  }

  function estiloEntidad(datos, capas) {
    const nombreCapa = obtenerValor(datos, 8, "0");
    const capa = capas.get(nombreCapa) || capas.get("0");

    const colorTrue = obtenerValor(datos, 420);
    const colorEntidad = obtenerNumero(datos, 62, 256);

    let color = capa.color;

    if (colorTrue !== null) {
      color = "#" + numero(colorTrue).toString(16).padStart(6, "0").slice(-6);
    } else if (colorEntidad !== 256 && colorEntidad !== 0) {
      color = colorACI(colorEntidad);
    }

    const grosorDXF = obtenerNumero(datos, 370, -1);

    return {
      capa: nombreCapa,
      color,
      grosor: grosorDXF >= 0
        ? Math.max(0.05, grosorDXF / 100)
        : capa.grosor > 0
          ? capa.grosor
          : 0.18,
      tipoLinea: obtenerValor(datos, 6, capa.tipoLinea),
      visible: capa.visible
    };
  }

  function crearGeometria(tipo, datos, capas, extras = {}) {
    return {
      tipo,
      ...extras,
      ...estiloEntidad(datos, capas)
    };
  }
function convertirEntidad(entidad, capas) {
  const d = entidad.datos;
  const salida = [];
  const punto = (x, y) => ({ x: numero(x), y: numero(y) });

  if (entidad.tipo === "LINE") {
    salida.push(crearGeometria("line", d, capas, {
      puntos: [
        punto(obtenerNumero(d, 10), obtenerNumero(d, 20)),
        punto(obtenerNumero(d, 11), obtenerNumero(d, 21))
      ]
    }));
  }

  if (entidad.tipo === "POINT") {
    salida.push(crearGeometria("point", d, capas, {
      x: obtenerNumero(d, 10),
      y: obtenerNumero(d, 20)
    }));
  }

  if (entidad.tipo === "CIRCLE") {
    salida.push(crearGeometria("circle", d, capas, {
      x: obtenerNumero(d, 10),
      y: obtenerNumero(d, 20),
      r: Math.abs(obtenerNumero(d, 40))
    }));
  }

  if (entidad.tipo === "ARC") {
    const cx = obtenerNumero(d, 10);
    const cy = obtenerNumero(d, 20);
    const radio = Math.abs(obtenerNumero(d, 40));
    const inicio = obtenerNumero(d, 50) * Math.PI / 180;
    const fin = obtenerNumero(d, 51) * Math.PI / 180;

    let diferencia = fin - inicio;
    while (diferencia < 0) diferencia += Math.PI * 2;

    salida.push(crearGeometria("polyline", d, capas, {
      puntos: interpolarArco(cx, cy, radio, inicio, inicio + diferencia),
      cerrada: false
    }));
  }

  if (entidad.tipo === "LWPOLYLINE") {
    const puntos = expandirBulges(
      leerPuntos(d),
      (obtenerNumero(d, 70) & 1) !== 0
    );

    if (puntos.length > 1) {
      salida.push(crearGeometria("polyline", d, capas, {
        puntos,
        cerrada: (obtenerNumero(d, 70) & 1) !== 0
      }));
    }
  }

  if (entidad.tipo === "ELLIPSE") {
    const cx = obtenerNumero(d, 10);
    const cy = obtenerNumero(d, 20);
    const ejeX = obtenerNumero(d, 11);
    const ejeY = obtenerNumero(d, 21);
    const proporcion = Math.abs(obtenerNumero(d, 40, 1));
    const inicio = obtenerNumero(d, 41, 0);
    const fin = obtenerNumero(d, 42, Math.PI * 2);

    let diferencia = fin - inicio;
    while (diferencia < 0) diferencia += Math.PI * 2;

    const pasos = Math.max(24, Math.min(360, Math.ceil(diferencia * 32)));
    const puntos = [];

    for (let i = 0; i <= pasos; i++) {
      const t = inicio + diferencia * i / pasos;

      puntos.push({
        x: cx + ejeX * Math.cos(t) - ejeY * proporcion * Math.sin(t),
        y: cy + ejeY * Math.cos(t) + ejeX * proporcion * Math.sin(t)
      });
    }

    salida.push(crearGeometria("polyline", d, capas, {
      puntos,
      cerrada: Math.abs(diferencia - Math.PI * 2) < 0.0001
    }));
  }

  if (entidad.tipo === "SPLINE") {
    const puntosControl = leerPuntos(
  d.filter(p => p.codigo === 10 || p.codigo === 20)
);

    if (puntosControl.length >= 2) {
      const puntos = [];
      const cerrada = (obtenerNumero(d, 70) & 1) !== 0;
      const cantidad = puntosControl.length;
      const total = cerrada ? cantidad : cantidad - 1;

      for (let i = 0; i < total; i++) {
        const p0 = puntosControl[(i - 1 + cantidad) % cantidad];
        const p1 = puntosControl[i];
        const p2 = puntosControl[(i + 1) % cantidad];
        const p3 = puntosControl[(i + 2) % cantidad];

        for (let j = 0; j < 12; j++) {
          const t = j / 12;
          const t2 = t * t;
          const t3 = t2 * t;

          puntos.push({
            x: 0.5 * (
              2 * p1.x +
              (-p0.x + p2.x) * t +
              (2*p0.x - 5*p1.x + 4*p2.x - p3.x) * t2 +
              (-p0.x + 3*p1.x - 3*p2.x + p3.x) * t3
            ),
            y: 0.5 * (
              2 * p1.y +
              (-p0.y + p2.y) * t +
              (2*p0.y - 5*p1.y + 4*p2.y - p3.y) * t2 +
              (-p0.y + 3*p1.y - 3*p2.y + p3.y) * t3
            )
          });
        }
      }

     puntos.push(
  cerrada
    ? puntosControl[0]
    : puntosControl[cantidad - 1]
);

      salida.push(crearGeometria("polyline", d, capas, {
        puntos,
        cerrada
      }));
    }
  }

  if (entidad.tipo === "TEXT" || entidad.tipo === "MTEXT") {
    const texto = d
      .filter(p => p.codigo === 1 || p.codigo === 3)
      .map(p => p.valor)
      .join("");

    salida.push(crearGeometria("text", d, capas, {
      x: obtenerNumero(d, 10),
      y: obtenerNumero(d, 20),
      alto: Math.max(0.1, obtenerNumero(d, 40, 2)),
      rotacion: obtenerNumero(d, 50),
      texto: texto.replace(/\\P/g, "\n")
    }));
  }

  if (entidad.tipo === "DIMENSION") {
    const texto = obtenerValor(d, 1, "");

    if (texto) {
      salida.push(crearGeometria("text", d, capas, {
        x: obtenerNumero(d, 10),
        y: obtenerNumero(d, 20),
        alto: Math.max(0.1, obtenerNumero(d, 40, 2)),
        rotacion: obtenerNumero(d, 50),
        texto
      }));
    }
  }

  if (
    entidad.tipo === "SOLID" ||
    entidad.tipo === "TRACE" ||
    entidad.tipo === "3DFACE"
  ) {
    const puntos = [];

    for (const codigo of [10, 11, 12, 13]) {
      const x = d.find(p => p.codigo === codigo);
      const y = d.find(p => p.codigo === codigo + 10);

      if (x && y) {
        puntos.push(punto(x.valor, y.valor));
      }
    }

    if (puntos.length >= 3) {
      salida.push(crearGeometria("polygon", d, capas, {
        puntos
      }));
    }
  }

  return salida;
}

function convertirHatch(entidad, capas) {
  const d = entidad.datos;
  const bucles = [];
  const solido = obtenerNumero(d, 70) === 1;
  const cantidadBucles = obtenerNumero(d, 91);

  function buscar(codigo, desde) {
    for (let i = desde; i < d.length; i++) {
      if (d[i].codigo === codigo) return i;
    }
    return -1;
  }

  function unirPuntos(destino, nuevos) {
    if (!nuevos.length) return;

    let inicio = 0;

    if (destino.length) {
      const ultimo = destino[destino.length - 1];
      const primero = nuevos[0];

      const distancia = Math.hypot(
        ultimo.x - primero.x,
        ultimo.y - primero.y
      );

      if (distancia < 0.000001) inicio = 1;
    }

    destino.push(...nuevos.slice(inicio));
  }

  function arco(cx, cy, radio, inicio, fin, sentidoCCW) {
    let diferencia = fin - inicio;

    if (sentidoCCW) {
      while (diferencia < 0) diferencia += Math.PI * 2;
    } else {
      while (diferencia > 0) diferencia -= Math.PI * 2;
    }

    const pasos = Math.max(
      8,
      Math.min(360, Math.ceil(Math.abs(diferencia) * 24))
    );

    const puntos = [];

    for (let i = 0; i <= pasos; i++) {
      const angulo = inicio + diferencia * i / pasos;

      puntos.push({
        x: cx + Math.cos(angulo) * radio,
        y: cy + Math.sin(angulo) * radio
      });
    }

    return puntos;
  }

  function leerArista(tipo, datos) {
    if (tipo === 1) {
      const x1 = obtenerNumero(datos, 10, NaN);
      const y1 = obtenerNumero(datos, 20, NaN);
      const x2 = obtenerNumero(datos, 11, NaN);
      const y2 = obtenerNumero(datos, 21, NaN);

      if (![x1, y1, x2, y2].every(Number.isFinite)) return [];

      return [
        { x: x1, y: y1 },
        { x: x2, y: y2 }
      ];
    }

    if (tipo === 2) {
      const cx = obtenerNumero(datos, 10);
      const cy = obtenerNumero(datos, 20);
      const radio = Math.abs(obtenerNumero(datos, 40));
      const inicio = obtenerNumero(datos, 50) * Math.PI / 180;
      const fin = obtenerNumero(datos, 51) * Math.PI / 180;
      const sentidoCCW = obtenerNumero(datos, 73, 1) === 1;

      if (!radio) return [];

      return arco(cx, cy, radio, inicio, fin, sentidoCCW);
    }

    if (tipo === 3) {
      const cx = obtenerNumero(datos, 10);
      const cy = obtenerNumero(datos, 20);
      const ejeX = obtenerNumero(datos, 11);
      const ejeY = obtenerNumero(datos, 21);
      const proporcion = Math.abs(obtenerNumero(datos, 40, 1));
      const inicio = obtenerNumero(datos, 50);
      const fin = obtenerNumero(datos, 51);
      const sentidoCCW = obtenerNumero(datos, 73, 1) === 1;

      let diferencia = fin - inicio;

      if (sentidoCCW) {
        while (diferencia < 0) diferencia += Math.PI * 2;
      } else {
        while (diferencia > 0) diferencia -= Math.PI * 2;
      }

      const pasos = Math.max(
        12,
        Math.min(360, Math.ceil(Math.abs(diferencia) * 24))
      );

      const puntos = [];

      for (let i = 0; i <= pasos; i++) {
        const t = inicio + diferencia * i / pasos;

        puntos.push({
          x: cx + ejeX * Math.cos(t) -
            ejeY * proporcion * Math.sin(t),
          y: cy + ejeY * Math.cos(t) +
            ejeX * proporcion * Math.sin(t)
        });
      }

      return puntos;
    }

    if (tipo === 4) {
      const controles = leerPuntos(datos);

      if (controles.length < 2) return [];

      const puntos = [];
      const cantidad = controles.length;

      for (let i = 0; i < cantidad - 1; i++) {
        const p0 = controles[Math.max(0, i - 1)];
        const p1 = controles[i];
        const p2 = controles[i + 1];
        const p3 = controles[Math.min(cantidad - 1, i + 2)];

        for (let j = 0; j < 16; j++) {
          const t = j / 16;
          const t2 = t * t;
          const t3 = t2 * t;

          puntos.push({
            x: 0.5 * (
              2 * p1.x +
              (-p0.x + p2.x) * t +
              (2*p0.x - 5*p1.x + 4*p2.x - p3.x) * t2 +
              (-p0.x + 3*p1.x - 3*p2.x + p3.x) * t3
            ),
            y: 0.5 * (
              2 * p1.y +
              (-p0.y + p2.y) * t +
              (2*p0.y - 5*p1.y + 4*p2.y - p3.y) * t2 +
              (-p0.y + 3*p1.y - 3*p2.y + p3.y) * t3
            )
          });
        }
      }

      puntos.push(controles[cantidad - 1]);

      return puntos;
    }

    return [];
  }

  let indice = 0;
  let leidos = 0;

  while (indice < d.length && leidos < cantidadBucles) {
    const inicioBucle = buscar(92, indice);

    if (inicioBucle < 0) break;

    const flags = numero(d[inicioBucle].valor);
    const esPolilinea = (flags & 2) !== 0;

    indice = inicioBucle + 1;

    const puntos = [];

    if (esPolilinea) {
      const indiceCierre = buscar(73, indice);
      const cerrada = indiceCierre >= 0 &&
        numero(d[indiceCierre].valor) === 1;

      const indiceCantidad = buscar(93, indice);

      if (indiceCantidad < 0) {
        leidos++;
        continue;
      }

      const cantidad = numero(d[indiceCantidad].valor);
      indice = indiceCantidad + 1;

      const vertices = [];

      while (indice < d.length && vertices.length < cantidad) {
        const indiceX = buscar(10, indice);
        if (indiceX < 0) break;

        const indiceY = buscar(20, indiceX + 1);
        if (indiceY < 0) break;

        const x = numero(d[indiceX].valor);
        const y = numero(d[indiceY].valor);

        let bulge = 0;
        let siguiente = indiceY + 1;

        if (d[siguiente] && d[siguiente].codigo === 42) {
          bulge = numero(d[siguiente].valor);
          siguiente++;
        }

        vertices.push({ x, y, bulge });
        indice = siguiente;
      }

      const expandidos = expandirBulges(vertices, cerrada);

      if (expandidos.length >= 3) {
        puntos.push(...expandidos);
      }
    } else {
      const indiceCantidad = buscar(93, indice);

      if (indiceCantidad < 0) {
        leidos++;
        continue;
      }

      const cantidadAristas = numero(d[indiceCantidad].valor);
      indice = indiceCantidad + 1;

      for (let e = 0; e < cantidadAristas; e++) {
        const indiceTipo = buscar(72, indice);

        if (indiceTipo < 0) break;

        const siguienteBucle = buscar(92, indiceTipo + 1);
        const siguientePatron = buscar(75, indiceTipo + 1);
        const siguienteCantidad = buscar(97, indiceTipo + 1);

        let finArista = d.length;

        for (const candidato of [
          siguienteBucle,
          siguientePatron,
          siguienteCantidad
        ]) {
          if (candidato >= 0 && candidato < finArista) {
            finArista = candidato;
          }
        }

        const tipo = numero(d[indiceTipo].valor);
        const datosArista = d.slice(indiceTipo + 1, finArista);
        const puntosArista = leerArista(tipo, datosArista);

        unirPuntos(puntos, puntosArista);

        indice = finArista;

        if (indice >= d.length || d[indice].codigo !== 72) {
          const siguiente = buscar(72, indice);
          if (siguiente < 0) break;
          indice = siguiente;
        }
      }
    }

    if (puntos.length >= 3) {
      bucles.push({
        puntos,
        cerrada: true,
        flags
      });
    }

    leidos++;
  }

  if (!bucles.length) return [];

  return [
    crearGeometria("hatch", d, capas, {
      bucles,
      solido,
      patron: null
    })
  ];
}

  function transformarGeometria(g, matriz) {
    const transformarPunto = p => {
      const x = p.x - matriz.baseX;
      const y = p.y - matriz.baseY;
      const sx = x * matriz.escalaX;
      const sy = y * matriz.escalaY;
      const cos = Math.cos(matriz.angulo);
      const sin = Math.sin(matriz.angulo);

      return {
        x: matriz.x + sx * cos - sy * sin,
        y: matriz.y + sx * sin + sy * cos
      };
    };

    const resultado = { ...g };

   if (g.puntos) {
  resultado.puntos = g.puntos.map(transformarPunto);
}

if (g.bucles) {
  resultado.bucles = g.bucles.map(bucle => ({
    ...bucle,
    puntos: bucle.puntos.map(transformarPunto)
  }));
}

    if (g.tipo === "circle") {
      const radioX = Math.abs(g.r * matriz.escalaX);
      const radioY = Math.abs(g.r * matriz.escalaY);

      if (Math.abs(radioX - radioY) < 0.000001) {
        const centro = transformarPunto({ x: g.x, y: g.y });
        resultado.x = centro.x;
        resultado.y = centro.y;
        resultado.r = radioX;
      } else {
        const centro = transformarPunto({ x: g.x, y: g.y });
        resultado.tipo = "polyline";
        resultado.cerrada = true;
        resultado.puntos = [];

        for (let i = 0; i < 64; i++) {
          const t = i * Math.PI * 2 / 64;
          resultado.puntos.push(transformarPunto({
            x: g.x + g.r * Math.cos(t),
            y: g.y + g.r * Math.sin(t)
          }));
        }
        resultado.x = centro.x;
        resultado.y = centro.y;
        delete resultado.r;
      }
    }

    if (g.tipo === "point" || g.tipo === "text") {
      const punto = transformarPunto({ x: g.x, y: g.y });
      resultado.x = punto.x;
      resultado.y = punto.y;
    }

    if (g.tipo === "text") {
      resultado.rotacion = (g.rotacion || 0) +
        matriz.angulo * 180 / Math.PI;
      resultado.alto = g.alto * Math.sqrt(
        Math.abs(matriz.escalaX * matriz.escalaY)
      );
    }

    return resultado;
  }

  function analizarDXF(contenido) {
    const pares = leerPares(contenido);
    const secciones = extraerSecciones(pares);

    const capas = analizarCapas(secciones.TABLES || []);
    const mapaCapas = new Map(capas.map(c => [c.nombre, c]));

    const registros = secciones.ENTITIES || [];
    const bloques = new Map();

    let bloqueActual = null;

    for (const registro of secciones.BLOCKS || []) {
      if (registro.tipo === "BLOCK") {
        bloqueActual = {
          nombre: obtenerValor(registro.datos, 2, ""),
          baseX: obtenerNumero(registro.datos, 10),
          baseY: obtenerNumero(registro.datos, 20),
          entidades: []
        };

        if (bloqueActual.nombre) {
          bloques.set(bloqueActual.nombre, bloqueActual);
        }

        continue;
      }

      if (registro.tipo === "ENDBLK") {
        bloqueActual = null;
        continue;
      }

      if (bloqueActual) {
        bloqueActual.entidades.push(registro);
      }
    }

    function procesarRegistros(lista, profundidad = 0, matrizPadre = null) {
      if (profundidad > 12) {
        throw new Error("Se detectó una referencia circular o excesivamente anidada en los bloques DXF.");
      }

      const salida = [];

      for (let i = 0; i < lista.length; i++) {
        const entidad = lista[i];

        if (entidad.tipo === "POLYLINE") {
          const puntos = [];

          while (
            i + 1 < lista.length &&
            lista[i + 1].tipo === "VERTEX"
          ) {
            const vertice = lista[++i];

            puntos.push({
              x: obtenerNumero(vertice.datos, 10),
              y: obtenerNumero(vertice.datos, 20),
              bulge: obtenerNumero(vertice.datos, 42)
            });
          }

          const cerrada = (obtenerNumero(entidad.datos, 70) & 1) !== 0;
          const expandidos = expandirBulges(puntos, cerrada);

          if (expandidos.length > 1) {
            salida.push(crearGeometria(
              "polyline",
              entidad.datos,
              mapaCapas,
              { puntos: expandidos, cerrada }
            ));
          }

          continue;
        }

        if (entidad.tipo === "VERTEX" || entidad.tipo === "SEQEND") {
          continue;
        }

        if (entidad.tipo === "INSERT") {
          const d = entidad.datos;
          const nombreBloque = obtenerValor(d, 2, "");
          const bloque = bloques.get(nombreBloque);

          if (!bloque) continue;

          const escalaX = obtenerNumero(d, 41, 1);
          const escalaY = obtenerNumero(d, 42, 1);
          const angulo = obtenerNumero(d, 50) * Math.PI / 180;

          const matriz = {
            x: obtenerNumero(d, 10),
            y: obtenerNumero(d, 20),
            baseX: bloque.baseX,
            baseY: bloque.baseY,
            escalaX,
            escalaY,
            angulo
          };

          const contenidoBloque = procesarRegistros(
            bloque.entidades,
            profundidad + 1
          );

          for (const geometria of contenidoBloque) {
            let transformada = transformarGeometria(geometria, matriz);

            if (!transformada.capa || transformada.capa === "0") {
              transformada.capa = obtenerValor(d, 8, "0");
              const capaInsertada = mapaCapas.get(transformada.capa);

              if (capaInsertada) {
                transformada.color = capaInsertada.color;
                transformada.grosor = capaInsertada.grosor;
                transformada.tipoLinea = capaInsertada.tipoLinea;
              }
            }

            if (matrizPadre) {
              transformada = transformarGeometria(transformada, matrizPadre);
            }

            salida.push(transformada);
          }

          continue;
        }

       
const geometrías = entidad.tipo === "HATCH"
  ? convertirHatch(entidad, mapaCapas)
  : convertirEntidad(entidad, mapaCapas);

for (let geometria of geometrías) {

          if (matrizPadre) {
            geometria = transformarGeometria(geometria, matrizPadre);
          }

          salida.push(geometria);
        }
      }

      return salida;
    }

    const geometria = procesarRegistros(registros);

    if (!geometria.length) {
      throw new Error(
        "No se encontraron entidades compatibles. Comprueba que el DXF tenga entidades o bloques insertados."
      );
    }

    return { geometria, capas };
  }


 function calcularLimites(geometria) {
  const xs = [];
  const ys = [];

  function agregarPunto(p) {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;

    xs.push(p.x);
    ys.push(p.y);
  }

  for (const g of geometria) {
    if (g.puntos) {
      for (const p of g.puntos) {
        agregarPunto(p);
      }
    }

    if (g.bucles) {
      for (const bucle of g.bucles) {
        for (const p of bucle.puntos || []) {
          agregarPunto(p);
        }
      }
    }

    if (g.tipo === "circle") {
      xs.push(g.x - g.r, g.x + g.r);
      ys.push(g.y - g.r, g.y + g.r);
    }

    if (g.tipo === "point") {
      agregarPunto({ x: g.x, y: g.y });
    }

    if (g.tipo === "text") {
      const anchoTexto = g.alto * Math.max(1, g.texto.length) * 0.7;

      xs.push(g.x, g.x + anchoTexto);
      ys.push(g.y - g.alto, g.y + g.alto);
    }
  }

  if (!xs.length || !ys.length) {
    throw new Error("No se pudieron calcular los límites del plano.");
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const ancho = Math.max(maxX - minX, 1);
  const alto = Math.max(maxY - minY, 1);
  const margen = Math.max(ancho, alto) * 0.06;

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

  function patronLinea(tipo) {
    const nombre = String(tipo || "CONTINUOUS").toUpperCase();

    if (nombre.includes("CENTER")) return "10 3 2 3";
    if (nombre.includes("DASH")) return "8 4";
    if (nombre.includes("HIDDEN")) return "4 3";
    if (nombre.includes("DOT")) return "1 3";
    if (nombre.includes("PHANTOM")) return "10 3 2 3 2 3";

    return null;
  }

  function dibujar(geometria, contenedor) {
    const limites = calcularLimites(geometria);

    const svg = elemento("svg", {
      viewBox: [
        limites.minX,
        -limites.minY - limites.alto,
        limites.ancho,
        limites.alto
      ].join(" "),
      preserveAspectRatio: "xMidYMid meet",
      role: "img",
      "aria-label": "Dibujo técnico DXF"
    });

    svg.classList.add("cad-svg");

    const grupo = elemento("g", {
      transform: "scale(1,-1)"
    });

    const grosorBase = Math.max(
      limites.ancho,
      limites.alto
    ) / 1100;

    for (const g of geometria) {
      let el = null;


if (g.tipo === "hatch") {
  const dPath = g.bucles.map(bucle => {
    if (!bucle.puntos || !bucle.puntos.length) return "";

    const primero = bucle.puntos[0];

    const recorrido = bucle.puntos
      .slice(1)
      .map(p => `L ${p.x} ${p.y}`)
      .join(" ");

    return `M ${primero.x} ${primero.y} ${recorrido} Z`;
  }).join(" ");

  el = elemento("path", {
    d: dPath,
    "fill-rule": "evenodd",
    "clip-rule": "evenodd"
  });

  el.setAttribute("fill", g.solido ? g.color : "none");
  el.setAttribute("fill-opacity", g.solido ? "0.32" : "0");
  el.setAttribute("stroke", g.color);
  el.setAttribute("stroke-width", grosorBase);
  el.setAttribute("vector-effect", "non-scaling-stroke");
  el.dataset.cadCapa = g.capa || "0";

  grupo.appendChild(el);
  continue;
}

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

      if (g.tipo === "polyline" || g.tipo === "polygon") {
        const puntos = g.puntos.map(p => `${p.x},${p.y}`).join(" ");

        el = elemento(
          g.tipo === "polygon" || g.cerrada ? "polygon" : "polyline",
          { points: puntos }
        );
      }

      if (g.tipo === "point") {
        el = elemento("circle", {
          cx: g.x,
          cy: g.y,
          r: grosorBase * 2.5
        });
      }

      if (g.tipo === "text") {
        el = elemento("text", {
          x: g.x,
          y: g.y,
          "font-size": g.alto,
          "text-anchor": "start",
          transform: `scale(1,-1) translate(0,${-2 * g.y}) rotate(${-g.rotacion} ${g.x} ${-g.y})`
        });

        el.textContent = g.texto;
      }

      if (!el) continue;

      const color = g.color || "#343b43";

      el.setAttribute("stroke", color);
      el.setAttribute("stroke-width", Math.max(
        grosorBase,
        (g.grosor || 0.18) * grosorBase / 0.18
      ));

      el.setAttribute("vector-effect", "non-scaling-stroke");

      if (g.tipo === "polygon") {
        el.setAttribute("fill", color);
        el.setAttribute("fill-opacity", "0.16");
        el.setAttribute("stroke-linejoin", "round");
      } else {
        el.setAttribute("fill", "none");
      }

      if (g.tipo === "text") {
        el.setAttribute("fill", color);
        el.setAttribute("stroke", "none");
      }

      const patron = patronLinea(g.tipoLinea);

      if (patron && g.tipo !== "text" && g.tipo !== "point") {
        el.setAttribute("stroke-dasharray", patron);
      }

      el.dataset.cadCapa = g.capa || "0";

      grupo.appendChild(el);
    }

    svg.appendChild(grupo);
    contenedor.replaceChildren(svg);
  }

  function pintarCapas() {
    if (!modal) return;

    const lista = modal.querySelector(".cad-lista-capas");
    const total = modal.querySelector(".cad-capas-total");

    lista.replaceChildren();

    const fragmento = document.createDocumentFragment();

    for (const capa of capasActuales) {
      const fila = document.createElement("label");
      fila.className = "cad-capa-fila";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = capa.visible;
      checkbox.disabled = capa.congelada;

      checkbox.addEventListener("change", () => {
        capa.visible = checkbox.checked;
        actualizarVisibilidad();
      });

      const muestra = document.createElement("span");
      muestra.className = "cad-capa-color";
      muestra.style.backgroundColor = capa.color;

      const nombre = document.createElement("span");
      nombre.className = "cad-capa-nombre";
      nombre.textContent = capa.nombre;

      const estado = document.createElement("span");
      estado.className = "cad-capa-tipo";
      estado.textContent = capa.tipoLinea === "CONTINUOUS"
        ? ""
        : capa.tipoLinea;

      fila.append(checkbox, muestra, nombre, estado);
      fragmento.appendChild(fila);
    }

    lista.appendChild(fragmento);
    total.textContent = String(capasActuales.length);
  }

  function actualizarVisibilidad() {
    if (!modal) return;

    const mapa = new Map(
      capasActuales.map(capa => [capa.nombre, capa.visible])
    );

    modal.querySelectorAll("[data-cad-capa]").forEach(el => {
      const visible = mapa.get(el.dataset.cadCapa);

      el.style.display = visible === false ? "none" : "";
    });
  }

  function abrir(nombre, contenido) {
    const vista = crearModal();
    const lienzo = vista.querySelector(".cad-lienzo");

    nombreActual = nombre;

    vista.querySelector(".cad-nombre").textContent = nombre;
    lienzo.innerHTML = '<div class="cad-cargando">Preparando plano...</div>';

    vista.classList.add("abierto");
    document.body.classList.add("cad-modal-activo");

    try {
      const resultado = analizarDXF(contenido);

      geometriaActual = resultado.geometria;
      capasActuales = resultado.capas;

      pintarCapas();
      dibujar(geometriaActual, lienzo);
      actualizarVisibilidad();

      const visibles = geometriaActual.filter(g => {
        const capa = capasActuales.find(c => c.nombre === g.capa);
        return capa ? capa.visible : true;
      }).length;

      vista.querySelector(".cad-estado").textContent =
        `${geometriaActual.length} entidades · ${capasActuales.length} capas`;

      vista.querySelector(".cad-coordenadas").textContent =
        `${visibles} entidades visibles`;

    } catch (error) {
      lienzo.replaceChildren();

      const mensaje = document.createElement("div");
      mensaje.className = "cad-error";
      mensaje.textContent =
        error.message || "No se pudo interpretar este DXF.";

      lienzo.appendChild(mensaje);

      vista.querySelector(".cad-estado").textContent =
        "No se pudo mostrar";

      vista.querySelector(".cad-coordenadas").textContent = "";
    }
  }

  window.PlanetsCADPreview = { abrir };
})();
