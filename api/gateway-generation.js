
import {
  obtenerUsuario,
  reservarTurno,
  liberarReserva,
  finalizarReserva
} from "../lib/uso.js";

const SUPABASE_URL = "https://koaojvrtqcowbrphycnb.supabase.co";
const BUCKET = "gateway-generation";
const MODEL = "grok-imagine-image";
const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY;

function responder(res, status, data) {
  return res.status(status).json(data);
}

async function storage(path, options = {}) {
  const key = process.env.SUPABASE_SERVICE_KEY;

  if (!key) throw new Error("Falta SUPABASE_SERVICE_KEY.");

  return fetch(`${SUPABASE_URL}/storage/v1${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(options.headers || {})
    }
  });
}
async function ejecutarLimiteImagen(nombre, parametros) {
  const key = process.env.SUPABASE_SERVICE_KEY;

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/rpc/${nombre}`,
    {
      method: "POST",
headers: {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
  "Accept-Profile": "public",
  "Content-Profile": "public"
},
      body: JSON.stringify(parametros)
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.error("ERROR REAL DEL LÍMITE DE IMÁGENES:", {
      funcion: nombre,
      status: response.status,
      respuesta: data
    });

    throw new Error("No se pudo comprobar el límite diario de imágenes.");
  }
  return data;
}
async function asegurarBucket() {
  const check = await fetch(
    `${SUPABASE_URL}/storage/v1/bucket/${BUCKET}`,
    {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`
      }
    }
  );

  if (check.ok) return;

  const create = await fetch(
    `${SUPABASE_URL}/storage/v1/bucket`,
    {
      method: "POST",
      headers: {
        apikey: process.env.SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: BUCKET,
        name: BUCKET,
        public: false,
        file_size_limit: 15728640,
        allowed_mime_types: [
          "image/jpeg",
          "image/png",
          "image/webp"
        ]
      })
    }
  );

  if (!create.ok && create.status !== 409) {
    throw new Error("No se pudo crear el almacenamiento privado.");
  }
}

async function firmarImagen(path, userId) {
  if (
    typeof path !== "string" ||
    !path.startsWith(`${userId}/`) ||
    path.includes("..")
  ) {
    throw new Error("La imagen no pertenece a esta cuenta.");
  }

  const encodedPath = path
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  const response = await storage(
    `/object/sign/${BUCKET}/${encodedPath}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: 300 })
    }
  );

  const data = await response.json();

  if (!response.ok || !data.signedURL) {
    throw new Error("No se pudo acceder a la imagen privada.");
  }

  return data.signedURL.startsWith("http")
    ? data.signedURL
    : `${SUPABASE_URL}/storage/v1${data.signedURL}`;
}

async function redactarMensajeImagen(prompt) {
  if (!DEEPSEEK_KEY) {
    return "¡Listo! Aquí tienes la imagen que me pediste.";
  }

  try {
    const response = await fetch(
      "https://api.deepseek.com/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${DEEPSEEK_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "deepseek-flash",
          thinking: {
            type: "disabled"
          },
          temperature: 0.8,
          max_tokens: 120,
          messages: [
            {
              role: "system",
              content: `
Eres la voz conversacional de Planets AI.

El usuario acaba de solicitar una imagen y la imagen ya fue generada.

Tu tarea es escribir una frase breve y natural para presentársela.

REGLAS:
- Habla directamente con el usuario.
- Utiliza el idioma de su solicitud.
- Sé natural, cercano y conversacional.
- Menciona el tema de la imagen cuando sea apropiado.
- Varía tu redacción naturalmente.
- No uses títulos como "Imagen generada".
- No describas detalles visuales que no hayas podido comprobar.
- No digas que estás generando la imagen.
- No menciones proveedores, modelos ni procesos internos.
- Devuelve únicamente la frase que verá el usuario.
`
            },
            {
              role: "user",
              content: `Solicitud original: ${prompt}`
            }
          ]
        }),
        signal: AbortSignal.timeout(12000)
      }
    );

    if (!response.ok) {
      throw new Error(`DeepSeek HTTP ${response.status}`);
    }

    const data = await response.json();
    const texto = data.choices?.[0]?.message?.content?.trim();

    if (!texto) {
      throw new Error("DeepSeek no devolvió el mensaje.");
    }

    return texto.slice(0, 500);

  } catch (error) {
    console.error("DEEPSEEK IMAGE CAPTION:", error);
    return "¡Listo! Aquí tienes la imagen que me pediste.";
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return responder(res, 405, {
      error: "method_not_allowed",
      msg: "Método no permitido."
    });
  }

 let reservaId = null;
let reservaImagenId = null;
const uploadedPaths = [];

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : (req.body || {});

    const user = await obtenerUsuario(body.accessToken);

    if (!user) {
      return responder(res, 401, {
        error: "no_auth",
        msg: "Inicia sesión para generar imágenes."
      });
    }

    if (body.action === "view") {
      const paths = Array.isArray(body.paths)
        ? body.paths.slice(0, 2)
        : [];

      const images = await Promise.all(
        paths.map(async path => ({
          path,
          url: await firmarImagen(path, user.id)
        }))
      );

      return responder(res, 200, { images });
    }

    const prompt = String(body.prompt || "").trim();
    const count = Number(body.count) === 2 ? 2 : 1;

    if (!prompt || prompt.length > 4000) {
      return responder(res, 400, {
        error: "invalid_prompt",
        msg: "La descripción debe tener entre 1 y 4.000 caracteres."
      });
    }

    if (!process.env.XAI_API_KEY) {
      return responder(res, 503, {
        error: "xai_key_missing",
        msg: "La generación de imágenes no está configurada."
      });
    }

        const limiteImagen = await ejecutarLimiteImagen(
      "gateway_reservar_imagenes",
      {
        p_user_id: user.id,
        p_count: count
      }
    );

    if (!limiteImagen?.ok) {
      return responder(res, 429, {
        error: "daily_image_limit",
        msg: "Has alcanzado el límite diario de 5 imágenes. Podrás generar más mañana."
      });
    }

    reservaImagenId = limiteImagen.reserva_id;

    const reserva = await reservarTurno(user.id, count, 0);

    if (!reserva?.ok) {
      await ejecutarLimiteImagen(
        "gateway_liberar_imagenes",
        {
          p_reserva_id: reservaImagenId
        }
      );

      reservaImagenId = null;

      return responder(res, 429, {
        error: "limit",
        msg: "No tienes cupo disponible para generar estas imágenes."
      });
    }

    reservaId = reserva.reserva_id;

    await asegurarBucket();

    const generated = await fetch(
      "https://api.x.ai/v1/images/generations",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.XAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: MODEL,
          prompt,
          n: count,
          response_format: "url"
        }),
        signal: AbortSignal.timeout(180000)
      }
    );

    const result = await generated.json();

    if (!generated.ok || !Array.isArray(result.data)) {
      throw new Error(
        result.error?.message || "El proveedor no pudo generar las imágenes."
      );
    }

    const images = [];

    for (const item of result.data.slice(0, count)) {
      if (!item.url || !item.url.startsWith("https://")) {
        throw new Error("El proveedor devolvió una imagen inválida.");
      }

      const download = await fetch(item.url, {
        signal: AbortSignal.timeout(60000)
      });

      if (!download.ok) {
        throw new Error("No se pudo recuperar una imagen generada.");
      }

      const mime = (download.headers.get("content-type") || "")
        .split(";")[0]
        .toLowerCase();

      const extensions = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
      };

      const extension = extensions[mime];

      if (!extension) {
        throw new Error("Formato de imagen no permitido.");
      }

      const bytes = await download.arrayBuffer();

      if (!bytes.byteLength || bytes.byteLength > 15728640) {
        throw new Error("La imagen supera el tamaño permitido.");
      }

      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;

      const upload = await storage(
        `/object/${BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`,
        {
          method: "POST",
          headers: {
            "Content-Type": mime,
            "x-upsert": "false"
          },
          body: bytes
        }
      );

      if (!upload.ok) {
        throw new Error("No se pudo guardar la imagen privada.");
      }

      uploadedPaths.push(path);

           images.push({
        path,
        mimeType: mime
      });
    }

       const finalizada = await finalizarReserva(reservaId);

    if (!finalizada?.ok) {
      throw new Error("No se pudo confirmar el consumo.");
    }

    reservaId = null;

    const limiteFinalizado = await ejecutarLimiteImagen(
      "gateway_finalizar_imagenes",
      {
        p_reserva_id: reservaImagenId
      }
    );

    if (!limiteFinalizado?.ok) {
      throw new Error("No se pudo confirmar el límite diario de imágenes.");
    }

    reservaImagenId = null;
      const caption = await redactarMensajeImagen(prompt);

    return responder(res, 200, {
      model: MODEL,
      caption,
      images
    });
  } catch (error) {
    console.error("GATEWAY GENERATION:", error);

    if (uploadedPaths.length) {
      await storage(`/object/${BUCKET}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefixes: uploadedPaths })
      }).catch(() => {});
    }

    if (reservaId) {
      await liberarReserva(reservaId).catch(() => {});
    }

    if (reservaImagenId) {
      await ejecutarLimiteImagen(
        "gateway_liberar_imagenes",
        {
          p_reserva_id: reservaImagenId
        }
      ).catch(error => {
        console.error("No se pudo liberar el cupo de imagen:", error);
      });
    }
    return responder(res, 500, {
      error: "generation_failed",
      msg: error.message || "No se pudo generar la imagen."
    });
  }
}
