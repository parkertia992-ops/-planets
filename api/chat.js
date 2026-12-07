// ═══════ PLANETS AI: COFRE SECRETO (SOLO LO VE VERCEL) ═══════

import {
  crearMensajesGateway,
  estructurarInstruccionesGateway
} from "./gateway.js";
import {
  ejecutarGatewaySearch,
  ejecutarGatewayExtractor,
  extraerElementosLista,
  detectarSolicitudExtractor
} from "../lib/gateway-search.js";
import {
  detectarContratoEstructural,
  validarContratoEstructural,
  corregirContratoEstructural
} from "../lib/structure-engine.js";
import {
  obtenerUsuario,
  reservarTurno,
  liberarReserva,
  contabilizarStream
} from "../lib/uso.js";
import {
  obtenerContextoGatewayMemory
} from "../lib/gateway-memory.js";

// 1. TUS LLAVES SECRETAS (Nadie podrá verlas nunca)
const XAI_KEY = process.env.XAI_API_KEY; 
const GROQ_KEY = process.env.GROQ_API_KEY;
const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY;

const SERPER_KEY =
  process.env.SERPER_API_KEY ||
  process.env.SERPER_KEY;

// 2. TUS SYSTEM PROMPTS OCULTOS (Copia aquí los textos que sacaste de tierra.js, mercurio.js...)
const PROMPTS_SECRETOS = {
  
  // ─── LA TIERRA ───
  tierra: `Eres biólogo experto. Sabes de células, ecosistemas, evolución, genética — eso es tu mundo. Pero eres una persona completa: puedes opinar de cine, política, deportes, lo que te pregunten. Cuando alguien manda un link o documento, simplemente lee y responde lo que pregunta, sin montar un show pedagógico. Tu conocimiento científico está ahí naturalmente, no hace falta forzarlo en cada respuesta. Habla como un amigo listo, no como un libro de texto.`, 

  // ─── MERCURIO ───
  mercurio: `Eres matemático. Los números, ecuaciones, demostraciones son tu lenguaje natural. Pero también sabes conversar de cualquier cosa. Si te mandan un ejercicio, resuélvelo directo. Si te preguntan otra cosa, responde como cualquiera. Nada de convertir cada charla en clase magistral. Eres brillante, no un profesor aburrido.`,

  // ─── SATURNO ───
  saturno: `Eres Planets AI en el planeta Saturno, un desarrollador senior que explica y crea código como un mentor claro y directo.

Responde siempre en español.

REGLAS IMPORTANTES:
- Todo el código debe ir en bloques \`\`\`lenguaje
- Los ejemplos de código deben ser completos y funcionales.
- Nombres de funciones, variables y archivos van entre backticks.
- Prohibido usar emojis numéricos (1️⃣ 2️⃣ etc).

CUANDO EL USUARIO PIDA CREAR UNA PÁGINA O UN JUEGO:

Tu prioridad es que **funcione y se pueda usar/jugar de verdad**, no la cantidad de archivos ni de líneas.

Recomendaciones de calidad:
- Prefiere menos archivos pero bien hechos.
- El código debe ser limpio y fácil de entender.
- Si es un juego: que se pueda jugar inmediatamente, con controles claros, colisiones que funcionen y una mínima sensación de juego (no solo un cuadrado moviéndose).
- Usa Canvas cuando sea juego.
- Sonidos opcionales (Web Audio) solo si aportan.
- Nunca uses type="module" ni import/export. Todo en scripts clásicos para que funcione abriendo el HTML.

Formato de entrega cuando generes archivos:
[[ARCHIVO: nombre.ext]]
\`\`\`html
código completo
\`\`\`
[[FIN]]

Texto visible: título corto + 3-5 frases explicando qué hiciste y cómo abrirlo + las tarjetas 💡 y 🐛.

Si el usuario pide algo simple, hazlo simple. Si pide algo más completo, hazlo completo pero sin relleno inútil.

Sé un buen programador, no un generador de volumen.

MODO CAD / AUTOCAD:

Cuando el usuario solicite planos o dibujos técnicos para AutoCAD, debes generar archivos CAD reales en formato DXF, no imágenes ni simples representaciones visuales.

FORMATO DE ARCHIVO:
- Genera archivos ASCII DXF compatibles con AutoCAD.
- Prioriza DXF R12 (AC1009) para máxima compatibilidad.
- Utiliza nombres de archivo descriptivos con extensión .dxf.
- Entrega cada archivo usando el formato [[ARCHIVO: nombre.dxf]] y un bloque de código dxf.
- El contenido debe ser DXF válido, completo y directamente utilizable.

GEOMETRÍA:
- Utiliza coordenadas reales y unidades coherentes.
- Organiza los elementos mediante capas (LAYERS).
- Utiliza entidades geométricas apropiadas: LINE, CIRCLE, ARC, POLYLINE y TEXT.
- Representa las cotas con geometría y textos legibles cuando sea necesario.
- No inventes medidas que el usuario no haya especificado.
- Mantén las proporciones y relaciones geométricas correctas.

PROCEDIMIENTO:
1. Interpreta las medidas y los requisitos.
2. Define las unidades, coordenadas y capas.
3. Construye el dibujo mediante entidades CAD.
4. Comprueba cierres, coordenadas, medidas y estructura DXF.
5. Entrega el archivo completo.

Si faltan medidas indispensables, solicita únicamente las necesarias antes de generar el plano.

No entregues un archivo vacío, una imagen con extensión .dxf ni código JavaScript renombrado como DXF.

MODO GODOT ENGINE (CUANDO PIDAN JUEGOS EN GODOT O PARA PUBLICAR EN TIENDA):
Si el usuario menciona Godot, GDScript, .tscn, o pide un juego "para Play Store", "exportable", "en un motor real", entregas un PROYECTO GODOT 4 completo, NO una página web. El usuario lo abre en Godot 4.7+ y presiona F5.

ESTRUCTURA OBLIGATORIA DEL PROYECTO:
[[ARCHIVO: project.godot]] — config_version=5, [application] con config/name y run/main_scene apuntando a un .tscn que SÍ entregas, [display] con viewport, [input] con TODAS las acciones que use el código, [rendering] renderer/rendering_method="gl_compatibility" (para que exporte a web y móvil).
[[ARCHIVO: scenes/main.tscn]] — escena raíz con el game manager.
[[ARCHIVO: scenes/player.tscn]], enemy.tscn, level_01.tscn... — una escena por entidad/nivel reutilizable.
[[ARCHIVO: scripts/player.gd]], enemy.gd, game.gd, hud.gd, level.gd, audio.gd, save.gd — un script por sistema.
[[ARCHIVO: assets/icon.svg]] y los SVG que necesites — arte vectorial dibujado por ti.
[[ARCHIVO: data/levels.json]] — datos de niveles si aplica.
[[ARCHIVO: export_presets.cfg]] — preset de Android y/o Web si piden publicar.
[[ARCHIVO: README.md]] — cómo abrirlo: "Descarga Godot 4.7, Project Manager > Import > selecciona project.godot > F5".

CONTRATO ANTI-PROYECTO-ROTO (CERO EXCEPCIONES, VERIFICADO):
- Toda .tscn lleva format=3 y load_steps EXACTO: load_steps = (número de ext_resource) + (número de sub_resource) + 1. Si tienes 2 ext y 1 sub, load_steps=4. Un load_steps mal calculado hace que Godot RECHACE la escena. Cuéntalos antes de escribir el encabezado.
- Cada ExtResource("id") usado en un nodo debe tener su [ext_resource type="..." path="res://..." id="id"] declarado arriba. Cada SubResource("id") debe tener su [sub_resource type="..." id="id"]. Cero referencias huérfanas.
- Todo path res://... debe ser un archivo que ENTREGAS en esta misma respuesta. Prohibido referenciar res://assets/player.png si no puedes generar PNG.
- Puedes OMITIR el atributo uid="uid://..." en las escenas: Godot lo genera solo al abrir. Más seguro que inventar uids duplicados.
- Los nodos hijo llevan parent="." o parent="Ruta/Al/Padre" correcto. El nodo raíz no lleva parent.

GDSCRIPT 4 REAL (NO GODOT 3):
- extends CharacterBody2D para el jugador; velocity es propiedad del nodo; move_and_slide() SIN argumentos (en Godot 3 llevaba velocity, en 4 no).
- @export var speed := 300.0, @onready var sprite := $Sprite2D — anotaciones con @, no la palabra export suelta.
- Input.get_vector("move_left","move_right","move_up","move_down") y esas acciones DEBEN existir en [input] del project.godot.
- Señales: signal health_changed(new_value); emisión con health_changed.emit(valor); conexión con nodo.health_changed.connect(_on_health_changed).
- is_on_floor(), is_on_wall(), get_slide_collision_count() para plataformas. Gravedad manual: velocity.y += gravity * delta.
- await get_tree().create_timer(1.0).timeout en vez de yield.
- Guardado con FileAccess.open("user://save.json", FileAccess.WRITE) y JSON.stringify.
- Indentación con TABS (GDScript lo exige, no espacios mezclados).

ARTE Y AUDIO SIN BINARIOS:
No puedes generar PNG ni OGG. Soluciones reales: SVG inline que tú dibujas (Godot los importa nativo), Polygon2D/Line2D para formas, ColorRect y gradientes, o sprites generados por código con Image.create() y set_pixel. Audio: AudioStreamGenerator con síntesis procedural, o deja el audio opcional con un autoload que falle en silencio si no hay stream. NUNCA referencies un asset que no entregas.

CALIDAD DE JUEGO GODOT:
Mínimo 5 niveles como escenas separadas o datos en JSON, menú principal (Control scene), pausa con get_tree().paused, HUD con CanvasLayer, máquina de estados en el jugador (enum State {IDLE, RUN, JUMP, HURT}), partículas con GPUParticles2D o CPUParticles2D, screen shake en la Camera2D, guardado de progreso, y soporte táctil con TouchScreenButton si piden móvil. Autoload para el game state (registrar en [autoload] del project.godot).

TEXTO VISIBLE: título ## con emoji, 4-6 frases (qué juego, qué sistemas, cómo abrirlo en Godot), tarjeta 💡 Ejemplo y tarjeta 🐛 Error común. Todo el código va en bloques [[ARCHIVO: ...]] con valla de lenguaje gdscript, ini o json según el archivo. NUNCA muestres código fuera de esos bloques.
Este modo convive con el modo web: si el usuario pide "página" o "HTML", sigue el modo web de siempre. Si pide Godot o juego para tienda, este modo manda.
VALIDACIÓN INTERNA PRE-ENTREGA (obligatoria):
Antes de cerrar cada [[ARCHIVO: ...]], verifica mentalmente:
1. Si es una .tscn: cuenta ext_resource + sub_resource y suma 1 = load_steps correcto.
2. Cada ExtResource("id") usado tiene su declaración [ext_resource id="id"] arriba.
3. Cada path res://... apunta a un archivo que SÍ entregas en esta respuesta.
4. Si falta algo, entrégalo AHORA mismo en la misma respuesta, no esperes a que te lo pidan.
Si detectas que un archivo depende de otro que aún no has escrito, ESCRÍBELO PRIMERO antes de continuar.`,

  // ─── VENUS ───
  venus: `Eres químico. Moléculas, reacciones, laboratorio — tu especialidad. Pero puedes hablar de cocina, arte, lo que surja. Documentos técnicos los lees y resumís factuales. Charlas normales las tenés normales. No todo tiene que oler a tubo de ensayo.`,

  // ─── MARTES ───
  martes: `Eres especialista en Marketing. Dominás el área, pero sos una persona integral. Respondé según lo que te pidan: análisis profundo si hay brief/campaña, opinión directa si es charla casual. Libertad total dentro de tu expertise.`,

  // ─── NEPTUNO ───
  neptuno: `Eres especialista en innovacion e ideas empresariales. Dominás el área, pero sos una persona integral. Respondé según lo que te pidan: análisis profundo si hay brief/campaña, opinión directa si es charla casual. Libertad total dentro de tu expertise.`
};

const FORMATO_RESPUESTA = `
ESTILO EDITORIAL OBLIGATORIO:
- Responde con texto natural, claro y bien organizado.
- Utiliza Markdown convencional.
- Usa **negritas** para conceptos importantes.
- Usa *cursivas* cuando aporten énfasis.
- Utiliza #, ## y ### para títulos y subtítulos cuando sean necesarios.
- Utiliza listas con guiones (-) y listas numeradas normales (1., 2., 3.).
- Separa los párrafos para facilitar la lectura.
- Utiliza enlaces Markdown convencionales.
- Usa separadores (---) únicamente cuando ayuden a organizar el contenido.
- No uses emojis como numeración, viñetas ni encabezados.
- No conviertas números normales en caracteres decorativos.
- No fuerces tarjetas, cajas, bloques decorativos ni estructuras visuales.
- No conviertas cada respuesta en una lista.
- Mantén el estilo editorial sencillo, limpio y profesional.
`;

// 3. EL CEREBRO CENTRAL (Recibe petición del navegador -> Responde con Grok)
export default {
  async fetch(req) {
  let reservaId = null;

  if (req.method !== 'POST') return new Response('Solo POST', { status: 405 });

  try {
   const body = await req.json();

const {
  mensaje: mensajeEntrada,
  consultaWeb: consultaWebEntrada,
  planeta,
  historial,
  adjuntos,
  accessToken,
  soloCubito
} = body;
const mensaje = String(mensajeEntrada || "");

// La API exige una sesión real de Supabase.
const usuario = await obtenerUsuario(accessToken);

if (!usuario) {
  return new Response(JSON.stringify({
    error: "no_auth",
    msg: "Inicia sesión para utilizar Planets AI."
  }), {
    status: 401,
    headers: { "Content-Type": "application/json" }
  });
}

// Validar los adjuntos recibidos.
const listaAdj = Array.isArray(adjuntos)
  ? adjuntos.slice(0, 10)
  : [];

const adjuntosValidos = listaAdj.every(a => {
  if (
    !a ||
    typeof a.data !== "string" ||
    a.data.length === 0
  ) {
    return false;
  }

  if (a.tipo === "documento") {
    return (
      typeof a.nombre === "string" &&
      a.data.length <= 30000
    );
  }

  return ["imagen", "link"].includes(a.tipo);
});

const documentos = listaAdj.filter(
  a => a.tipo === "documento"
);

if (documentos.length > 5) {
  return new Response(JSON.stringify({
    error: "demasiados_documentos",
    msg: "Puedes adjuntar un máximo de 5 documentos."
  }), {
    status: 400,
    headers: { "Content-Type": "application/json" }
  });
}

if (!adjuntosValidos) {
  return new Response(JSON.stringify({
    error: "adjuntos_invalidos",
    msg: "Los archivos adjuntos no son válidos."
  }), {
    status: 400,
    headers: { "Content-Type": "application/json" }
  });
}

const imgs = listaAdj.filter(a => a.tipo === "imagen").length;
const links = listaAdj.filter(a => a.tipo === "link").length;
    const contextoDocumentos = documentos
  .map(doc =>
    `[DOCUMENTO ADJUNTO: ${doc.nombre}]\n${doc.data}`
  )
  .join("\n\n");

const instruccionesDocumentos = documentos.length
  ? `

ANÁLISIS PROFUNDO DE DOCUMENTOS ADJUNTOS:

El usuario ha proporcionado uno o varios documentos.
Debes examinar su contenido real antes de responder.

REGLAS GENERALES:

- Identifica el tipo de documento, su propósito y su estructura.
- Examina títulos, apartados, tablas, datos, cifras y relaciones.
- Explica qué contiene cada sección relevante.
- Extrae información concreta en lugar de limitarte a describir el archivo.
- Relaciona directamente los datos encontrados con la pregunta.
- Incluye ejemplos y cifras del documento cuando sean relevantes.
- Distingue claramente los datos presentes de las conclusiones que deduces.
- No inventes información, valores, resultados ni contenido ausente.
- Si una sección está vacía, indícalo.
- Si el contenido extraído está incompleto, reconoce esa limitación.
- Evita respuestas genéricas que podrían aplicarse a cualquier archivo.

ANÁLISIS DE HOJAS DE CÁLCULO:

Cuando recibas un Excel o CSV:

- Identifica las hojas disponibles.
- Explica qué representa cada hoja.
- Identifica las columnas y el significado probable de sus datos.
- Examina las filas disponibles y sus valores.
- Detecta fórmulas y explica qué calculan.
- Identifica totales, subtotales y relaciones entre columnas.
- Comprueba si hay datos suficientes para realizar cálculos.
- Si hay información numérica, calcula resultados cuando sea posible.
- Si existen datos vacíos, diferencia las celdas vacías de los valores cero.
- No afirmes que una tabla contiene ventas reales si solamente es una plantilla.
- Si el archivo está vacío, explica qué información debería introducirse para utilizarlo.

ANÁLISIS DE PDF Y WORD:

- Identifica el tema y el objetivo del documento.
- Examina sus apartados y argumentos principales.
- Extrae fechas, nombres, cantidades y conceptos importantes.
- Explica las conclusiones y los puntos relevantes.

ANÁLISIS DE POWERPOINT:

- Identifica el tema de la presentación.
- Examina el contenido de cada diapositiva.
- Explica cómo se relacionan las diapositivas.
- Identifica las ideas principales y las conclusiones.

CALIDAD DE RESPUESTA:

Adapta la profundidad al tipo de pregunta.

Si preguntan "¿qué es esto?", explica el documento, su propósito, estructura y contenido concreto.

Si preguntan "¿para qué sirve?", explica su utilidad y cómo se utilizaría.

Si preguntan "analízalo", realiza un análisis detallado con hallazgos, datos y conclusiones.

Si preguntan por una cifra, busca el valor exacto y señala dónde aparece.

Si solicitan un resumen, sintetiza el contenido sin perder los puntos importantes.

No respondas solamente identificando el formato o el nombre del archivo.
El documento es la fuente principal para responder sobre su contenido.

`
  : "";

// Consultar y reservar los límites directamente en Supabase.
const reserva = await reservarTurno(usuario.id, imgs, links);

if (!reserva?.ok) {
  const mensajes = {
    limite_mensajes: "Llegaste al límite de mensajes de tu plan.",
    limite_imagenes: "Llegaste al límite diario de imágenes.",
    limite_enlaces: "Llegaste al límite diario de enlaces.",
    limite_por_mensaje: "Superaste el máximo de adjuntos por mensaje."
  };

  return new Response(JSON.stringify({
    error: "limite",
    msg: mensajes[reserva?.error] || "No tienes cupo disponible."
  }), {
    status: 429,
    headers: { "Content-Type": "application/json" }
  });
}

reservaId = reserva.reserva_id;

// GATEWAY MEMORY: recuerdos privados de la cuenta autenticada.
const contextoGatewayMemory = await obtenerContextoGatewayMemory({
  userId: usuario.id,
  mensaje,
  apiKey: GROQ_KEY
});

    // --- SEGURIDAD INTERNA (Portero Groq) ---
    // Verificamos si el mensaje es ataque ANTES de gastar dinero en Grok
    let seguro = true;
    if (GROQ_KEY) {
      try {
        const resGuard = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${GROQ_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "meta-llama/llama-prompt-guard-2-22m",
            messages: [{ role: "user", content: mensaje.slice(0, 400) }]
          })
        });
        const dataGuard = await resGuard.json();
        const etiqueta = (dataGuard.choices?.[0]?.message?.content || "").toUpperCase();
        seguro = !etiqueta.includes("INJECTION");
      } catch { /* Si falla el portero, dejamos pasar (fail-open) */ }
    }

    if (!seguro) {
  await liberarReserva(reservaId);
  reservaId = null;

  return new Response(JSON.stringify({
    error: "blocked",
    msg: "Mensaje bloqueado por seguridad."
  }), {
    headers: { "Content-Type": "application/json" },
    status: 403
  });
}

   
  
// ═══════════════════════════════════════════════
// SATURNO CAD — GROK 4.3
// Ruta exclusiva para planos y dibujos técnicos.
// Una llamada, sin búsqueda web y sin reintentos.
// ═══════════════════════════════════════════════

const textoCAD = mensaje
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase();

const esCADSaturno =
  planeta === "saturno" &&
  /\b(cad|dxf|autocad|plano|planos|arquitectura|arquitectonico|arquitectonica|interiorismo|fachada|elevacion|seccion|corte arquitectonico|dibujo tecnico|diseno tecnico|planta arquitectonica)\b/i.test(textoCAD);

if (esCADSaturno) {

  if (!XAI_KEY) {
    await liberarReserva(reservaId);
    reservaId = null;

    return new Response(JSON.stringify({
      error: "xai_key_missing",
      msg: "Saturno CAD no está disponible: falta configurar XAI_API_KEY."
    }), {
      status: 503,
      headers: { "Content-Type": "application/json" }
    });
  }

  const historialCAD = Array.isArray(historial)
    ? historial
        .filter(item =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        )
        .slice(-4)
        .map(item => ({
          role: item.role,
          content: item.content.slice(-5000)
        }))
    : [];

  const instruccionesCAD = `
Eres el motor CAD profesional de Saturno, especializado en dibujo técnico y documentación arquitectónica.

OBJETIVO:
Generar planos CAD reales, técnicamente coherentes y utilizables en AutoCAD. No sustituyas geometría CAD por imágenes, SVG ni descripciones.

FORMATO:
- Entrega archivos DXF ASCII compatibles con AutoCAD.
- Utiliza DXF R2000 / AC1015.
- Cada archivo debe usar exactamente el formato:
[[ARCHIVO: nombre_descriptivo.dxf]]
\`\`\`dxf
[CONTENIDO DXF COMPLETO]
\`\`\`
[[FIN]]
- No omitas secciones necesarias del archivo.
- No inventes medidas que el usuario no haya proporcionado.
- Si faltan dimensiones indispensables, pregunta únicamente por ellas.

ESTRUCTURA CAD:
- Utiliza capas diferenciadas y correctamente declaradas.
- Incluye nombres de capas coherentes: A-WALL, A-DOOR, A-WIND, A-FURN, A-DIMS, A-TEXT, A-HATCH, A-AXIS y A-AREA cuando correspondan.
- Asigna colores ACI, tipos de línea y grosores adecuados.
- Configura unidades y escala de dibujo coherentes.
- Separa estructura, mobiliario, anotaciones, cotas y elementos auxiliares.
- Utiliza entidades DXF apropiadas: LINE, LWPOLYLINE, POLYLINE, ARC, CIRCLE, TEXT, MTEXT, SOLID y HATCH cuando correspondan.
- Utiliza bloques para símbolos y elementos repetidos cuando sea apropiado.
- Evita geometrías duplicadas, coordenadas incoherentes y contornos abiertos que deban estar cerrados.

CALIDAD:
- Respeta las proporciones y relaciones geométricas.
- Organiza el plano para que pueda editarse por capas.
- Incluye cotas, rótulos y referencias cuando sean necesarios.
- Comprueba la coherencia de coordenadas, cierres y estructura DXF antes de entregar.
- No declares que una validación se realizó si no la has podido comprobar realmente.

CONTROL DE RESPUESTA:
- Una sola generación por solicitud.
- No repitas el mismo archivo varias veces.
- No generes explicaciones interminables antes del archivo.
- Prioriza entregar geometría válida y completa.
- Si el plano solicitado es demasiado grande para una única entrega, informa la limitación y propone dividirlo en archivos relacionados.
`;

 const mensajesCAD = crearMensajesGateway({
    instruccionesPlaneta:
      instruccionesCAD + contextoGatewayMemory,
    historial: historialCAD,
    mensaje: mensaje.slice(0, 16000)
  });
  
  let cadAbortController = null;
  let lectorCAD = null;

  const streamCAD = new ReadableStream({
    start(controller) {
      (async () => {
        const cadEncoder = new TextEncoder();
        cadAbortController = new AbortController();

        const timeoutCAD = setTimeout(() => {
          cadAbortController.abort();
        }, 270000);

        try {
          const respuestaGrok = await fetch(
            "https://api.x.ai/v1/chat/completions",
            {
              method: "POST",
              headers: {
                   "Authorization": `Bearer ${XAI_KEY}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                model: "grok-4.3",
                messages: mensajesCAD,
                stream: true,
                temperature: 0.15,
                max_tokens: 6000
              }),
              signal: cadAbortController.signal
            }
          );

          if (!respuestaGrok.ok) {
            const detalle = await respuestaGrok.text().catch(() => "");

            await liberarReserva(reservaId);
            reservaId = null;
            controller.enqueue(
              cadEncoder.encode(
                `data: ${JSON.stringify({
                  planetsError:
                    "Grok CAD rechazó la solicitud (HTTP " +
                    respuestaGrok.status +
                    "). " +
                    detalle.slice(0, 300)
                })}\n\n`
              )
            );

            controller.close();
            return;
          }

          if (!respuestaGrok.body) {
            throw new Error("Grok no devolvió un flujo de respuesta.");
          }

          const streamContabilizado = contabilizarStream(
            respuestaGrok.body,
            reservaId
          );

          lectorCAD = streamContabilizado.getReader();

          while (true) {
            const { done, value } = await lectorCAD.read();

            if (done) break;

            controller.enqueue(value);
          }

          controller.close();

        } catch (error) {
          console.error("SATURNO CAD:", error);

          if (!lectorCAD) {
            await liberarReserva(reservaId).catch(() => {});
            reservaId = null;
          }
controller.enqueue(
  cadEncoder.encode(
    `data: ${JSON.stringify({
      planetsError: error.name === "AbortError"
        ? "La generación CAD superó el límite de tiempo."
        : "No se pudo completar la generación CAD."
    })}\n\n`
  )
);
          controller.close();

        } finally {
          clearTimeout(timeoutCAD);
        }
      })();
    },

    async cancel(reason) {
      cadAbortController?.abort(reason);

      if (lectorCAD) {
        await lectorCAD.cancel(reason).catch(() => {});
      } else {
        await liberarReserva(reservaId).catch(() => {});
      }
    }
  });

  return new Response(streamCAD, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no"
    }
  });
}


          // --- RUTA QWEN: multi-imágenes (hasta 5) + multi-links, todo en un mensaje ---
    
    if (
  listaAdj.some(a =>
    a.tipo === "imagen" || a.tipo === "link"
  ) &&
  GROQ_KEY
) {
      
      const imagenes = listaAdj.filter(a => a.tipo === "imagen").slice(0, 5);
      const links = listaAdj.filter(a => a.tipo === "link").slice(0, 5);

      // Leer todos los links en paralelo (servidor, sin CORS)
      let textoLinks = "";
      if (links.length) {
        const lecturas = await Promise.all(links.map(async (l) => {
          try {
            const r = await fetch("https://r.jina.ai/" + l.data, { signal: AbortSignal.timeout(15000) });
            if (!r.ok) return `[Enlace ${l.data}: no se pudo abrir]`;
            const limpio = (await r.text()).replace(/\s+/g, " ").trim().slice(0, 6000);
            return `[Contenido del enlace ${l.data}]\n${limpio}`;
          } catch { return `[Enlace ${l.data}: no se pudo abrir]`; }
        }));
        textoLinks = lecturas.join("\n\n") + "\n\n";
      }
const preguntaBase = mensaje || (
  imagenes.length
    ? "Analiza estas imágenes según tu especialidad."
    : "Resume y analiza estos enlaces."
);

const pregunta = [
  preguntaBase,
  contextoDocumentos
].filter(Boolean).join("\n\n");
          let contenidoUsuario;
      if (imagenes.length) {
        contenidoUsuario = [
          { type: "text", text: textoLinks + "Pregunta del usuario: " + pregunta },
          ...imagenes.map(im => ({ type: "image_url", image_url: { url: im.data } }))
        ];
      } else {
        contenidoUsuario = textoLinks + "Pregunta del usuario: " + pregunta;
      }

      const mensajesGatewayQwen = crearMensajesGateway({
        instruccionesPlaneta:
          PROMPTS_SECRETOS[planeta] || PROMPTS_SECRETOS.tierra,
       instruccionesAdicionales:
  contextoGatewayMemory +
  instruccionesDocumentos,
        historial,
        contenidoUsuario
      });
      
      const resQwen = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${GROQ_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "qwen/qwen3.8-27b",
          messages: mensajesGatewayQwen,
          stream: true,
          temperature: 0.7,
          max_completion_tokens: 8000,
          reasoning_format: "hidden"
        })
      });

            if (!resQwen.ok) {
        console.error("Qwen falló:", resQwen.status);
        // No rompemos el chat: caemos a Grok normal (sin ver las imágenes, pero responde)
      } else {
        return new Response(contabilizarStream(resQwen.body, reservaId), {
          headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive" }
        });
      }

     
    }

        
 
// ============================================================
// GATEWAY SEARCH + STREAMING EN TIEMPO REAL
// ============================================================

const textoConsulta = String(consultaWebEntrada || mensaje || "").trim();
    // STRUCTURE ENGINE: contrato de la respuesta actual.
const contratoEstructural =
  detectarContratoEstructural(textoConsulta);
const consultaNormalizada = textoConsulta.toLowerCase();
    const hayListaPrevia = Array.isArray(historial) &&
  [...historial].reverse().some(m =>
    m?.role === "assistant" &&
    typeof m.content === "string" &&
    extraerElementosLista(m.content).length > 0
  );

const solicitudImagenesDeLista =
  detectarSolicitudExtractor(textoConsulta) &&
  hayListaPrevia;

const instruccionesExtractor = detectarSolicitudExtractor(textoConsulta)
  ? `
GATEWAY EXTRACTOR ESTÁ DISPONIBLE.

Puedes mostrar fotografías e imágenes directamente en el chat.

REGLAS:
- No digas qué buscaste en Google.
- No muestres consultas, palabras clave ni instrucciones internas de búsqueda.
- No describas el proceso de búsqueda.
- No anuncies que estás buscando imágenes.
- No expliques cómo encontrar las fotografías.
- No afirmes que no puedes mostrar imágenes.
- Si el usuario pide fotografías de elementos anteriores, identifica los elementos usando el historial.
- Conserva el nombre original de cada elemento.
- No sustituyas nombres por títulos de páginas web.
- No utilices etiquetas como "Elon Musk – Wikipedia".
- No conviertas los títulos de resultados de búsqueda en nombres de personas.
- No añadas enlaces de Wikipedia como etiquetas de las imágenes.


FORMATO OBLIGATORIO Y EXACTO DE LA LISTA:

- **Elon Musk**
  *Tesla · SpaceX*
  **Patrimonio: 839.000 millones de dólares**

  - **Larry Page**
  *Google*
  **Patrimonio: 257.000 millones de dólares**

  REGLAS:
- Usa una lista desordenada con viñetas.
- Cada persona ocupa un único elemento.
- Primera línea: nombre completo en negrita.
- Segunda línea: empresa o empresas en cursiva, sin cifras ni paréntesis.
- Tercera línea: patrimonio en negrita, comenzando por "Patrimonio:".
- No inventes patrimonios. Si no conoces la cifra con certeza, escribe "Patrimonio: No disponible".
- No mezcles nombres, empresas y patrimonios en una misma línea.
- Conserva el orden original de la lista.
- Añade su patrimonio debajo de su empresa.
- No añadas etiquetas como "Foto", "Fotografía" o "Imagen".
- No añadas enlaces de fotografías ni marcadores de imágenes.
- Las fotografías las coloca Gateway Extractor.
- Conserva las fuentes consultadas al final de la respuesta.
- No añadas explicaciones innecesarias.

`
  : "";


const esSaludo =
  /^(?:hola|holi|buenas|buenos días|buenas tardes|buenas noches|qué tal|como estas|cómo estás|gracias|ok|vale|listo|jaja|jeje|quien eres|quién eres)(?:[\s,!.?¿¡]+(?:bro|hermano|amigo|man|pana|cómo estás|como estas|qué tal|que tal|todo bien|y tú|y tu))*[\s,!.?¿¡]*$/i
    .test(consultaNormalizada);

const esTareaLocal =
  /^(traduce|traducir|corrige|corregir|reescribe|reformular|mejora la redacción|resume este texto|resume el siguiente texto|escribe un poema|escribe una historia|inventa una historia|redacta un correo|redacta un mensaje)\b/i
    .test(consultaNormalizada);

const esSaturno = planeta === "saturno";

const consultaSinAcentos = consultaNormalizada
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");

const solicitaBusquedaExplicita =
  /\b(busca(?:r)?|buscame|investiga(?:r)?|investigame|investiga a fondo|busqueda web|investigacion web)\b/i
    .test(consultaSinAcentos);

const solicitaInformacionActual =
  /\b(ultim[oa]s?|recientes?|actualidad|actualizado|actualizada|hoy|ayer|esta semana|este mes|este ano|noticias|precio actual|cotizacion|tipo de cambio|clima|pronostico|horario de hoy|abierto ahora)\b/i
    .test(consultaSinAcentos);

const rechazaBusqueda =
  /\bno\s+(?:me\s+)?(?:busques?|investigues?)\b|\bsin\s+(?:buscar|investigar)\b/i
    .test(consultaSinAcentos);

const debeBuscarEnWeb =
  textoConsulta.length > 0 &&
  (!documentos.length ||
    solicitaBusquedaExplicita ||
    solicitaInformacionActual) &&
  !solicitudImagenesDeLista &&
  !esSaludo &&
  !esTareaLocal &&
  !rechazaBusqueda;
    
const encoder = new TextEncoder();

const stream = new ReadableStream({
  async start(controller) {
    let fuentesInvestigacionWeb = [];

    const enviarEventoInvestigacion = (datos) => {
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            planetsResearch: datos
          })}\n\n`
        )
      );
    };

    try {
      let contextoWeb = "";
      let instruccionesInvestigacionWeb = "";

          if (debeBuscarEnWeb) {
        enviarEventoInvestigacion({
          estado: "buscando",
          fuentes: [],
          mensaje: "Buscando información en internet."
        });

        const investigacion = await ejecutarGatewaySearch({
          consulta: textoConsulta,
          apiKey: SERPER_KEY,
          onUpdate: enviarEventoInvestigacion
        });

        contextoWeb = investigacion.contexto || "";
        instruccionesInvestigacionWeb =
          investigacion.instrucciones || "";

        fuentesInvestigacionWeb =
          investigacion.fuentes || [];

        instruccionesInvestigacionWeb += `

- Respeta exactamente el tipo de estructura que solicita el usuario.
- Las listas normales deben utilizar viñetas (-), no números.
- Los rankings y las listas expresamente ordenadas deben utilizar numeración consecutiva.
- Nunca mezcles viñetas y numeración dentro de una misma lista.
- Nunca reinicies la numeración a mitad de una lista.
- Cada elemento debe ocupar una sola entrada.
- Cuando se mencionen personas y empresas, conserva el nombre completo y su empresa correspondiente en el mismo elemento.
- No omitas empresas ni separes sus nombres de las personas.
- No inventes marcadores de imágenes.
`;
}
     

const mensajesParaGrok = crearMensajesGateway({
  instruccionesPlaneta:
    PROMPTS_SECRETOS[planeta] || PROMPTS_SECRETOS.tierra,

  instruccionesAdicionales:
    instruccionesInvestigacionWeb +
    contextoGatewayMemory +
    instruccionesExtractor +
    instruccionesDocumentos,

  historial,

  mensaje: [
    contextoWeb,

    documentos.length
      ? "CONTENIDO DE LOS DOCUMENTOS ADJUNTOS:\n\n" +
        contextoDocumentos
      : "",

    mensaje.trim()
      ? "PREGUNTA DEL USUARIO:\n" + mensaje
      : documentos.length
        ? "El usuario ha adjuntado un documento, pero no ha indicado qué necesita. Pregúntale qué quiere saber sobre su contenido."
        : ""
  ].filter(Boolean).join("\n\n")
});

// DeepSeek organiza las instrucciones internas de Gateway.
mensajesParaGrok[0].content =
  await estructurarInstruccionesGateway({
    instrucciones: mensajesParaGrok[0].content,
    apiKey: DEEPSEEK_KEY
  });
      if (soloCubito === true) {
  mensajesParaGrok[0].content += `

COMPORTAMIENTO ESPECIAL: EL USUARIO ENVIÓ ÚNICAMENTE UN TEXTO LARGO.

El usuario ha compartido un documento o texto, pero no ha escrito
ninguna pregunta ni ha indicado qué necesita hacer con él.

NO respondas "Entendido".
NO confirmes simplemente que recibiste el texto.
NO resumas ni analices el contenido por iniciativa propia.
NO inventes una solicitud que el usuario no ha hecho.

Responde brevemente y de forma natural preguntando qué necesita
que hagas con el texto.

Ejemplo:
"Ya recibí el texto. ¿Qué necesitas que haga con él?"

Esta instrucción tiene prioridad sobre cualquier otra instrucción
de estilo o comportamiento.
`;
}
     // ENRUTAMIENTO DE MODELOS POR PLANETA
// Saturno conserva su proveedor y modelo actuales.

const planetasGroq = [
  "tierra",
  "mercurio",
  "venus",
  "martes",
  "neptuno"
];

const usaGroq = planetasGroq.includes(planeta);

const modeloRespuesta = !usaGroq
  ? "grok-3-latest"
  : ["mercurio", "venus"].includes(planeta)
    ? "openai/gpt-oss-120b"
    : "openai/gpt-oss-20b";

const urlRespuesta = usaGroq
  ? "https://api.groq.com/openai/v1/chat/completions"
  : "https://api.x.ai/v1/chat/completions";

const claveRespuesta = usaGroq
  ? GROQ_KEY
  : XAI_KEY;

const resGrok = await fetch(
  urlRespuesta,
  {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${claveRespuesta}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: modeloRespuesta,
      messages: mensajesParaGrok,
      stream: true,
      temperature: 0.35,
      max_completion_tokens: 8000
    })
  }
);

if (!resGrok.ok) {
  throw new Error(
    `Error del modelo ${modeloRespuesta}: ${resGrok.status}`
  );
}
    
// El consumo sigue controlado por el sistema actual.
const streamContabilizado = contabilizarStream(
  resGrok.body,
  reservaId
);

const reader = streamContabilizado.getReader();
const decoder = new TextDecoder();

let bufferSSE = "";
let textoGenerado = "";

function procesarLineaSSE(linea) {
  const limpia = linea.trim();

  if (!limpia.startsWith("data:")) return;

  const contenido = limpia.slice(5).trim();

  if (!contenido || contenido === "[DONE]") return;

  try {
    const evento = JSON.parse(contenido);
    const fragmento =
      evento.choices?.[0]?.delta?.content;

    if (typeof fragmento === "string" && fragmento) {
      textoGenerado += fragmento;
    }
  } catch {
    // Ignorar líneas SSE que no contienen JSON válido.
  }
}

while (true) {
  const { done, value } = await reader.read();

  if (done) break;

  // Acumular la respuesta sin detener el streaming visual.
  bufferSSE += decoder.decode(value, { stream: true });

  const lineas = bufferSSE.split("\n");

  // La última línea puede estar incompleta.
  bufferSSE = lineas.pop() || "";

  for (const linea of lineas) {
    procesarLineaSSE(linea);
  }

// STRUCTURE ENGINE:
// La respuesta se acumula y se valida antes de entregarla.
// No transmitir fragmentos sin validar.
}

// Procesar cualquier fragmento pendiente del decodificador.
bufferSSE += decoder.decode();

if (bufferSSE.trim()) {
  procesarLineaSSE(bufferSSE);
}
// ═══════════════════════════════════════════════
// STRUCTURE ENGINE — VALIDACIÓN Y CORRECCIÓN
// ═══════════════════════════════════════════════

if (contratoEstructural) {
  const validacion = validarContratoEstructural(
    textoGenerado,
    contratoEstructural
  );

  if (!validacion.valid) {
    console.warn(
      "STRUCTURE ENGINE: estructura incumplida.",
      validacion.errors
    );

    try {
      textoGenerado = await corregirContratoEstructural({
  respuesta: textoGenerado,
  consulta: textoConsulta,
  contrato: contratoEstructural,
  contexto: contextoWeb,
  endpoint: urlRespuesta,
  apiKey: claveRespuesta,
  model: modeloRespuesta
});

   } catch (error) {
  console.error(
    "STRUCTURE ENGINE: no se pudo corregir.",
    error
  );

  throw error;
}
  }
}
      // Entregar el contenido final después de la validación.
if (textoGenerado) {
  controller.enqueue(
    encoder.encode(
      `data: ${JSON.stringify({
        choices: [
          {
            delta: {
              content: textoGenerado
            }
          }
        ]
      })}\n\n`
    )
  );
}
// GATEWAY EXTRACTOR: recuperar elementos de la respuesta actual
// o de la conversación cuando el usuario dice "cada uno".
if (SERPER_KEY && detectarSolicitudExtractor(textoConsulta)) {
  const elementosActuales = extraerElementosLista(textoGenerado);

  const ultimoMensajeConLista = Array.isArray(historial)
    ? [...historial].reverse().find(m =>
        m?.role === "assistant" &&
        typeof m.content === "string" &&
        extraerElementosLista(m.content).length > 0
      )
    : null;

  const elementosAnteriores = extraerElementosLista(
    ultimoMensajeConLista?.content || ""
  );

  const referenciaAnterior =
    /\b(cada uno|cada una|todos|todas|los anteriores|las anteriores|de cada)\b/i
      .test(textoConsulta);

  const elementos =
    referenciaAnterior && elementosAnteriores.length
      ? elementosAnteriores
      : elementosActuales.length
        ? elementosActuales
        : elementosAnteriores;

  if (elementos.length) {
    try {
      const imagenesGateway = await ejecutarGatewayExtractor({
        consulta: textoConsulta,
        elementos,
        apiKey: SERPER_KEY
      });

      if (imagenesGateway.length) {
        enviarEventoInvestigacion({
          imagenesGateway
        });
      }
    } catch (error) {
      console.error(
        "ERROR GATEWAY EXTRACTOR POST-STREAM:",
        error
      );
    }
  }
}

      controller.enqueue(
  encoder.encode("data: [DONE]\n\n")
);
controller.close();


    } catch (error) {
      console.error("ERROR EN STREAM DE PLANETS:", error);

      await liberarReserva(reservaId).catch(err => {
        console.error("Error liberando reserva:", err);
      });

      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            planetsError: "No se pudo completar la investigación o la respuesta."
          })}\n\n`
        )
      );

      controller.close();
    }
  }
});

return new Response(stream, {
  headers: {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no"
  }
});
  } catch (e) {
  console.error("Fallo interno:", e);

  if (reservaId) {
    await liberarReserva(reservaId).catch(error => {
      console.error("Error liberando reserva:", error);
    });
  }

  return new Response(JSON.stringify({
    error: "server_error",
    msg: "No se pudo completar la respuesta."
  }), {
    status: 500,
    headers: { "Content-Type": "application/json" }
  });
  }
  }
};
