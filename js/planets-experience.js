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
attachButton.addEventListener("click", event => {
  event.stopPropagation();
  document.getElementById("plusBtn")?.click();
});
    
      planetsButton.addEventListener("click", () => {
        document.getElementById("menuBtn")?.click();
      });

      micButton.addEventListener("click", () => {
        document.getElementById("micBtn")?.click();
      });

      const enviarMensaje = () => {
        const message = input.value.trim();

        if (!message || !originalInput || !originalSendButton) return;

        originalInput.value = message;
        input.value = "";

        root.hidden = true;
        document.body.classList.remove("planets-experience-active");

        observer.disconnect();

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
