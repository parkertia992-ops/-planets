
(() => {
  let ejecutando = false;
  let ultimaEntrada = 0;

  const esperar = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

  async function obtenerBienvenida() {
    try {
      const { data: { session } } = await db.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Sesión no disponible");
      }

      const respuesta = await fetch("/api/saturno-bienvenida", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: session.access_token
        })
      });

      if (!respuesta.ok) {
        throw new Error("No se pudo generar la bienvenida");
      }

      const datos = await respuesta.json();
      return String(datos.mensaje || "").trim();

    } catch (error) {
      console.warn("Bienvenida de Saturno:", error);

      return "Aquí el código cobra vida. Puedo ayudarte a programar, construir proyectos y resolver problemas técnicos.";
    }
  }

  async function iniciar() {
    const ahora = Date.now();

    if (ejecutando || ahora - ultimaEntrada < 1800) return;

    ejecutando = true;
    ultimaEntrada = ahora;

    document.getElementById("saturnoIntro")?.remove();

    const overlay = document.createElement("div");

    overlay.id = "saturnoIntro";
    overlay.setAttribute("aria-label", "Entrada a Saturno");

    overlay.innerHTML = `
      <div class="saturno-intro-escena">

        <div class="saturno-intro-planeta">
          <span class="saturno-intro-anillo"></span>
        </div>

        <div class="saturno-intro-nombre">
          <span>S</span><span>A</span><span>T</span>
          <span>U</span><span>R</span><span>N</span><span>O</span>
        </div>

        <div class="saturno-intro-mensaje">
          <strong>PLANETA DE PROGRAMACIÓN</strong>
          <div class="saturno-intro-cuerpo"></div>
        </div>

      </div>

      <div class="saturno-intro-cortina"></div>
    `;

    document.body.appendChild(overlay);

    const cuerpo = overlay.querySelector(".saturno-intro-cuerpo");
    const letras = [
      ...overlay.querySelectorAll(".saturno-intro-nombre span")
    ];

    const bienvenida = obtenerBienvenida();

    requestAnimationFrame(() => {
      overlay.classList.add("activo");
    });

    // Oscurecimiento de entrada.
    await esperar(350);

    // Aparición de la esfera beige.
    overlay.classList.add("planeta-visible");

    await esperar(750);

    // Iluminación de la superficie.
    overlay.classList.add("planeta-brilla");

    await esperar(350);

    // Aparición explosiva de los anillos.
    overlay.classList.add(
      "anillos",
      "impacto",
      "resplandor"
    );

    await esperar(650);

    // El resplandor se calma.
    overlay.classList.remove("impacto");
    overlay.classList.add("calma");

    await esperar(300);

    // Se forma la composición final.
    overlay.classList.add(
      "composicion",
      "planeta-lateral"
    );

    // El nombre aparece letra por letra.
    for (const letra of letras) {
      letra.classList.add("visible");
      await esperar(65);
    }

    // Mensaje generado por DeepSeek.
    const texto = await bienvenida;

    cuerpo.textContent = texto ||
      "Aquí el código cobra vida. Construyamos algo extraordinario.";

    await esperar(100);

    overlay.querySelector(
      ".saturno-intro-mensaje"
    ).classList.add("visible");

    // Mantener la composición visible.
    await esperar(2900);

    // La cortina consume la escena.
    overlay.classList.add("cerrar");

    await esperar(680);

    overlay.classList.add("salir");

    await esperar(380);

    overlay.remove();
    ejecutando = false;
  }

  window.saturnoIntro = { iniciar };
})();
