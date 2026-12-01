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

DIAGRAMAS Y ESTRUCTURAS VISUALES:

- Cuando una explicación incluya una arquitectura, un proceso,
  un flujo de funcionamiento, una jerarquía o componentes conectados,
  considera representarla mediante un diagrama visual.
- No generes diagramas por obligación.
- Si el texto es suficiente, responde normalmente.
- Para crear un diagrama, utiliza exclusivamente este formato:

  ${"`" + "`" + "`"}gateway
{
  "title": "Título opcional",
  "steps": [
    {
      "nodes": [
        {
          "title": "Nombre",
          "subtitle": "Subtítulo opcional",
          "description": "Descripción breve",
          "primary": false
        }
      ]
    }
  ]
}
 ${"`" + "`" + "`"}

- Cada elemento de steps representa una fila.
- Cada fila puede contener entre 1 y 3 nodos.
- Las filas se conectan automáticamente mediante flechas.
- Utiliza primary: true para destacar el componente central.
- Mantén las descripciones breves.
- No inventes componentes ni conexiones.
- Utiliza diagramas solamente cuando aporten claridad.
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
