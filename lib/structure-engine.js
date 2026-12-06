
function normalizar(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function detectarContratoEstructural(consulta) {
  const texto = normalizar(consulta);

  const solicitaLista =
    /\b(lista|listado|enumeracion|enumerar|ranking|top\s*\d+)\b/i
      .test(texto);

  if (!solicitaLista) return null;

  const coincidencia =
    texto.match(/\b(?:lista|ranking|top|dame|muestrame|ensename)\D{0,30}(\d{1,2})\b/) ||
    texto.match(/\b(\d{1,2})\s+(?:multimillonarios|empresarios|personas|elementos|ejemplos|paises|empresas|libros|peliculas)\b/);

  const cantidad = coincidencia
    ? Number(coincidencia[1] || coincidencia[0].match(/\d+/)?.[0])
    : null;

  const esRanking =
    /\b(ranking|top\s*\d+|clasificacion|ordenados|ordenadas)\b/i
      .test(texto);

  const esFichaPersona =
    /\b(multimillonarios?|empresarios?|magnates?)\b/i.test(texto) &&
    /\b(fotos?|fotografias?|imagenes?)\b/i.test(texto);

  return {
    type: esFichaPersona
      ? "profile_list"
      : esRanking
        ? "ranking"
        : "list",

    expectedItems:
      Number.isInteger(cantidad) && cantidad > 0
        ? cantidad
        : null,

    marker: esRanking ? "numbered" : "bullet",

    requiredFields: esFichaPersona
      ? ["name", "company", "wealth"]
      : []
  };
}

function extraerEntradas(texto) {
  const lineas = String(texto || "").split(/\r?\n/);

  const entradas = [];
  let actual = null;
  let encontradaLista = false;

  for (const lineaOriginal of lineas) {
    const linea = lineaOriginal.trim();

    if (
      encontradaLista &&
      (
        /^#{1,3}\s+/.test(linea) ||
        /^fuentes consultadas\s*:?$/i.test(linea)
      )
    ) {
      break;
    }

    const viñeta = linea.match(/^[-*+]\s+(.+)$/);
    const numerada = linea.match(/^(\d+)[.)]\s+(.+)$/);

    if (viñeta || numerada) {
      encontradaLista = true;

      actual = {
        marker: viñeta ? "bullet" : "numbered",
        number: numerada ? Number(numerada[1]) : null,
        lines: [(viñeta || numerada)[1].trim()]
      };

      entradas.push(actual);
      continue;
    }

    if (!encontradaLista || !actual || !linea) {
      continue;
    }

    actual.lines.push(linea);
  }

  return entradas;
}


function extraerFichasPersona(texto) {
  const lineas = String(texto || "").split(/\r?\n/);
  const fichas = [];
  let actual = null;

  for (const lineaOriginal of lineas) {
    const linea = lineaOriginal.trim();

    // Una persona comienza únicamente con un nombre en negrita.
    const inicio = linea.match(
        /^\s*(?:[-*+]\s+|\d+[.)]\s+)\*\*([^*]+)\*\*\s*$/
    );

    if (inicio) {
      actual = {
        marker: /^\s*\d+[.)]\s+/.test(linea)
          ? "numbered"
          : "bullet",
        number: linea.match(/^\s*(\d+)[.)]/)
          ? Number(linea.match(/^\s*(\d+)[.)]/)[1])
          : null,
        lines: [linea]
      };

      fichas.push(actual);
      continue;
    }

    if (actual && linea) {
      actual.lines.push(linea);
    }
  }

  return fichas;
}

export function validarContratoEstructural(respuesta, contrato) {
  if (!contrato) {
    return { valid: true, errors: [] };
  }

const entradas = contrato.type === "profile_list"
  ? extraerFichasPersona(respuesta)
  : extraerEntradas(respuesta);
  const errores = [];

  if (!entradas.length) {
    errores.push("No se encontró una lista.");
  }

  if (
    contrato.expectedItems !== null &&
    entradas.length !== contrato.expectedItems
  ) {
    errores.push(
      `Se solicitaron ${contrato.expectedItems} elementos y se encontraron ${entradas.length}.`
    );
  }

  if (contrato.marker === "bullet") {
    if (entradas.some(e => e.marker !== "bullet")) {
      errores.push("La lista debe utilizar viñetas.");
    }
  }

  if (contrato.marker === "numbered") {
    if (entradas.some(e => e.marker !== "numbered")) {
      errores.push("El ranking debe utilizar numeración.");
    }

    entradas.forEach((entrada, indice) => {
      if (entrada.number !== indice + 1) {
        errores.push("La numeración debe ser consecutiva.");
      }
    });
  }

  if (contrato.type === "profile_list") {
    entradas.forEach((entrada, indice) => {
      const lineas = entrada.lines
        .map(linea => linea.trim())
        .filter(linea => linea.length > 0);

      const limpiarMarkdown = texto =>
        texto
          .replace(/^[-*+]\s+/, "")
          .replace(/\*\*/g, "")
          .replace(/\*/g, "")
          .replace(/__/g, "")
          .replace(/_/g, "")
          .trim();

      const nombre = limpiarMarkdown(lineas[0] || "");

      const tieneNombre =
        nombre.length > 1 &&
        !/^https?:\/\//i.test(nombre) &&
        !/^!\[/.test(nombre);

      const tieneEmpresa = lineas.some(linea => {
        const limpia = limpiarMarkdown(linea);

        if (!limpia || limpia === nombre) return false;

        if (
          /^https?:\/\//i.test(limpia) ||
          /^!\[/.test(linea) ||
          /\bpatrimonio\b/i.test(limpia) ||
          /^fuentes?\b/i.test(limpia)
        ) {
          return false;
        }

        return true;
      });

      const tienePatrimonio = lineas.some(linea =>
        /\bpatrimonio(?:\s+estimado)?\s*:/i.test(
          limpiarMarkdown(linea)
        )
      );

      if (!tieneNombre) {
        errores.push(`Elemento ${indice + 1}: falta el nombre.`);
      }

      if (!tieneEmpresa) {
        errores.push(`Elemento ${indice + 1}: falta la empresa.`);
      }

      if (!tienePatrimonio) {
        errores.push(`Elemento ${indice + 1}: falta el patrimonio.`);
      }
    });
  }

  return {
    valid: errores.length === 0,
    errors: [...new Set(errores)],
    itemsFound: entradas.length
  };
}

export async function corregirContratoEstructural({
  respuesta,
  consulta,
  contrato,
  contexto = "",
  endpoint,
  apiKey,
  model
}) {
  const validacion = validarContratoEstructural(
    respuesta,
    contrato
  );

  if (validacion.valid) {
    return respuesta;
  }

  const correccion = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      max_completion_tokens: 6000,
      messages: [
        {
          role: "system",
          content: `
Eres el corrector estructural interno de Planets.

Debes reparar las respuestas que incumplen el contrato recibido.

REGLAS GENERALES:
- Conserva todos los datos válidos.
- No elimines elementos de la respuesta.
- No inventes información.
- Utiliza el contexto de investigación cuando necesites completar información.
- Conserva las fuentes y enlaces disponibles.
- Devuelve únicamente la respuesta corregida.

REGLAS PARA profile_list:
- Cada persona debe ser un elemento independiente de una lista con viñetas.
- Primera línea: - **Nombre completo**
- Segunda línea: *Empresa o empresas*
- Tercera línea: **Patrimonio: cifra y moneda**
- No omitas ninguno de los tres campos.
- No pongas fotografías ni marcadores de fotografías.
- Si un dato no está disponible en el contexto, indícalo como no disponible.
- Respeta la cantidad exacta solicitada.

REGLAS PARA ranking:
- Utiliza numeración consecutiva.
- Conserva el orden solicitado.

REGLAS PARA list:
- Utiliza viñetas.
- Un elemento por entrada.


`
        },
        {
          role: "user",
          content: JSON.stringify({
          consulta,
contrato,
contexto,
errores: validacion.errors,
respuestaOriginal: respuesta
          })
        }
      ]
    })
  });

  if (!correccion.ok) {
    throw new Error(
      `Falló la corrección estructural: HTTP ${correccion.status}`
    );
  }

  const datos = await correccion.json();

  const contenido = datos.choices?.[0]?.message?.content;

  if (typeof contenido !== "string" || !contenido.trim()) {
    throw new Error("El corrector no devolvió contenido.");
  }

  const resultado = contenido.trim();

  const comprobacion = validarContratoEstructural(
    resultado,
    contrato
  );

  if (!comprobacion.valid) {
    throw new Error(
  "La respuesta sigue incumpliendo el contrato estructural: " +
  comprobacion.errors.join(" | ")
);
  }

  return resultado;
}
