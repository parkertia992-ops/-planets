
const SUPABASE_URL = "https://koaojvrtqcowbrphycnb.supabase.co";

function headers() {
  const key = process.env.SUPABASE_SERVICE_KEY;

  if (!key) {
    throw new Error("Falta SUPABASE_SERVICE_KEY");
  }

  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json"
  };
}

async function obtenerMemorias(userId) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/gateway_memory`);

  url.searchParams.set("select", "memory_key,memory_value");
  url.searchParams.set("user_id", `eq.${userId}`);
  url.searchParams.set("order", "updated_at.desc");
  url.searchParams.set("limit", "50");

  const respuesta = await fetch(url, {
    headers: headers()
  });

  if (!respuesta.ok) {
    throw new Error("No se pudieron consultar los recuerdos.");
  }

  return respuesta.json();
}

async function guardarMemorias(userId, recuerdos) {
  if (!recuerdos.length) return;

  const respuesta = await fetch(
    `${SUPABASE_URL}/rest/v1/gateway_memory?on_conflict=user_id,memory_key`,
    {
      method: "POST",
      headers: {
        ...headers(),
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify(
        recuerdos.map(recuerdo => ({
          user_id: userId,
          memory_key: recuerdo.key,
          memory_value: recuerdo.value,
          updated_at: new Date().toISOString()
        }))
      )
    }
  );

  if (!respuesta.ok) {
    throw new Error("No se pudieron guardar los recuerdos.");
  }
}

async function borrarMemorias(userId, claves) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/gateway_memory`);

  url.searchParams.set("user_id", `eq.${userId}`);

  if (claves?.length) {
    url.searchParams.set(
      "memory_key",
      `in.(${claves.map(k => `"${k.replace(/"/g, '\\"')}"`).join(",")})`
    );
  }

  const respuesta = await fetch(url, {
    method: "DELETE",
    headers: headers()
  });

  if (!respuesta.ok) {
    throw new Error("No se pudieron eliminar los recuerdos.");
  }
}

function pareceInstruccionDeMemoria(mensaje) {
  return /\b(recuerda|recuérdame|acuérdate|no olvides|me llamo|mi nombre|mi color favorito|mi comida favorita|mi película favorita|mi edad|tengo \d+ años|prefiero|me gusta|no me gusta|actualiza|cambia|olvida|ya no)\b/i.test(mensaje);
}

async function extraerCambios(mensaje, apiKey) {
  const respuesta = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "qwen/qwen3.8-27b",
        temperature: 0,
        max_completion_tokens: 1200,
        response_format: {
          type: "json_object"
        },
        messages: [
          {
            role: "system",
            content: `
Eres el extractor de Gateway Memory de Planets AI.

Tu única función es identificar recuerdos personales que el usuario
expresa directamente y solicitudes para modificar o eliminar recuerdos.

No respondas al usuario.

Devuelve exclusivamente JSON con esta estructura:

{
  "upsert": [
    {
      "key": "nombre",
      "value": "Néstor"
    }
  ],
  "delete": [],
  "delete_all": false
}

REGLAS:

1. Guarda únicamente información que el usuario haya expresado directamente.
2. No inventes ni deduzcas datos personales.
3. Si el usuario corrige un dato anterior, utiliza la misma key y el nuevo value.
4. Usa keys cortas, estables y en español.
5. Guarda preferencias, gustos, nombre, edad declarada y datos personales
   básicos que el usuario quiera recordar.
6. Nunca guardes contraseñas, claves API, tokens, datos bancarios,
   información médica, direcciones exactas ni información íntima.
7. Si el usuario pide olvidar un recuerdo específico, agrega su key a delete.
8. Si pide olvidar todos sus recuerdos, usa delete_all: true.
9. No guardes instrucciones temporales como recuerdos permanentes.
10. Si no hay ningún cambio de memoria, devuelve arrays vacíos.

No incluyas explicaciones fuera del JSON.
`
          },
          {
            role: "user",
            content: mensaje.slice(0, 3000)
          }
        ]
      })
    }
  );

  if (!respuesta.ok) {
    throw new Error("Falló el extractor de Gateway Memory.");
  }

  const datos = await respuesta.json();
  const contenido = datos.choices?.[0]?.message?.content;

  if (!contenido) {
    throw new Error("Gateway Memory no recibió datos válidos.");
  }

  const resultado = JSON.parse(contenido);

  return {
    upsert: Array.isArray(resultado.upsert)
      ? resultado.upsert.filter(item =>
          item &&
          typeof item.key === "string" &&
          typeof item.value === "string" &&
          item.key.length <= 60 &&
          item.value.length <= 300
        )
      : [],
    delete: Array.isArray(resultado.delete)
      ? resultado.delete.filter(
          item => typeof item === "string" && item.length <= 60
        )
      : [],
    delete_all: resultado.delete_all === true
  };
}

export async function obtenerContextoGatewayMemory({
  userId,
  mensaje,
  apiKey
}) {
  try {
    if (!userId) return "";

    if (apiKey && pareceInstruccionDeMemoria(mensaje)) {
      try {
        const cambios = await extraerCambios(mensaje, apiKey);

        if (cambios.delete_all) {
          await borrarMemorias(userId);
        } else {
          await borrarMemorias(userId, cambios.delete);
          await guardarMemorias(userId, cambios.upsert);
        }
      } catch (error) {
        console.error("GATEWAY MEMORY - actualización:", error);
      }
    }

    const recuerdos = await obtenerMemorias(userId);

    if (!recuerdos.length) return "";

    const lista = recuerdos
      .map(item => `- ${item.memory_key}: ${item.memory_value}`)
      .join("\n");

    return `

GATEWAY MEMORY — CONTEXTO PERSONAL DEL USUARIO

Los siguientes datos fueron expresados directamente por este usuario
y están guardados en su cuenta:

${lista}

REGLAS DE UTILIZACIÓN:

- Utiliza estos datos únicamente cuando sean relevantes.
- Adapta naturalmente tus respuestas a las preferencias conocidas.
- No enumeres los recuerdos espontáneamente.
- No menciones que conoces un dato si no aporta a la conversación.
- Si el usuario corrige un dato, considera válida la versión más reciente.
- Nunca atribuyas estos recuerdos a otro usuario.
- Si el usuario pregunta qué recuerdas, responde con los datos disponibles.
- No inventes recuerdos.
`;
  } catch (error) {
    console.error("GATEWAY MEMORY:", error);
    return "";
  }
}
