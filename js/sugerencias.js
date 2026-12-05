// ═══════ PLANETS AI: SUGERENCIAS DIARIAS POR PLANETA ═══════
(function () {
  let barraSug = null;
  let peticionEnCurso = null;

  const hoy = () => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };

  function crearBarra() {
    if (barraSug) return barraSug;
    barraSug = document.createElement("div");
    barraSug.id = "sugerenciasBar";
    const footer = document.querySelector(".input-bar");
    footer.parentNode.insertBefore(barraSug, footer); // justo ENCIMA de la barra, en el flujo
    return barraSug;
  }

    // Color del planeta activo (mismos colores que actualizarColorBarra)
  function colorPlaneta() {
    if (typeof planetaActual === "undefined") return "#9D4EDD";
    if (planetaActual === TIERRA)   return "#9D4EDD";
    if (planetaActual === MERCURIO) return "#00C3FF";
    if (planetaActual === SATURNO)  return "#FFC145";
    if (planetaActual === VENUS)    return "#4ECDC4";
    if (typeof MARTES !== "undefined" && planetaActual === MARTES)   return "#FF6B9D";
    if (typeof NEPTUNO !== "undefined" && planetaActual === NEPTUNO) return "#00C3FF";
    return "#9D4EDD";
  }

  function pintar(items) {
    const barra = crearBarra();
    barra.style.setProperty("--sug-color", colorPlaneta());
    barra.innerHTML = "";
    items.forEach(texto => {
      const chip = document.createElement("button");
      chip.className = "sug-chip";
      chip.type = "button";
      chip.textContent = texto;
      chip.addEventListener("click", () => {
        if (typeof enviando !== "undefined" && enviando) return;
        userInput.value = texto;
        enviar(); // pasa por portero + límite, como todo mensaje
      });
      barra.appendChild(chip);
    });
    chequearVisibilidad();
  }

  // Escritorio: mostrar chips solamente cuando la barra haya bajado.
  // Móvil: conservar la visibilidad anterior.
function chequearVisibilidad() {
    if (!barraSug) return;

    const esEscritorio = window.matchMedia("(min-width: 769px)").matches;
    const hayBienvenida = !!document.getElementById("bienvenida");
    const chatIniciado = document.body.classList.contains("chat-iniciado");

    if (esEscritorio) {
      // Las sugerencias solo existen durante la bienvenida.
      barraSug.style.display =
        (hayBienvenida && !chatIniciado) ? "flex" : "none";

      return;
    }

    // Móvil: conservar el comportamiento original.
    barraSug.style.display = hayBienvenida ? "" : "none";
}
  async function cargar(planetaClave) {
    const clave = "sug_" + planetaClave;
    const fechaHoy = hoy();

    // 1. Caché del mismo día => mismas preguntas, cero llamadas
    try {
      const guardado = JSON.parse(localStorage.getItem(clave) || "null");
      if (guardado && guardado.fecha === fechaHoy && Array.isArray(guardado.items) && guardado.items.length === 4) {
        pintar(guardado.items);
        return;
      }
    } catch { /* caché corrupta, regenerar */ }

    // 2. Nuevo día (o primera vez) => Groq genera
    if (peticionEnCurso === planetaClave) return;
    peticionEnCurso = planetaClave;
    try {
      const res = await fetch("/api/sugerencias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planeta: planetaClave })
      });
      const data = await res.json();
      const items = (data.sugerencias || []).slice(0, 4);
      if (items.length === 4) {
        localStorage.setItem(clave, JSON.stringify({ fecha: fechaHoy, items }));
        // Solo pintar si el planeta sigue siendo el mismo
        if (typeof clavePlaneta === "function" && clavePlaneta() === planetaClave) pintar(items);
      }
    } catch { /* sin sugerencias hoy, no pasa nada */ }
    finally { peticionEnCurso = null; }
  }

 // Expuesta para app.js (cambio de planeta y arranque)
  window.actualizarSugerencias = cargar;

  // Expuesta para ocultarla mientras se muestran las quick prompts al escribir
  window.ocultarSugerencias = function (ocultar) {
    if (!barraSug) return;
    if (ocultar) {
      barraSug.style.display = "none";
    } else {
      chequearVisibilidad();
    }
  };

  // Mostrar/ocultar según el estado del chat (nueva conv, abrir conv, primer mensaje)
  window.addEventListener("load", () => {
    const chatEl = document.getElementById("chat");
    new MutationObserver(chequearVisibilidad).observe(chatEl, { childList: true });
  });
})();
