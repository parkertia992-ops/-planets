
const SB_URL = "https://koaojvrtqcowbrphycnb.supabase.co";

function headers() {
  const key = process.env.SUPABASE_SERVICE_KEY;

  if (!key) {
    throw new Error("Falta SUPABASE_SERVICE_KEY");
  }

 return {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
  "Accept-Profile": "public",
  "Content-Profile": "public"
};
}

export async function obtenerUsuario(accessToken) {
  if (!accessToken) return null;

  try {
    const res = await fetch(`${SB_URL}/auth/v1/user`, {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (!res.ok) return null;

    const user = await res.json();
    return user.id ? user : null;

  } catch {
    return null;
  }
}

async function ejecutarRPC(nombre, parametros) {
  const res = await fetch(`${SB_URL}/rest/v1/rpc/${nombre}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(parametros)
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    console.error(`RPC ${nombre}:`, data);
    throw new Error(`Error ejecutando ${nombre}`);
  }

  return data;
}

export async function reservarTurno(userId, imgs, links) {
  return ejecutarRPC("planets_reservar_uso", {
    p_user_id: userId,
    p_imgs: imgs,
    p_links: links
  });
}

export async function finalizarReserva(reservaId) {
  return ejecutarRPC("planets_finalizar_uso", {
    p_reserva_id: reservaId
  });
}

export async function liberarReserva(reservaId) {
  if (!reservaId) return;

  return ejecutarRPC("planets_liberar_uso", {
    p_reserva_id: reservaId
  });
}

// El consumo solo se confirma cuando llega el evento [DONE].
export function contabilizarStream(stream, reservaId) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();

  let cola = "";
  let finalizado = false;
  let liberado = false;

  async function liberar() {
    if (finalizado || liberado) return;

    liberado = true;

    try {
      await liberarReserva(reservaId);
    } catch (error) {
      console.error("No se pudo liberar la reserva:", error);
    }
  }

  async function finalizar() {
    if (finalizado) return;

    const resultado = await finalizarReserva(reservaId);

    if (!resultado?.ok) {
      throw new Error("No se pudo confirmar el consumo.");
    }

    finalizado = true;
  }

  return new ReadableStream({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();

        if (done) {
          await liberar();
          controller.close();
          return;
        }

        const fragmento = decoder.decode(value, { stream: true });
        const combinado = cola + fragmento;

        if (/data:\s*\[DONE\]/.test(combinado)) {
          await finalizar();
        }

        cola = combinado.slice(-100);

        controller.enqueue(value);

      } catch (error) {
        await liberar();
        controller.error(error);
      }
    },

    async cancel(reason) {
      try {
        await reader.cancel(reason);
      } finally {
        await liberar();
      }
    }
  });
}
