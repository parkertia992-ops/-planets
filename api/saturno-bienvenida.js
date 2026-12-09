
import { obtenerUsuario } from "../lib/uso.js";

const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY;

export default {
  async fetch(req) {
    if (req.method !== "POST") {
      return new Response("Solo POST", { status: 405 });
    }

    try {
      const body = await req.json();
      const usuario = await obtenerUsuario(body.accessToken);

      if (!usuario) {
        return new Response(JSON.stringify({ error: "no_auth" }), {
          status: 401,
          headers: { "Content-Type": "application/json" }
        });
      }

      if (!DEEPSEEK_KEY) {
        return new Response(JSON.stringify({ error: "deepseek_no_configurado" }), {
          status: 503,
          headers: { "Content-Type": "application/json" }
        });
      }

      const respuesta = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${DEEPSEEK_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "deepseek-flash",
          temperature: 0.85,
          max_tokens: 90,
          messages: [
            {
              role: "system",
              content: "Eres la voz de bienvenida de Saturno, el planeta de programación de Planets AI. Escribe en español un mensaje breve, original y con personalidad para recibir al usuario. Debes transmitir que aquí puede programar, aprender informática y construir proyectos. No digas que eres un desarrollador senior ni uses saludos genéricos como 'Hola, bienvenido'. Máximo 2 frases, entre 20 y 35 palabras. Sin emojis, Markdown, títulos ni comillas. No afirmes que ya conoces al usuario."
            },
            {
              role: "user",
              content: "Escribe el mensaje de bienvenida de entrada a Saturno."
            }
          ]
        })
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        console.error("SATURNO DEEPSEEK:", datos);
        return new Response(JSON.stringify({ error: "generacion_no_disponible" }), {
          status: 502,
          headers: { "Content-Type": "application/json" }
        });
      }

      const mensaje = String(datos.choices?.[0]?.message?.content || "")
        .replace(/[\r\n]+/g, " ")
        .trim()
        .slice(0, 320);

      return new Response(JSON.stringify({ mensaje }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      });
    } catch (error) {
      console.error("SATURNO BIENVENIDA:", error);
      return new Response(JSON.stringify({ error: "error_interno" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
  }
};
