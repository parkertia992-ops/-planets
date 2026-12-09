(function () {
  "use strict";

  const PlanetsExperience = {
    initialized: false,

    init() {
      if (this.initialized) return;

      const root = document.getElementById("planetsExperience");
      if (!root) return;

      const composer = root.querySelector(".planets-experience__composer");
      const input = root.querySelector("#planetsExperienceInput");
      const sendButton = root.querySelector("#planetsExperienceSend");
      const attachButton = root.querySelector("#planetsExperienceAttach");
      const planetsButton = root.querySelector("#planetsExperiencePlanets");
      const micButton = root.querySelector("#planetsExperienceMic");

      if (!composer || !input || !sendButton || !attachButton || !planetsButton || !micButton) return;

      document.body.classList.add("planets-experience-active");

      const originalInput = document.getElementById("userInput");
      const originalSendButton = document.getElementById("sendBtn");

      const moverElementos = () => {
        const elementos = [
          document.getElementById("sugerenciasBar"),
          document.getElementById("quickBar"),
          document.getElementById("chipsAdjuntos")
        ];

        elementos.forEach(elemento => {
          if (elemento && elemento.parentElement !== composer) {
            composer.insertBefore(elemento, input);
          }
        });
      };

      moverElementos();

      const observer = new MutationObserver(moverElementos);
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
      this.mostrarInicio = () => {
  root.hidden = false;
  document.body.classList.add("planets-experience-active");

  moverElementos();

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
};

this.mostrarConversacion = () => {
  root.hidden = true;
  document.body.classList.remove("planets-experience-active");
  observer.disconnect();

  document.getElementById("planetPanel")?.classList.add("hidden");
  document.getElementById("attachPanel")?.classList.add("hidden");
};
const colocarPanel = (panel, boton) => {
  if (!panel || !boton) return;

  requestAnimationFrame(() => {
    const rect = boton.getBoundingClientRect();
    const ancho = panel.offsetWidth || (panel.id === "attachPanel" ? 202 : 200);

    const izquierda = Math.max(
      12,
      Math.min(rect.left, window.innerWidth - ancho - 12)
    );

    panel.style.left = `${izquierda}px`;
    panel.style.right = "auto";
    panel.style.bottom = `${window.innerHeight - rect.top + 8}px`;
  });
};

const botonMasOriginal = document.getElementById("plusBtn");
const botonPlanetasOriginal = document.getElementById("menuBtn");

attachButton.addEventListener("click", event => {
  event.stopPropagation();
  botonMasOriginal?.click();
});

planetsButton.addEventListener("click", event => {
  event.stopPropagation();
  botonPlanetasOriginal?.click();
});

botonMasOriginal?.addEventListener("click", () => {
  const panel = document.getElementById("attachPanel");

  if (!panel?.classList.contains("hidden")) {
    colocarPanel(panel, botonMasOriginal);
  }
});

botonPlanetasOriginal?.addEventListener("click", () => {
  const panel = document.getElementById("planetPanel");

  if (!panel?.classList.contains("hidden")) {
    const botonVisible = document.body.classList.contains("planets-experience-active")
      ? planetsButton
      : botonPlanetasOriginal;

    colocarPanel(panel, botonVisible);
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.getElementById("planetPanel")?.classList.add("hidden");
    document.getElementById("quickBar")?.classList.remove("quick-suspendida");
  }
});
      micButton.addEventListener("click", () => {
        document.getElementById("micBtn")?.click();
      });

      const enviarMensaje = () => {
        const message = input.value.trim();

        if (!message || !originalInput || !originalSendButton) return;

        originalInput.value = message;
        input.value = "";

        window.PlanetsExperience.mostrarConversacion();

        originalSendButton.click();
      };

      sendButton.addEventListener("click", enviarMensaje);

      input.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          enviarMensaje();
        }
      });

      input.addEventListener("input", () => {
        input.style.height = "auto";
     input.style.height = `${Math.min(input.scrollHeight, 100)}px`;
input.style.overflowY = input.scrollHeight > 100 ? "auto" : "hidden";
      });

      this.initialized = true;
    }
  };

  window.PlanetsExperience = PlanetsExperience;
})();
