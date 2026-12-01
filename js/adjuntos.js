// ═══════ PLANETS AI: MULTI-ADJUNTOS CON CUOTAS GLOBALES EN NUBE ═══════
let adjuntosPendientes = [];

const plusBtn = document.getElementById("plusBtn");
const attachPanel = document.getElementById("attachPanel");
const linkModal = document.getElementById("linkModal");
const fileInput = document.getElementById("fileInput");

// Función para re-pintar avisos cuando cambian las cuotas (la llama limite.js)
window.actualizarCuotasVisibles = function() {
  // Solo fuerza un repaint del panel si está abierto
  if (attachPanel && !attachPanel.classList.contains("hidden")) {
    // Podrías mostrar contador restante aquí si quieres
  }
};

function avisoAdj(texto) {
  let av = document.getElementById("adjAviso");
  if (!av) {
    av = document.createElement("div");
    av.id = "adjAviso";
    document.body.appendChild(av);
  }
  av.textContent = texto;
  av.classList.add("visible");
  clearTimeout(av._t);
  av._t = setTimeout(() => av.classList.remove("visible"), 3000);
}

// ── Panel + ──
plusBtn.addEventListener("click", () => {
  const seVaAAbrir = attachPanel.classList.contains("hidden");

  if (seVaAAbrir) {
    document.getElementById("planetPanel")?.classList.add("hidden");
    document.getElementById("sidebar")?.classList.remove("abierta");
  }

  linkModal.classList.add("hidden");
  attachPanel.classList.toggle("hidden");
  plusBtn.classList.toggle("abierto", !attachPanel.classList.contains("hidden"));
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#attachPanel") && !e.target.closest("#plusBtn") && !e.target.closest("#linkModal") && !e.target.closest("#chipsAdjuntos")) {
    cerrarPanelesAdjuntos();
  }
});
function cerrarPanelesAdjuntos() {
  attachPanel.classList.add("hidden");
  linkModal.classList.add("hidden");
  plusBtn.classList.remove("abierto");
}

window.cerrarPanelesAdjuntos = cerrarPanelesAdjuntos;

// ── Imágenes (varias a la vez) ──
document.getElementById("attachCam").addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", async () => {
  const files = Array.from(fileInput.files || []).filter(f => f.type.startsWith("image/"));
  fileInput.value = "";
  if (!files.length) return;

  const c = cuotasAdjuntos();
  
  // Chequeo rápido local vs límite global
  const pendientesImg = adjuntosPendientes.filter(a => a.tipo === "imagen").length;
  const usadasGlobales = (typeof cacheUso !== "undefined") ? cacheUso.imagenes : 0;
  
  // ¿Cabe todo el lote?
  if (usadasGlobales + pendientesImg + files.length > c.imgDia) {
    avisoAdj("Solo caben " + Math.max(0, c.imgDia - usadasGlobales - pendientesImg) + " imágenes más hoy.");
    // Procesamos solo las que caben
    const excedentes = (usadasGlobales + pendientesImg + files.length) - c.imgDia;
    files.splice(files.length - excedentes, excedentes);
  }
  
  // Límite por mensaje
  if (pendientesImg >= c.imgMsg) {
    avisoAdj("Máximo " + c.imgMsg + " imágenes por mensaje.");
    return;
  }

  for (const file of files) {
    const actualesPend = adjuntosPendientes.filter(a => a.tipo === "imagen").length;
    if (actualesPend >= c.imgMsg) break;
    
    const dataUrl = await comprimirImagen(file);
    adjuntosPendientes.push({ tipo: "imagen", data: dataUrl, nombre: file.name });
  }
  pintarChipsAdjuntos();
  cerrarPanelesAdjuntos();
});

function comprimirImagen(file) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, 1024 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      URL.revokeObjectURL(img.src);
      resolve(dataUrl);
    };
    img.src = URL.createObjectURL(file);
  });
}

// ── Links ──
document.getElementById("attachLink").addEventListener("click", () => {
  attachPanel.classList.add("hidden");
  linkModal.classList.remove("hidden");
  document.getElementById("linkInput").focus();
});

function confirmarLink() {
  let url = document.getElementById("linkInput").value.trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  try { new URL(url); } catch { return; }

  const c = cuotasAdjuntos();
  const yaLinks = adjuntosPendientes.filter(a => a.tipo === "link").length;
  const usadasGlobales = (typeof cacheUso !== "undefined") ? cacheUso.enlaces : 0;

  if (yaLinks >= c.linkMsg) { 
    avisoAdj("Máximo " + c.linkMsg + " enlaces por mensaje."); 
    return; 
  }
  if (usadasGlobales + yaLinks >= c.linkDia) { 
    avisoAdj("Llegaste a tus " + c.linkDia + " enlaces de hoy.");
    if (typeof avisarPremium === "function") {
      avisarPremium("¿Necesitas más enlaces HOY? Órbita: 20/día · Galaxia: 60/día.");
    }
    return; 
  }
  if (adjuntosPendientes.some(a => a.tipo === "link" && a.data === url)) { 
    avisoAdj("Ese enlace ya está en la lista."); 
    return; 
  }

  adjuntosPendientes.push({ tipo: "link", data: url, nombre: url.replace(/^https?:\/\//, "").slice(0, 40) });
  document.getElementById("linkInput").value = "";
  pintarChipsAdjuntos();
}
document.getElementById("linkOk").addEventListener("click", confirmarLink);
document.getElementById("linkInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") confirmarLink();
  if (e.key === "Escape") cerrarPanelesAdjuntos();
});

// ── Chips visuales ──
function pintarChipsAdjuntos() {
  let cont = document.getElementById("chipsAdjuntos");
  if (cont) cont.remove();
  if (!adjuntosPendientes.length) return;

  cont = document.createElement("div");
  cont.id = "chipsAdjuntos";
  adjuntosPendientes.forEach((a, i) => {
    const chip = document.createElement("div");
    chip.className = "chip-adj";
    if (a.tipo === "imagen") {
      const im = document.createElement("img");
      im.src = a.data;
      chip.appendChild(im);
    } else {
      const ic = document.createElement("span");
      ic.className = "chip-link-icono";
      ic.textContent = "🔗";
      chip.appendChild(ic);
    }
    const nom = document.createElement("span");
    nom.className = "chip-nombre";
    nom.textContent = a.nombre;
    chip.appendChild(nom);
    const x = document.createElement("button");
    x.className = "chip-x";
    x.textContent = "×";
    x.addEventListener("click", () => {
      adjuntosPendientes.splice(i, 1);
      pintarChipsAdjuntos();
    });
    chip.appendChild(x);
    cont.appendChild(chip);
  });
  document.body.appendChild(cont);
}

// ── Consumir al enviar (descuentan en la nube) ──
async function tomarAdjuntos() {
  if (!adjuntosPendientes.length) return [];
  const lista = adjuntosPendientes.slice();
  adjuntosPendientes = [];
  const cont = document.getElementById("chipsAdjuntos");
  if (cont) cont.remove();

 // El servidor reservará y confirmará estos adjuntos
// únicamente cuando la respuesta de la IA termine.
return lista;
}
