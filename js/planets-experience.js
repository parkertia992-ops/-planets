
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
      const attachButton = root.querySelector("#planetsExperienceAttach");
      const planetsButton = root.querySelector("#planetsExperiencePlanets");
      const micButton = root.querySelector("#planetsExperienceMic");
      document.body.classList.add("planets-experience-active");

if (!input || !sendButton || !attachButton || !planetsButton || !micButton) return;

      sendButton.addEventListener("click", () => {
        attachButton.addEventListener("click", () => {
  const originalAttachButton = document.getElementById("plusBtn");

  if (originalAttachButton) {
    originalAttachButton.click();
  }
});
        planetsButton.addEventListener("click", () => {
  const originalPlanetsButton = document.getElementById("menuBtn");

  if (originalPlanetsButton) {
    originalPlanetsButton.click();
  }
});
        micButton.addEventListener("click", () => {
  const originalMicButton = document.getElementById("micBtn");

  if (originalMicButton) {
    originalMicButton.click();
  }
});
        const message = input.value.trim();

        if (!message) return;

        const originalInput = document.getElementById("userInput");
        const originalSendButton = document.getElementById("sendBtn");

        if (!originalInput || !originalSendButton) {
          console.error("No se encontró la barra original.");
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
      input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${input.scrollHeight}px`;
});

      this.initialized = true;

      console.log("[Planets Experience] Inicializado");
    }
  };

  window.PlanetsExperience = PlanetsExperience;
})();
