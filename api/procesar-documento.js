
import { obtenerUsuario } from "../lib/uso.js";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
import * as XLSX from "xlsx";
import JSZip from "jszip";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "12mb"
    }
  }
};

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_TEXTO = 30000;

function responder(res, status, datos) {
  return res.status(status).json(datos);
}

function limpiarTexto(texto) {
  return String(texto || "")
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim()
    .slice(0, MAX_TEXTO);
}

function decodificarXML(texto) {
  return texto
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function extraerPDF(buffer) {
  const resultado = await pdfParse(buffer);
  return resultado.text || "";
}

async function extraerWord(buffer) {
  const resultado = await mammoth.extractRawText({ buffer });
  return resultado.value || "";
}

function extraerExcel(buffer) {
  const libro = XLSX.read(buffer, {
    type: "buffer",
    cellFormula: true,
    cellStyles: true
  });

  const partes = [];

  for (const nombre of libro.SheetNames) {
    const hoja = libro.Sheets[nombre];
    const rango = hoja["!ref"];

    if (!rango) {
      partes.push(
        `HOJA: ${nombre}\nLa hoja está completamente vacía.`
      );
      continue;
    }

    const filas = XLSX.utils.sheet_to_json(hoja, {
      header: 1,
      defval: "",
      raw: false,
      blankrows: false
    });

    const rangoDecodificado = XLSX.utils.decode_range(rango);

    const celdas = Object.keys(hoja)
      .filter(clave => !clave.startsWith("!"));

    const formulas = celdas
      .filter(clave => hoja[clave]?.f)
      .map(clave => {
        const celda = hoja[clave];

        return `${clave}: =${celda.f}` +
          (celda.v !== undefined
            ? ` | Resultado almacenado: ${celda.v}`
            : "");
      });

    const filasConDatos = filas.filter(fila =>
      fila.some(valor => String(valor).trim() !== "")
    );

    const encabezados = filasConDatos[0] || [];

    const contenidoFilas = filasConDatos.map((fila, indice) => {
      const numeroFila = indice + 1;

      const valores = fila
        .map((valor, columna) => {
          if (String(valor).trim() === "") return null;

          const encabezado =
            encabezados[columna] ||
            `Columna ${columna + 1}`;

          return `${encabezado}: ${valor}`;
        })
        .filter(Boolean);

      return valores.length
        ? `FILA ${numeroFila}: ${valores.join(" | ")}`
        : null;
    }).filter(Boolean);

    partes.push([
      `HOJA: ${nombre}`,
      `RANGO: ${rango}`,
      `FILAS CON DATOS: ${filasConDatos.length}`,
      `COLUMNAS UTILIZADAS: ${rangoDecodificado.e.c - rangoDecodificado.s.c + 1}`,
      `CELDAS CON CONTENIDO: ${celdas.length}`,
      "",
      "ENCABEZADOS Y ESTRUCTURA:",
      encabezados.length
        ? encabezados.map((v, i) =>
            `${i + 1}. ${v || `Columna ${i + 1}`}`
          ).join("\n")
        : "No se encontraron encabezados.",
      "",
      "DATOS DE LA HOJA:",
      contenidoFilas.length
        ? contenidoFilas.join("\n")
        : "No se encontraron filas con datos.",
      "",
      "FÓRMULAS DETECTADAS:",
      formulas.length
        ? formulas.join("\n")
        : "No se encontraron fórmulas."
    ].join("\n"));
  }

  return partes.join("\n\n");
}

async function extraerPowerPoint(buffer) {
  const zip = await JSZip.loadAsync(buffer);

  const diapositivas = Object.keys(zip.files)
    .filter(nombre =>
      /^ppt\/slides\/slide\d+\.xml$/.test(nombre)
    )
    .sort((a, b) => {
      const numeroA = Number(a.match(/slide(\d+)/)[1]);
      const numeroB = Number(b.match(/slide(\d+)/)[1]);
      return numeroA - numeroB;
    });

  const partes = [];

  for (let i = 0; i < diapositivas.length; i++) {
    const xml = await zip.files[diapositivas[i]].async("string");

    const textos = [
      ...xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)
    ].map(match => decodificarXML(match[1]));

    if (textos.length) {
      partes.push(
        `DIAPOSITIVA ${i + 1}\n${textos.join(" ")}`
      );
    }
  }

  return partes.join("\n\n");
}

async function extraerTexto(buffer, extension) {
  switch (extension) {
    case "pdf":
      return extraerPDF(buffer);

    case "docx":
      return extraerWord(buffer);

    case "xlsx":
      return extraerExcel(buffer);

   case "csv":
  return extraerExcel(buffer);
    case "pptx":
      return extraerPowerPoint(buffer);

    case "txt":
      return new TextDecoder("utf-8").decode(buffer);

    default:
      throw new Error("Formato de archivo no compatible.");
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return responder(res, 405, {
      error: "metodo_no_permitido",
      msg: "Método no permitido."
    });
  }

  try {
    const {
      accessToken,
      nombre,
      archivo
    } = req.body || {};

    const usuario = await obtenerUsuario(accessToken);

    if (!usuario) {
      return responder(res, 401, {
        error: "no_auth",
        msg: "Inicia sesión para adjuntar documentos."
      });
    }

    if (
      typeof nombre !== "string" ||
      typeof archivo !== "string" ||
      !archivo
    ) {
      return responder(res, 400, {
        error: "archivo_invalido",
        msg: "No se pudo leer el archivo seleccionado."
      });
    }

    const extension = nombre
      .split(".")
      .pop()
      .toLowerCase();

    const permitidas = [
      "pdf",
      "docx",
      "xlsx",
      "pptx",
      "txt",
      "csv"
    ];

    if (!permitidas.includes(extension)) {
      return responder(res, 415, {
        error: "formato_no_admitido",
        msg: "Ese formato no está admitido."
      });
    }

    const base64 = archivo.replace(
      /^data:[^;]+;base64,/,
      ""
    );

    const buffer = Buffer.from(base64, "base64");

    if (!buffer.length || buffer.length > MAX_BYTES) {
      return responder(res, 413, {
        error: "archivo_grande",
        msg: "Cada archivo debe pesar como máximo 8 MB."
      });
    }

    let texto;

    try {
      texto = await extraerTexto(buffer, extension);
    } catch (error) {
      console.error("Error leyendo documento:", error);

      return responder(res, 422, {
        error: "lectura_fallida",
        msg: "No se pudo leer este documento. Comprueba que no esté dañado o protegido."
      });
    }

    texto = limpiarTexto(texto);

    if (!texto) {
      return responder(res, 422, {
        error: "documento_vacio",
        msg: "No se encontró texto legible en este documento."
      });
    }

    return responder(res, 200, {
      ok: true,
      documento: {
        tipo: "documento",
        nombre: nombre.slice(0, 180),
        data: texto
      }
    });

  } catch (error) {
    console.error("PROCESAR DOCUMENTO:", error);

    return responder(res, 500, {
      error: "error_servidor",
      msg: "No se pudo procesar el documento. Inténtalo de nuevo."
    });
  }
}
