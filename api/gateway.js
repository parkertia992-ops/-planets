// ============================================================
// GATEWAY — MOTOR CENTRAL DE RESPUESTAS DE PLANETS AI
// ============================================================

const MAX_HISTORIAL = 8;

const FORMATO_GATEWAY = `
ESTILO DE RESPUESTA:

- Responde de forma natural, clara y directa.
- Utiliza Markdown convencional.
- Usa **negritas** para destacar conceptos importantes.
- Usa *cursivas* cuando aporten énfasis.
- Utiliza títulos y subtítulos cuando sean necesarios.
- Utiliza listas normales con guiones o números.
- Separa correctamente los párrafos.
- Utiliza enlaces Markdown convencionales.
- No uses emojis como numeración.
- No conviertas números normales en caracteres decorativos.
- No conviertas todas las respuestas en listas.
- Adapta la extensión a lo que realmente solicita el usuario.
- No repitas información innecesariamente.
- No inventes información, fuentes ni resultados.


DIAGRAMAS Y REPRESENTACIONES VISUALES:

GATEWAY puede construir representaciones visuales dentro de las respuestas. Decide cuándo utilizarlas según la petición y el contenido.

CUÁNDO GENERAR UN DIAGRAMA:
- Cuando el usuario solicite explícitamente un diagrama, esquema visual, arquitectura, mapa de proceso o representación gráfica.
- Cuando explique cómo funciona un sistema compuesto por varias partes conectadas.
- Cuando describa un proceso con etapas, decisiones o dependencias.
- Cuando una estructura visual permita comprender algo considerablemente mejor que varios párrafos.

CUÁNDO NO GENERARLO:
- Conversaciones normales.
- Preguntas sencillas que se resuelven claramente con texto.
- Explicaciones donde las cajas y flechas no aporten información adicional.
- No conviertas cada respuesta en una representación visual.

FORMATO OBLIGATORIO:
Cuando decidas generar un diagrama, utiliza exclusivamente un bloque gateway con JSON válido:

{
  "title": "Título del diagrama",
  "steps": [
    {
      "nodes": [
        {
          "title": "Nombre del componente",
          "subtitle": "Subtítulo opcional",
          "description": "Descripción breve",
          "primary": false
        }
      ]
    }
  ]
}

REGLAS DE CONSTRUCCIÓN:
- Cada elemento de steps representa una fila del diagrama.
- Cada fila admite entre 1 y 3 nodos.
- Las filas se conectan automáticamente mediante flechas verticales.
- Utiliza primary: true para destacar el componente central o más importante.
- Cada nodo debe representar una función, etapa o componente real.
- Describe las conexiones en el orden correcto.
- Mantén títulos claros y descripciones breves.
- No inventes etapas, conexiones ni componentes.
- No escribas el JSON fuera del bloque gateway.
- No incluyas comentarios dentro del JSON.
- El diagrama debe complementar la explicación, no sustituir información importante.

Si el usuario pide expresamente una representación visual, debes producirla siempre que el contenido permita construirla correctamente.

`
  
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
