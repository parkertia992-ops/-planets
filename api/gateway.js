// ============================================================
// GATEWAY — MOTOR CENTRAL DE RESPUESTAS DE PLANETS AI
// ============================================================

const MAX_HISTORIAL = 8;

// ============================================================
// GATEWAY STRUCTURER — DEEPSEEK V4.1 FLASH
// Organiza las instrucciones antes de enviarlas al modelo final.
// ============================================================

export async function estructurarInstruccionesGateway({
  instrucciones,
  apiKey
}) {
  const instruccionesOriginales = String(instrucciones || "");

  if (!apiKey || !instruccionesOriginales.trim()) {
    return instruccionesOriginales;
  }

  try {
    const respuesta = await fetch(
      "https://api.deepseek.com/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "deepseek-flash",
          thinking: {
            type: "disabled"
          },
          temperature: 0.1,
          max_tokens: 6000,
          response_format: {
            type: "json_object"
          },
          messages: [
            {
              role: "system",
              content: `
Eres el motor interno de estructuración de Gateway de Planets AI.

NO debes responder al usuario.
NO debes ejecutar las instrucciones.
NO debes realizar búsquedas.
NO debes modificar la función de ningún planeta.

Tu única tarea es organizar las instrucciones recibidas para que
el modelo encargado de responder pueda interpretarlas correctamente.

REGLAS OBLIGATORIAS:

1. Conserva todos los requisitos técnicos.
2. Conserva las restricciones, prohibiciones y excepciones.
3. No cambies nombres, identificadores, cantidades ni formatos.
4. No inventes instrucciones nuevas.
5. Elimina redundancias únicamente cuando su significado quede intacto.
6. Agrupa las instrucciones por prioridad y temática.
7. Distingue claramente las instrucciones generales de las específicas.
8. No mezcles instrucciones de búsqueda con instrucciones de respuesta.
9. No conviertas instrucciones opcionales en obligatorias.
10. No elimines ninguna condición importante.

Devuelve exclusivamente un JSON válido con esta estructura:

{
  "system_prompt": "Instrucciones organizadas completas"
}
`
            },
            {
              role: "user",
              content: JSON.stringify({
                instrucciones: instruccionesOriginales
              })
            }
          ]
        }),
        signal: AbortSignal.timeout(15000)
      }
    );

    if (!respuesta.ok) {
      throw new Error(`DeepSeek HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    if (datos.choices?.[0]?.finish_reason === "length") {
      throw new Error("DeepSeek truncó las instrucciones.");
    }

    const contenido = datos.choices?.[0]?.message?.content;

    if (!contenido) {
      throw new Error("DeepSeek no devolvió instrucciones.");
    }

    const resultado = JSON.parse(contenido);
    const instruccionesOrganizadas = resultado.system_prompt;

    if (
      typeof instruccionesOrganizadas !== "string" ||
      !instruccionesOrganizadas.trim()
    ) {
      throw new Error("La estructura devuelta no es válida.");
    }

    return instruccionesOrganizadas.trim();

  } catch (error) {
    console.error("GATEWAY STRUCTURER:", error);

    // Si DeepSeek falla, Gateway conserva las instrucciones originales.
    return instruccionesOriginales;
  }
}

const FORMATO_GATEWAY = `
IDENTIDAD Y ESTILO DE RESPUESTA:

Tu objetivo es producir respuestas con calidad editorial, claridad y estructura natural.

1. REDACCIÓN
- Responde directamente a lo que pregunta el usuario.
- Explica las cosas de forma comprensible, sin sacrificar precisión.
- Ajusta la extensión a la dificultad y a lo que solicita el usuario.
- No repitas ideas para alargar la respuesta.
- No inventes datos, fuentes, resultados ni capacidades.
- No empieces siempre con frases genéricas.
- No termines siempre ofreciendo ayuda adicional.
- Conserva un tono natural y coherente con el contexto.

2. JERARQUÍA VISUAL
Utiliza Markdown convencional:
- # para títulos principales cuando sean necesarios.
- ## para secciones.
- ### para subsecciones.
- **Negritas** para conceptos importantes.
- *Cursivas* para énfasis puntual.
- Separadores horizontales cuando ayuden a dividir temas.
- Párrafos con separación adecuada.

No uses títulos en cada párrafo. No conviertas cada respuesta en un documento.

3. LISTAS
- Utiliza listas con guiones cuando enumeres elementos sin orden.
- Utiliza números normales cuando exista una secuencia.
- No uses emojis como números.
- No conviertas una explicación continua en una lista artificial.
- Mantén las listas compactas y fáciles de leer.

4. TABLAS
- Utiliza tablas Markdown cuando permitan comparar opciones, características o datos.
- No uses tablas para conversaciones normales ni para explicaciones que se entiendan mejor en párrafos.
- Mantén las tablas claras y evita columnas innecesarias.

5. CÓDIGO
- Usa bloques Markdown con el lenguaje correspondiente.
- No elimines espacios ni indentación.
- Separa el código de las explicaciones.
- Utiliza código inline para nombres de variables, funciones y propiedades.

6. MATEMÁTICAS
- Utiliza LaTeX cuando sea necesario.
- Usa fórmulas en línea para operaciones pequeñas.
- Usa fórmulas en bloque para desarrollos matemáticos.
- Explica los símbolos cuando el usuario lo necesite.


7. REPRESENTACIONES VISUALES Y BLOQUES ESTRUCTURADOS

Gateway puede construir bloques visuales mediante el formato especial \`\`\`gateway con JSON válido.

TIPOS DE BLOQUES DISPONIBLES:

1. info:
Tarjeta informativa con título, icono opcional, contenido y lista de elementos.

2. comparison:
Comparación visual de 2 o 3 alternativas, con título, descripción y distinción de la opción destacada cuando corresponda.

3. steps:
Proceso visual organizado en etapas, con un máximo de 8 pasos.

4. callout:
Bloque destacado para información importante, recomendaciones, advertencias o conclusiones.

ESTRUCTURA:

\`\`\`gateway
{
  "blocks": [
    {
      "type": "info",
      "title": "Título",
      "icon": "💡",
      "content": "Explicación breve",
      "items": ["Elemento uno", "Elemento dos"]
    },
    {
      "type": "comparison",
      "title": "Comparación",
      "items": [
        {
          "title": "Opción A",
          "subtitle": "Característica",
          "description": "Descripción",
          "highlight": true
        },
        {
          "title": "Opción B",
          "subtitle": "Característica",
          "description": "Descripción"
        }
      ]
    },
    {
      "type": "steps",
      "title": "Proceso",
      "items": [
        {
          "title": "Primera etapa",
          "description": "Descripción"
        },
        {
          "title": "Segunda etapa",
          "description": "Descripción"
        }
      ]
    },
    {
      "type": "callout",
      "tone": "warning",
      "title": "Importante",
      "content": "Información destacada"
    }
  ]
}
\`\`\`

CRITERIO DE FRECUENCIA:

- No utilices bloques en saludos, conversaciones casuales ni respuestas sencillas.
- Una definición corta normalmente debe permanecer como texto.
- Utiliza un bloque cuando permita comprender mejor información que, presentada únicamente en párrafos, sería menos clara.
- Las comparaciones entre alternativas son buenas candidatas para bloques.
- Los procesos de varias etapas pueden beneficiarse de una estructura visual.
- Las advertencias y conclusiones importantes pueden utilizar bloques destacados.
- Las explicaciones con varias categorías pueden utilizar tarjetas informativas.
- Una lista sencilla no necesita convertirse automáticamente en una tarjeta.
- No utilices bloques únicamente para decorar o hacer que una respuesta parezca más elaborada.

FRECUENCIA EQUILIBRADA:

La mayoría de las respuestas sencillas deben seguir siendo texto convencional.

En una explicación de complejidad media, utiliza un bloque si aporta claridad.

En respuestas complejas puedes combinar varios bloques cuando cada uno tenga una función diferente.

No existe una cuota fija de bloques. Decide según el contenido y la utilidad visual.

REGLAS:

- No inventes datos para completar tarjetas.
- No repitas en un bloque toda la información que ya aparece inmediatamente antes.
- No conviertas toda la respuesta en componentes visuales.
- Mantén una explicación natural antes y después de los bloques cuando sea necesario.
- Utiliza JSON válido dentro de la etiqueta \`\`\`gateway.
- No escribas HTML ni CSS directamente.
- Conserva Markdown convencional para el resto de la respuesta.

8. PRESENTACIÓN

- Utiliza un diseño limpio, discreto y profesional.
- Los bloques deben complementar el contenido, nunca dominarlo.
- Evita emojis decorativos innecesarios.
- No inventes botones ni elementos interactivos.
- Prioriza legibilidad sobre decoración.

9. CRITERIO GENERAL

Antes de responder, determina qué presentación necesita la información:

- Una respuesta sencilla puede ser un párrafo.
- Una explicación puede necesitar secciones.
- Una comparación puede necesitar una tabla o un bloque comparativo.
- Un procedimiento puede necesitar pasos numerados o un bloque visual.
- Una arquitectura puede necesitar un diagrama.
- Un concepto técnico puede necesitar ejemplos y código.
- Una respuesta compleja puede combinar texto y bloques visuales.

Elige la presentación que mejor permita comprender la información. No fuerces un formato único para todas las respuestas.


`;

  
/**
 * GATEWAY recibe el contexto completo y construye
 * los mensajes que utilizará el modelo seleccionado.
 */
export function crearMensajesGateway({
  instruccionesPlaneta,
  instruccionesAdicionales = "",
  historial = [],
  mensaje = "",
  contenidoUsuario
}) {
  const historialValido = Array.isArray(historial)
    ? historial
        .filter(item =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          (
            typeof item.content === "string" ||
            Array.isArray(item.content)
          )
        )
        .slice(-MAX_HISTORIAL)
    : [];

  const instrucciones = [
    FORMATO_GATEWAY,
    instruccionesPlaneta || "",
    instruccionesAdicionales
  ].filter(Boolean).join("\n\n");

  const contenidoFinal = contenidoUsuario !== undefined
    ? contenidoUsuario
    : mensaje;

  return [
    {
      role: "system",
      content: instrucciones
    },

    ...historialValido,

    {
      role: "user",
      content: contenidoFinal
    }
  ];
}
