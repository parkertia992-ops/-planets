
(function () {
  "use strict";

  const PlanetsExperience = {
    initialized: false,

    init() {
      if (this.initialized) return;

      const root = document.getElementById("planetsExperience");

      if (!root) return;

      const input = root.querySelector("#planetsExperienceInput");
      const sendButton = root.querySelector("#planetsExperienceSend");
      document.body.classList.add("planets-experience-active");

      if (!input || !sendButton) return;

      sendButton.addEventListener("click", () => {
        const message = input.value.trim();

        if (!message) return;

        const originalInput = document.getElementById("userInput");
        const originalSendButton = document.getElementById("sendBtn");

        if (!originalInput || !originalSendButton) {
          console.error("No se encontró la barra original.");
          return;
        }

        if (typeof window.sendMessage !== "function") {
          console.error("El envío original no está disponible.");
          return;
        }

        // Ocultar inmediatamente la experiencia inicial.
root.hidden = true;
document.body.classList.remove("planets-experience-active");

// Pasar el mensaje a la barra original.
originalInput.value = message;
input.value = "";

originalSendButton.click();
      });

      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          sendButton.click();
        }
      });

      this.initialized = true;

      console.log("[Planets Experience] Inicializado");
    }
  };

  window.PlanetsExperience = PlanetsExperience;
})();
