// ═══════ PLANETS AI: PREMIUM (modal + insignia + carga de plan) ═══════
window.planUsuario = "free";

// Si la pestaña de pago avisa que se aprobó, recargamos el plan al toque
window.addEventListener("message", (e) => {
  if (
    e.origin === window.location.origin &&
    e.data?.tipo === "planets-pago-ok" &&
    ["orbita", "galaxia"].includes(e.data.plan)
  ) {
    if (typeof cargarPlanUsuario === "function") {
      cargarPlanUsuario();
    }
  }
});
window.addEventListener("storage", (e) => {
  if (e.key === "planets_pago_ok") {
    if (typeof cargarPlanUsuario === "function") cargarPlanUsuario();
  }
});
// Respaldo: si por lo que sea no llegó el aviso, al volver a esta pestaña igual revisamos
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && typeof cargarPlanUsuario === "function") {
    cargarPlanUsuario();
  }
});

async function cargarPlanUsuario() {
  if (!usuarioActual) {
    window.planUsuario = "free";
    return;
  }

  const userId = usuarioActual.id;

  // Evitar conservar el plan de otra cuenta cuando cambia la sesión.
  if (window.planUsuarioUserId !== userId) {
    window.planUsuario = "free";
    window.planUsuarioUserId = userId;
  }

  try {
    let { data, error } = await db
      .from("perfiles")
      .select("plan, pagado_hasta")
      .eq("user_id", userId)
      .maybeSingle();

    // Un error de lectura NO significa que el perfil no exista.
    if (error) {
      throw error;
    }

    // Crear perfil gratuito únicamente cuando realmente no existe.
    if (!data) {
      window.planUsuario = "free";

      const resultado = await db
        .from("perfiles")
        .insert({
          user_id: userId,
          plan: "free"
        })
        .select("plan, pagado_hasta")
        .single();

      if (resultado.error) {
        throw resultado.error;
      }

      data = resultado.data;
    }

    // Evitar aplicar el resultado si el usuario cambió durante la consulta.
    if (usuarioActual?.id !== userId) return;

    if (
      data?.pagado_hasta &&
      new Date(data.pagado_hasta) > new Date()
    ) {
      window.planUsuario = data.plan;
    } else {
      window.planUsuario = "free";
    }

  } catch (error) {
    console.error("No se pudo cargar el plan del usuario:", error);
  }

  if (usuarioActual?.id !== userId) return;

  pintarInsignia();

  if (typeof sincronizarUso === "function") {
    sincronizarUso();
  }
}

function pintarInsignia() {
  const el = document.getElementById("userEmail");
  if (!el || !usuarioActual) return;
  const insignia = window.planUsuario === "galaxia" ? " 🌌" : window.planUsuario === "orbita" ? " ✦" : "";
  el.textContent = usuarioActual.email + insignia;
    const btnSoporte = document.getElementById("soporteBtn");
  if (btnSoporte) btnSoporte.style.display = (window.planUsuario !== "free") ? "" : "none";
}

// ── Modal de planes ──
(function () {
  const btn = document.getElementById("premiumBtn");
  if (!btn) return;

  const modal = document.createElement("div");
  modal.id = "premiumModal";
  modal.className = "hidden";
  modal.innerHTML = `
    <div class="premium-caja">
      <button class="premium-cerrar" title="Cerrar">×</button>
      <h2>Planets AI Premium</h2>
      <p class="premium-sub">Más mensajes, misma magia. Pago seguro con Payphone.</p>
      <div class="premium-planes">
        <div class="premium-plan orbita">
          <h3>✦ Órbita</h3>
          <div class="premium-precio">$4.99<span>/mes</span></div>
                   <ul>
            <li><strong>100 mensajes</strong> al día</li>
            <li><strong>30 imágenes</strong> al día · hasta 5 por mensaje</li>
            <li><strong>20 enlaces</strong> al día · hasta 3 por mensaje</li>
            <li>Insignia ✦ de miembro</li>
            <li>Acceso anticipado a planetas nuevos</li>
            <li>Soporte prioritario</li>
          </ul>
          <button class="premium-pagar" data-plan="orbita">Elegir Órbita</button>
        </div>
        <div class="premium-plan galaxia">
          <h3>🌌 Galaxia</h3>
          <div class="premium-precio">$9.99<span>/mes</span></div>

                    <ul>
            <li><strong>300 mensajes</strong> al día</li>
            <li><strong>80 imágenes</strong> al día · hasta 5 por mensaje</li>
            <li><strong>60 enlaces</strong> al día · hasta 5 por mensaje</li>
            <li>Todo lo de Órbita</li>
            <li>Prioridad máxima en novedades</li>
            <li>Apoyas el proyecto al máximo 💜</li>
          </ul>
            
          <button class="premium-pagar" data-plan="galaxia">Elegir Galaxia</button>
        </div>
      </div>
      <p class="premium-nota">Pago con tarjeta o saldo Payphone · Activo por 30 días · Sin renovación automática</p>
      <p class="premium-msg" id="premiumMsg"></p>
    </div>`;
  document.body.appendChild(modal);

  btn.addEventListener("click", () => modal.classList.remove("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest(".premium-cerrar")) modal.classList.add("hidden");
  });

  modal.addEventListener("click", async (e) => {
  modal.addEventListener("click", async (e) => {
  const pagar = e.target.closest(".premium-pagar");
  if (!pagar) return;

  const msg = document.getElementById("premiumMsg");

  if (!usuarioActual) {
    msg.textContent = "Primero inicia sesión.";
    return;
  }

  pagar.disabled = true;
  msg.textContent = "Preparando pago seguro...";

  const ventanaPago = window.open("about:blank", "_blank");

  try {
    if (!ventanaPago) throw new Error("popup_bloqueado");

    const { data: { session } } = await db.auth.getSession();

    if (!session?.access_token) {
      throw new Error("sesion_no_valida");
    }

    const res = await fetch("/api/payphone-preparar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        plan: pagar.dataset.plan,
        accessToken: session.access_token
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "preparacion_fallida");
    }

    const metodos = [
      { nombre: "Pagar con tarjeta", url: data.urlTarjeta },
      { nombre: "Pagar con saldo Payphone", url: data.urlPayphone }
    ]
    .filter(m => typeof m.url === "string" && m.url.trim())
    .map(m => {
      const destino = new URL(m.url);

      if (
        destino.protocol !== "https:" ||
        destino.hostname !== "pay.payphonetodoesposible.com"
      ) {
        throw new Error("destino_payphone_no_valido");
      }

      return { nombre: m.nombre, url: destino.href };
    });

    if (!metodos.length) {
      throw new Error("url_no_disponible");
    }

    if (metodos.length === 1) {
      ventanaPago.location.replace(metodos[0].url);
      msg.textContent = "Abriendo Payphone...";
      return;
    }

    msg.replaceChildren(
      document.createTextNode("Selecciona cómo quieres pagar:")
    );

    metodos.forEach(metodo => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = metodo.nombre;

      boton.addEventListener("click", () => {
        if (ventanaPago.closed) {
          msg.textContent = "La ventana de pago se cerró. Intenta nuevamente.";
          return;
        }

        ventanaPago.location.replace(metodo.url);
        msg.textContent = "Abriendo Payphone...";
      });

      msg.appendChild(boton);
    });

  } catch (error) {
    if (ventanaPago && !ventanaPago.closed) {
      ventanaPago.close();
    }

    console.error("Error preparando Payphone:", error);

    msg.textContent = error.message === "popup_bloqueado"
      ? "Tu navegador bloqueó la ventana. Permite las ventanas emergentes."
      : "No se pudo iniciar el pago. Intenta nuevamente.";

  } finally {
    pagar.disabled = false;
  }
});
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "preparacion_fallida");
      }

      const url = data.urlTarjeta || data.urlPayphone;

      if (!url) {
        throw new Error("url_no_disponible");
      }

      const destino = new URL(url);

      if (
        destino.protocol !== "https:" ||
        destino.hostname !== "pay.payphonetodoesposible.com"
      ) {
        throw new Error("destino_payphone_no_valido");
      }

      msg.textContent = "Abriendo Payphone...";

      ventanaPago.location.replace(destino.href);

    } catch (error) {
      if (ventanaPago && !ventanaPago.closed) {
        ventanaPago.close();
      }

      console.error("Error preparando Payphone:", error);

      msg.textContent = error.message === "popup_bloqueado"
        ? "Tu navegador bloqueó la ventana. Permite las ventanas emergentes e inténtalo de nuevo."
        : "No se pudo iniciar el pago. Intenta nuevamente.";

    } finally {
      pagar.disabled = false;
    }
  });
})();

// ═══════ SOPORTE PRIORITARIO (solo premium) ═══════
(function () {
  const btn = document.getElementById("soporteBtn");
  if (!btn) return;

  const modal = document.createElement("div");
  modal.id = "soporteModal";
  modal.className = "hidden";
  modal.innerHTML = `
    <div class="soporte-caja">
      <button class="soporte-cerrar" title="Cerrar">×</button>
      <h2>💬 Soporte prioritario</h2>
      <p class="soporte-sub">Como miembro premium, tu mensaje llega directo al creador. Sugerencias, bugs, ideas — todo bienvenido.</p>
      <textarea id="soporteTexto" placeholder="Cuéntanos qué necesitas..." maxlength="3000"></textarea>
      <div class="soporte-pie">
        <span class="soporte-nota">Se envía con tu correo de cuenta para poder responderte.</span>
        <button id="soporteEnviar">Enviar</button>
      </div>
      <p class="soporte-msg" id="soporteMsg"></p>
    </div>`;
  document.body.appendChild(modal);

  btn.addEventListener("click", () => {
    document.getElementById("soporteMsg").textContent = "";
    modal.classList.remove("hidden");
    document.getElementById("soporteTexto").focus();
  });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "preparacion_fallida");
    }

    // Payphone puede devolver dos métodos de pago.
    const metodos = [
      {
        nombre: "Pagar con tarjeta",
        url: data.urlTarjeta
      },
      {
        nombre: "Pagar con saldo Payphone",
        url: data.urlPayphone
      }
    ]
    .filter(m => typeof m.url === "string" && m.url.trim())
    .map(m => {
      const destino = new URL(m.url);

      if (
        destino.protocol !== "https:" ||
        destino.hostname !== "pay.payphonetodoesposible.com"
      ) {
        throw new Error("destino_payphone_no_valido");
      }

      return {
        nombre: m.nombre,
        url: destino.href
      };
    });

    if (!metodos.length) {
      throw new Error("url_no_disponible");
    }

    // Si Payphone solo devuelve un método, abrirlo directamente.
    if (metodos.length === 1) {
      ventanaPago.location.replace(metodos[0].url);
      msg.textContent = "Abriendo Payphone...";
      return;
    }

    // Si devuelve ambos, permitir que el usuario elija.
    msg.replaceChildren(
      document.createTextNode("Selecciona cómo quieres pagar:")
    );

    metodos.forEach(metodo => {
      const boton = document.createElement("button");

      boton.type = "button";
      boton.textContent = metodo.nombre;
      boton.style.cssText = `
        display: inline-block;
        margin: 8px 6px 0 0;
        padding: 10px 14px;
        border: 1px solid #aaa;
        border-radius: 8px;
        background: #fff;
        color: #222;
        cursor: pointer;
        font: inherit;
      `;

      boton.addEventListener("click", () => {
        if (ventanaPago.closed) {
          msg.textContent = "La ventana de pago se cerró. Intenta nuevamente.";
          return;
        }

        ventanaPago.location.replace(metodo.url);
        msg.textContent = "Abriendo Payphone...";
      });

      msg.appendChild(boton);
    });

  } catch (error) {
    if (ventanaPago && !ventanaPago.closed) {
      ventanaPago.close();
    }

    console.error("Error preparando Payphone:", error);

    msg.textContent = error.message === "popup_bloqueado"
      ? "Tu navegador bloqueó la ventana. Permite las ventanas emergentes."
      : "No se pudo iniciar el pago. Intenta nuevamente.";

  } finally {
    pagar.disabled = false;
  }
});

  document.getElementById("soporteEnviar").addEventListener("click", async () => {
    const texto = document.getElementById("soporteTexto").value.trim();
    const msg = document.getElementById("soporteMsg");
    const enviar = document.getElementById("soporteEnviar");
    if (texto.length < 5) { msg.textContent = "Cuéntanos un poquito más."; return; }

    // Límite amable: 3 mensajes al día (para no spamearte el Gmail)
    const hoy = new Date().toISOString().slice(0, 10);
    const clave = "soporte_" + (usuarioActual ? usuarioActual.id : "");
    let registro;
    try { registro = JSON.parse(localStorage.getItem(clave) || "{}"); } catch { registro = {}; }
    if (registro.fecha !== hoy) registro = { fecha: hoy, usados: 0 };
    if (registro.usados >= 3) { msg.textContent = "Ya enviaste 3 mensajes hoy. Mañana seguimos 💜"; return; }

    enviar.disabled = true;
    msg.textContent = "Enviando...";
    try {
      const { data: { session } } = await db.auth.getSession();
      const res = await fetch("/api/soporte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: texto, accessToken: session.access_token })
      });
      const data = await res.json();
      if (data.ok) {
        registro.usados++;
        localStorage.setItem(clave, JSON.stringify(registro));
        document.getElementById("soporteTexto").value = "";
        msg.textContent = "✓ Recibido. Te responderemos pronto a tu correo.";
        setTimeout(() => modal.classList.add("hidden"), 2200);
      } else {
        msg.textContent = data.error === "no_premium"
          ? "El soporte prioritario es para miembros premium."
          : "No se pudo enviar. Intenta de nuevo.";
      }
    } catch {
      msg.textContent = "No se pudo enviar. Intenta de nuevo.";
    }
    enviar.disabled = false;
  });
})();

// ═══════ AVISO PREMIUM (aparece cuando se agotan los límites) ═══════
function avisarPremium(mensaje) {
  const msg = document.getElementById("premiumMsg");
  if (!msg) return;
  msg.textContent = mensaje || "¿Necesitas más mensajes? Mira los planes premium.";
  const modal = document.getElementById("premiumModal");
  if (modal && modal.classList.contains("hidden")) {
    modal.classList.remove("hidden");
    // Scroll suave al aviso si el modal es alto
    msg.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}
