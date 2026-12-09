(function () {
  "use strict";

  const PlanetsExperience = {
    initialized: false,

    init() {
      if (this.initialized) return;

      this.initialized = true;

      const root = document.getElementById("planetsExperience");

if (!root) {
  this.initialized = false;
  return;
}

const input = root.querySelector("#planetsExperienceInput");
const sendButton = root.querySelector("#planetsExperienceSend");

sendButton.addEventListener("click", () => {
  const message = input.value.trim();

  if (!message) return;

  if (typeof window.sendMessage === "function") {
    input.value = message;
    window.sendMessage();
  } else {
    console.error("[Planets Experience] No se encontró sendMessage.");
  }
});

console.log("[Planets Experience] Inicializado");
    }
  };

  window.PlanetsExperience = PlanetsExperience;
})();
