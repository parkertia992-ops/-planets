
(() => {
  let ejecutando = false;
  let ultimaEntrada = 0;

  const esperar = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

  function obtenerSaludoPlanets() {
    const saludo = document
      .getElementById("saludoHora")
      ?.textContent?.trim();

    if (saludo) return saludo;

    const hora = new Date().getHours();

    if (hora >= 5 && hora < 12) return "Buenos días";
    if (hora >= 12 && hora < 19) return "Buenas tardes";
    if (hora >= 19 && hora < 23) return "Buenas noches";

    return "Madrugada";
  }

  async function iniciar() {
    const ahora = Date.now();

    if (ejecutando || ahora - ultimaEntrada < 1800) return;

    ejecutando = true;
    ultimaEntrada = ahora;

    const saludo = obtenerSaludoPlanets();

    document.getElementById("saturnoIntro")?.remove();

    const overlay = document.createElement("div");

    overlay.id = "saturnoIntro";
    overlay.setAttribute("aria-label", "Entrada a Saturno");

    overlay.innerHTML = `
      <div class="saturno-intro-escena">

        <div class="saturno-intro-planeta">
          <span class="saturno-intro-anillos"></span>
        </div>

       <div class="saturno-intro-nombre" aria-label="Saturno">
  <span>S</span><span>A</span><span>T</span><span>U</span><span>R</span><span>N</span><span>O</span>
</div>

      </div>

      <div class="saturno-intro-bienvenida"></div>
    `;

    overlay.querySelector(
      ".saturno-intro-bienvenida"
    ).textContent = saludo;

    document.body.appendChild(overlay);

    try {
      // 1. OSCURECIMIENTO.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          overlay.classList.add("activo");
        });
      });

      await esperar(950);

      // 2. APARICIÓN DEL PLANETA SIN ANILLOS.
      overlay.classList.add("planeta-visible");

      await esperar(1150);

      // 3. ILUMINACIÓN BEIGE.
      overlay.classList.add("planeta-iluminado");

      await esperar(850);

      // 4. APARICIÓN DE LOS ANILLOS.
      overlay.classList.add(
        "anillos-visible",
        "anillos-impacto",
        "anillos-luz"
      );

      await esperar(900);

      // EL DESTELLO SE CALMA.
      overlay.classList.remove("anillos-impacto");
      overlay.classList.add("anillos-calma");

      await esperar(900);

      // 5. COMPOSICIÓN PLANETA + SATURNO.
      overlay.classList.add("composicion");

      await esperar(2300);

      // 6. SATURNO SE RETIRA PARA DAR PASO AL SALUDO.
      overlay.classList.add("reemplazando");

      await esperar(650);

      overlay.classList.add("saludo-visible");

      await esperar(1750);

      // 7. DESAPARECE LA PANTALLA OSCURA.
      overlay.classList.add("salida");

      await esperar(1350);

      overlay.remove();

    } catch (error) {
      console.error("Entrada de Saturno:", error);
      overlay.remove();

    } finally {
      ejecutando = false;
    }
  }

  window.saturnoIntro = { iniciar };

})();
