(function () {
  "use strict";

  const PlanetsExperience = {
    initialized: false,

    init() {
      if (this.initialized) return;

      this.initialized = true;

      console.log("[Planets Experience] Inicializado");
    }
  };

  window.PlanetsExperience = PlanetsExperience;
})();
